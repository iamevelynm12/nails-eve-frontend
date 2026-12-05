import axios from './axiosInstance';

export const getBookingsRequest = (params) => axios.get('/bookings', { params });
export const getAvailabilityRequest = (date) => axios.get('/bookings/availability', { params: { date } });
export const createBookingRequest = (data) => axios.post('/bookings', data);
export const getBookingRequest = (id) => axios.get(`/bookings/${id}`);
export const updateBookingStatusRequest = (id, status) => axios.put(`/bookings/${id}`, { status });
export const cancelBookingRequest = (id) => axios.delete(`/bookings/${id}`);
