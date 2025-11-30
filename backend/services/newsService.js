const { query } = require('../config/database');
const logger = require('../config/logger');

/**
 * News Service
 * Handles news/projects management and validation workflow
 */
class NewsService {
    /**
     * Get paginated list of news with filters
     */
    async getNews(page = 1, limit = 20, filters = {}) {
        try {
            const offset = (page - 1) * limit;
            let whereClauses = [];
            let params = [];
            let paramIndex = 1;

            // Apply filters
            if (filters.estado) {
                whereClauses.push(`estado = $${paramIndex}`);
                params.push(filters.estado);
                paramIndex++;
            }

            if (filters.empresaId) {
                whereClauses.push(`empresa_id = $${paramIndex}`);
                params.push(filters.empresaId);
                paramIndex++;
            }

            if (filters.search) {
                whereClauses.push(`(titulo ILIKE $${paramIndex} OR descripcion ILIKE $${paramIndex})`);
                params.push(`%${filters.search}%`);
                paramIndex++;
            }

            const whereClause = whereClauses.length > 0 ? 'WHERE ' + whereClauses.join(' AND ') : '';

            // Get total count
            const countSql = `SELECT COUNT(*) as total FROM noticia_proyecto ${whereClause}`;
            const countResult = await query(countSql, params);
            const total = parseInt(countResult.rows[0].total);

            // Get paginated data
            const dataSql = `
        SELECT 
          np.id,
          np.titulo,
          np.descripcion,
          np.contenido,
          np.imagen_url,
          np.estado,
          np.tipo,
          np.empresa_id,
          np.fecha_publicacion,
          np.fecha_creacion,
          e.razon_social as empresa_nombre
        FROM noticia_proyecto np
        LEFT JOIN empresa e ON np.empresa_id = e.id
        ${whereClause}
        ORDER BY np.fecha_creacion DESC
        LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
      `;

            params.push(limit, offset);
            const dataResult = await query(dataSql, params);

            return {
                data: dataResult.rows.map(this.formatNews),
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit),
                },
            };
        } catch (error) {
            logger.error('Error fetching news', { error: error.message, filters });
            throw error;
        }
    }

    /**
     * Get news by ID
     */
    async getNewsById(id) {
        const sql = `
      SELECT 
        np.*,
        e.razon_social as empresa_nombre
      FROM noticia_proyecto np
      LEFT JOIN empresa e ON np.empresa_id = e.id
      WHERE np.id = $1
    `;
        const result = await query(sql, [id]);

        if (result.rows.length === 0) {
            return null;
        }

        return this.formatNews(result.rows[0]);
    }

    /**
     * Create institutional news (admin only)
     */
    async createNews(newsData) {
        try {
            const sql = `
        INSERT INTO noticia_proyecto (
          titulo, descripcion, contenido, imagen_url, 
          tipo, estado, empresa_id
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING id
      `;

            const values = [
                newsData.titulo,
                newsData.descripcion,
                newsData.contenido,
                newsData.imagenUrl || null,
                newsData.tipo || 'noticia',
                'publicada', // Admin-created news are auto-published
                newsData.empresaId || null,
            ];

            const result = await query(sql, values);
            const newId = result.rows[0].id;

            logger.info('News created', { newsId: newId });
            return await this.getNewsById(newId);
        } catch (error) {
            logger.error('Error creating news', { error: error.message, newsData });
            throw error;
        }
    }

    /**
     * Update news
     */
    async updateNews(id, newsData) {
        try {
            const updates = [];
            const values = [];
            let paramIndex = 1;

            const fields = {
                titulo: newsData.titulo,
                descripcion: newsData.descripcion,
                contenido: newsData.contenido,
                imagen_url: newsData.imagenUrl,
                tipo: newsData.tipo,
                estado: newsData.estado,
            };

            for (const [key, value] of Object.entries(fields)) {
                if (value !== undefined) {
                    updates.push(`${key} = $${paramIndex}`);
                    values.push(value);
                    paramIndex++;
                }
            }

            if (updates.length === 0) {
                return await this.getNewsById(id);
            }

            // Update publication date if status changes to 'publicada'
            if (newsData.estado === 'publicada') {
                updates.push(`fecha_publicacion = NOW()`);
            }

            values.push(id);
            const sql = `
        UPDATE noticia_proyecto
        SET ${updates.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING id
      `;

            await query(sql, values);
            logger.info('News updated', { newsId: id });

            return await this.getNewsById(id);
        } catch (error) {
            logger.error('Error updating news', { error: error.message, id, newsData });
            throw error;
        }
    }

    /**
     * Delete news
     */
    async deleteNews(id) {
        try {
            const sql = 'DELETE FROM noticia_proyecto WHERE id = $1 RETURNING id';
            const result = await query(sql, [id]);

            if (result.rows.length === 0) {
                throw new Error('Noticia no encontrada');
            }

            logger.info('News deleted', { newsId: id });
            return { success: true, id };
        } catch (error) {
            logger.error('Error deleting news', { error: error.message, id });
            throw error;
        }
    }

    /**
     * Change news status (approve/reject/archive)
     */
    async changeStatus(id, newStatus) {
        try {
            const validStatuses = ['pendiente', 'publicada', 'archivada', 'rechazada'];
            if (!validStatuses.includes(newStatus)) {
                throw new Error('Estado inválido');
            }

            const updates = [`estado = $1`];
            const values = [newStatus];

            // Set publication date when approving
            if (newStatus === 'publicada') {
                updates.push('fecha_publicacion = NOW()');
            }

            const sql = `
        UPDATE noticia_proyecto
        SET ${updates.join(', ')}
        WHERE id = $2
        RETURNING id
      `;

            values.push(id);
            const result = await query(sql, values);

            if (result.rows.length === 0) {
                throw new Error('Noticia no encontrada');
            }

            logger.info('News status changed', { newsId: id, newStatus });
            return await this.getNewsById(id);
        } catch (error) {
            logger.error('Error changing news status', { error: error.message, id, newStatus });
            throw error;
        }
    }

    /**
     * Format news data for response
     */
    formatNews(row) {
        return {
            id: row.id,
            titulo: row.titulo,
            descripcion: row.descripcion,
            contenido: row.contenido,
            imagenUrl: row.imagen_url,
            estado: row.estado,
            tipo: row.tipo,
            empresaId: row.empresa_id,
            empresaNombre: row.empresa_nombre,
            fechaPublicacion: row.fecha_publicacion,
            fechaCreacion: row.fecha_creacion,
        };
    }
}

module.exports = new NewsService();
