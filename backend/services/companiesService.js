const { query } = require('../config/database');
const logger = require('../config/logger');
const format = require('pg-format');

/**
 * Companies Service
 * Handles all CRUD operations and business logic for companies
 */
class CompaniesService {
    /**
     * Get paginated list of companies with optional filters
     */
    async getCompanies(filters = {}, page = 1, limit = 20) {
        try {
            const offset = (page - 1) * limit;
            let whereClauses = ['activo = true'];
            let params = [];
            let paramIndex = 1;

            // Apply filters
            if (filters.rubro) {
                whereClauses.push(`rubro = $${paramIndex}`);
                params.push(filters.rubro);
                paramIndex++;
            }

            if (filters.ubicacion) {
                whereClauses.push(`ubicacion ILIKE $${paramIndex}`);
                params.push(`%${filters.ubicacion}%`);
                paramIndex++;
            }

            if (filters.exporta !== undefined) {
                whereClauses.push(`exporta = $${paramIndex}`);
                params.push(filters.exporta);
                paramIndex++;
            }

            if (filters.importa !== undefined) {
                whereClauses.push(`importa = $${paramIndex}`);
                params.push(filters.importa);
                paramIndex++;
            }

            if (filters.validado !== undefined) {
                whereClauses.push(`validado = $${paramIndex}`);
                params.push(filters.validado);
                paramIndex++;
            }

            if (filters.search) {
                whereClauses.push(`(razon_social ILIKE $${paramIndex} OR cuit ILIKE $${paramIndex})`);
                params.push(`%${filters.search}%`);
                paramIndex++;
            }

            const whereClause = whereClauses.join(' AND ');

            // Get total count
            const countSql = `SELECT COUNT(*) as total FROM empresa WHERE ${whereClause}`;
            const countResult = await query(countSql, params);
            const total = parseInt(countResult.rows[0].total);

            // Get paginated data
            const dataSql = `
        SELECT 
          id,
          razon_social,
          cuit,
          rubro,
          ubicacion,
          telefono,
          email,
          exporta,
          importa,
          dotacion_masculina,
          dotacion_femenina,
          consumo_energia_kwh,
          consumo_agua_m3,
          validado,
          ST_AsGeoJSON(ubicacion_geografica) as ubicacion_geografica,
          fecha_registro
        FROM empresa
        WHERE ${whereClause}
        ORDER BY fecha_registro DESC
        LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
      `;

            params.push(limit, offset);
            const dataResult = await query(dataSql, params);

            return {
                data: dataResult.rows.map(this.formatCompany),
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit),
                },
            };
        } catch (error) {
            logger.error('Error fetching companies', { error: error.message, filters });
            throw error;
        }
    }

    /**
     * Get company by ID
     */
    async getCompanyById(id) {
        const sql = `
      SELECT 
        e.*,
        ST_AsGeoJSON(e.ubicacion_geografica) as ubicacion_geografica,
        p.nombre as parque_nombre
      FROM empresa e
      LEFT JOIN parque_industrial p ON e.parque_id = p.id
      WHERE e.id = $1
    `;
        const result = await query(sql, [id]);

        if (result.rows.length === 0) {
            return null;
        }

        return this.formatCompany(result.rows[0]);
    }

    /**
     * Create new company
     */
    async createCompany(companyData) {
        try {
            const sql = `
        INSERT INTO empresa (
          razon_social, cuit, rubro, ubicacion, telefono, email,
          exporta, importa, dotacion_masculina, dotacion_femenina,
          consumo_energia_kwh, consumo_agua_m3, parque_id,
          ubicacion_geografica, validado
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13,
          ST_SetSRID(ST_MakePoint($14, $15), 4326), $16
        )
        RETURNING id
      `;

            const values = [
                companyData.razonSocial,
                companyData.cuit,
                companyData.rubro,
                companyData.ubicacion,
                companyData.telefono,
                companyData.email,
                companyData.exporta || false,
                companyData.importa || false,
                companyData.dotacionMasculina || 0,
                companyData.dotacionFemenina || 0,
                companyData.consumoEnergiaKwh || 0,
                companyData.consumoAguaM3 || 0,
                companyData.parqueId,
                companyData.longitud || null,
                companyData.latitud || null,
                companyData.validado || false,
            ];

            const result = await query(sql, values);
            const newId = result.rows[0].id;

            logger.info('Company created', { companyId: newId });
            return await this.getCompanyById(newId);
        } catch (error) {
            logger.error('Error creating company', { error: error.message, companyData });
            throw error;
        }
    }

    /**
     * Update company
     */
    async updateCompany(id, companyData) {
        try {
            // First, get current data for audit log
            const current = await this.getCompanyById(id);
            if (!current) {
                throw new Error('Empresa no encontrada');
            }

            const updates = [];
            const values = [];
            let paramIndex = 1;

            // Build dynamic UPDATE query
            const fields = {
                razon_social: companyData.razonSocial,
                cuit: companyData.cuit,
                rubro: companyData.rubro,
                ubicacion: companyData.ubicacion,
                telefono: companyData.telefono,
                email: companyData.email,
                exporta: companyData.exporta,
                importa: companyData.importa,
                dotacion_masculina: companyData.dotacionMasculina,
                dotacion_femenina: companyData.dotacionFemenina,
                consumo_energia_kwh: companyData.consumoEnergiaKwh,
                consumo_agua_m3: companyData.consumoAguaM3,
                parque_id: companyData.parqueId,
                validado: companyData.validado,
            };

            for (const [key, value] of Object.entries(fields)) {
                if (value !== undefined) {
                    updates.push(`${key} = $${paramIndex}`);
                    values.push(value);
                    paramIndex++;
                }
            }

            // Handle geographic location separately
            if (companyData.longitud !== undefined && companyData.latitud !== undefined) {
                updates.push(`ubicacion_geografica = ST_SetSRID(ST_MakePoint($${paramIndex}, $${paramIndex + 1}), 4326)`);
                values.push(companyData.longitud, companyData.latitud);
                paramIndex += 2;
            }

            if (updates.length === 0) {
                return current;
            }

            values.push(id);
            const sql = `
        UPDATE empresa
        SET ${updates.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING id
      `;

            await query(sql, values);
            logger.info('Company updated', { companyId: id });

            return await this.getCompanyById(id);
        } catch (error) {
            logger.error('Error updating company', { error: error.message, id, companyData });
            throw error;
        }
    }

    /**
     * Delete company (soft delete)
     */
    async deleteCompany(id) {
        try {
            const sql = 'UPDATE empresa SET activo = false WHERE id = $1 RETURNING id';
            const result = await query(sql, [id]);

            if (result.rows.length === 0) {
                throw new Error('Empresa no encontrada');
            }

            logger.info('Company deleted (soft)', { companyId: id });
            return { success: true, id };
        } catch (error) {
            logger.error('Error deleting company', { error: error.message, id });
            throw error;
        }
    }

    /**
     * Validate/approve company
     */
    async validateCompany(id, validated = true) {
        try {
            const sql = 'UPDATE empresa SET validado = $1 WHERE id = $2 RETURNING id';
            const result = await query(sql, [validated, id]);

            if (result.rows.length === 0) {
                throw new Error('Empresa no encontrada');
            }

            logger.info('Company validation updated', { companyId: id, validated });
            return await this.getCompanyById(id);
        } catch (error) {
            logger.error('Error validating company', { error: error.message, id });
            throw error;
        }
    }

    /**
     * Format company data for response
     */
    formatCompany(row) {
        return {
            id: row.id,
            razonSocial: row.razon_social,
            cuit: row.cuit,
            rubro: row.rubro,
            ubicacion: row.ubicacion,
            telefono: row.telefono,
            email: row.email,
            exporta: row.exporta,
            importa: row.importa,
            dotacionMasculina: row.dotacion_masculina,
            dotacionFemenina: row.dotacion_femenina,
            dotacionTotal: (row.dotacion_masculina || 0) + (row.dotacion_femenina || 0),
            consumoEnergiaKwh: row.consumo_energia_kwh,
            consumoAguaM3: row.consumo_agua_m3,
            validado: row.validado,
            ubicacionGeografica: row.ubicacion_geografica ? JSON.parse(row.ubicacion_geografica) : null,
            parqueNombre: row.parque_nombre,
            fechaRegistro: row.fecha_registro,
        };
    }
}

module.exports = new CompaniesService();
