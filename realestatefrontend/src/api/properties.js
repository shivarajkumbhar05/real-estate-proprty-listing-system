import api from './axios';

export const getPropertiesApi = (params) => api.get('/properties', { params });
export const getPropertyApi = (id) => api.get(`/properties/${id}`);
export const createPropertyApi = (formData) =>
  api.post('/properties', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const updatePropertyApi = (id, formData) =>
  api.put(`/properties/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const deletePropertyApi = (id) => api.delete(`/properties/${id}`);
export const approvePropertyApi = (id) => api.patch(`/properties/${id}/approve`);
export const deletePropertyImageApi = (id, filename) =>
  api.delete(`/properties/${id}/images/${filename}`);
