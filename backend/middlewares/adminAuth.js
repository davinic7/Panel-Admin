const jwt = require('jsonwebtoken');
const logger = require('../config/logger');

/**
 * Middleware to verify JWT token and check for admin role
 * Protects admin routes from unauthorized access
 */
const adminAuth = async (req, res, next) => {
    try {
        // Get token from Authorization header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            logger.warn('Admin access attempt without token', {
                ip: req.ip,
                path: req.path,
            });
            return res.status(401).json({ error: 'Token no proporcionado' });
        }

        const token = authHeader.substring(7); // Remove 'Bearer ' prefix

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Check if user has admin role
        if (decoded.rol !== 'admin') {
            logger.warn('Non-admin user attempted to access admin route', {
                userId: decoded.id,
                role: decoded.rol,
                ip: req.ip,
                path: req.path,
            });
            return res.status(403).json({
                error: 'Acceso denegado. Se requiere rol de administrador.'
            });
        }

        // Attach user info to request object for use in controllers
        req.user = {
            id: decoded.id,
            email: decoded.email,
            rol: decoded.rol,
        };

        logger.info('Admin authenticated successfully', {
            userId: decoded.id,
            path: req.path,
        });

        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            logger.error('Invalid JWT token', { error: error.message });
            return res.status(401).json({ error: 'Token inválido' });
        }

        if (error.name === 'TokenExpiredError') {
            logger.error('Expired JWT token', { error: error.message });
            return res.status(401).json({ error: 'Token expirado' });
        }

        logger.error('Admin authentication error', { error: error.message });
        return res.status(500).json({ error: 'Error de autenticación' });
    }
};

module.exports = adminAuth;
