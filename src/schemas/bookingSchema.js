import { z } from 'zod';

// Validación del paso "Fecha, horario y comprobante" antes de llamar al backend
export const bookingSchema = z.object({
    date: z.string().min(1, 'Selecciona una fecha')
        .refine((d) => {
            const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
            return new Date(`${d}T00:00:00`) >= hoy;
        }, 'No puedes agendar en una fecha pasada'),
    time: z.string().min(1, 'Selecciona un horario disponible'),
});

export const MAX_RECEIPT_MB = 5;
export const RECEIPT_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// Valida el archivo del comprobante (tipo y tamaño) en el navegador; el backend lo vuelve a validar
export const validateReceiptFile = (file) => {
    if (!file) return 'Adjunta el comprobante de la transferencia';
    if (!RECEIPT_TYPES.includes(file.type)) return 'El comprobante debe ser una imagen JPG, PNG o WEBP';
    if (file.size > MAX_RECEIPT_MB * 1024 * 1024) return `El comprobante no debe pesar más de ${MAX_RECEIPT_MB} MB`;
    return null;
};
