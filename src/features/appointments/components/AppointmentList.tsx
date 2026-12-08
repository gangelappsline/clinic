import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CalendarX2, Clock, Phone, Stethoscope } from 'lucide-react';
import { EmptyState, Skeleton, StatusBadge } from '@/components/ui';
import { AppointmentActions } from '@/features/appointments/components/AppointmentActions';
import { formatTime, initials } from '@/lib/formatters';
import { cn } from '@/lib/cn';
import type { Appointment, AppointmentStatus } from '@/types/database';

const statusAccent: Record<AppointmentStatus, string> = {
  pending: 'border-l-amber-400',
  confirmed: 'border-l-mint-400',
  cancelled: 'border-l-rose-400',
  completed: 'border-l-brand-400',
};

export function AppointmentList({
  appointments,
  isLoading,
  selectedId,
  onSelect,
  onChangeStatus,
  onDelete,
  pendingId,
  emptyTitle = 'Sin citas para mostrar',
  emptyDescription = 'Cambia de día o ajusta los filtros para ver otras citas.',
}: {
  appointments: Appointment[];
  isLoading: boolean;
  selectedId?: string | null;
  onSelect?: (appointment: Appointment) => void;
  onChangeStatus: (appointment: Appointment, status: AppointmentStatus) => void;
  onDelete: (appointment: Appointment) => void;
  pendingId?: string | null;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Al cambiar el día, subimos el scroll para no quedar a media lista.
  useEffect(() => {
    containerRef.current?.scrollTo({ top: 0 });
  }, [appointments.length]);

  if (isLoading) {
    return (
      <div className="space-y-2.5">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-20 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (appointments.length === 0) {
    return (
      <EmptyState
        icon={<CalendarX2 className="size-6" />}
        title={emptyTitle}
        description={emptyDescription}
        className="rounded-2xl border border-dashed border-slate-200 bg-white"
      />
    );
  }

  return (
    <div ref={containerRef} className="space-y-2.5">
      <AnimatePresence initial={false}>
        {appointments.map((appointment) => (
          <motion.article
            key={appointment.id}
            layout
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            onClick={() => onSelect?.(appointment)}
            className={cn(
              'group relative cursor-pointer rounded-xl border border-slate-200 border-l-4 bg-white p-3.5 shadow-sm transition-all hover:border-slate-300 hover:shadow-soft sm:p-4',
              statusAccent[appointment.status],
              appointment.status === 'cancelled' && 'opacity-70',
              selectedId === appointment.id && 'ring-2 ring-brand-200',
            )}
          >
            <div className="flex items-start gap-3">
              <div className="w-12 shrink-0 text-center">
                <p className="font-display text-sm font-semibold text-slate-900">
                  {formatTime(appointment.appointment_date)}
                </p>
                <p className="mt-0.5 inline-flex items-center gap-0.5 text-[0.65rem] text-slate-400">
                  <Clock className="size-3" />
                  {appointment.service?.duration_minutes ?? 30}′
                </p>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {appointment.patient_name}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-500">
                      <Phone className="size-3 shrink-0" />
                      {appointment.patient_phone}
                    </p>
                  </div>
                  <div
                    className="flex shrink-0 items-center gap-1.5"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <StatusBadge status={appointment.status} />
                    <AppointmentActions
                      appointment={appointment}
                      isPending={pendingId === appointment.id}
                      onChangeStatus={(status) => onChangeStatus(appointment, status)}
                      onDelete={() => onDelete(appointment)}
                      compact
                    />
                  </div>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Stethoscope className="size-3" />
                    {appointment.service?.name ?? 'Sin servicio'}
                  </span>
                  <span className="hidden items-center gap-1 sm:inline-flex">
                    <span className="grid size-4 place-items-center rounded-full bg-slate-100 text-[0.55rem] font-semibold text-slate-600">
                      {initials(appointment.dentist?.full_name ?? 'NA')}
                    </span>
                    {appointment.dentist?.full_name ?? 'Sin asignar'}
                  </span>
                </div>

                {appointment.notes && (
                  <p className="mt-2 line-clamp-1 rounded-md bg-slate-50 px-2 py-1 text-xs text-slate-500">
                    {appointment.notes}
                  </p>
                )}
              </div>
            </div>
          </motion.article>
        ))}
      </AnimatePresence>
    </div>
  );
}
