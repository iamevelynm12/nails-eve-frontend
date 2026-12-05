import { z } from 'zod';

export const registerSchema = z.object({
    username: z
        .string()
        .trim()
        .min(5, 'El nombre de usuario debe tener al menos 5 caracteres')
        .max(20, 'El nombre de usuario no puede tener más de 20 caracteres')
        .regex(/^[a-zA-Z0-9_]+$/, 'El nombre de usuario solo puede contener letras, números y guión bajo'),
    email: z
        .string()
        .trim()
        .email('Formato de email incorrecto'),
    password: z
        .string()
        .min(8, 'La contraseña debe tener al menos 8 caracteres')
        .max(64, 'Contraseña demasiado larga')
        .regex(/[A-Za-z]/, 'La contraseña debe incluir al menos una letra')
        .regex(/\d/, 'La contraseña debe incluir al menos un número'),
    confirm: z.string().min(1, 'Confirma tu contraseña'),
}).refine((data) => data.password === data.confirm, {
    message: "Las contraseñas no coinciden",
    path: ["confirm"]
});
