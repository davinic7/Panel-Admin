const { query } = require('../config/database');
const logger = require('../config/logger');

/**
 * Dashboard Service
 * Provides aggregated statistics and metrics for the admin dashboard
 */
class DashboardService {
    /**
     * Get comprehensive dashboard statistics
     */
    async getDashboardStats() {
        try {
            const stats = await Promise.all([
                this.getTotalCompanies(),
                this.getCompanyDistributionBySector(),
                this.getEmployeeStats(),
                this.getConsumptionStats(),
                this.getExportImportStats(),
                this.getRecentActivity(),
                this.getPendingApprovals(),
            ]);

            return {
                totalCompanies: stats[0],
                sectorDistribution: stats[1],
                employees: stats[2],
                consumption: stats[3],
                exportImport: stats[4],
                recentActivity: stats[5],
                pendingApprovals: stats[6],
            };
        } catch (error) {
            logger.error('Error fetching dashboard stats', { error: error.message });
            throw error;
        }
    }

    /**
     * Get total number of registered companies
     */
    async getTotalCompanies() {
        const sql = 'SELECT COUNT(*) as total FROM empresa WHERE activo = true';
        const result = await query(sql);
        return parseInt(result.rows[0].total);
    }

    /**
     * Get company distribution by sector/rubro
     */
    async getCompanyDistributionBySector() {
        const sql = `
      SELECT 
        rubro,
        COUNT(*) as count
      FROM empresa
      WHERE activo = true
      GROUP BY rubro
      ORDER BY count DESC
    `;
        const result = await query(sql);
        return result.rows;
    }

    /**
     * Get employee statistics (total and by gender)
     */
    async getEmployeeStats() {
        const sql = `
      SELECT 
        SUM(dotacion_masculina) as total_male,
        SUM(dotacion_femenina) as total_female,
        SUM(dotacion_masculina + dotacion_femenina) as total
      FROM empresa
      WHERE activo = true
    `;
        const result = await query(sql);
        return {
            totalMale: parseInt(result.rows[0].total_male) || 0,
            totalFemale: parseInt(result.rows[0].total_female) || 0,
            total: parseInt(result.rows[0].total) || 0,
        };
    }

    /**
     * Get consumption statistics (energy and water)
     */
    async getConsumptionStats() {
        const sql = `
      SELECT 
        SUM(consumo_energia_kwh) as total_energy,
        SUM(consumo_agua_m3) as total_water,
        AVG(consumo_energia_kwh) as avg_energy,
        AVG(consumo_agua_m3) as avg_water
      FROM empresa
      WHERE activo = true
    `;
        const result = await query(sql);
        return {
            totalEnergy: parseFloat(result.rows[0].total_energy) || 0,
            totalWater: parseFloat(result.rows[0].total_water) || 0,
            avgEnergy: parseFloat(result.rows[0].avg_energy) || 0,
            avgWater: parseFloat(result.rows[0].avg_water) || 0,
        };
    }

    /**
     * Get export/import statistics
     */
    async getExportImportStats() {
        const sql = `
      SELECT 
        COUNT(CASE WHEN exporta = true THEN 1 END) as exporters,
        COUNT(CASE WHEN importa = true THEN 1 END) as importers,
        COUNT(CASE WHEN exporta = true AND importa = true THEN 1 END) as both
      FROM empresa
      WHERE activo = true
    `;
        const result = await query(sql);
        return {
            exporters: parseInt(result.rows[0].exporters) || 0,
            importers: parseInt(result.rows[0].importers) || 0,
            both: parseInt(result.rows[0].both) || 0,
        };
    }

    /**
     * Get recent admin activity from audit log
     */
    async getRecentActivity(limit = 10) {
        const sql = `
      SELECT 
        al.id,
        al.action,
        al.entity_type,
        al.entity_id,
        al.created_at,
        u.nombre as user_name,
        u.email as user_email
      FROM audit_log al
      LEFT JOIN usuario u ON al.user_id = u.id
      ORDER BY al.created_at DESC
      LIMIT $1
    `;
        const result = await query(sql, [limit]);
        return result.rows;
    }

    /**
     * Get pending approvals (news, companies, etc.)
     */
    async getPendingApprovals() {
        const pendingNews = await query(`
      SELECT COUNT(*) as count 
      FROM noticia_proyecto 
      WHERE estado = 'pendiente'
    `);

        const pendingCompanies = await query(`
      SELECT COUNT(*) as count 
      FROM empresa 
      WHERE validado = false AND activo = true
    `);

        return {
            news: parseInt(pendingNews.rows[0].count) || 0,
            companies: parseInt(pendingCompanies.rows[0].count) || 0,
            total: (parseInt(pendingNews.rows[0].count) || 0) + (parseInt(pendingCompanies.rows[0].count) || 0),
        };
    }

    /**
     * Get companies with geographic data for map visualization
     */
    async getCompaniesForMap() {
        const sql = `
      SELECT 
        id,
        razon_social,
        rubro,
        ST_AsGeoJSON(ubicacion_geografica) as location
      FROM empresa
      WHERE activo = true 
        AND ubicacion_geografica IS NOT NULL
    `;
        const result = await query(sql);

        return result.rows.map(row => ({
            id: row.id,
            razonSocial: row.razon_social,
            rubro: row.rubro,
            location: JSON.parse(row.location),
        }));
    }
}

module.exports = new DashboardService();
