import api from './axios';

export const loginApi = (data) => api.post('/auth/login', data);
export const registerApi = (data) => api.post('/auth/register', data);
export const getMeApi = () => api.get('/auth/me');
export const logoutApi = () => api.get('/auth/logout');
export const updateProfileApi = (formData) =>
  api.put('/auth/updateprofile', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const changePasswordApi = (data) => api.put('/auth/changepassword', data);
