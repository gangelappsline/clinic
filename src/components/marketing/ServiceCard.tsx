import { motion } from 'motion/react';
import { ArrowRight, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { IconByName } from '@/components/marketing/IconByName';
import { fadeInUp } from '@/components/marketing/Reveal';
import { formatCurrency } from '@/lib/formatters';
import type { Service } from '@/types/database';

/** Tarjeta de servicio con animación `whileInView` (fade-in-up) para el sitio público. */
export function ServiceCard({ service, index = 0 }: { service: Service; index?: number }) {
  return (
    <motion.article
      variants={fadeInUp}
      custom={index}
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-soft transition-shadow duration-300 hover:border-brand-200 hover:shadow-lift"
    >
      <span
        className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-gradient-to-br from-brand-100 to-aqua-100 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
        aria-hidden
      />

      <div className="mb-5 grid size-12 place-items-center rounded-xl bg-gradient-to-br from-brand-50 to-aqua-50 text-brand-600 ring-1 ring-inset ring-brand-100 transition-transform duration-300 group-hover:scale-105">
        <IconByName name={service.icon} className="size-6" />
      </div>

      <h3 className="font-display text-lg font-semibold text-slate-900">{service.name}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
        {service.description ?? 'Tratamiento personalizado a cargo de nuestro equipo especializado.'}
      </p>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" />
            {service.duration_minutes} min
          </span>
          <span className="text-slate-300">·</span>
          <span className="font-semibold text-slate-700">
            {service.price > 0 ? `Desde ${formatCurrency(service.price)}` : 'Valoración'}
          </span>
        </div>
        <Link
          to="/agendar"
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 transition-colors hover:text-brand-700"
        >
          Agendar
          <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </motion.article>
  );
}
