import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  CalendarCheck,
  CalendarDays,
  ChevronRight,
  Clock,
  DollarSign,
  Users,
} from 'lucide-react';
import { Button, Card, CardContent, CardHeader, CardTitle, Skeleton, StatCard, StatusBadge } from '@/components/ui';
import { useDashboardStats } from '@/features/dashboard/api/useDashboard';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { formatCurrency, formatTime, initials } from '@/lib/formatters';
import { APPOINTMENT_STATUS_META, type AppointmentStatus } from '@/types/database';
import { cn } from '@/lib/cn';

export default function DashboardPage() {
  const { data: stats, isLoading } = useDashboardStats();
  const { profile } = useAuth();

  const maxTrend = Math.max(1, ...(stats?.weeklyTrend.map((day) => day.total) ?? [1]));

  return (
    <div className="space-y-6">
      {/* Saludo */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-900">
            Hola, {profile?.full_name?.split(' ').slice(0, 2).join(' ') ?? 'bienvenido'} 👋
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Este es el resumen de tu clínica hoy.
          </p>
        </div>
        <Link to="/admin/agenda">
          <Button variant="outline" size="sm">
            <CalendarDays className="size-4" />
            Ver agenda
          </Button>
        </Link>
      </div>

      {/* Métricas */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, index) => (
            <Card key={index}>
              <CardContent className="space-y-3">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-3 w-32" />
              </CardContent>
            </Card>
          ))
        ) : (
          <>
            <StatCard
              label="Citas de hoy"
              value={stats?.todayAppointments ?? 0}
              hint={`${stats?.pendingAppointments ?? 0} pendientes de confirmar`}
              icon={<CalendarCheck className="size-5" />}
              tone="brand"
            />
            <StatCard
              label="Ingresos del mes"
              value={formatCurrency(stats?.monthRevenue ?? 0)}
              hint="Solo tratamientos completados"
              icon={<DollarSign className="size-5" />}
              tone="mint"
            />
            <StatCard
              label="Pacientes nuevos"
              value={stats?.newPatients ?? 0}
              hint="Registrados este mes"
              icon={<Users className="size-5" />}
              tone="aqua"
            />
            <StatCard
              label="Por confirmar"
              value={stats?.pendingAppointments ?? 0}
              hint="Requieren seguimiento"
              icon={<Clock className="size-5" />}
              tone="amber"
            />
          </>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        {/* Tendencia semanal */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Citas próximos 7 días</CardTitle>
              <p className="mt-1 text-sm text-slate-500">Volumen estimado por día</p>
            </div>
            <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">
              Semana
            </span>
          </CardHeader>
          <CardContent className="pt-6">
            {isLoading ? (
              <Skeleton className="h-44 w-full" />
            ) : (
              <div className="flex h-44 items-end justify-between gap-2 sm:gap-4">
                {(stats?.weeklyTrend ?? []).map((day, index) => {
                  const height = Math.max(8, (day.total / maxTrend) * 100);
                  const date = new Date(day.date);
                  return (
                    <div key={day.date} className="flex flex-1 flex-col items-center gap-2">
                      <span className="text-xs font-semibold text-slate-700">{day.total}</span>
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${height}%` }}
                        transition={{ delay: index * 0.05, duration: 0.5, ease: 'easeOut' }}
                        className={cn(
                          'w-full max-w-12 rounded-t-lg',
                          index === 0
                            ? 'bg-gradient-to-t from-brand-500 to-brand-400'
                            : 'bg-gradient-to-t from-brand-200 to-aqua-200',
                        )}
                        style={{ minHeight: 8 }}
                      />
                      <span className="text-[0.7rem] capitalize text-slate-500">
                        {new Intl.DateTimeFormat('es-MX', { weekday: 'short' }).format(date).replace('.', '')}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Desglose de estados */}
        <Card>
          <CardHeader>
            <CardTitle>Estado de las citas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading ? (
              <Skeleton className="h-40 w-full" />
            ) : (
              (Object.keys(APPOINTMENT_STATUS_META) as AppointmentStatus[]).map((status) => {
                const total = stats?.statusBreakdown[status] ?? 0;
                const grandTotal = Object.values(stats?.statusBreakdown ?? {}).reduce(
                  (sum, value) => sum + value,
                  0,
                );
                const percentage = grandTotal ? Math.round((total / grandTotal) * 100) : 0;
                return (
                  <div key={status}>
                    <div className="flex items-center justify-between text-sm">
                      <StatusBadge status={status} />
                      <span className="font-medium text-slate-700">
                        {total} <span className="text-xs text-slate-400">({percentage}%)</span>
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                        className={cn(
                          'h-full rounded-full',
                          status === 'pending' && 'bg-amber-400',
                          status === 'confirmed' && 'bg-mint-400',
                          status === 'cancelled' && 'bg-rose-400',
                          status === 'completed' && 'bg-brand-400',
                        )}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>

      {/* Próximas citas */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Próximas citas</CardTitle>
            <p className="mt-1 text-sm text-slate-500">Las siguientes 5 confirmadas o pendientes</p>
          </div>
          <Link
            to="/admin/agenda"
            className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            Ver todas
            <ChevronRight className="size-4" />
          </Link>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-14 w-full" />
              ))}
            </div>
          ) : (stats?.upcoming.length ?? 0) === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No hay citas próximas registradas.
            </p>
          ) : (
            <ul className="-mx-2 divide-y divide-slate-100">
              {stats?.upcoming.map((appointment) => (
                <li key={appointment.id} className="flex items-center gap-3 px-2 py-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700">
                    {initials(appointment.patient_name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-800">
                      {appointment.patient_name}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {appointment.service?.name ?? 'Servicio no asignado'} ·{' '}
                      {appointment.dentist?.full_name ?? 'Sin asignar'}
                    </p>
                  </div>
                  <div className="hidden text-right sm:block">
                    <p className="text-sm font-medium text-slate-800">
                      {formatTime(appointment.appointment_date)}
                    </p>
                    <p className="text-xs capitalize text-slate-500">
                      {new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short' }).format(
                        new Date(appointment.appointment_date),
                      )}
                    </p>
                  </div>
                  <StatusBadge status={appointment.status} />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Accesos rápidos */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { to: '/admin/agenda', label: 'Gestionar agenda', icon: CalendarDays, hint: 'Confirma y reprograma' },
          { to: '/admin/servicios', label: 'Editar servicios', icon: ArrowUpRight, hint: 'Catálogo y precios' },
          { to: '/admin/pacientes', label: 'Ver pacientes', icon: Users, hint: 'Historial y contacto' },
        ].map(({ to, label, icon: Icon, hint }) => (
          <Link
            key={to}
            to={to}
            className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-soft transition-all hover:border-brand-200 hover:shadow-lift"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-slate-50 text-slate-500 transition-colors group-hover:bg-brand-50 group-hover:text-brand-600">
              <Icon className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-800">{label}</p>
              <p className="truncate text-xs text-slate-500">{hint}</p>
            </div>
            <ChevronRight className="ml-auto size-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-500" />
          </Link>
        ))}
      </div>
    </div>
  );
}
