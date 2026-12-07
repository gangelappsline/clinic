import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  HeartHandshake,
  Microscope,
  ShieldCheck,
  Sparkles,
  Star,
  Timer,
} from 'lucide-react';
import { Button } from '@/components/ui';
import { Reveal, SectionHeading, StaggerGroup, EASE, fadeInUp } from '@/components/marketing/Reveal';
import { ServiceCard } from '@/components/marketing/ServiceCard';
import { useServices } from '@/features/services/api/useServices';
import { useBusinessHours } from '@/features/booking/api/useBooking';
import { Skeleton } from '@/components/ui/Feedback';

const REASONS = [
  {
    icon: Microscope,
    title: 'Tecnología de diagnóstico digital',
    description:
      'Radiografía panorámica, escáner intraoral y planificación 3D para tratamientos más precisos y menos invasivos.',
  },
  {
    icon: HeartHandshake,
    title: 'Trato humano, sin prisas',
    description:
      'Escuchamos antes de tratar. Explicamos cada paso y diseñamos un plan a tu ritmo y presupuesto.',
  },
  {
    icon: ShieldCheck,
    title: 'Bioseguridad certificada',
    description:
      'Protocolos de esterilización avalados por normativas sanitarias en cada consultorio y en cada instrumento.',
  },
  {
    icon: Timer,
    title: 'Agenda flexible',
    description:
      'Citas de lunes a sábado, recordatorios automáticos y opción de reagendar en segundos desde tu celular.',
  },
] as const;

const TESTIMONIALS = [
  {
    name: 'María Fernanda L.',
    treatment: 'Ortodoncia',
    quote:
      'Llevo año y medio con mi tratamiento y cada visita es puntual y clara. Mi sonrisa cambió por completo.',
  },
  {
    name: 'Jorge R.',
    treatment: 'Implante dental',
    quote:
      'Me daba miedo la cirugía. El Dr. Márquez me explicó todo con calma y no sentí nada. Súper recomendado.',
  },
  {
    name: 'Daniela V.',
    treatment: 'Blanqueamiento',
    quote:
      'Salí con una sonrisa visiblemente más blanca en una sola sesión. El lugar es impecable y muy tranquilo.',
  },
] as const;

const STATS = [
  { value: '12+', label: 'años de experiencia' },
  { value: '4.9', label: 'de 5 en reseñas' },
  { value: '8k+', label: 'pacientes atendidos' },
  { value: '6', label: 'especialidades' },
] as const;

