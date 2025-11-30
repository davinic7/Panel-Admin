const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Panel Admin - Parque Industrial Catamarca API',
            version: '1.0.0',
            description: 'API REST para la gestión administrativa del Portal del Parque Industrial de Catamarca',
            contact: {
                name: 'Ministerio de Catamarca',
                email: 'admin@parqueindustrial.cat.gov.ar',
            },
        },
        servers: [
            {
                url: 'http://localhost:5000',
                description: 'Servidor de desarrollo',
            },
            {
                url: 'https://api.parqueindustrial.cat.gov.ar',
                description: 'Servidor de producción',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                    description: 'Token JWT obtenido del sistema de autenticación',
                },
            },
            responses: {
                UnauthorizedError: {
                    description: 'Token de acceso faltante o inválido',
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    error: { type: 'string', example: 'Token no proporcionado' },
                                },
                            },
                        },
                    },
                },
                ForbiddenError: {
                    description: 'Acceso denegado - Se requiere rol de administrador',
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    error: { type: 'string', example: 'Acceso denegado. Se requiere rol de administrador.' },
                                },
                            },
                        },
                    },
                },
            },
        },
        security: [
            {
                bearerAuth: [],
            },
        ],
    },
    apis: ['./routes/*.js', './controllers/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
