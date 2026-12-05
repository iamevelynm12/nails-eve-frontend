import axios from './axiosInstance';

export const getPaymentsRequest = () => axios.get('/payments');
export const createPaymentRequest = (data) => axios.post('/payments', data);
// Sube el comprobante (imagen JPG/PNG/WEBP, máx. 5 MB) y regresa { url }
export const uploadReceiptRequest = (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return axios.post('/payments/receipt', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
};
export const updatePaymentStatusRequest = (id, estatus_pago) => axios.put(`/payments/${id}`, { estatus_pago });

// Datos bancarios del estudio (requiere sesión)
export const getPaymentInfoRequest = () => axios.get('/payments/info');
