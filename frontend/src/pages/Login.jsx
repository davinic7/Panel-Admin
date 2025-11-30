import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Card,
    CardContent,
    TextField,
    Button,
    Typography,
    Alert,
    Container,
} from '@mui/material';
import { LockOutlined } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { login } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // TODO: Replace with actual authentication API call
            // For now, this is a placeholder
            // In production, this should call the authentication system API

            // Simulated login - replace with actual API call
            if (email && password) {
                // Mock successful login
                const mockToken = 'mock-jwt-token';
                const mockUser = {
                    id: 1,
                    nombre: 'Administrador',
                    email: email,
                    rol: 'admin',
                };

                login(mockToken, mockUser);
                navigate('/dashboard');
            } else {
                setError('Por favor complete todos los campos');
            }
        } catch (err) {
            setError('Error al iniciar sesión. Verifique sus credenciales.');
            console.error('Login error:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            }}
        >
            <Container maxWidth="sm">
                <Card sx={{ boxShadow: 3 }}>
                    <CardContent sx={{ p: 4 }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
                            <Box
                                sx={{
                                    bgcolor: 'primary.main',
                                    borderRadius: '50%',
                                    p: 2,
                                    mb: 2,
                                }}
                            >
                                <LockOutlined sx={{ fontSize: 40, color: 'white' }} />
                            </Box>
                            <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 700 }}>
                                Panel Admin
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                                Parque Industrial de Catamarca
                            </Typography>
                        </Box>

                        {error && (
                            <Alert severity="error" sx={{ mb: 2 }}>
                                {error}
                            </Alert>
                        )}

                        <form onSubmit={handleSubmit}>
                            <TextField
                                fullWidth
                                label="Email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                margin="normal"
                                required
                                autoFocus
                            />
                            <TextField
                                fullWidth
                                label="Contraseña"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                margin="normal"
                                required
                            />
                            <Button
                                type="submit"
                                fullWidth
                                variant="contained"
                                size="large"
                                disabled={loading}
                                sx={{ mt: 3, mb: 2, py: 1.5 }}
                            >
                                {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
                            </Button>
                        </form>

                        <Typography variant="caption" color="textSecondary" sx={{ display: 'block', textAlign: 'center', mt: 2 }}>
                            Solo usuarios con rol de administrador pueden acceder
                        </Typography>
                    </CardContent>
                </Card>
            </Container>
        </Box>
    );
}
