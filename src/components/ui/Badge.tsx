import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { APPOINTMENT_STATUS_META, type AppointmentStatus } from '@/types/database';

export type BadgeTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'brand';

const tones: Record<BadgeTone, string> = {
  success: 'bg-mint-50 text-mint-700 ring-mint-200',
  warning: 'bg-amber-50 text-amber-700 ring-amber-200',
  danger: 'bg-rose-50 text-rose-700 ring-rose-200',
  info: 'bg-brand-50 text-brand-700 ring-brand-200',
  neutral: 'bg-slate-100 text-slate-600 ring-slate-200',
  brand: 'bg-aqua-50 text-aqua-700 ring-aqua-200',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  dot?: boolean;
}

export function Badge({ className, tone = 'neutral', dot = false, children, ...props }: BadgeProps) {
  const dotColors: Record<BadgeTone, string> = {
    success: 'bg-mint-500',
    warning: 'bg-amber-500',
    danger: 'bg-rose-500',
    info: 'bg-brand-500',
    neutral: 'bg-slate-400',
    brand: 'bg-aqua-500',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap',
        tones[tone],
        className,
      )}
      {...props}
    >
      {dot && <span className={cn('size-1.5 rounded-full', dotColors[tone])} aria-hidden />}
      {children}
    </span>
  );
}

/** Badge específico para el estado de una cita (Pendiente/Confirmada/Cancelada/Completada). */
export function StatusBadge({ status, className }: { status: AppointmentStatus; className?: string }) {
  const meta = APPOINTMENT_STATUS_META[status];
  return (
    <Badge tone={meta.tone} dot className={className}>
      {meta.label}
    </Badge>
  );
}
