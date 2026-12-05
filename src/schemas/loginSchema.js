import { z } from 'zod';

export const loginSchema = z.object({
    email: z
        .string()
        .trim()
        .email('Formato de email incorrecto'),
    password: z
        .string()
        .min(1, 'La contraseña es obligatoria'),
});
