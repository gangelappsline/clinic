import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';

/** Logotipo de la clínica (SVG inline para no depender de assets binarios). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn('size-9', className)} aria-hidden>
      <defs>
        <linearGradient id="logo-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="55%" stopColor="#14b8a6" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="12" fill="url(#logo-gradient)" />
      <path
        d="M13.6 12.4c1.7-1.2 4.1-1.2 5.5.3l.9.9.9-.9c1.4-1.5 3.8-1.5 5.5-.3 1.9 1.4 2.3 4.1 1.2 6.3l-4.4 8.2a3.6 3.6 0 0 1-6.4 0l-4.4-8.2c-1.1-2.2-.7-4.9 1.2-6.3Z"
        fill="#fff"
        fillOpacity="0.95"
      />
    </svg>
  );
}

export function Logo({ to = '/', compact = false }: { to?: string; compact?: boolean }) {
  return (
    <Link to={to} className="group inline-flex items-center gap-2.5" aria-label="Dentalis, ir al inicio">
      <LogoMark className="transition-transform duration-300 group-hover:rotate-[-6deg] group-hover:scale-105" />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-lg font-semibold tracking-tight text-slate-900">
            Dentalis
          </span>
          <span className="text-[0.65rem] font-medium uppercase tracking-[0.16em] text-slate-400">
            Clínica dental
          </span>
        </span>
      )}
    </Link>
  );
}
