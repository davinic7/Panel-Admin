import React, { useState, useEffect } from 'react';
import {
    Box,
    Grid,
    Card,
    CardContent,
    Typography,
    CircularProgress,
    Alert,
} from '@mui/material';
import {
    Business,
    People,
    TrendingUp,
    Notifications,
} from '@mui/icons-material';
import { Bar, Pie, Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    PointElement,
    LineElement,
} from 'chart.js';
import { getDashboardStats, getCompaniesForMap } from '../services/api';

// Register Chart.js components
ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    PointElement,
    LineElement
);

// Stats Card Component
const StatsCard = ({ title, value, icon: Icon, color }) => (
    <Card>
        <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                    <Typography color="textSecondary" gutterBottom variant="body2">
                        {title}
                    </Typography>
                    <Typography variant="h4" component="div" sx={{ fontWeight: 700 }}>
                        {value}
                    </Typography>
                </Box>
                <Box
                    sx={{
                        bgcolor: `${color}.light`,
                        borderRadius: 2,
                        p: 1.5,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <Icon sx={{ fontSize: 32, color: `${color}.main` }} />
                </Box>
            </Box>
        </CardContent>
    </Card>
);

export default function Dashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const response = await getDashboardStats();
            setStats(response.data.data);
            setError(null);
        } catch (err) {
            setError('Error al cargar las estadísticas del dashboard');
            console.error('Dashboard error:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return <Alert severity="error">{error}</Alert>;
    }

    // Prepare chart data
    const sectorChartData = {
        labels: stats?.sectorDistribution?.map((s) => s.rubro) || [],
        datasets: [
            {
                label: 'Empresas por Sector',
                data: stats?.sectorDistribution?.map((s) => s.count) || [],
                backgroundColor: [
                    'rgba(255, 99, 132, 0.6)',
                    'rgba(54, 162, 235, 0.6)',
                    'rgba(255, 206, 86, 0.6)',
                    'rgba(75, 192, 192, 0.6)',
                    'rgba(153, 102, 255, 0.6)',
                    'rgba(255, 159, 64, 0.6)',
                ],
                borderColor: [
                    'rgba(255, 99, 132, 1)',
                    'rgba(54, 162, 235, 1)',
                    'rgba(255, 206, 86, 1)',
                    'rgba(75, 192, 192, 1)',
                    'rgba(153, 102, 255, 1)',
                    'rgba(255, 159, 64, 1)',
                ],
                borderWidth: 1,
            },
        ],
    };

    const employeeChartData = {
        labels: ['Masculino', 'Femenino'],
        datasets: [
            {
                label: 'Empleados',
                data: [stats?.employees?.totalMale || 0, stats?.employees?.totalFemale || 0],
                backgroundColor: ['rgba(54, 162, 235, 0.6)', 'rgba(255, 99, 132, 0.6)'],
                borderColor: ['rgba(54, 162, 235, 1)', 'rgba(255, 99, 132, 1)'],
                borderWidth: 1,
            },
        ],
    };

    const exportImportData = {
        labels: ['Solo Exporta', 'Solo Importa', 'Ambos'],
        datasets: [
            {
                label: 'Empresas',
                data: [
                    (stats?.exportImport?.exporters || 0) - (stats?.exportImport?.both || 0),
                    (stats?.exportImport?.importers || 0) - (stats?.exportImport?.both || 0),
                    stats?.exportImport?.both || 0,
                ],
                backgroundColor: [
                    'rgba(75, 192, 192, 0.6)',
                    'rgba(255, 159, 64, 0.6)',
                    'rgba(153, 102, 255, 0.6)',
                ],
            },
        ],
    };

    return (
        <Box>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 700, mb: 3 }}>
                Dashboard
            </Typography>

            {/* Stats Cards */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} sm={6} md={3}>
                    <StatsCard
                        title="Total Empresas"
                        value={stats?.totalCompanies || 0}
                        icon={Business}
                        color="primary"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatsCard
                        title="Total Empleados"
                        value={stats?.employees?.total || 0}
                        icon={People}
                        color="success"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatsCard
                        title="Empresas Exportadoras"
                        value={stats?.exportImport?.exporters || 0}
                        icon={TrendingUp}
                        color="info"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatsCard
                        title="Pendientes de Aprobación"
                        value={stats?.pendingApprovals?.total || 0}
                        icon={Notifications}
                        color="warning"
                    />
                </Grid>
            </Grid>

            {/* Charts */}
            <Grid container spacing={3}>
                {/* Sector Distribution */}
                <Grid item xs={12} md={6}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                                Distribución por Sector
                            </Typography>
                            <Box sx={{ height: 300 }}>
                                <Bar
                                    data={sectorChartData}
                                    options={{
                                        responsive: true,
                                        maintainAspectRatio: false,
                                        plugins: {
                                            legend: {
                                                display: false,
                                            },
                                        },
                                    }}
                                />
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Employee Distribution */}
                <Grid item xs={12} md={6}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                                Distribución de Empleados
                            </Typography>
                            <Box sx={{ height: 300, display: 'flex', justifyContent: 'center' }}>
                                <Pie
                                    data={employeeChartData}
                                    options={{
                                        responsive: true,
                                        maintainAspectRatio: false,
                                    }}
                                />
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Export/Import */}
                <Grid item xs={12} md={6}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                                Exportación / Importación
                            </Typography>
                            <Box sx={{ height: 300, display: 'flex', justifyContent: 'center' }}>
                                <Pie
                                    data={exportImportData}
                                    options={{
                                        responsive: true,
                                        maintainAspectRatio: false,
                                    }}
                                />
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Consumption Stats */}
                <Grid item xs={12} md={6}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                                Consumo Agregado
                            </Typography>
                            <Box sx={{ mt: 2 }}>
                                <Typography variant="body2" color="textSecondary">
                                    Energía Total
                                </Typography>
                                <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
                                    {(stats?.consumption?.totalEnergy || 0).toLocaleString()} kWh
                                </Typography>
                                <Typography variant="body2" color="textSecondary">
                                    Agua Total
                                </Typography>
                                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                                    {(stats?.consumption?.totalWater || 0).toLocaleString()} m³
                                </Typography>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
}
