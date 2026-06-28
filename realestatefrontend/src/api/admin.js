import api from './axios';

export const getDashboardApi = () => api.get('/admin/dashboard');
export const getUsersApi = (params) => api.get('/admin/users', { params });
export const createUserApi = (data) => api.post('/admin/users', data);
export const updateUserApi = (id, data) => api.put(`/admin/users/${id}`, data);
export const deleteUserApi = (id) => api.delete(`/admin/users/${id}`);
export const getPendingPropertiesApi = () => api.get('/admin/pending-properties');
