const newsService = require('../services/newsService');
const logger = require('../config/logger');
const Joi = require('joi');

// Validation schema
const newsSchema = Joi.object({
    titulo: Joi.string().required(),
    descripcion: Joi.string().required(),
    contenido: Joi.string().required(),
    imagenUrl: Joi.string().uri().optional().allow(null, ''),
    tipo: Joi.string().valid('noticia', 'proyecto').optional(),
    empresaId: Joi.number().integer().optional().allow(null),
});

/**
 * @swagger
 * /admin/noticias:
 *   get:
 *     summary: Obtener lista de noticias/proyectos
 *     tags: [Noticias]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: estado
 *         schema:
 *           type: string
 *           enum: [pendiente, publicada, archivada, rechazada]
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Lista de noticias
 */
const getNews = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;

        const filters = {
            estado: req.query.estado,
            empresaId: req.query.empresaId,
            search: req.query.search,
        };

        const result = await newsService.getNews(page, limit, filters);

        res.json({
            success: true,
            ...result,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @swagger
 * /admin/noticias/{id}:
 *   get:
 *     summary: Obtener noticia por ID
 *     tags: [Noticias]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Datos de la noticia
 *       404:
 *         description: Noticia no encontrada
 */
const getNewsById = async (req, res, next) => {
    try {
        const news = await newsService.getNewsById(req.params.id);

        if (!news) {
            return res.status(404).json({
                success: false,
                error: 'Noticia no encontrada',
            });
        }

        res.json({
            success: true,
            data: news,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @swagger
 * /admin/noticias:
 *   post:
 *     summary: Crear noticia institucional
 *     tags: [Noticias]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - titulo
 *               - descripcion
 *               - contenido
 *     responses:
 *       201:
 *         description: Noticia creada exitosamente
 */
const createNews = async (req, res, next) => {
    try {
        const { error, value } = newsSchema.validate(req.body);
        if (error) {
            return res.status(400).json({
                success: false,
                error: error.details[0].message,
            });
        }

        const news = await newsService.createNews(value);

        logger.info('News created by admin', {
            userId: req.user.id,
            newsId: news.id
        });

        res.status(201).json({
            success: true,
            data: news,
            message: 'Noticia creada exitosamente',
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @swagger
 * /admin/noticias/{id}:
 *   put:
 *     summary: Actualizar noticia o cambiar estado
 *     tags: [Noticias]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Noticia actualizada exitosamente
 */
const updateNews = async (req, res, next) => {
    try {
        const news = await newsService.updateNews(req.params.id, req.body);

        logger.info('News updated by admin', {
            userId: req.user.id,
            newsId: req.params.id
        });

        res.json({
            success: true,
            data: news,
            message: 'Noticia actualizada exitosamente',
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @swagger
 * /admin/noticias/{id}:
 *   delete:
 *     summary: Eliminar noticia
 *     tags: [Noticias]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Noticia eliminada exitosamente
 */
const deleteNews = async (req, res, next) => {
    try {
        const result = await newsService.deleteNews(req.params.id);

        logger.info('News deleted by admin', {
            userId: req.user.id,
            newsId: req.params.id
        });

        res.json({
            success: true,
            message: 'Noticia eliminada exitosamente',
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @swagger
 * /admin/noticias/{id}/status:
 *   put:
 *     summary: Cambiar estado de noticia (aprobar/rechazar/archivar)
 *     tags: [Noticias]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               estado:
 *                 type: string
 *                 enum: [pendiente, publicada, archivada, rechazada]
 *     responses:
 *       200:
 *         description: Estado actualizado exitosamente
 */
const changeStatus = async (req, res, next) => {
    try {
        const { estado } = req.body;

        if (!estado) {
            return res.status(400).json({
                success: false,
                error: 'El campo estado es requerido',
            });
        }

        const news = await newsService.changeStatus(req.params.id, estado);

        logger.info('News status changed by admin', {
            userId: req.user.id,
            newsId: req.params.id,
            newStatus: estado
        });

        res.json({
            success: true,
            data: news,
            message: `Noticia ${estado} exitosamente`,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getNews,
    getNewsById,
    createNews,
    updateNews,
    deleteNews,
    changeStatus,
};
