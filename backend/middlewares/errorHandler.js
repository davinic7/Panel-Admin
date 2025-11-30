const logger = require('../config/logger');

/**
 * Global error handling middleware
 * Catches and formats all errors in a consistent way
 */
const errorHandler = (err, req, res, next) => {
    // Log the error
    logger.error('Error occurred', {
        error: err.message,
        stack: err.stack,
        path: req.path,
        method: req.method,
        userId: req.user?.id,
    });

    // Default error status and message
    let status = err.status || 500;
    let message = err.message || 'Error interno del servidor';

    // Handle specific error types
    if (err.name === 'ValidationError') {
        status = 400;
        message = 'Error de validación: ' + err.message;
    }

    if (err.code === '23505') { // PostgreSQL unique violation
        status = 409;
        message = 'El registro ya existe';
    }

    if (err.code === '23503') { // PostgreSQL foreign key violation
        status = 400;
        message = 'Referencia inválida a otro registro';
    }

    if (err.code === '23502') { // PostgreSQL not null violation
        status = 400;
        message = 'Faltan campos requeridos';
    }

    // Don't expose internal errors in production
    if (process.env.NODE_ENV === 'production' && status === 500) {
        message = 'Error interno del servidor';
    }

    // Send error response
    res.status(status).json({
        error: message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
};

/**
 * 404 Not Found handler
 */
const notFoundHandler = (req, res) => {
    logger.warn('Route not found', {
        path: req.path,
        method: req.method,
    });

    res.status(404).json({
        error: 'Ruta no encontrada',
        path: req.path,
    });
};

module.exports = {
    errorHandler,
    notFoundHandler,
};
