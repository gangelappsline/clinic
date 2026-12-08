import { useMemo, useState } from 'react';
import { addDays, addWeeks, format, startOfWeek } from 'date-fns';
import { es } from 'date-fns/locale';
import { CalendarDays, CheckCircle2, Loader2 } from 'lucide-react';
import { Button, Select } from '@/components/ui';
import { AgendaToolbar, type AgendaFilters } from '@/features/appointments/components/AgendaToolbar';
import { AppointmentList } from '@/features/appointments/components/AppointmentList';
import { AppointmentModal } from '@/features/appointments/components/AppointmentModal';
import { WeekGrid } from '@/features/appointments/components/WeekGrid';
import {
  useAppointments,
  useDeleteAppointment,
  useUpdateAppointmentStatus,
} from '@/features/appointments/api/useAppointments';
import { useServices } from '@/features/services/api/useServices';
import { useDentists } from '@/features/booking/api/useBooking';
import { formatDate, formatDateTime, formatCurrency } from '@/lib/formatters';
import { APPOINTMENT_STATUS_META, type Appointment, type AppointmentStatus } from '@/types/database';
import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/queryClient';

type View = 'day' | 'week';

export default function AgendaPage() {
  const queryClient = useQueryClient();
  const [view, setView] = useState<View>('day');
  const [cursor, setCursor] = useState<Date>(() => new Date());
  const [filters, setFilters] = useState<AgendaFilters>({
    status: 'all',
    serviceId: '',
    dentistId: '',
  });
  const [selected, setSelected] = useState<Appointment | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const { data: services } = useServices();
  const { data: dentists } = useDentists();

  /* ── Rango visible según la vista ─────────────────────────────────── */
  const range = useMemo(() => {
    if (view === 'day') {
      const from = new Date(cursor);
      from.setHours(0, 0, 0, 0);
      const to = new Date(from);
      to.setHours(23, 59, 59, 999);
      return { from, to };
    }
    const from = startOfWeek(cursor, { weekStartsOn: 1 });
    const to = addDays(from, 6);
    to.setHours(23, 59, 59, 999);
    return { from, to };
  }, [view, cursor]);

  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(range.from, index)),
    [range.from],
  );

  /* ── Fetch con TanStack Query ─────────────────────────────────────── */
  const { data: appointments, isLoading, isFetching } = useAppointments({
    from: range.from.toISOString(),
    to: range.to.toISOString(),
    status: filters.status,
    ...(filters.serviceId ? { serviceId: filters.serviceId } : {}),
    ...(filters.dentistId ? { dentistId: filters.dentistId } : {}),
  });

  const updateStatus = useUpdateAppointmentStatus();
  const deleteAppointment = useDeleteAppointment();

  const rows = appointments ?? [];

  /* ── Navegación ──────────────────────────────────────────────────── */
  const goPrev = () => setCursor((date) => (view === 'day' ? addDays(date, -1) : addWeeks(date, -1)));
  const goNext = () => setCursor((date) => (view === 'day' ? addDays(date, 1) : addWeeks(date, 1)));

  const rangeLabel =
    view === 'day'
      ? formatDate(cursor, "EEEE d 'de' MMMM 'de' yyyy")
      : `${format(range.from, 'd MMM', { locale: es })} – ${format(range.to, 'd MMM yyyy', { locale: es })}`;

  /* ── Mutaciones ──────────────────────────────────────────────────── */
  const handleChangeStatus = (appointment: Appointment, status: AppointmentStatus) => {
    updateStatus.mutate(
      { id: appointment.id, status },
      {
        onSuccess: () => {
          setToast(`${appointment.patient_name}: ${APPOINTMENT_STATUS_META[status].label.toLowerCase()}`);
          setSelected((current) =>
            current?.id === appointment.id ? { ...current, status } : current,
          );
          setTimeout(() => setToast(null), 3200);
        },
      },
    );
  };

  const handleDelete = (appointment: Appointment) => {
    if (!window.confirm(`¿Eliminar la cita de ${appointment.patient_name}?`)) return;
    deleteAppointment.mutate(appointment.id, {
      onSuccess: () => {
        setSelected(null);
        setToast('Cita eliminada');
        setTimeout(() => setToast(null), 3000);
      },
    });
  };

  const defaultDateForModal = format(
    view === 'day' ? cursor : range.from,
    "yyyy-MM-dd'T'10:00",
  );

  return (
    <div className="space-y-4">
      <AgendaToolbar
        view={view}
        onViewChange={(next) => {
          setView(next);
          setSelected(null);
        }}
        rangeLabel={rangeLabel}
        onPrev={goPrev}
        onNext={goNext}
        onToday={() => setCursor(new Date())}
        filters={filters}
        onFiltersChange={setFilters}
        services={services ?? []}
        dentists={dentists ?? []}
        onNewAppointment={() => setModalOpen(true)}
        onRefresh={() => void queryClient.invalidateQueries({ queryKey: queryKeys.appointments.all })}
        isRefreshing={isFetching}
      />

      <div className="grid gap-4 xl:grid-cols-[1fr_22rem] xl:items-start">
        {/* ── Calendario / lista ── */}
        <div className="space-y-4">
          {view === 'week' ? (
            <>
              <WeekGrid
                days={weekDays}
                appointments={rows}
                selectedId={selected?.id}
                onSelect={setSelected}
                onSelectDay={(day) => {
                  setCursor(day);
                  setView('day');
                }}
                today={new Date()}
              />
              <div className="flex items-center gap-3 px-1 text-xs text-slate-500">
                {(['pending', 'confirmed', 'completed', 'cancelled'] as AppointmentStatus[]).map(
                  (status) => (
                    <span key={status} className="inline-flex items-center gap-1.5">
                      <span
                        className={`size-1.5 rounded-full ${
                          status === 'pending'
                            ? 'bg-amber-400'
                            : status === 'confirmed'
                              ? 'bg-mint-400'
                              : status === 'completed'
                                ? 'bg-brand-400'
                                : 'bg-rose-400'
                        }`}
                      />
                      {APPOINTMENT_STATUS_META[status].label}
                    </span>
                  ),
                )}
              </div>
            </>
          ) : (
            <AppointmentList
              appointments={rows}
              isLoading={isLoading}
              selectedId={selected?.id}
              onSelect={setSelected}
              onChangeStatus={handleChangeStatus}
              onDelete={handleDelete}
              pendingId={updateStatus.isPending ? updateStatus.variables?.id : null}
              emptyTitle="No hay citas este día"
              emptyDescription="Usa «Nueva cita» para registrarla o navega a otro día."
            />
          )}
        </div>

        {/* ── Panel de detalle ── */}
        <aside className="space-y-4 xl:sticky xl:top-20">
          {selected ? (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft">
              <div className="border-b border-slate-100 bg-gradient-to-br from-brand-50/80 to-white p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
                  Detalle de la cita
                </p>
                <h2 className="mt-1.5 font-display text-lg font-semibold text-slate-900">
                  {selected.patient_name}
                </h2>
                <p className="mt-0.5 text-sm capitalize text-slate-500">
                  {formatDateTime(selected.appointment_date)}
                </p>
              </div>

              <dl className="divide-y divide-slate-100 text-sm">
                {[
                  { label: 'Teléfono', value: selected.patient_phone },
                  { label: 'Correo', value: selected.patient_email ?? '—' },
                  { label: 'Servicio', value: selected.service?.name ?? 'Sin asignar' },
                  { label: 'Odontólogo', value: selected.dentist?.full_name ?? 'Sin asignar' },
                  {
                    label: 'Importe',
                    value: selected.service ? formatCurrency(selected.service.price) : '—',
                  },
                  { label: 'Estado', value: APPOINTMENT_STATUS_META[selected.status].label },
                ].map(({ label, value }) => (
                  <div key={label} className="flex items-start justify-between gap-4 px-5 py-2.5">
                    <dt className="text-slate-500">{label}</dt>
                    <dd className="text-right font-medium text-slate-800">{value}</dd>
                  </div>
                ))}
              </dl>

              {selected.notes && (
                <div className="border-t border-slate-100 px-5 py-3">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Notas</p>
                  <p className="mt-1 text-sm text-slate-600">{selected.notes}</p>
                </div>
              )}

              <div className="space-y-2 border-t border-slate-100 bg-slate-50/60 p-4">
                <label className="text-xs font-medium text-slate-500" htmlFor="status-select">
                  Cambiar estado
                </label>
                <Select
                  id="status-select"
                  value={selected.status}
                  onChange={(event) =>
                    handleChangeStatus(selected, event.target.value as AppointmentStatus)
                  }
                  disabled={updateStatus.isPending}
                >
                  {(Object.keys(APPOINTMENT_STATUS_META) as AppointmentStatus[]).map((status) => (
                    <option key={status} value={status}>
                      {APPOINTMENT_STATUS_META[status].label}
                    </option>
                  ))}
                </Select>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Button
                    size="sm"
                    variant="mint"
                    disabled={selected.status === 'confirmed' || updateStatus.isPending}
                    onClick={() => handleChangeStatus(selected, 'confirmed')}
                  >
                    {updateStatus.isPending ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="size-4" />
                    )}
                    Confirmar
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleDelete(selected)}>
                    Eliminar
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center">
              <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-slate-50 text-slate-300">
                <CalendarDays className="size-6" />
              </span>
              <p className="mt-3 text-sm font-medium text-slate-700">Selecciona una cita</p>
              <p className="mt-1 text-xs text-slate-500">
                Verás aquí los datos del paciente y podrás confirmar, completar o cancelar.
              </p>
            </div>
          )}

          {/* Resumen del rango */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
            <p className="text-sm font-semibold text-slate-800">
              {view === 'day' ? 'Resumen del día' : 'Resumen de la semana'}
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              <li className="flex items-center justify-between">
                <span className="text-slate-500">Total citas</span>
                <span className="font-semibold text-slate-900">{rows.length}</span>
              </li>
              {(Object.keys(APPOINTMENT_STATUS_META) as AppointmentStatus[]).map((status) => (
                <li key={status} className="flex items-center justify-between">
                  <span className="text-slate-500">{APPOINTMENT_STATUS_META[status].label}</span>
                  <span className="font-medium text-slate-700">
                    {rows.filter((row) => row.status === status).length}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      <AppointmentModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        services={services ?? []}
        dentists={dentists ?? []}
        defaultDate={defaultDateForModal}
      />

      {/* Toast de confirmación */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-lift"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
