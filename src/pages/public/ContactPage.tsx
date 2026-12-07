import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'motion/react';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { Button, Field, Input, Textarea } from '@/components/ui';
import { Reveal, SectionHeading } from '@/components/marketing/Reveal';
import { useSubmitContact } from '@/features/contact/api/useContact';
import { useBusinessHours } from '@/features/booking/api/useBooking';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Escribe tu nombre.').max(80),
  email: z.string().trim().email('Introduce un correo válido.'),
  phone: z.string().trim().max(20).optional().or(z.literal('')),
  message: z
    .string()
    .trim()
    .min(10, 'Cuéntanos un poco más (mínimo 10 caracteres).')
    .max(800, 'El mensaje es demasiado largo.'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

const DAY_NAMES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const mutation = useSubmitContact();
  const { data: businessHours } = useBusinessHours();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', email: '', phone: '', message: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    await mutation.mutateAsync({
      name: values.name,
      email: values.email,
      phone: values.phone || null,
      message: values.message,
    });
    setSent(true);
    reset();
  });

  return (
    <>
      <section className="border-b border-slate-100 bg-gradient-to-b from-brand-50/70 to-white pt-14 pb-16 sm:pt-20 sm:pb-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="Contacto"
            title={
              <>
                Hablemos de tu <span className="text-gradient">sonrisa</span>
              </>
            }
            description="Resolvemos dudas, cotizamos tratamientos y te ayudamos a agendar. Respondemos en horario de atención."
          />
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-page grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
          {/* ── Formulario ── */}
          <Reveal>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft sm:p-8">
              <h2 className="font-display text-xl font-semibold text-slate-900">Escríbenos</h2>
              <p className="mt-1 text-sm text-slate-500">
                Completa el formulario y te contactaremos en menos de 24 horas hábiles.
              </p>

              {sent ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-8 rounded-2xl border border-mint-200 bg-mint-50 p-6 text-center"
                >
                  <CheckCircle2 className="mx-auto size-10 text-mint-500" />
                  <h3 className="mt-3 font-display text-lg font-semibold text-mint-800">
                    ¡Mensaje enviado!
                  </h3>
                  <p className="mt-1 text-sm text-mint-700">
                    Gracias por escribirnos. Nuestro equipo de recepción te responderá muy pronto.
                  </p>
                  <Button variant="outline" className="mt-5" onClick={() => setSent(false)}>
                    Enviar otro mensaje
                  </Button>
                </motion.div>
              ) : (
                <form className="mt-6 space-y-4" onSubmit={onSubmit} noValidate>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Nombre completo" htmlFor="name" required error={errors.name?.message}>
                      <Input
                        id="name"
                        placeholder="Ana Martínez"
                        autoComplete="name"
                        invalid={Boolean(errors.name)}
                        {...register('name')}
                      />
                    </Field>
                    <Field label="Correo electrónico" htmlFor="email" required error={errors.email?.message}>
                      <Input
                        id="email"
                        type="email"
                        placeholder="ana@correo.com"
                        autoComplete="email"
                        invalid={Boolean(errors.email)}
                        {...register('email')}
                      />
                    </Field>
                  </div>

                  <Field
                    label="Teléfono"
                    htmlFor="phone"
                    hint="Opcional. Nos permite responderte más rápido por WhatsApp."
                    error={errors.phone?.message}
                  >
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="55 1234 5678"
                      autoComplete="tel"
                      invalid={Boolean(errors.phone)}
                      {...register('phone')}
                    />
                  </Field>

                  <Field label="Mensaje" htmlFor="message" required error={errors.message?.message}>
                    <Textarea
                      id="message"
                      rows={5}
                      placeholder="Cuéntanos qué tratamiento te interesa o qué duda tienes…"
                      invalid={Boolean(errors.message)}
                      {...register('message')}
                    />
                  </Field>

                  {mutation.isError && (
                    <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                      No pudimos enviar tu mensaje. Inténtalo de nuevo o llámanos directamente.
                    </p>
                  )}

                  <Button type="submit" size="lg" fullWidth isLoading={mutation.isPending}>
                    {!mutation.isPending && <Send className="size-4" />}
                    Enviar mensaje
                  </Button>

                  <p className="text-center text-xs text-slate-400">
                    Tus datos se tratan según nuestro aviso de privacidad.
                  </p>
                </form>
              )}
            </div>
          </Reveal>

          {/* ── Información y mapa ── */}
          <div className="space-y-6">
            <Reveal delay={0.1}>
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft sm:p-8">
                <h2 className="font-display text-xl font-semibold text-slate-900">Visítanos</h2>
                <ul className="mt-5 space-y-4 text-sm">
                  <li className="flex gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600">
                      <MapPin className="size-4" />
                    </span>
                    <div>
                      <p className="font-medium text-slate-800">Dirección</p>
                      <p className="text-slate-600">
                        Av. Insurgentes Sur 1234, Col. Del Valle
                        <br />
                        Benito Juárez, 03100, CDMX
                      </p>
                    </div>
                  </li>
                  <li className="flex gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600">
                      <Phone className="size-4" />
                    </span>
                    <div>
                      <p className="font-medium text-slate-800">Teléfono y WhatsApp</p>
                      <a href="tel:+525555123456" className="text-slate-600 hover:text-brand-600">
                        +52 55 5512 3456
                      </a>
                    </div>
                  </li>
                  <li className="flex gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600">
                      <Mail className="size-4" />
                    </span>
                    <div>
                      <p className="font-medium text-slate-800">Correo</p>
                      <a href="mailto:hola@dentalis.mx" className="text-slate-600 hover:text-brand-600">
                        hola@dentalis.mx
                      </a>
                    </div>
                  </li>
                  <li className="flex gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600">
                      <Clock className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-slate-800">Horario de atención</p>
                      <ul className="mt-1 space-y-0.5 text-slate-600">
                        {(businessHours ?? []).map((hour) => (
                          <li
                            key={hour.id}
                            className={hour.is_active ? '' : 'text-slate-400 line-through'}
                          >
                            {DAY_NAMES[hour.day_of_week]}: {hour.start_time.slice(0, 5)} –{' '}
                            {hour.end_time.slice(0, 5)} hrs
                          </li>
                        ))}
                        {!businessHours && <li>Cargando horario…</li>}
                      </ul>
                    </div>
                  </li>
                </ul>
              </div>
            </Reveal>

            <Reveal delay={0.18}>
              <div className="overflow-hidden rounded-3xl border border-slate-200 shadow-soft">
                <iframe
                  title="Ubicación de la clínica en el mapa"
                  src="https://www.openstreetmap.org/export/embed.html?bbox=-99.1800%2C19.3720%2C-99.1550%2C19.3900&layer=mapnik&marker=19.3810%2C-99.1675"
                  className="h-72 w-full border-0 grayscale-[15%]"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                <div className="flex items-center justify-between gap-3 bg-white px-5 py-3 text-sm">
                  <p className="text-slate-600">A 5 min del metro Etiopía · estacionamiento</p>
                  <a
                    href="https://www.openstreetmap.org/?mlat=19.3810&mlon=-99.1675#map=16/19.3810/-99.1675"
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 font-medium text-brand-600 hover:text-brand-700"
                  >
                    Cómo llegar →
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
