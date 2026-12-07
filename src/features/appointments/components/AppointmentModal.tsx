import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarPlus } from 'lucide-react';
import { Button, Field, Input, Modal, Select, Textarea } from '@/components/ui';
import { appointmentFormSchema, type AppointmentFormValues } from '@/features/appointments/types';
import { useCreateAppointment } from '@/features/appointments/api/useAppointments';
import type { Dentist, Service } from '@/types/database';

/**
 * Alta rápida de cita desde el panel (recepción tomando una llamada, por ejemplo).
 */
export function AppointmentModal({
  open,
  onClose,
  services,
  dentists,
  defaultDate,
}: {
  open: boolean;
  onClose: () => void;
  services: Service[];
  dentists: Dentist[];
  defaultDate: string;
}) {
  const createAppointment = useCreateAppointment();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentFormSchema),
    defaultValues: {
      patient_name: '',
      patient_phone: '',
      patient_email: '',
      service_id: '',
      dentist_id: '',
      appointment_date: defaultDate,
      notes: '',
    },
  });

  useEffect(() => {
    if (open) reset({ appointment_date: defaultDate });
  }, [open, defaultDate, reset]);

  const onSubmit = handleSubmit(async (values) => {
    await createAppointment.mutateAsync({
      patient_name: values.patient_name,
      patient_phone: values.patient_phone,
      patient_email: values.patient_email || null,
      service_id: values.service_id,
      dentist_id: values.dentist_id || null,
      appointment_date: new Date(values.appointment_date).toISOString(),
      notes: values.notes || null,
      status: 'pending',
    });
    reset();
    onClose();
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Nueva cita"
      description="Registra una cita manualmente desde recepción."
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button type="submit" form="appointment-form" isLoading={isSubmitting}>
            <CalendarPlus className="size-4" />
            Guardar cita
          </Button>
        </>
      }
    >
      <form id="appointment-form" onSubmit={onSubmit} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Paciente" htmlFor="patient_name" required error={errors.patient_name?.message}>
            <Input
              id="patient_name"
              placeholder="Nombre completo"
              invalid={Boolean(errors.patient_name)}
              {...register('patient_name')}
            />
          </Field>
          <Field label="Teléfono" htmlFor="patient_phone" required error={errors.patient_phone?.message}>
            <Input
              id="patient_phone"
              type="tel"
              placeholder="55 1234 5678"
              invalid={Boolean(errors.patient_phone)}
              {...register('patient_phone')}
            />
          </Field>
        </div>

        <Field label="Correo electrónico" htmlFor="patient_email" error={errors.patient_email?.message}>
          <Input
            id="patient_email"
            type="email"
            placeholder="paciente@correo.com"
            invalid={Boolean(errors.patient_email)}
            {...register('patient_email')}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Servicio" htmlFor="service_id" required error={errors.service_id?.message}>
            <Select id="service_id" invalid={Boolean(errors.service_id)} {...register('service_id')}>
              <option value="">Selecciona…</option>
              {services.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Odontólogo" htmlFor="dentist_id">
            <Select id="dentist_id" {...register('dentist_id')}>
              <option value="">Sin asignar</option>
              {dentists.map((dentist) => (
                <option key={dentist.id} value={dentist.id}>
                  {dentist.full_name}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field
          label="Fecha y hora"
          htmlFor="appointment_date"
          required
          error={errors.appointment_date?.message}
        >
          <Input
            id="appointment_date"
            type="datetime-local"
            invalid={Boolean(errors.appointment_date)}
            {...register('appointment_date')}
          />
        </Field>

        <Field label="Notas" htmlFor="notes">
          <Textarea id="notes" rows={3} placeholder="Motivo, indicaciones…" {...register('notes')} />
        </Field>

        {createAppointment.isError && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {createAppointment.error instanceof Error
              ? createAppointment.error.message
              : 'No se pudo crear la cita.'}
          </p>
        )}
      </form>
    </Modal>
  );
}
