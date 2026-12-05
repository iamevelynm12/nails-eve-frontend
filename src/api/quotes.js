import axios from './axiosInstance';

export const getQuotesRequest = () => axios.get('/quotes');
export const createQuoteRequest = (data) => axios.post('/quotes', data);
export const getQuoteRequest = (id) => axios.get(`/quotes/${id}`);

// El precio lo calcula el servidor; se envían solo los IDs elegidos
export const previewPriceRequest = (design) => axios.post('/quotes/preview', design);
