import { motion } from 'motion/react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from '@/lib/cn';
import { formatTime } from '@/lib/formatters';
import type { Appointment } from '@/types/database';

const statusDot: Record<Appointment['status'], string> = {
  pending: 'bg-amber-400',
  confirmed: 'bg-mint-400',
  cancelled: 'bg-rose-400',
  completed: 'bg-brand-400',
};

/** Vista semanal: una columna por día con las citas apiladas. */
export function WeekGrid({
  days,
  appointments,
  selectedId,
  onSelect,
  onSelectDay,
  today,
}: {
  days: Date[];
  appointments: Appointment[];
  selectedId?: string | null;
  onSelect: (appointment: Appointment) => void;
  onSelectDay: (day: Date) => void;
  today: Date;
}) {
  const todayKey = format(today, 'yyyy-MM-dd');

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
      {days.map((day, index) => {
        const key = format(day, 'yyyy-MM-dd');
        const dayAppointments = appointments
          .filter((appointment) => format(new Date(appointment.appointment_date), 'yyyy-MM-dd') === key)
          .sort((a, b) => a.appointment_date.localeCompare(b.appointment_date));
        const isToday = key === todayKey;

        return (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.03, duration: 0.25 }}
            className={cn(
              'flex min-h-[14rem] flex-col rounded-xl border bg-white p-2',
              isToday ? 'border-brand-300 ring-1 ring-brand-100' : 'border-slate-200',
            )}
          >
            <button
              type="button"
              onClick={() => onSelectDay(day)}
              className="mb-2 flex w-full items-center justify-between rounded-lg px-1.5 py-1 text-left transition-colors hover:bg-slate-50"
            >
              <span>
                <span
                  className={cn(
                    'block text-[0.65rem] font-medium uppercase tracking-wide',
                    isToday ? 'text-brand-600' : 'text-slate-400',
                  )}
                >
                  {format(day, 'EEE', { locale: es }).replace('.', '')}
                </span>
                <span
                  className={cn(
                    'font-display text-sm font-semibold',
                    isToday ? 'text-brand-700' : 'text-slate-800',
                  )}
                >
                  {format(day, 'd MMM', { locale: es })}
                </span>
              </span>
              {dayAppointments.length > 0 && (
                <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[0.65rem] font-semibold text-slate-600">
                  {dayAppointments.length}
                </span>
              )}
            </button>

            <div className="flex-1 space-y-1.5">
              {dayAppointments.length === 0 ? (
                <p className="px-1.5 py-4 text-center text-[0.7rem] text-slate-300">Libre</p>
              ) : (
                dayAppointments.map((appointment) => (
                  <button
                    key={appointment.id}
                    type="button"
                    onClick={() => onSelect(appointment)}
                    className={cn(
                      'w-full rounded-lg border border-slate-100 bg-slate-50/80 px-1.5 py-1.5 text-left transition-all hover:border-brand-200 hover:bg-brand-50/60',
                      appointment.status === 'cancelled' && 'opacity-50 line-through',
                      selectedId === appointment.id && 'border-brand-300 bg-brand-50 ring-1 ring-brand-200',
                    )}
                  >
                    <span className="flex items-center gap-1 text-[0.65rem] font-semibold text-slate-500">
                      <span className={cn('size-1.5 rounded-full', statusDot[appointment.status])} />
                      {formatTime(appointment.appointment_date)}
                    </span>
                    <span className="mt-0.5 block truncate text-[0.7rem] font-medium text-slate-800">
                      {appointment.patient_name}
                    </span>
                    <span className="block truncate text-[0.65rem] text-slate-500">
                      {appointment.service?.name ?? 'Sin servicio'}
                    </span>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
