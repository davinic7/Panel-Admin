import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Button,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TablePagination,
    Chip,
    IconButton,
    TextField,
    InputAdornment,
    CircularProgress,
} from '@mui/material';
import {
    Add,
    Edit,
    Delete,
    Search,
    CheckCircle,
    Cancel,
} from '@mui/icons-material';
import { getCompanies } from '../services/api';

export default function Companies() {
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [totalCompanies, setTotalCompanies] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchCompanies();
    }, [page, rowsPerPage]);

    const fetchCompanies = async () => {
        try {
            setLoading(true);
            const response = await getCompanies({
                page: page + 1,
                limit: rowsPerPage,
                search: searchTerm,
            });
            setCompanies(response.data.data);
            setTotalCompanies(response.data.pagination.total);
        } catch (error) {
            console.error('Error fetching companies:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleSearch = () => {
        setPage(0);
        fetchCompanies();
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    Gestión de Empresas
                </Typography>
                <Button variant="contained" startIcon={<Add />}>
                    Nueva Empresa
                </Button>
            </Box>

            <Paper sx={{ mb: 2, p: 2 }}>
                <TextField
                    fullWidth
                    placeholder="Buscar por razón social o CUIT..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <Search />
                            </InputAdornment>
                        ),
                    }}
                />
            </Paper>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Razón Social</TableCell>
                            <TableCell>CUIT</TableCell>
                            <TableCell>Rubro</TableCell>
                            <TableCell>Ubicación</TableCell>
                            <TableCell>Empleados</TableCell>
                            <TableCell>Estado</TableCell>
                            <TableCell align="right">Acciones</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={7} align="center">
                                    <CircularProgress />
                                </TableCell>
                            </TableRow>
                        ) : companies.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} align="center">
                                    No se encontraron empresas
                                </TableCell>
                            </TableRow>
                        ) : (
                            companies.map((company) => (
                                <TableRow key={company.id}>
                                    <TableCell>{company.razonSocial}</TableCell>
                                    <TableCell>{company.cuit}</TableCell>
                                    <TableCell>{company.rubro}</TableCell>
                                    <TableCell>{company.ubicacion}</TableCell>
                                    <TableCell>{company.dotacionTotal}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={company.validado ? 'Validado' : 'Pendiente'}
                                            color={company.validado ? 'success' : 'warning'}
                                            size="small"
                                            icon={company.validado ? <CheckCircle /> : <Cancel />}
                                        />
                                    </TableCell>
                                    <TableCell align="right">
                                        <IconButton size="small" color="primary">
                                            <Edit />
                                        </IconButton>
                                        <IconButton size="small" color="error">
                                            <Delete />
                                        </IconButton>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
                <TablePagination
                    component="div"
                    count={totalCompanies}
                    page={page}
                    onPageChange={handleChangePage}
                    rowsPerPage={rowsPerPage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                    labelRowsPerPage="Filas por página:"
                />
            </TableContainer>
        </Box>
    );
}
