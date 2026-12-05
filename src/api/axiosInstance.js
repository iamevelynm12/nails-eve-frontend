import axios from 'axios';

// La URL del backend viene de la variable de ambiente VITE_BASE_URL (archivo .env)
const instance = axios.create({
    baseURL: import.meta.env.VITE_BASE_URL || 'http://localhost:4000/api',
    withCredentials: true,   // envía la cookie httpOnly con el token JWT
    timeout: 15000
});

export default instance;
