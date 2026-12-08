import { ChevronLeft, ChevronRight, Plus, RefreshCw } from 'lucide-react';
import { Button, Select } from '@/components/ui';
import { cn } from '@/lib/cn';
import type { AppointmentStatus, Dentist, Service } from '@/types/database';

export interface AgendaFilters {
  status: AppointmentStatus | 'all';
  serviceId: string;
  dentistId: string;
}

export function AgendaToolbar({
  view,
  onViewChange,
  rangeLabel,
  onPrev,
  onNext,
  onToday,
  filters,
  onFiltersChange,
  services,
  dentists,
  onNewAppointment,
  onRefresh,
  isRefreshing,
}: {
  view: 'day' | 'week';
  onViewChange: (view: 'day' | 'week') => void;
  rangeLabel: string;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  filters: AgendaFilters;
  onFiltersChange: (filters: AgendaFilters) => void;
  services: Service[];
  dentists: Dentist[];
  onNewAppointment: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
}) {
  const hasFilters =
    filters.status !== 'all' || Boolean(filters.serviceId) || Boolean(filters.dentistId);

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-soft sm:p-4">
      {/* Fila superior: navegación + vistas + acción */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={onPrev}
              className="grid size-9 place-items-center rounded-l-lg text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              aria-label={view === 'day' ? 'Día anterior' : 'Semana anterior'}
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={onToday}
              className="border-x border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Hoy
            </button>
            <button
              type="button"
              onClick={onNext}
              className="grid size-9 place-items-center rounded-r-lg text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              aria-label={view === 'day' ? 'Día siguiente' : 'Semana siguiente'}
            >
              <ChevronRight className="size-4" />
            </button>
          </div>

          <p className="min-w-0 truncate font-display text-sm font-semibold capitalize text-slate-900 sm:text-base">
            {rangeLabel}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-slate-200 p-0.5" role="group" aria-label="Vista de agenda">
            {(['day', 'week'] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => onViewChange(option)}
                className={cn(
                  'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                  view === option
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50',
                )}
                aria-pressed={view === option}
              >
                {option === 'day' ? 'Día' : 'Semana'}
              </button>
            ))}
          </div>

          <Button variant="ghost" size="icon" onClick={onRefresh} aria-label="Actualizar agenda">
            <RefreshCw className={cn('size-4', isRefreshing && 'animate-spin')} />
          </Button>

          <Button size="sm" onClick={onNewAppointment}>
            <Plus className="size-4" />
            Nueva cita
          </Button>
        </div>
      </div>

      {/* Fila inferior: filtros */}
      <div className="flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-400">Filtrar</span>
        <div className="grid flex-1 gap-2 sm:grid-cols-3">
          <Select
            aria-label="Filtrar por estado"
            value={filters.status}
            onChange={(event) =>
              onFiltersChange({ ...filters, status: event.target.value as AppointmentStatus | 'all' })
            }
            className="h-9 text-xs"
          >
            <option value="all">Todos los estados</option>
            <option value="pending">Pendientes</option>
            <option value="confirmed">Confirmadas</option>
            <option value="completed">Completadas</option>
            <option value="cancelled">Canceladas</option>
          </Select>

          <Select
            aria-label="Filtrar por servicio"
            value={filters.serviceId}
            onChange={(event) => onFiltersChange({ ...filters, serviceId: event.target.value })}
            className="h-9 text-xs"
          >
            <option value="">Todos los servicios</option>
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Filtrar por odontólogo"
            value={filters.dentistId}
            onChange={(event) => onFiltersChange({ ...filters, dentistId: event.target.value })}
            className="h-9 text-xs"
          >
            <option value="">Todos los odontólogos</option>
            {dentists.map((dentist) => (
              <option key={dentist.id} value={dentist.id}>
                {dentist.full_name}
              </option>
            ))}
          </Select>
        </div>

        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            className="text-xs text-slate-500"
            onClick={() => onFiltersChange({ status: 'all', serviceId: '', dentistId: '' })}
          >
            Limpiar filtros
          </Button>
        )}
      </div>
    </div>
  );
}
