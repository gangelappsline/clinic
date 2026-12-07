import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, CheckCheck, MoreVertical, Trash2, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { Appointment, AppointmentStatus } from '@/types/database';

const TRANSITIONS: {
  to: AppointmentStatus;
  label: string;
  icon: typeof Check;
  className: string;
}[] = [
  { to: 'confirmed', label: 'Confirmar', icon: Check, className: 'text-mint-700 hover:bg-mint-50' },
  { to: 'completed', label: 'Completar', icon: CheckCheck, className: 'text-brand-700 hover:bg-brand-50' },
  { to: 'cancelled', label: 'Cancelar', icon: X, className: 'text-rose-700 hover:bg-rose-50' },
];

/** Menú de acciones de estado para una cita (Confirmar / Completar / Cancelar / Eliminar). */
export function AppointmentActions({
  appointment,
  onChangeStatus,
  onDelete,
  isPending,
  compact = false,
}: {
  appointment: Appointment;
  onChangeStatus: (status: AppointmentStatus) => void;
  onDelete: () => void;
  isPending: boolean;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        disabled={isPending}
        className={cn(
          'grid place-items-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700',
          compact ? 'size-7' : 'size-8',
          isPending && 'cursor-wait opacity-60',
        )}
        aria-label="Acciones de la cita"
        aria-expanded={open}
      >
        <MoreVertical className="size-4" />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <button
              type="button"
              className="fixed inset-0 z-30 cursor-default"
              aria-label="Cerrar menú"
              onClick={() => setOpen(false)}
              tabIndex={-1}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -4 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-full z-40 mt-1 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white p-1 shadow-lift"
              role="menu"
            >
              {TRANSITIONS.filter((transition) => transition.to !== appointment.status).map(
                ({ to, label, icon: Icon, className }) => (
                  <button
                    key={to}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onChangeStatus(to);
                      setOpen(false);
                    }}
                    className={cn(
                      'flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm font-medium transition-colors',
                      className,
                    )}
                  >
                    <Icon className="size-4" />
                    {label}
                  </button>
                ),
              )}
              <div className="my-1 h-px bg-slate-100" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onDelete();
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm font-medium text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-700"
              >
                <Trash2 className="size-4" />
                Eliminar
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
