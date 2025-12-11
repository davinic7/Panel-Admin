import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Paper,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Chip,
    Stack,
    Alert,
    CircularProgress
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    CheckCircle as CheckCircleIcon,
    Cancel as CancelIcon,
    CloudUpload as CloudUploadIcon
} from '@mui/icons-material';
import { getNews, createNews, updateNews, deleteNews, changeNewsStatus } from '../services/api';

export default function News() {
    const [news, setNews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [openDialog, setOpenDialog] = useState(false);
    const [currentNews, setCurrentNews] = useState(null);
    const [formData, setFormData] = useState({
        titulo: '',
        descripcion: '',
        imagen: null
    });
    const [imagePreview, setImagePreview] = useState(null);

    useEffect(() => {
        fetchNews();
    }, []);

    const fetchNews = async () => {
        try {
            setLoading(true);
            const response = await getNews();
            // Handle different response structures
            const newsData = response.data.data || response.data;
            setNews(Array.isArray(newsData) ? newsData : []);
        } catch (err) {
            console.error('Error fetching news:', err);
            setError('Error al cargar las noticias');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenDialog = (newsItem = null) => {
        if (newsItem) {
            setCurrentNews(newsItem);
            setFormData({
                titulo: newsItem.titulo,
                descripcion: newsItem.descripcion,
                imagen: null
            });
            setImagePreview(newsItem.imagenUrl ? `http://localhost:3001${newsItem.imagenUrl}` : null);
        } else {
            setCurrentNews(null);
            setFormData({
                titulo: '',
                descripcion: '',
                imagen: null
            });
            setImagePreview(null);
        }
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setCurrentNews(null);
        setFormData({ titulo: '', descripcion: '', imagen: null });
        setImagePreview(null);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData(prev => ({ ...prev, imagen: file }));
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async () => {
        try {
            const data = new FormData();
            data.append('titulo', formData.titulo);
            data.append('descripcion', formData.descripcion);
            if (formData.imagen) {
                data.append('imagen', formData.imagen);
            }

            if (currentNews) {
                await updateNews(currentNews.id, data);
            } else {
                await createNews(data);
            }
            fetchNews();
            handleCloseDialog();
        } catch (err) {
            console.error('Error saving news:', err);
            setError('Error al guardar la noticia');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('¿Está seguro de eliminar esta noticia?')) {
            try {
                await deleteNews(id);
                fetchNews();
            } catch (err) {
                console.error('Error deleting news:', err);
                setError('Error al eliminar la noticia');
            }
        }
    };

    const handleStatusChange = async (id, status) => {
        try {
            // Note: API might need adjustment for different status actions
            await changeNewsStatus(id, status);
            fetchNews();
        } catch (err) {
            console.error('Error changing status:', err);
            setError('Error al cambiar el estado de la noticia');
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'validado': return 'success';
            case 'pendiente': return 'warning';
            case 'rechazado': return 'error';
            default: return 'default';
        }
    };

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}><CircularProgress /></Box>;

    return (
        <Box>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4" fontWeight={700}>
                    Gestión de Noticias
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenDialog()}
                >
                    Nueva Noticia
                </Button>
            </Stack>

            {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Imagen</TableCell>
                            <TableCell>Título</TableCell>
                            <TableCell>Fecha</TableCell>
                            <TableCell>Estado</TableCell>
                            <TableCell align="right">Acciones</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {news.map((item) => (
                            <TableRow key={item.id}>
                                <TableCell>
                                    {item.imagenUrl ? (
                                        <Box
                                            component="img"
                                            src={`http://localhost:3001${item.imagenUrl}`}
                                            alt={item.titulo}
                                            sx={{ width: 50, height: 50, objectFit: 'cover', borderRadius: 1 }}
                                        />
                                    ) : (
                                        <Box sx={{ width: 50, height: 50, bgcolor: 'grey.200', borderRadius: 1 }} />
                                    )}
                                </TableCell>
                                <TableCell>{item.titulo}</TableCell>
                                <TableCell>{new Date(item.fecha).toLocaleDateString()}</TableCell>
                                <TableCell>
                                    <Chip
                                        label={item.estado}
                                        color={getStatusColor(item.estado)}
                                        size="small"
                                    />
                                </TableCell>
                                <TableCell align="right">
                                    <IconButton onClick={() => handleOpenDialog(item)} color="primary">
                                        <EditIcon />
                                    </IconButton>
                                    <IconButton onClick={() => handleDelete(item.id)} color="error">
                                        <DeleteIcon />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                        {news.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={5} align="center">
                                    No hay noticias registradas
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
                <DialogTitle>{currentNews ? 'Editar Noticia' : 'Nueva Noticia'}</DialogTitle>
                <DialogContent>
                    <Stack spacing={2} sx={{ mt: 1 }}>
                        <TextField
                            name="titulo"
                            label="Título"
                            fullWidth
                            value={formData.titulo}
                            onChange={handleInputChange}
                        />
                        <TextField
                            name="descripcion"
                            label="Descripción"
                            fullWidth
                            multiline
                            rows={4}
                            value={formData.descripcion}
                            onChange={handleInputChange}
                        />

                        <Box>
                            <input
                                accept="image/*"
                                style={{ display: 'none' }}
                                id="raised-button-file"
                                type="file"
                                onChange={handleFileChange}
                            />
                            <label htmlFor="raised-button-file">
                                <Button variant="outlined" component="span" startIcon={<CloudUploadIcon />}>
                                    Subir Imagen
                                </Button>
                            </label>
                            {imagePreview && (
                                <Box sx={{ mt: 2, textAlign: 'center' }}>
                                    <img
                                        src={imagePreview}
                                        alt="Vista previa"
                                        style={{ maxWidth: '100%', maxHeight: 200, borderRadius: 4 }}
                                    />
                                </Box>
                            )}
                        </Box>
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>Cancelar</Button>
                    <Button onClick={handleSubmit} variant="contained">Guardar</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
