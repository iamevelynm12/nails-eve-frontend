import { createContext, useState, useEffect } from "react";
import { registerRequest, loginRequest, logoutRequest, verifyTokenRequest } from '../api/auth';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);
    const [errors, setErrors] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // Los mensajes de error se limpian solos a los 5 segundos
    useEffect(() => {
        if (errors.length > 0) {
            const timer = setTimeout(() => setErrors([]), 5000);
            return () => clearTimeout(timer);
        }
    }, [errors]);

    const startSession = (data) => {
        setUser(data);
        setIsAuthenticated(true);
        setIsAdmin(data.role === 'admin');   // el rol lo decide el backend, nunca el formulario
    };

    const clearSession = () => {
        setUser(null);
        setIsAuthenticated(false);
        setIsAdmin(false);
    };

    const signUp = async (values) => {
        try {
            // Solo se envían los campos que el backend espera (se excluye "confirm")
            const { username, email, password } = values;
            const res = await registerRequest({ username, email, password });
            startSession(res.data);
        } catch (error) {
            setErrors(error.response?.data?.message || ['Error al registrarse']);
        }
    };

    const signIn = async (values) => {
        try {
            const res = await loginRequest(values);
            startSession(res.data);
        } catch (error) {
            setErrors(error.response?.data?.message || ['Error al iniciar sesión']);
        }
    };

    // Cierra sesión en el servidor (borra la cookie httpOnly) y limpia el estado local
    const logout = async () => {
        try {
            await logoutRequest();
        } catch (error) {
            // Si el token ya expiró igual se limpia la sesión local
        } finally {
            clearSession();
        }
    };

    // Al cargar la app se le pregunta al backend si la cookie de sesión sigue siendo válida
    // (la cookie es httpOnly, por eso JavaScript no puede leerla directamente)
    useEffect(() => {
        async function checkLogin() {
            try {
                const res = await verifyTokenRequest();
                startSession(res.data);
            } catch (error) {
                clearSession();
            } finally {
                setIsLoading(false);
            }
        }
        checkLogin();
    }, []);

    return (
        <AuthContext.Provider value={{
            signUp, signIn, logout,
            user, isAuthenticated, isAdmin, errors, isLoading
        }}>
            {children}
        </AuthContext.Provider>
    );
};
