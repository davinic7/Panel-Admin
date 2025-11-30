const companiesService = require('../services/companiesService');
const logger = require('../config/logger');
const Joi = require('joi');

// Validation schemas
const companySchema = Joi.object({
    razonSocial: Joi.string().required(),
    cuit: Joi.string().pattern(/^\d{11}$/).required(),
    rubro: Joi.string().required(),
    ubicacion: Joi.string().required(),
    telefono: Joi.string().optional(),
    email: Joi.string().email().optional(),
    exporta: Joi.boolean().optional(),
    importa: Joi.boolean().optional(),
    dotacionMasculina: Joi.number().integer().min(0).optional(),
    dotacionFemenina: Joi.number().integer().min(0).optional(),
    consumoEnergiaKwh: Joi.number().min(0).optional(),
    consumoAguaM3: Joi.number().min(0).optional(),
    parqueId: Joi.number().integer().required(),
    latitud: Joi.number().min(-90).max(90).optional(),
    longitud: Joi.number().min(-180).max(180).optional(),
    validado: Joi.boolean().optional(),
});

/**
 * @swagger
 * /admin/empresas:
 *   get:
 *     summary: Obtener lista de empresas con filtros
 *     tags: [Empresas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *       - in: query
 *         name: rubro
 *         schema:
 *           type: string
 *       - in: query
 *         name: ubicacion
 *         schema:
 *           type: string
 *       - in: query
 *         name: exporta
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: importa
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Lista de empresas
 */
const getCompanies = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;

        const filters = {
            rubro: req.query.rubro,
            ubicacion: req.query.ubicacion,
            exporta: req.query.exporta === 'true' ? true : req.query.exporta === 'false' ? false : undefined,
            importa: req.query.importa === 'true' ? true : req.query.importa === 'false' ? false : undefined,
            validado: req.query.validado === 'true' ? true : req.query.validado === 'false' ? false : undefined,
            search: req.query.search,
        };

        const result = await companiesService.getCompanies(filters, page, limit);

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
 * /admin/empresas/{id}:
 *   get:
 *     summary: Obtener empresa por ID
 *     tags: [Empresas]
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
 *         description: Datos de la empresa
 *       404:
 *         description: Empresa no encontrada
 */
const getCompanyById = async (req, res, next) => {
    try {
        const company = await companiesService.getCompanyById(req.params.id);

        if (!company) {
            return res.status(404).json({
                success: false,
                error: 'Empresa no encontrada',
            });
        }

        res.json({
            success: true,
            data: company,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @swagger
 * /admin/empresas:
 *   post:
 *     summary: Crear nueva empresa
 *     tags: [Empresas]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - razonSocial
 *               - cuit
 *               - rubro
 *               - ubicacion
 *               - parqueId
 *     responses:
 *       201:
 *         description: Empresa creada exitosamente
 *       400:
 *         description: Datos inválidos
 */
const createCompany = async (req, res, next) => {
    try {
        // Validate request body
        const { error, value } = companySchema.validate(req.body);
        if (error) {
            return res.status(400).json({
                success: false,
                error: error.details[0].message,
            });
        }

        const company = await companiesService.createCompany(value);

        logger.info('Company created by admin', {
            userId: req.user.id,
            companyId: company.id
        });

        res.status(201).json({
            success: true,
            data: company,
            message: 'Empresa creada exitosamente',
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @swagger
 * /admin/empresas/{id}:
 *   put:
 *     summary: Actualizar empresa
 *     tags: [Empresas]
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
 *         description: Empresa actualizada exitosamente
 *       404:
 *         description: Empresa no encontrada
 */
const updateCompany = async (req, res, next) => {
    try {
        // Store original data for audit log
        const originalData = await companiesService.getCompanyById(req.params.id);
        if (originalData) {
            req.originalData = originalData;
        }

        const company = await companiesService.updateCompany(req.params.id, req.body);

        logger.info('Company updated by admin', {
            userId: req.user.id,
            companyId: req.params.id
        });

        res.json({
            success: true,
            data: company,
            message: 'Empresa actualizada exitosamente',
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @swagger
 * /admin/empresas/{id}:
 *   delete:
 *     summary: Eliminar empresa (soft delete)
 *     tags: [Empresas]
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
 *         description: Empresa eliminada exitosamente
 *       404:
 *         description: Empresa no encontrada
 */
const deleteCompany = async (req, res, next) => {
    try {
        // Store original data for audit log
        const originalData = await companiesService.getCompanyById(req.params.id);
        if (originalData) {
            req.originalData = originalData;
        }

        const result = await companiesService.deleteCompany(req.params.id);

        logger.info('Company deleted by admin', {
            userId: req.user.id,
            companyId: req.params.id
        });

        res.json({
            success: true,
            message: 'Empresa eliminada exitosamente',
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @swagger
 * /admin/empresas/{id}/validate:
 *   put:
 *     summary: Validar/aprobar empresa
 *     tags: [Empresas]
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
 *               validado:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Estado de validación actualizado
 */
const validateCompany = async (req, res, next) => {
    try {
        const { validado } = req.body;
        const company = await companiesService.validateCompany(req.params.id, validado);

        logger.info('Company validation updated by admin', {
            userId: req.user.id,
            companyId: req.params.id,
            validado
        });

        res.json({
            success: true,
            data: company,
            message: `Empresa ${validado ? 'validada' : 'invalidada'} exitosamente`,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getCompanies,
    getCompanyById,
    createCompany,
    updateCompany,
    deleteCompany,
    validateCompany,
};
