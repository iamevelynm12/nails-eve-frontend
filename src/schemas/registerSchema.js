import { z } from 'zod';

export const registerSchema = z.object({
    username: z
        .string()
        .min(5, 'El nombre de usuario debe tener al menos 5 caracteres')
        .max(20, 'El nombre de usuario no puede tener más de 20 caracteres')
        .regex(/^[a-zA-Z0-9_]+$/, 'El nombre de usuario solo puede contener letras, números y guión bajo'),
    email: z
        .string()
        .email('Formato de email incorrecto'),
    password: z
        .string()
        .min(6, 'El password debe tener al menos 6 caracteres')
        .max(20, 'Password demasiado largo'),
    confirm: z
        .string()
        .min(6, 'La confirmación debe tener al menos 6 caracteres')
        .max(20, 'Confirmación demasiado larga'),
}).refine((data) => data.password === data.confirm, {
    message: "Las contraseñas no coinciden",
    path: ["confirm"]
});