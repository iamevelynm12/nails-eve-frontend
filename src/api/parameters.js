import axios from './axiosInstance';

export const getParametersRequest = () => axios.get('/parameters');
export const createParameterRequest = (data) => axios.post('/parameters', data);
export const updateParameterRequest = (id, data) => axios.put(`/parameters/${id}`, data);
export const deleteParameterRequest = (id) => axios.delete(`/parameters/${id}`);
