const usersService = require('../services/usersService');
const logger = require('../config/logger');
const Joi = require('joi');

// Validation schemas
const userSchema = Joi.object({
    nombre: Joi.string().required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(8).required(),
    rol: Joi.string().valid('admin', 'empresa', 'visitante').optional(),
    empresaId: Joi.number().integer().optional().allow(null),
});

const updateUserSchema = Joi.object({
    nombre: Joi.string().optional(),
    email: Joi.string().email().optional(),
    password: Joi.string().min(8).optional(),
    rol: Joi.string().valid('admin', 'empresa', 'visitante').optional(),
    empresaId: Joi.number().integer().optional().allow(null),
});

/**
 * @swagger
 * /admin/usuarios:
 *   get:
 *     summary: Obtener lista de usuarios
 *     tags: [Usuarios]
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
 *         name: rol
 *         schema:
 *           type: string
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Lista de usuarios
 */
const getUsers = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;

        const filters = {
            rol: req.query.rol,
            empresaId: req.query.empresaId,
            search: req.query.search,
        };

        const result = await usersService.getUsers(page, limit, filters);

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
 * /admin/usuarios/{id}:
 *   get:
 *     summary: Obtener usuario por ID
 *     tags: [Usuarios]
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
 *         description: Datos del usuario
 *       404:
 *         description: Usuario no encontrado
 */
const getUserById = async (req, res, next) => {
    try {
        const user = await usersService.getUserById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'Usuario no encontrado',
            });
        }

        res.json({
            success: true,
            data: user,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @swagger
 * /admin/usuarios:
 *   post:
 *     summary: Crear nuevo usuario
 *     tags: [Usuarios]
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
 *               - email
 *               - password
 *     responses:
 *       201:
 *         description: Usuario creado exitosamente
 */
const createUser = async (req, res, next) => {
    try {
        const { error, value } = userSchema.validate(req.body);
        if (error) {
            return res.status(400).json({
                success: false,
                error: error.details[0].message,
            });
        }

        const user = await usersService.createUser(value);

        logger.info('User created by admin', {
            userId: req.user.id,
            newUserId: user.id
        });

        res.status(201).json({
            success: true,
            data: user,
            message: 'Usuario creado exitosamente',
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @swagger
 * /admin/usuarios/{id}:
 *   put:
 *     summary: Actualizar usuario
 *     tags: [Usuarios]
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
 *         description: Usuario actualizado exitosamente
 */
const updateUser = async (req, res, next) => {
    try {
        const { error, value } = updateUserSchema.validate(req.body);
        if (error) {
            return res.status(400).json({
                success: false,
                error: error.details[0].message,
            });
        }

        const user = await usersService.updateUser(req.params.id, value);

        logger.info('User updated by admin', {
            userId: req.user.id,
            updatedUserId: req.params.id
        });

        res.json({
            success: true,
            data: user,
            message: 'Usuario actualizado exitosamente',
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @swagger
 * /admin/usuarios/{id}:
 *   delete:
 *     summary: Eliminar usuario
 *     tags: [Usuarios]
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
 *         description: Usuario eliminado exitosamente
 */
const deleteUser = async (req, res, next) => {
    try {
        const result = await usersService.deleteUser(req.params.id);

        logger.info('User deleted by admin', {
            userId: req.user.id,
            deletedUserId: req.params.id
        });

        res.json({
            success: true,
            message: 'Usuario eliminado exitosamente',
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @swagger
 * /admin/usuarios/{id}/reset-password:
 *   post:
 *     summary: Resetear contraseña de usuario
 *     tags: [Usuarios]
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
 *               newPassword:
 *                 type: string
 *                 minLength: 8
 *     responses:
 *       200:
 *         description: Contraseña actualizada exitosamente
 */
const resetPassword = async (req, res, next) => {
    try {
        const { newPassword } = req.body;

        if (!newPassword || newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                error: 'La contraseña debe tener al menos 8 caracteres',
            });
        }

        const result = await usersService.resetPassword(req.params.id, newPassword);

        logger.info('Password reset by admin', {
            userId: req.user.id,
            targetUserId: req.params.id
        });

        res.json({
            success: true,
            message: result.message,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @swagger
 * /admin/usuarios/{id}/assign-role:
 *   put:
 *     summary: Asignar rol a usuario
 *     tags: [Usuarios]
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
 *               rol:
 *                 type: string
 *                 enum: [admin, empresa, visitante]
 *     responses:
 *       200:
 *         description: Rol asignado exitosamente
 */
const assignRole = async (req, res, next) => {
    try {
        const { rol } = req.body;
        const user = await usersService.assignRole(req.params.id, rol);

        logger.info('Role assigned by admin', {
            userId: req.user.id,
            targetUserId: req.params.id,
            rol
        });

        res.json({
            success: true,
            data: user,
            message: 'Rol asignado exitosamente',
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
    resetPassword,
    assignRole,
};
