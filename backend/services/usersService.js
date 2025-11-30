const { query } = require('../config/database');
const logger = require('../config/logger');
const bcrypt = require('bcrypt');

/**
 * Users Service
 * Handles user management operations for admin panel
 */
class UsersService {
    /**
     * Get paginated list of users
     */
    async getUsers(page = 1, limit = 20, filters = {}) {
        try {
            const offset = (page - 1) * limit;
            let whereClauses = [];
            let params = [];
            let paramIndex = 1;

            // Apply filters
            if (filters.rol) {
                whereClauses.push(`rol = $${paramIndex}`);
                params.push(filters.rol);
                paramIndex++;
            }

            if (filters.empresaId) {
                whereClauses.push(`empresa_id = $${paramIndex}`);
                params.push(filters.empresaId);
                paramIndex++;
            }

            if (filters.search) {
                whereClauses.push(`(nombre ILIKE $${paramIndex} OR email ILIKE $${paramIndex})`);
                params.push(`%${filters.search}%`);
                paramIndex++;
            }

            const whereClause = whereClauses.length > 0 ? 'WHERE ' + whereClauses.join(' AND ') : '';

            // Get total count
            const countSql = `SELECT COUNT(*) as total FROM usuario ${whereClause}`;
            const countResult = await query(countSql, params);
            const total = parseInt(countResult.rows[0].total);

            // Get paginated data
            const dataSql = `
        SELECT 
          u.id,
          u.nombre,
          u.email,
          u.rol,
          u.empresa_id,
          u.fecha_creacion,
          u.ultimo_acceso,
          e.razon_social as empresa_nombre
        FROM usuario u
        LEFT JOIN empresa e ON u.empresa_id = e.id
        ${whereClause}
        ORDER BY u.fecha_creacion DESC
        LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
      `;

            params.push(limit, offset);
            const dataResult = await query(dataSql, params);

            return {
                data: dataResult.rows.map(this.formatUser),
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit),
                },
            };
        } catch (error) {
            logger.error('Error fetching users', { error: error.message, filters });
            throw error;
        }
    }

    /**
     * Get user by ID
     */
    async getUserById(id) {
        const sql = `
      SELECT 
        u.id,
        u.nombre,
        u.email,
        u.rol,
        u.empresa_id,
        u.fecha_creacion,
        u.ultimo_acceso,
        e.razon_social as empresa_nombre
      FROM usuario u
      LEFT JOIN empresa e ON u.empresa_id = e.id
      WHERE u.id = $1
    `;
        const result = await query(sql, [id]);

        if (result.rows.length === 0) {
            return null;
        }

        return this.formatUser(result.rows[0]);
    }

    /**
     * Create new user
     */
    async createUser(userData) {
        try {
            // Hash password
            const hashedPassword = await bcrypt.hash(userData.password, 10);

            const sql = `
        INSERT INTO usuario (nombre, email, password_hash, rol, empresa_id)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id
      `;

            const values = [
                userData.nombre,
                userData.email,
                hashedPassword,
                userData.rol || 'empresa',
                userData.empresaId || null,
            ];

            const result = await query(sql, values);
            const newId = result.rows[0].id;

            logger.info('User created', { userId: newId, email: userData.email });
            return await this.getUserById(newId);
        } catch (error) {
            logger.error('Error creating user', { error: error.message, userData });
            throw error;
        }
    }

    /**
     * Update user
     */
    async updateUser(id, userData) {
        try {
            const updates = [];
            const values = [];
            let paramIndex = 1;

            const fields = {
                nombre: userData.nombre,
                email: userData.email,
                rol: userData.rol,
                empresa_id: userData.empresaId,
            };

            for (const [key, value] of Object.entries(fields)) {
                if (value !== undefined) {
                    updates.push(`${key} = $${paramIndex}`);
                    values.push(value);
                    paramIndex++;
                }
            }

            // Handle password update separately
            if (userData.password) {
                const hashedPassword = await bcrypt.hash(userData.password, 10);
                updates.push(`password_hash = $${paramIndex}`);
                values.push(hashedPassword);
                paramIndex++;
            }

            if (updates.length === 0) {
                return await this.getUserById(id);
            }

            values.push(id);
            const sql = `
        UPDATE usuario
        SET ${updates.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING id
      `;

            await query(sql, values);
            logger.info('User updated', { userId: id });

            return await this.getUserById(id);
        } catch (error) {
            logger.error('Error updating user', { error: error.message, id, userData });
            throw error;
        }
    }

    /**
     * Delete user
     */
    async deleteUser(id) {
        try {
            const sql = 'DELETE FROM usuario WHERE id = $1 RETURNING id';
            const result = await query(sql, [id]);

            if (result.rows.length === 0) {
                throw new Error('Usuario no encontrado');
            }

            logger.info('User deleted', { userId: id });
            return { success: true, id };
        } catch (error) {
            logger.error('Error deleting user', { error: error.message, id });
            throw error;
        }
    }

    /**
     * Reset user password
     */
    async resetPassword(id, newPassword) {
        try {
            const hashedPassword = await bcrypt.hash(newPassword, 10);

            const sql = 'UPDATE usuario SET password_hash = $1 WHERE id = $2 RETURNING id';
            const result = await query(sql, [hashedPassword, id]);

            if (result.rows.length === 0) {
                throw new Error('Usuario no encontrado');
            }

            logger.info('User password reset', { userId: id });
            return { success: true, message: 'Contraseña actualizada correctamente' };
        } catch (error) {
            logger.error('Error resetting password', { error: error.message, id });
            throw error;
        }
    }

    /**
     * Assign role to user
     */
    async assignRole(id, rol) {
        try {
            const validRoles = ['admin', 'empresa', 'visitante'];
            if (!validRoles.includes(rol)) {
                throw new Error('Rol inválido');
            }

            const sql = 'UPDATE usuario SET rol = $1 WHERE id = $2 RETURNING id';
            const result = await query(sql, [rol, id]);

            if (result.rows.length === 0) {
                throw new Error('Usuario no encontrado');
            }

            logger.info('User role assigned', { userId: id, rol });
            return await this.getUserById(id);
        } catch (error) {
            logger.error('Error assigning role', { error: error.message, id, rol });
            throw error;
        }
    }

    /**
     * Format user data for response (exclude sensitive data)
     */
    formatUser(row) {
        return {
            id: row.id,
            nombre: row.nombre,
            email: row.email,
            rol: row.rol,
            empresaId: row.empresa_id,
            empresaNombre: row.empresa_nombre,
            fechaCreacion: row.fecha_creacion,
            ultimoAcceso: row.ultimo_acceso,
        };
    }
}

module.exports = new UsersService();
