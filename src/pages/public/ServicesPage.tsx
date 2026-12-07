import { motion } from 'motion/react';
import { BadgeCheck, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui';
import { Skeleton } from '@/components/ui/Feedback';
import { Link } from 'react-router-dom';
import { Reveal, SectionHeading, StaggerGroup, fadeInUp } from '@/components/marketing/Reveal';
import { ServiceCard } from '@/components/marketing/ServiceCard';
import { useServices } from '@/features/services/api/useServices';

const STEPS = [
  {
    step: '01',
    title: 'Valoración inicial',
    description:
      'Revisamos tu historial, hacemos un examen clínico completo y, si hace falta, una radiografía digital.',
  },
  {
    step: '02',
    title: 'Plan personalizado',
    description:
      'Te explicamos las opciones con costos y tiempos claros. Tú decides el ritmo del tratamiento.',
  },
  {
    step: '03',
    title: 'Tratamiento y seguimiento',
    description:
      'Ejecutamos el plan con tecnología precisa y agendamos controles para que los resultados duren.',
  },
] as const;

const GUARANTEES = [
  { icon: ShieldCheck, label: 'Esterilización certificada' },
  { icon: BadgeCheck, label: 'Especialistas certificados' },
  { icon: Sparkles, label: 'Materiales de primera calidad' },
] as const;

export default function ServicesPage() {
  const { data: services, isLoading, isError, error } = useServices(true);

  return (
    <>
      <section className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-b from-brand-50/70 to-white pt-14 pb-16 sm:pt-20 sm:pb-20">
        <motion.div
          className="pointer-events-none absolute -right-20 -top-24 size-80 rounded-full bg-aqua-200/40 blur-3xl"
          animate={{ scale: [1, 1.12, 1] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          aria-hidden
        />
        <div className="container-page relative">
          <SectionHeading
            eyebrow="Servicios"
            title={
              <>
                Tratamientos para cada etapa de tu <span className="text-gradient">sonrisa</span>
              </>
            }
            description="Desde la limpieza de rutina hasta rehabilitaciones completas. Todos nuestros tratamientos comienzan con una valoración y un presupuesto transparente."
          />
          <Reveal delay={0.2} className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {GUARANTEES.map(({ icon: Icon, label }) => (
              <span
                key={label}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 shadow-sm"
              >
                <Icon className="size-3.5 text-mint-500" />
                {label}
              </span>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-page">
          {isError && (
            <div className="mb-8 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              No pudimos cargar los tratamientos: {error instanceof Error ? error.message : 'error desconocido'}
            </div>
          )}

          {isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="rounded-2xl border border-slate-200 p-6">
                  <Skeleton className="size-12 rounded-xl" />
                  <Skeleton className="mt-5 h-5 w-2/3" />
                  <Skeleton className="mt-3 h-4 w-full" />
                  <Skeleton className="mt-2 h-4 w-4/5" />
                  <Skeleton className="mt-6 h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : (
            <StaggerGroup className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" stagger={0.08}>
              {(services ?? []).map((service, index) => (
                <ServiceCard key={service.id} service={service} index={index} />
              ))}
            </StaggerGroup>
          )}
        </div>
      </section>

      {/* Cómo funciona */}
      <section className="border-y border-slate-100 bg-slate-50/60 py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading eyebrow="Proceso" title="Así funciona tu primera visita" />
          <StaggerGroup className="mt-12 grid gap-5 md:grid-cols-3">
            {STEPS.map(({ step, title, description }) => (
              <motion.div
                key={step}
                variants={fadeInUp}
                className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-soft"
              >
                <span className="font-display text-4xl font-semibold text-brand-100">{step}</span>
                <h3 className="mt-2 font-display text-lg font-semibold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
              </motion.div>
            ))}
          </StaggerGroup>

          <Reveal className="mt-10 flex flex-col items-center gap-3 text-center">
            <p className="flex items-center gap-2 text-sm text-slate-500">
              <Search className="size-4" />
              ¿No encuentras tu tratamiento? Escríbenos y te orientamos.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link to="/agendar">
                <Button>Agendar valoración</Button>
              </Link>
              <Link to="/contacto">
                <Button variant="outline">Contactar a recepción</Button>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
