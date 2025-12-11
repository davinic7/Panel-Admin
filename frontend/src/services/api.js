import axios from 'axios';

// Create axios instance
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1',
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor - Add JWT token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('adminToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor - Handle errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response) {
            // Handle 401 Unauthorized - redirect to login
            if (error.response.status === 401) {
                localStorage.removeItem('adminToken');
                localStorage.removeItem('adminUser');
                window.location.href = '/login';
            }

            // Handle 403 Forbidden
            if (error.response.status === 403) {
                console.error('Access denied - Admin role required');
            }
        }
        return Promise.reject(error);
    }
);

// ========== DASHBOARD API ==========
export const getDashboardStats = () => api.get('/dashboard');
export const getCompaniesForMap = () => api.get('/dashboard/map');

// ========== COMPANIES API ==========
export const getCompanies = (params) => api.get('/empresas', { params });
export const getCompanyById = (id) => api.get(`/empresas/${id}`);
export const createCompany = (data) => api.post('/empresas', data);
export const updateCompany = (id, data) => api.put(`/empresas/${id}`, data);
export const deleteCompany = (id) => api.delete(`/empresas/${id}`);
export const validateCompany = (id, validado) =>
    api.put(`/empresas/${id}/validate`, { validado });

// ========== USERS API ==========
export const getUsers = (params) => api.get('/usuarios', { params });
export const getUserById = (id) => api.get(`/usuarios/${id}`);
export const createUser = (data) => api.post('/usuarios', data);
export const updateUser = (id, data) => api.put(`/usuarios/${id}`, data);
export const deleteUser = (id) => api.delete(`/usuarios/${id}`);
export const resetPassword = (id, newPassword) =>
    api.post(`/usuarios/${id}/reset-password`, { newPassword });
export const assignRole = (id, rol) =>
    api.put(`/usuarios/${id}/assign-role`, { rol });

// ========== NEWS API ==========
export const getNews = (params) => api.get('/noticias', { params });
export const getNewsById = (id) => api.get(`/noticias/${id}`);
export const createNews = (data) => {
    const config = data instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {};
    return api.post('/noticias', data, config);
};
export const updateNews = (id, data) => {
    const config = data instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {};
    return api.put(`/noticias/${id}`, data, config);
};
export const deleteNews = (id) => api.delete(`/noticias/${id}`);
export const changeNewsStatus = (id, estado) =>
    api.put(`/noticias/${id}/validar`, { accion: 'validar' }); // This needs adjustment based on backend logic

// ========== SERVICES API ==========
export const getServices = (params) => api.get('/servicios', { params });
export const getServiceById = (id) => api.get(`/servicios/${id}`);
export const createService = (data) => api.post('/servicios', data);
export const updateService = (id, data) => api.put(`/servicios/${id}`, data);
export const deleteService = (id) => api.delete(`/servicios/${id}`);
export const toggleServiceAvailability = (id) =>
    api.put(`/servicios/${id}/toggle`);

export default api;
