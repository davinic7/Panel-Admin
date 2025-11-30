import axios from 'axios';

// Create axios instance
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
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
export const getDashboardStats = () => api.get('/admin/dashboard');
export const getCompaniesForMap = () => api.get('/admin/dashboard/map');

// ========== COMPANIES API ==========
export const getCompanies = (params) => api.get('/admin/empresas', { params });
export const getCompanyById = (id) => api.get(`/admin/empresas/${id}`);
export const createCompany = (data) => api.post('/admin/empresas', data);
export const updateCompany = (id, data) => api.put(`/admin/empresas/${id}`, data);
export const deleteCompany = (id) => api.delete(`/admin/empresas/${id}`);
export const validateCompany = (id, validado) =>
    api.put(`/admin/empresas/${id}/validate`, { validado });

// ========== USERS API ==========
export const getUsers = (params) => api.get('/admin/usuarios', { params });
export const getUserById = (id) => api.get(`/admin/usuarios/${id}`);
export const createUser = (data) => api.post('/admin/usuarios', data);
export const updateUser = (id, data) => api.put(`/admin/usuarios/${id}`, data);
export const deleteUser = (id) => api.delete(`/admin/usuarios/${id}`);
export const resetPassword = (id, newPassword) =>
    api.post(`/admin/usuarios/${id}/reset-password`, { newPassword });
export const assignRole = (id, rol) =>
    api.put(`/admin/usuarios/${id}/assign-role`, { rol });

// ========== NEWS API ==========
export const getNews = (params) => api.get('/admin/noticias', { params });
export const getNewsById = (id) => api.get(`/admin/noticias/${id}`);
export const createNews = (data) => api.post('/admin/noticias', data);
export const updateNews = (id, data) => api.put(`/admin/noticias/${id}`, data);
export const deleteNews = (id) => api.delete(`/admin/noticias/${id}`);
export const changeNewsStatus = (id, estado) =>
    api.put(`/admin/noticias/${id}/status`, { estado });

// ========== SERVICES API ==========
export const getServices = (params) => api.get('/admin/servicios', { params });
export const getServiceById = (id) => api.get(`/admin/servicios/${id}`);
export const createService = (data) => api.post('/admin/servicios', data);
export const updateService = (id, data) => api.put(`/admin/servicios/${id}`, data);
export const deleteService = (id) => api.delete(`/admin/servicios/${id}`);
export const toggleServiceAvailability = (id) =>
    api.put(`/admin/servicios/${id}/toggle`);

export default api;