export default function HomePage() {
  const { data: services, isLoading } = useServices(true);
  const { data: businessHours } = useBusinessHours();
  const featured = (services ?? []).slice(0, 3);
  const openToday = businessHours?.find((hour) => hour.day_of_week === new Date().getDay());

  return (
    <>
      {/* ══════════════════════ HERO ══════════════════════ */}
      <section className="relative overflow-hidden bg-white pt-10 pb-16 sm:pt-16 lg:pb-24">
        {/* Fondos decorativos animados */}
        <motion.div
          className="pointer-events-none absolute -left-24 -top-24 size-[28rem] rounded-full bg-brand-200/40 blur-3xl"
          animate={{ scale: [1, 1.08, 1], opacity: [0.45, 0.65, 0.45] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          aria-hidden
        />
        <motion.div
          className="pointer-events-none absolute -right-32 top-24 size-[24rem] rounded-full bg-mint-200/40 blur-3xl"
          animate={{ scale: [1.05, 1, 1.05], opacity: [0.4, 0.6, 0.4] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          aria-hidden
        />
        <div className="dot-grid pointer-events-none absolute inset-x-0 bottom-0 h-48 opacity-[0.35] [mask-image:linear-gradient(to_top,black,transparent)]" aria-hidden />

        <div className="container-page relative grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50/80 px-3 py-1.5 text-xs font-medium text-brand-700"
            >
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-mint-400 opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-mint-500" />
              </span>
              {openToday?.is_active ? 'Abierto hoy · agenda disponible' : 'Agenda abierta esta semana'}
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: EASE, delay: 0.08 }}
              className="mt-5 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl lg:text-[3.4rem]"
            >
              Una sonrisa sana
              <br />
              <span className="text-gradient">empieza con confianza.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: EASE, delay: 0.16 }}
              className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg"
            >
              Odontología integral con especialistas certificados, diagnóstico digital y un trato
              cercano. Reserva tu cita en menos de un minuto y conoce el plan ideal para tu sonrisa.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: EASE, delay: 0.24 }}
              className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <Link to="/agendar">
                <Button size="lg" className="w-full sm:w-auto">
                  <CalendarCheck className="size-4.5" />
                  Agendar mi cita
                </Button>
              </Link>
              <Link to="/servicios">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  Ver tratamientos
                  <ArrowRight className="size-4" />
                </Button>
              </Link>
            </motion.div>

            <motion.dl
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.36 }}
              className="mt-10 grid max-w-lg grid-cols-2 gap-x-6 gap-y-5 border-t border-slate-100 pt-6 sm:grid-cols-4"
            >
              {STATS.map((stat) => (
                <div key={stat.label}>
                  <dt className="font-display text-2xl font-semibold text-slate-900">{stat.value}</dt>
                  <dd className="mt-0.5 text-xs leading-snug text-slate-500">{stat.label}</dd>
                </div>
              ))}
            </motion.dl>
          </div>

          {/* Imagen principal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}
            className="relative mx-auto w-full max-w-lg lg:max-w-none"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-white/60 shadow-lift sm:aspect-[5/5]">
              <img
                src="/images/hero-clinic.jpg"
                alt="Consultorio dental moderno con equipo de diagnóstico digital"
                className="size-full object-cover"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/25 via-transparent to-transparent" />
            </div>

            {/* Tarjeta flotante: próxima cita */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.5, ease: EASE }}
              className="absolute -bottom-6 -left-2 w-56 rounded-2xl border border-slate-100 bg-white/95 p-4 shadow-lift backdrop-blur sm:-left-6"
            >
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-mint-50 text-mint-600 ring-1 ring-mint-100">
                  <BadgeCheck className="size-5" />
                </span>
                <div>
                  <p className="text-xs text-slate-500">Cita confirmada</p>
                  <p className="text-sm font-semibold text-slate-800">Hoy · 10:30 hrs</p>
                </div>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-brand-400 to-mint-400"
                  initial={{ width: '0%' }}
                  animate={{ width: '78%' }}
                  transition={{ delay: 0.9, duration: 1.1, ease: 'easeOut' }}
                />
              </div>
            </motion.div>

            {/* Tarjeta flotante: rating */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.75, duration: 0.5, ease: EASE }}
              className="absolute -right-1 top-6 rounded-2xl border border-slate-100 bg-white/95 px-4 py-3 shadow-lift backdrop-blur sm:-right-4"
            >
              <div className="flex items-center gap-1 text-amber-400">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} className="size-3.5 fill-current" />
                ))}
              </div>
              <p className="mt-1 text-xs font-medium text-slate-600">+320 reseñas</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════ POR QUÉ ELEGIRNOS ══════════════════════ */}
      <section className="border-y border-slate-100 bg-slate-50/60 py-20 lg:py-24">
        <div className="container-page">
          <SectionHeading
            eyebrow="Por qué elegirnos"
            title="Odontología que cuida el detalle y a las personas"
            description="Un mismo equipo te acompaña de la primera valoración al seguimiento final, con procesos claros y sin sorpresas."
          />

          <StaggerGroup className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {REASONS.map(({ icon: Icon, title, description }) => (
              <motion.div
                key={title}
                variants={fadeInUp}
                whileHover={{ y: -5 }}
                transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-soft transition-colors hover:border-brand-200"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-gradient-to-br from-brand-50 to-aqua-50 text-brand-600 ring-1 ring-inset ring-brand-100 transition-transform duration-300 group-hover:scale-110">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-4 font-display text-base font-semibold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
              </motion.div>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* ══════════════════════ SERVICIOS DESTACADOS ══════════════════════ */}
      <section className="py-20 lg:py-24">
        <div className="container-page">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              align="left"
              eyebrow="Tratamientos"
              title="Los servicios más solicitados"
              description="Cada tratamiento incluye una valoración inicial y un presupuesto detallado antes de comenzar."
              className="max-w-xl"
            />
            <Reveal delay={0.1}>
              <Link to="/servicios">
                <Button variant="outline">
                  Ver todos los servicios
                  <ArrowRight className="size-4" />
                </Button>
              </Link>
            </Reveal>
          </div>

          <StaggerGroup className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {isLoading
              ? Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="rounded-2xl border border-slate-200 p-6">
                    <Skeleton className="size-12 rounded-xl" />
                    <Skeleton className="mt-5 h-5 w-2/3" />
                    <Skeleton className="mt-3 h-4 w-full" />
                    <Skeleton className="mt-2 h-4 w-4/5" />
                    <Skeleton className="mt-6 h-4 w-1/2" />
                  </div>
                ))
              : featured.map((service, index) => (
                  <ServiceCard key={service.id} service={service} index={index} />
                ))}
          </StaggerGroup>
        </div>
      </section>

      {/* ══════════════════════ BANNER CTA ══════════════════════ */}
      <section className="pb-20 lg:pb-24">
        <div className="container-page">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-aqua-600 px-6 py-12 text-white sm:px-12 lg:py-16">
              <motion.div
                className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-white/10 blur-2xl"
                animate={{ scale: [1, 1.15, 1], rotate: [0, 20, 0] }}
                transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
                aria-hidden
              />
              <div className="relative grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
                <div>
                  <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider">
                    <Sparkles className="size-3.5" />
                    Primera valoración sin costo
                  </p>
                  <h2 className="mt-4 max-w-xl font-display text-3xl font-semibold leading-tight sm:text-4xl">
                    Tu primera visita incluye diagnóstico y plan de tratamiento
                  </h2>
                  <p className="mt-4 max-w-lg text-sm leading-relaxed text-brand-50/90">
                    Reserva en línea y recibe confirmación por WhatsApp. Si necesitas mover la fecha,
                    puedes reagendar sin costo hasta 24 horas antes.
                  </p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
                  <Link to="/agendar">
                    <Button size="lg" className="w-full bg-white text-brand-700 hover:bg-brand-50 sm:w-auto">
                      <CalendarCheck className="size-4.5" />
                      Reservar ahora
                    </Button>
                  </Link>
                  <Link to="/contacto">
                    <Button
                      size="lg"
                      variant="ghost"
                      className="w-full border border-white/30 text-white hover:bg-white/10 hover:text-white sm:w-auto"
                    >
                      Hablar con recepción
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ══════════════════════ TESTIMONIOS ══════════════════════ */}
      <section className="border-t border-slate-100 bg-slate-50/60 py-20 lg:py-24">
        <div className="container-page">
          <SectionHeading
            eyebrow="Pacientes"
            title="Historias reales de nuestras sonrisas"
          />
          <StaggerGroup className="mt-12 grid gap-5 md:grid-cols-3" stagger={0.12}>
            {TESTIMONIALS.map((testimonial) => (
              <motion.figure
                key={testimonial.name}
                variants={fadeInUp}
                className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-soft"
              >
                <div className="flex gap-0.5 text-amber-400">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className="size-4 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-slate-700">
                  “{testimonial.quote}”
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4">
                  <span className="grid size-9 place-items-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
                    {testimonial.name.slice(0, 2).toUpperCase()}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-slate-900">{testimonial.name}</p>
                    <p className="text-xs text-slate-500">{testimonial.treatment}</p>
                  </div>
                </figcaption>
              </motion.figure>
            ))}
          </StaggerGroup>
        </div>
      </section>
    </>
  );
}
