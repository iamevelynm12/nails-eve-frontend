import axios from './axiosInstance';

export const getPackagesRequest = () => axios.get('/packages');
export const getPackageRequest = (id) => axios.get(`/packages/${id}`);
// Los paquetes llevan imagen => se envían como multipart/form-data (campo "image")
export const createPackageRequest = (formData) =>
    axios.post('/packages', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const updatePackageRequest = (id, formData) =>
    axios.put(`/packages/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const deletePackageRequest = (id) => axios.delete(`/packages/${id}`);
