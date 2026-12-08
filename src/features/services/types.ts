import { z } from 'zod';

/** Esquema de validación del formulario de servicios (usado con React Hook Form). */
export const serviceFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, 'El nombre debe tener al menos 3 caracteres.')
    .max(80, 'El nombre es demasiado largo.'),
  description: z
    .string()
    .trim()
    .max(400, 'La descripción no puede superar los 400 caracteres.')
    .optional()
    .or(z.literal('')),
  duration_minutes: z.coerce
    .number({ message: 'Introduce una duración válida.' })
    .int('Debe ser un número entero.')
    .min(5, 'La duración mínima es de 5 minutos.')
    .max(480, 'La duración máxima es de 8 horas.'),
  price: z.coerce
    .number({ message: 'Introduce un precio válido.' })
    .min(0, 'El precio no puede ser negativo.')
    .max(1_000_000, 'El precio es demasiado alto.'),
  is_active: z.boolean(),
  icon: z.string().optional().or(z.literal('')),
  sort_order: z.coerce.number().int().min(0).default(0),
});

export type ServiceFormValues = z.output<typeof serviceFormSchema>;
/** Tipo de entrada (antes de la coerción de `z.coerce`, p. ej. inputs de formulario). */
export type ServiceFormInput = z.input<typeof serviceFormSchema>;
