import { useMemo, useState } from 'react';
import { CalendarClock, Mail, Phone, Search, UserRound, Users } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Skeleton,
  StatusBadge,
} from '@/components/ui';
import { usePatients, usePatientAppointments } from '@/features/patients/api/usePatients';
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatRelative,
  initials,
} from '@/lib/formatters';
import { cn } from '@/lib/cn';
import type { PatientOverview } from '@/types/database';

export default function PatientsPage() {
  const { data: patients, isLoading, isError } = usePatients();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<PatientOverview | null>(null);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return patients ?? [];
    return (patients ?? []).filter(
      (patient) =>
        patient.full_name.toLowerCase().includes(term) ||
        (patient.email ?? '').toLowerCase().includes(term) ||
        (patient.phone ?? '').includes(term),
    );
  }, [patients, query]);

  const stats = useMemo(
    () => ({
      total: patients?.length ?? 0,
      recurring: patients?.filter((patient) => patient.total_appointments > 1).length ?? 0,
      revenue: (patients ?? []).reduce((sum, patient) => sum + Number(patient.total_spent ?? 0), 0),
    }),
    [patients],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-xl font-semibold text-slate-900">Pacientes</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            {stats.total} registrados · {stats.recurring} recurrentes ·{' '}
            {formatCurrency(stats.revenue)} facturados
          </p>
        </div>
        <div className="w-full sm:w-72">
          <Input
            placeholder="Buscar paciente…"
            leadingIcon={<Search className="size-4" />}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Buscar pacientes"
          />
        </div>
      </div>

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-14 w-full" />
            ))}
          </div>
        ) : isError ? (
          <p className="p-6 text-sm text-rose-600">No se pudieron cargar los pacientes.</p>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Users className="size-6" />}
            title="Sin pacientes"
            description={
              query
                ? 'Ningún paciente coincide con tu búsqueda.'
                : 'Los pacientes aparecen aquí cuando tienen citas registradas.'
            }
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {filtered.map((patient) => (
              <li key={patient.id}>
                <button
                  type="button"
                  onClick={() => setSelected(patient)}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50/70 sm:px-5"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-100 to-aqua-100 text-xs font-semibold text-brand-800">
                    {initials(patient.full_name)}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">{patient.full_name}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-500">
                      {patient.phone && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="size-3" />
                          {patient.phone}
                        </span>
                      )}
                      {patient.email && (
                        <span className="inline-flex items-center gap-1 truncate">
                          <Mail className="size-3 shrink-0" />
                          <span className="truncate">{patient.email}</span>
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="hidden text-right sm:block">
                    <p className="text-sm font-medium text-slate-800">
                      {formatCurrency(Number(patient.total_spent ?? 0))}
                    </p>
                    <p className="text-xs text-slate-500">gasto total</p>
                  </div>

                  <div className="text-right">
                    <Badge tone={patient.total_appointments > 0 ? 'info' : 'neutral'}>
                      {patient.total_appointments}{' '}
                      {patient.total_appointments === 1 ? 'cita' : 'citas'}
                    </Badge>
                    <p className="mt-1 text-[0.7rem] text-slate-400">
                      {patient.last_appointment_at
                        ? formatRelative(patient.last_appointment_at)
                        : 'sin visitas'}
                    </p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <PatientDetailModal patient={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

function PatientDetailModal({
  patient,
  onClose,
}: {
  patient: PatientOverview | null;
  onClose: () => void;
}) {
  const { data: appointments, isLoading } = usePatientAppointments(patient?.id ?? null);

  return (
    <Modal
      open={Boolean(patient)}
      onClose={onClose}
      title="Ficha del paciente"
      description={patient?.full_name}
      size="lg"
      footer={
        <Button variant="outline" onClick={onClose}>
          Cerrar
        </Button>
      }
    >
      {patient && (
        <div className="space-y-5">
          {/* Datos de contacto */}
          <div className="flex items-center gap-4 rounded-2xl bg-gradient-to-br from-brand-50/80 to-aqua-50/60 p-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-white text-base font-semibold text-brand-700 shadow-sm">
              {initials(patient.full_name)}
            </span>
            <div className="min-w-0">
              <p className="font-display text-base font-semibold text-slate-900">
                {patient.full_name}
              </p>
              <p className="truncate text-sm text-slate-600">{patient.email ?? 'Sin correo'}</p>
              <p className="text-sm text-slate-600">{patient.phone ?? 'Sin teléfono'}</p>
            </div>
          </div>

          {/* Métricas */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Citas', value: patient.total_appointments },
              { label: 'Gasto total', value: formatCurrency(Number(patient.total_spent ?? 0)) },
              {
                label: 'Primera visita',
                value: patient.first_appointment_at
                  ? formatDate(patient.first_appointment_at, 'MMM yyyy')
                  : '—',
              },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-slate-200 p-3 text-center">
                <p className="font-display text-lg font-semibold text-slate-900">{item.value}</p>
                <p className="text-xs text-slate-500">{item.label}</p>
              </div>
            ))}
          </div>

          {/* Historial */}
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <CalendarClock className="size-4 text-slate-400" />
              Historial de citas
            </h3>

            {isLoading ? (
              <div className="mt-3 space-y-2">
                {Array.from({ length: 3 }).map((_, index) => (
                  <Skeleton key={index} className="h-12 w-full" />
                ))}
              </div>
            ) : (appointments?.length ?? 0) === 0 ? (
              <p className="mt-3 flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-4 text-sm text-slate-500">
                <UserRound className="size-4" />
                Este paciente aún no tiene citas vinculadas.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-200">
                {appointments?.map((appointment) => (
                  <li key={appointment.id} className="flex items-center gap-3 px-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-800">
                        {appointment.service?.name ?? 'Servicio eliminado'}
                      </p>
                      <p className="text-xs capitalize text-slate-500">
                        {formatDateTime(appointment.appointment_date)}
                      </p>
                    </div>
                    <span
                      className={cn(
                        'hidden text-xs text-slate-500 sm:inline',
                        appointment.status === 'cancelled' && 'line-through',
                      )}
                    >
                      {appointment.service ? formatCurrency(appointment.service.price) : '—'}
                    </span>
                    <StatusBadge status={appointment.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
