const express = require('express');
const router = express.Router();

// Import middlewares
const adminAuth = require('../middlewares/adminAuth');
const { auditLogger } = require('../middlewares/auditLogger');

// Import controllers
const dashboardController = require('../controllers/adminDashboardController');
const companiesController = require('../controllers/adminCompaniesController');
const usersController = require('../controllers/adminUsersController');
const newsController = require('../controllers/adminNewsController');
const servicesController = require('../controllers/adminServicesController');

// Apply admin authentication to all routes
router.use(adminAuth);

// ========== DASHBOARD ROUTES ==========
/**
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: Estadísticas y métricas del panel de administración
 */
router.get('/dashboard', dashboardController.getDashboardStats);
router.get('/dashboard/map', dashboardController.getCompaniesForMap);

// ========== COMPANIES ROUTES ==========
/**
 * @swagger
 * tags:
 *   name: Empresas
 *   description: Gestión de empresas del parque industrial
 */
router.get('/empresas', companiesController.getCompanies);
router.get('/empresas/:id', companiesController.getCompanyById);
router.post(
    '/empresas',
    auditLogger('CREATE', 'empresa'),
    companiesController.createCompany
);
router.put(
    '/empresas/:id',
    auditLogger('UPDATE', 'empresa'),
    companiesController.updateCompany
);
router.delete(
    '/empresas/:id',
    auditLogger('DELETE', 'empresa'),
    companiesController.deleteCompany
);
router.put(
    '/empresas/:id/validate',
    auditLogger('APPROVE', 'empresa'),
    companiesController.validateCompany
);

// ========== USERS ROUTES ==========
/**
 * @swagger
 * tags:
 *   name: Usuarios
 *   description: Gestión de usuarios del sistema
 */
router.get('/usuarios', usersController.getUsers);
router.get('/usuarios/:id', usersController.getUserById);
router.post(
    '/usuarios',
    auditLogger('CREATE', 'usuario'),
    usersController.createUser
);
router.put(
    '/usuarios/:id',
    auditLogger('UPDATE', 'usuario'),
    usersController.updateUser
);
router.delete(
    '/usuarios/:id',
    auditLogger('DELETE', 'usuario'),
    usersController.deleteUser
);
router.post(
    '/usuarios/:id/reset-password',
    auditLogger('UPDATE', 'usuario'),
    usersController.resetPassword
);
router.put(
    '/usuarios/:id/assign-role',
    auditLogger('UPDATE', 'usuario'),
    usersController.assignRole
);

// ========== NEWS ROUTES ==========
/**
 * @swagger
 * tags:
 *   name: Noticias
 *   description: Gestión y validación de noticias/proyectos
 */
router.get('/noticias', newsController.getNews);
router.get('/noticias/:id', newsController.getNewsById);
router.post(
    '/noticias',
    auditLogger('CREATE', 'noticia'),
    newsController.createNews
);
router.put(
    '/noticias/:id',
    auditLogger('UPDATE', 'noticia'),
    newsController.updateNews
);
router.delete(
    '/noticias/:id',
    auditLogger('DELETE', 'noticia'),
    newsController.deleteNews
);
router.put(
    '/noticias/:id/status',
    auditLogger('APPROVE', 'noticia'),
    newsController.changeStatus
);

// ========== SERVICES ROUTES ==========
/**
 * @swagger
 * tags:
 *   name: Servicios
 *   description: Gestión de servicios e incentivos
 */
router.get('/servicios', servicesController.getServices);
router.get('/servicios/:id', servicesController.getServiceById);
router.post(
    '/servicios',
    auditLogger('CREATE', 'servicio'),
    servicesController.createService
);
router.put(
    '/servicios/:id',
    auditLogger('UPDATE', 'servicio'),
    servicesController.updateService
);
router.delete(
    '/servicios/:id',
    auditLogger('DELETE', 'servicio'),
    servicesController.deleteService
);
router.put(
    '/servicios/:id/toggle',
    auditLogger('UPDATE', 'servicio'),
    servicesController.toggleAvailability
);

module.exports = router;
