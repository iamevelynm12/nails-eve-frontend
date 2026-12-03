import axios from './axiosInstance';

export const registerRequest = (user) => axios.post('/register', user);

export const loginRequest = (user) => axios.post('/login', user);

export const verifyTokenRequest = () => axios.get('/verify');