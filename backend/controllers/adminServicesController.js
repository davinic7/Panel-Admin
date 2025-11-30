const servicesService = require('../services/servicesService');
const logger = require('../config/logger');
const Joi = require('joi');

// Validation schema
const serviceSchema = Joi.object({
    nombre: Joi.string().required(),
    descripcion: Joi.string().required(),
    disponible: Joi.boolean().optional(),
});

/**
 * @swagger
 * /admin/servicios:
 *   get:
 *     summary: Obtener lista de servicios/incentivos
 *     tags: [Servicios]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: disponible
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Lista de servicios
 */
const getServices = async (req, res, next) => {
    try {
        const filters = {
            disponible: req.query.disponible === 'true' ? true : req.query.disponible === 'false' ? false : undefined,
            search: req.query.search,
        };

        const services = await servicesService.getServices(filters);

        res.json({
            success: true,
            data: services,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @swagger
 * /admin/servicios/{id}:
 *   get:
 *     summary: Obtener servicio por ID
 *     tags: [Servicios]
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
 *         description: Datos del servicio
 *       404:
 *         description: Servicio no encontrado
 */
const getServiceById = async (req, res, next) => {
    try {
        const service = await servicesService.getServiceById(req.params.id);

        if (!service) {
            return res.status(404).json({
                success: false,
                error: 'Servicio no encontrado',
            });
        }

        res.json({
            success: true,
            data: service,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @swagger
 * /admin/servicios:
 *   post:
 *     summary: Crear nuevo servicio/incentivo
 *     tags: [Servicios]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nombre
 *               - descripcion
 *     responses:
 *       201:
 *         description: Servicio creado exitosamente
 */
const createService = async (req, res, next) => {
    try {
        const { error, value } = serviceSchema.validate(req.body);
        if (error) {
            return res.status(400).json({
                success: false,
                error: error.details[0].message,
            });
        }

        const service = await servicesService.createService(value);

        logger.info('Service created by admin', {
            userId: req.user.id,
            serviceId: service.id
        });

        res.status(201).json({
            success: true,
            data: service,
            message: 'Servicio creado exitosamente',
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @swagger
 * /admin/servicios/{id}:
 *   put:
 *     summary: Actualizar servicio
 *     tags: [Servicios]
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
 *         description: Servicio actualizado exitosamente
 */
const updateService = async (req, res, next) => {
    try {
        const service = await servicesService.updateService(req.params.id, req.body);

        logger.info('Service updated by admin', {
            userId: req.user.id,
            serviceId: req.params.id
        });

        res.json({
            success: true,
            data: service,
            message: 'Servicio actualizado exitosamente',
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @swagger
 * /admin/servicios/{id}:
 *   delete:
 *     summary: Eliminar servicio
 *     tags: [Servicios]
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
 *         description: Servicio eliminado exitosamente
 */
const deleteService = async (req, res, next) => {
    try {
        const result = await servicesService.deleteService(req.params.id);

        logger.info('Service deleted by admin', {
            userId: req.user.id,
            serviceId: req.params.id
        });

        res.json({
            success: true,
            message: 'Servicio eliminado exitosamente',
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @swagger
 * /admin/servicios/{id}/toggle:
 *   put:
 *     summary: Alternar disponibilidad del servicio
 *     tags: [Servicios]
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
 *         description: Disponibilidad actualizada
 */
const toggleAvailability = async (req, res, next) => {
    try {
        const service = await servicesService.toggleAvailability(req.params.id);

        logger.info('Service availability toggled by admin', {
            userId: req.user.id,
            serviceId: req.params.id
        });

        res.json({
            success: true,
            data: service,
            message: 'Disponibilidad actualizada exitosamente',
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getServices,
    getServiceById,
    createService,
    updateService,
    deleteService,
    toggleAvailability,
};
