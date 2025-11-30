import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

export default function News() {
    return (
        <Box>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
                Gestión de Noticias
            </Typography>
            <Paper sx={{ p: 3, mt: 2 }}>
                <Typography variant="body1" color="textSecondary">
                    Interfaz de validación de noticias en desarrollo...
                </Typography>
            </Paper>
        </Box>
    );
}
