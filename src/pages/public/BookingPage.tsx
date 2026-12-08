import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { addDays, format, startOfToday } from 'date-fns';
import { es } from 'date-fns/locale';
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Sun,
  Sunset,
} from 'lucide-react';
import { Button, Field, Input, Select, Textarea } from '@/components/ui';
import { SectionHeading } from '@/components/marketing/Reveal';
import { useServices } from '@/features/services/api/useServices';
import { useDentists } from '@/features/booking/api/useBooking';
import { useCreateAppointment } from '@/features/appointments/api/useAppointments';
import { appointmentFormSchema, type AppointmentFormValues } from '@/features/appointments/types';
import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/lib/cn';

const MORNING_SLOTS = ['09:00', '09:45', '10:30', '11:15', '12:00', '12:45'];
const AFTERNOON_SLOTS = ['15:00', '15:45', '16:30', '17:15', '18:00', '18:45'];

const DAY_NAMES = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];

export default function BookingPage() {
  const { data: services } = useServices(true);
  const { data: dentists } = useDentists();
  const createAppointment = useCreateAppointment();

  const [selectedDate, setSelectedDate] = useState<string>(format(startOfToday(), 'yyyy-MM-dd'));
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [confirmed, setConfirmed] = useState<{ service: string; when: string } | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentFormSchema),
    defaultValues: {
      patient_name: '',
      patient_phone: '',
      patient_email: '',
      service_id: '',
      dentist_id: '',
      appointment_date: '',
      notes: '',
    },
  });

  const serviceId = watch('service_id');
  const activeService = services?.find((service) => service.id === serviceId);

  const days = useMemo(
    () =>
      Array.from({ length: 10 }, (_, index) => {
        const date = addDays(startOfToday(), index);
        return {
          value: format(date, 'yyyy-MM-dd'),
          weekday: DAY_NAMES[date.getDay()],
          dayNumber: format(date, 'd'),
          month: format(date, 'MMM', { locale: es }).replace('.', ''),
          isSunday: date.getDay() === 0,
        };
      }),
    [],
  );

  const onSubmit = handleSubmit(async (values) => {
    if (!selectedTime) return;
    const appointmentDate = new Date(`${selectedDate}T${selectedTime}:00`);
    await createAppointment.mutateAsync({
      patient_name: values.patient_name,
      patient_phone: values.patient_phone,
      patient_email: values.patient_email || null,
      service_id: values.service_id,
      dentist_id: values.dentist_id || null,
      appointment_date: appointmentDate.toISOString(),
      notes: values.notes || null,
      status: 'pending',
    });
    setConfirmed({
      service: activeService?.name ?? 'Consulta general',
      when: format(appointmentDate, "EEEE d 'de' MMMM 'a las' HH:mm", { locale: es }),
    });
  });

  if (confirmed) {
    return (
      <section className="py-20 sm:py-28">
        <div className="container-page">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-lg rounded-3xl border border-mint-200 bg-white p-8 text-center shadow-lift"
          >
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-mint-50 ring-8 ring-mint-50/60">
              <CheckCircle2 className="size-8 text-mint-500" />
            </span>
            <h1 className="mt-5 font-display text-2xl font-semibold text-slate-900">
              ¡Solicitud recibida!
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Tu cita para <strong className="text-slate-800">{confirmed.service}</strong> quedó
              registrada para el <strong className="text-slate-800">{confirmed.when}</strong>. Te
              confirmaremos por teléfono o WhatsApp en breve.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link to="/">
                <Button variant="outline" fullWidth>
                  Volver al inicio
                </Button>
              </Link>
              <Button
                onClick={() => {
                  setConfirmed(null);
                  setSelectedTime('');
                }}
              >
                Agendar otra cita
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-slate-50/60 py-14 sm:py-20">
      <div className="container-page">
        <SectionHeading
          eyebrow="Agenda en línea"
          title={
            <>
              Reserva tu cita en <span className="text-gradient">menos de un minuto</span>
            </>
          }
          description="Selecciona tratamiento, día y hora. Confirmaremos tu cita por WhatsApp."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-start">
          {/* ───────── Formulario ───────── */}
          <motion.form
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            onSubmit={onSubmit}
            className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-soft sm:p-8"
            noValidate
          >
            {/* Paso 1 */}
            <fieldset className="space-y-4">
              <legend className="mb-1 flex items-center gap-2 font-display text-sm font-semibold text-slate-900">
                <span className="grid size-6 place-items-center rounded-full bg-brand-600 text-xs text-white">
                  1
                </span>
                ¿Qué tratamiento necesitas?
              </legend>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Servicio" htmlFor="service_id" required error={errors.service_id?.message}>
                  <Select id="service_id" invalid={Boolean(errors.service_id)} {...register('service_id')}>
                    <option value="">Selecciona un tratamiento</option>
                    {(services ?? []).map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.name} · {formatCurrency(service.price)}
                      </option>
                    ))}
                  </Select>
                </Field>

                <Field label="Odontólogo" htmlFor="dentist_id" hint="Opcional, asignamos al especialista disponible.">
                  <Select id="dentist_id" {...register('dentist_id')}>
                    <option value="">Cualquiera disponible</option>
                    {(dentists ?? []).map((dentist) => (
                      <option key={dentist.id} value={dentist.id}>
                        {dentist.full_name}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>

              {activeService && (
                <div className="flex items-center justify-between rounded-xl bg-brand-50/70 px-4 py-3 text-sm">
                  <span className="flex items-center gap-2 text-brand-800">
                    <Clock className="size-4" />
                    Duración estimada: {activeService.duration_minutes} min
                  </span>
                  <span className="font-semibold text-brand-900">
                    {formatCurrency(activeService.price)}
                  </span>
                </div>
              )}
            </fieldset>

            {/* Paso 2 */}
            <fieldset className="space-y-4 border-t border-slate-100 pt-6">
              <legend className="mb-1 flex items-center gap-2 font-display text-sm font-semibold text-slate-900">
                <span className="grid size-6 place-items-center rounded-full bg-brand-600 text-xs text-white">
                  2
                </span>
                Elige día y hora
              </legend>

              {/* Selector de días */}
              <div className="scrollbar-thin -mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
                {days.map((day) => {
                  const isActive = day.value === selectedDate;
                  return (
                    <button
                      key={day.value}
                      type="button"
                      onClick={() => {
                        setSelectedDate(day.value);
                        setSelectedTime('');
                      }}
                      className={cn(
                        'flex min-w-[4.25rem] flex-col items-center rounded-xl border px-3 py-2.5 transition-all',
                        isActive
                          ? 'border-brand-500 bg-brand-600 text-white shadow-soft'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-brand-300',
                      )}
                      aria-pressed={isActive}
                    >
                      <span className="text-[0.7rem] font-medium uppercase opacity-80">
                        {day.weekday}
                      </span>
                      <span className="font-display text-lg font-semibold leading-tight">
                        {day.dayNumber}
                      </span>
                      <span className="text-[0.65rem] opacity-70">{day.month}</span>
                    </button>
                  );
                })}
              </div>

              {/* Slots */}
              <div className="space-y-3">
                {[
                  { icon: Sun, label: 'Mañana', slots: MORNING_SLOTS },
                  { icon: Sunset, label: 'Tarde', slots: AFTERNOON_SLOTS },
                ].map(({ icon: Icon, label, slots }) => (
                  <div key={label}>
                    <p className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-slate-500">
                      <Icon className="size-3.5" />
                      {label}
                    </p>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                      {slots.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => {
                            setSelectedTime(slot);
                            setValue(
                              'appointment_date',
                              `${selectedDate}T${slot}:00`,
                              { shouldValidate: true },
                            );
                          }}
                          className={cn(
                            'rounded-lg border py-2 text-sm font-medium transition-all',
                            selectedTime === slot
                              ? 'border-brand-500 bg-brand-50 text-brand-700 ring-2 ring-brand-200'
                              : 'border-slate-200 text-slate-600 hover:border-brand-300 hover:bg-brand-50/40',
                          )}
                          aria-pressed={selectedTime === slot}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Campo oculto validado por Zod */}
              <input type="hidden" {...register('appointment_date')} />
              {errors.appointment_date && (
                <p className="text-xs font-medium text-rose-600" role="alert">
                  {errors.appointment_date.message}
                </p>
              )}
            </fieldset>

            {/* Paso 3 */}
            <fieldset className="space-y-4 border-t border-slate-100 pt-6">
              <legend className="mb-1 flex items-center gap-2 font-display text-sm font-semibold text-slate-900">
                <span className="grid size-6 place-items-center rounded-full bg-brand-600 text-xs text-white">
                  3
                </span>
                Tus datos de contacto
              </legend>

              <div className="grid gap-4">
                <Field label="Nombre completo" htmlFor="patient_name" required error={errors.patient_name?.message}>
                  <Input
                    id="patient_name"
                    placeholder="Ana Martínez"
                    autoComplete="name"
                    invalid={Boolean(errors.patient_name)}
                    {...register('patient_name')}
                  />
                </Field>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Teléfono / WhatsApp" htmlFor="patient_phone" required error={errors.patient_phone?.message}>
                    <Input
                      id="patient_phone"
                      type="tel"
                      placeholder="55 1234 5678"
                      autoComplete="tel"
                      invalid={Boolean(errors.patient_phone)}
                      {...register('patient_phone')}
                    />
                  </Field>
                  <Field label="Correo electrónico" htmlFor="patient_email" error={errors.patient_email?.message}>
                    <Input
                      id="patient_email"
                      type="email"
                      placeholder="ana@correo.com"
                      autoComplete="email"
                      invalid={Boolean(errors.patient_email)}
                      {...register('patient_email')}
                    />
                  </Field>
                </div>

                <Field label="Notas adicionales" htmlFor="notes" hint="Motivo de la consulta, alergias, etc.">
                  <Textarea
                    id="notes"
                    rows={3}
                    placeholder="Cuéntanos algo que debamos saber…"
                    {...register('notes')}
                  />
                </Field>
              </div>
            </fieldset>

            {createAppointment.isError && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                No pudimos registrar tu cita. Intenta de nuevo o llámanos al +52 55 5512 3456.
              </p>
            )}

            <Button
              type="submit"
              size="lg"
              fullWidth
              isLoading={createAppointment.isPending}
              disabled={!selectedTime || !serviceId}
            >
              {!createAppointment.isPending && <CalendarCheck className="size-4.5" />}
              Solicitar cita
            </Button>
            {!selectedTime && (
              <p className="text-center text-xs text-slate-400">
                Selecciona una hora para continuar.
              </p>
            )}
          </motion.form>

          {/* ───────── Resumen lateral ───────── */}
          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft">
              <h2 className="flex items-center gap-2 font-display text-base font-semibold text-slate-900">
                <ClipboardCheck className="size-4 text-brand-500" />
                Resumen de tu cita
              </h2>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-slate-500">Tratamiento</dt>
                  <dd className="text-right font-medium text-slate-800">
                    {activeService?.name ?? 'Por definir'}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-slate-500">Fecha</dt>
                  <dd className="text-right font-medium text-slate-800">
                    {format(new Date(`${selectedDate}T12:00:00`), "EEEE d 'de' MMMM", { locale: es })}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-slate-500">Hora</dt>
                  <dd className="text-right font-medium text-slate-800">
                    {selectedTime || 'Sin seleccionar'}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3 border-t border-slate-100 pt-3">
                  <dt className="text-slate-500">Estimado</dt>
                  <dd className="text-right font-semibold text-brand-700">
                    {activeService ? formatCurrency(activeService.price) : '—'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-3xl border border-brand-100 bg-brand-50/60 p-6">
              <p className="text-sm font-medium text-brand-900">¿Prefieres hablar con alguien?</p>
              <p className="mt-1 text-sm text-brand-800/80">
                Llámanos al <a href="tel:+525555123456" className="font-semibold underline">+52 55 5512 3456</a> o
                visítanos de lunes a sábado.
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs text-brand-700">
                <ArrowLeft className="size-3.5" />
                <Link to="/servicios" className="hover:underline">
                  Ver todos los tratamientos
                </Link>
                <ArrowRight className="ml-auto size-3.5" />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
