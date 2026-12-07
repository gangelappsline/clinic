import { z } from 'zod';

export const appointmentFormSchema = z.object({
  patient_name: z.string().trim().min(3, 'Nombre del paciente requerido.').max(80),
  patient_phone: z
    .string()
    .trim()
    .min(8, 'Introduce un teléfono válido.')
    .max(20, 'Teléfono demasiado largo.'),
  patient_email: z
    .union([z.string().trim().email('Correo no válido.'), z.literal('')])
    .optional(),
  service_id: z.string().min(1, 'Selecciona un servicio.'),
  dentist_id: z.string().optional().or(z.literal('')),
  appointment_date: z.string().min(1, 'Selecciona fecha y hora.'),
  notes: z.string().trim().max(500).optional().or(z.literal('')),
});

export type AppointmentFormValues = z.infer<typeof appointmentFormSchema>;
