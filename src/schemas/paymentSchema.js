import { z } from 'zod';

// Algoritmo de Luhn para verificar tarjetas (si aplica en tu proyecto)
const isValidLuhn = (cardNumber) => {
  const digits = cardNumber.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits.charAt(i), 10);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
};

export const paymentSchema = z
  .object({
    paymentMethod: z.enum(['card', 'cash', 'transfer'], {
      required_error: 'Selecciona un método de pago',
    }),
    cardName: z.string().optional(),
    cardNumber: z.string().optional(),
    expirationDate: z.string().optional(),
    cvv: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    // Si el pago es con tarjeta, validamos los campos de la tarjeta
    if (data.paymentMethod === 'card') {
      if (!data.cardName || data.cardName.trim().length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'El nombre del titular es requerido',
          path: ['cardName'],
        });
      }
      if (!data.cardNumber || !isValidLuhn(data.cardNumber)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Número de tarjeta inválido',
          path: ['cardNumber'],
        });
      }
      if (!data.expirationDate || !/^(0[1-9]|1[0-2])\/\d{2}$/.test(data.expirationDate)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Formato inválido (MM/AA)',
          path: ['expirationDate'],
        });
      }
      if (!data.cvv || !/^\d{3,4}$/.test(data.cvv)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'CVV inválido (3 o 4 dígitos)',
          path: ['cvv'],
        });
      }
    }
  });