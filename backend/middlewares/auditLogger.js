const { query } = require('../config/database');
const logger = require('../config/logger');

/**
 * Middleware to log admin actions to audit_log table
 * Captures CREATE, UPDATE, DELETE operations
 */
const auditLogger = (action, entityType) => {
    return async (req, res, next) => {
        // Store original methods
        const originalJson = res.json;
        const originalSend = res.send;

        // Override res.json to capture response
        res.json = function (data) {
            // Only log successful operations (2xx status codes)
            if (res.statusCode >= 200 && res.statusCode < 300) {
                logAuditEntry(req, action, entityType, data).catch(err => {
                    logger.error('Failed to write audit log', { error: err.message });
                });
            }
            return originalJson.call(this, data);
        };

        // Override res.send to capture response
        res.send = function (data) {
            if (res.statusCode >= 200 && res.statusCode < 300) {
                logAuditEntry(req, action, entityType, data).catch(err => {
                    logger.error('Failed to write audit log', { error: err.message });
                });
            }
            return originalSend.call(this, data);
        };

        next();
    };
};

/**
 * Helper function to write audit log entry
 */
const logAuditEntry = async (req, action, entityType, responseData) => {
    try {
        const userId = req.user?.id || null;
        const entityId = req.params?.id || responseData?.id || null;
        const ipAddress = req.ip || req.connection.remoteAddress;
        const userAgent = req.headers['user-agent'];

        // Prepare changes object based on action
        let changes = {};

        if (action === 'CREATE') {
            changes = { after: req.body };
        } else if (action === 'UPDATE') {
            changes = {
                before: req.originalData || {},
                after: req.body
            };
        } else if (action === 'DELETE') {
            changes = { before: req.originalData || {} };
        }

        const sql = `
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes, ip_address, user_agent)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id
    `;

        const values = [
            userId,
            action,
            entityType,
            entityId,
            JSON.stringify(changes),
            ipAddress,
            userAgent,
        ];

        await query(sql, values);

        logger.info('Audit log entry created', {
            userId,
            action,
            entityType,
            entityId,
        });
    } catch (error) {
        // Don't throw error - audit logging should not break the main flow
        logger.error('Error creating audit log entry', { error: error.message });
    }
};

/**
 * Manual audit logging function for custom scenarios
 */
const logManualAudit = async (userId, action, entityType, entityId, changes, req) => {
    try {
        const ipAddress = req?.ip || null;
        const userAgent = req?.headers?.['user-agent'] || null;

        const sql = `
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes, ip_address, user_agent)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id
    `;

        const values = [
            userId,
            action,
            entityType,
            entityId,
            JSON.stringify(changes),
            ipAddress,
            userAgent,
        ];

        await query(sql, values);
    } catch (error) {
        logger.error('Error in manual audit logging', { error: error.message });
    }
};

module.exports = {
    auditLogger,
    logManualAudit,
};
