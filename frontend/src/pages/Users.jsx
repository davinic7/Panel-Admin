import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

export default function Users() {
    return (
        <Box>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
                Gestión de Usuarios
            </Typography>
            <Paper sx={{ p: 3, mt: 2 }}>
                <Typography variant="body1" color="textSecondary">
                    Interfaz de gestión de usuarios en desarrollo...
                </Typography>
            </Paper>
        </Box>
    );
}
