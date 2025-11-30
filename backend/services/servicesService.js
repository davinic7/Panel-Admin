const { query } = require('../config/database');
const logger = require('../config/logger');

/**
 * Services/Incentives Service
 * Handles services and incentives management
 */
class ServicesService {
    /**
     * Get all services with optional filters
     */
    async getServices(filters = {}) {
        try {
            let whereClauses = [];
            let params = [];
            let paramIndex = 1;

            // Apply filters
            if (filters.disponible !== undefined) {
                whereClauses.push(`disponible = $${paramIndex}`);
                params.push(filters.disponible);
                paramIndex++;
            }

            if (filters.search) {
                whereClauses.push(`(nombre ILIKE $${paramIndex} OR descripcion ILIKE $${paramIndex})`);
                params.push(`%${filters.search}%`);
                paramIndex++;
            }

            const whereClause = whereClauses.length > 0 ? 'WHERE ' + whereClauses.join(' AND ') : '';

            const sql = `
        SELECT 
          id,
          nombre,
          descripcion,
          disponible,
          fecha_creacion
        FROM servicio_incentivo
        ${whereClause}
        ORDER BY nombre ASC
      `;

            const result = await query(sql, params);
            return result.rows.map(this.formatService);
        } catch (error) {
            logger.error('Error fetching services', { error: error.message, filters });
            throw error;
        }
    }

    /**
     * Get service by ID
     */
    async getServiceById(id) {
        const sql = `
      SELECT 
        id,
        nombre,
        descripcion,
        disponible,
        fecha_creacion
      FROM servicio_incentivo
      WHERE id = $1
    `;
        const result = await query(sql, [id]);

        if (result.rows.length === 0) {
            return null;
        }

        return this.formatService(result.rows[0]);
    }

    /**
     * Create new service
     */
    async createService(serviceData) {
        try {
            const sql = `
        INSERT INTO servicio_incentivo (nombre, descripcion, disponible)
        VALUES ($1, $2, $3)
        RETURNING id
      `;

            const values = [
                serviceData.nombre,
                serviceData.descripcion,
                serviceData.disponible !== undefined ? serviceData.disponible : true,
            ];

            const result = await query(sql, values);
            const newId = result.rows[0].id;

            logger.info('Service created', { serviceId: newId });
            return await this.getServiceById(newId);
        } catch (error) {
            logger.error('Error creating service', { error: error.message, serviceData });
            throw error;
        }
    }

    /**
     * Update service
     */
    async updateService(id, serviceData) {
        try {
            const updates = [];
            const values = [];
            let paramIndex = 1;

            const fields = {
                nombre: serviceData.nombre,
                descripcion: serviceData.descripcion,
                disponible: serviceData.disponible,
            };

            for (const [key, value] of Object.entries(fields)) {
                if (value !== undefined) {
                    updates.push(`${key} = $${paramIndex}`);
                    values.push(value);
                    paramIndex++;
                }
            }

            if (updates.length === 0) {
                return await this.getServiceById(id);
            }

            values.push(id);
            const sql = `
        UPDATE servicio_incentivo
        SET ${updates.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING id
      `;

            await query(sql, values);
            logger.info('Service updated', { serviceId: id });

            return await this.getServiceById(id);
        } catch (error) {
            logger.error('Error updating service', { error: error.message, id, serviceData });
            throw error;
        }
    }

    /**
     * Delete service
     */
    async deleteService(id) {
        try {
            const sql = 'DELETE FROM servicio_incentivo WHERE id = $1 RETURNING id';
            const result = await query(sql, [id]);

            if (result.rows.length === 0) {
                throw new Error('Servicio no encontrado');
            }

            logger.info('Service deleted', { serviceId: id });
            return { success: true, id };
        } catch (error) {
            logger.error('Error deleting service', { error: error.message, id });
            throw error;
        }
    }

    /**
     * Toggle service availability
     */
    async toggleAvailability(id) {
        try {
            const sql = `
        UPDATE servicio_incentivo
        SET disponible = NOT disponible
        WHERE id = $1
        RETURNING id
      `;

            const result = await query(sql, [id]);

            if (result.rows.length === 0) {
                throw new Error('Servicio no encontrado');
            }

            logger.info('Service availability toggled', { serviceId: id });
            return await this.getServiceById(id);
        } catch (error) {
            logger.error('Error toggling service availability', { error: error.message, id });
            throw error;
        }
    }

    /**
     * Get services assigned to a specific company
     */
    async getServicesByCompany(empresaId) {
        try {
            const sql = `
        SELECT 
          si.id,
          si.nombre,
          si.descripcion,
          si.disponible
        FROM servicio_incentivo si
        INNER JOIN empresa_servicio es ON si.id = es.servicio_id
        WHERE es.empresa_id = $1
        ORDER BY si.nombre ASC
      `;

            const result = await query(sql, [empresaId]);
            return result.rows.map(this.formatService);
        } catch (error) {
            logger.error('Error fetching services by company', { error: error.message, empresaId });
            throw error;
        }
    }

    /**
     * Assign service to company
     */
    async assignServiceToCompany(serviceId, empresaId) {
        try {
            const sql = `
        INSERT INTO empresa_servicio (empresa_id, servicio_id)
        VALUES ($1, $2)
        ON CONFLICT (empresa_id, servicio_id) DO NOTHING
        RETURNING id
      `;

            await query(sql, [empresaId, serviceId]);
            logger.info('Service assigned to company', { serviceId, empresaId });

            return { success: true, message: 'Servicio asignado correctamente' };
        } catch (error) {
            logger.error('Error assigning service to company', { error: error.message, serviceId, empresaId });
            throw error;
        }
    }

    /**
     * Remove service from company
     */
    async removeServiceFromCompany(serviceId, empresaId) {
        try {
            const sql = `
        DELETE FROM empresa_servicio
        WHERE empresa_id = $1 AND servicio_id = $2
        RETURNING id
      `;

            const result = await query(sql, [empresaId, serviceId]);

            if (result.rows.length === 0) {
                throw new Error('Asignación no encontrada');
            }

            logger.info('Service removed from company', { serviceId, empresaId });
            return { success: true, message: 'Servicio removido correctamente' };
        } catch (error) {
            logger.error('Error removing service from company', { error: error.message, serviceId, empresaId });
            throw error;
        }
    }

    /**
     * Format service data for response
     */
    formatService(row) {
        return {
            id: row.id,
            nombre: row.nombre,
            descripcion: row.descripcion,
            disponible: row.disponible,
            fechaCreacion: row.fecha_creacion,
        };
    }
}

module.exports = new ServicesService();
