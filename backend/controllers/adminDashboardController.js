const dashboardService = require('../services/dashboardService');
const logger = require('../config/logger');

/**
 * @swagger
 * /admin/dashboard:
 *   get:
 *     summary: Obtener estadísticas del dashboard
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Estadísticas del dashboard
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalCompanies:
 *                   type: integer
 *                 sectorDistribution:
 *                   type: array
 *                 employees:
 *                   type: object
 *                 consumption:
 *                   type: object
 *                 exportImport:
 *                   type: object
 *                 recentActivity:
 *                   type: array
 *                 pendingApprovals:
 *                   type: object
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
const getDashboardStats = async (req, res, next) => {
    try {
        const stats = await dashboardService.getDashboardStats();

        logger.info('Dashboard stats retrieved', { userId: req.user.id });

        res.json({
            success: true,
            data: stats,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @swagger
 * /admin/dashboard/map:
 *   get:
 *     summary: Obtener datos geográficos de empresas para el mapa
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Datos geográficos de empresas
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
const getCompaniesForMap = async (req, res, next) => {
    try {
        const companies = await dashboardService.getCompaniesForMap();

        res.json({
            success: true,
            data: companies,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getDashboardStats,
    getCompaniesForMap,
};
