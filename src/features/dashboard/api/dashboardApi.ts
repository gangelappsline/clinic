import { supabase } from '@/lib/supabaseClient';
import { isDemoMode } from '@/lib/env';
import { demoDb } from '@/lib/demo/db';
import type { Appointment, AppointmentStatus, DashboardStats } from '@/types/database';

const startOfDay = (date = new Date()) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};
const addDays = (date: Date, days: number) => {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
};

export const dashboardApi = {
  async stats(): Promise<DashboardStats> {
    if (isDemoMode) return demoDb.getDashboardStats();

    const today = startOfDay();
    const tomorrow = addDays(today, 1);
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    const [monthAppointments, upcoming] = await Promise.all([
      // Todas las citas del mes: sirve para ingresos, tendencia y desglose de estados.
      supabase
        .from('appointments')
        .select('id, appointment_date, status, service:services(price)')
        .gte('appointment_date', monthStart.toISOString())
        .lte('appointment_date', addDays(today, 7).toISOString())
        .returns<Pick<Appointment, 'id' | 'appointment_date' | 'status' | 'service'>[]>(),
      supabase
        .from('appointments')
        .select('*, service:services(id, name, price, duration_minutes), dentist:dentists(id, full_name)')
        .gte('appointment_date', today.toISOString())
        .in('status', ['pending', 'confirmed'])
        .order('appointment_date', { ascending: true })
        .limit(5)
        .returns<Appointment[]>(),
    ]);

    if (monthAppointments.error) throw new Error(monthAppointments.error.message);
    if (upcoming.error) throw new Error(upcoming.error.message);

    const rows = monthAppointments.data ?? [];

    const todayAppointments = rows.filter((row) => {
      const t = new Date(row.appointment_date).getTime();
      return t >= today.getTime() && t < tomorrow.getTime() && row.status !== 'cancelled';
    }).length;

    const monthRevenue = rows
      .filter((row) => row.status === 'completed')
      .reduce((sum, row) => sum + (row.service?.price ?? 0), 0);

    const weeklyTrend = Array.from({ length: 7 }, (_, index) => {
      const day = addDays(today, index);
      const next = addDays(day, 1);
      return {
        date: day.toISOString(),
        total: rows.filter((row) => {
          const t = new Date(row.appointment_date).getTime();
          return row.status !== 'cancelled' && t >= day.getTime() && t < next.getTime();
        }).length,
      };
    });

    const statusBreakdown: Record<AppointmentStatus, number> = {
      pending: 0,
      confirmed: 0,
      cancelled: 0,
      completed: 0,
    };
    for (const row of rows) statusBreakdown[row.status] += 1;

    // Pacientes nuevos del mes (si la tabla `patients` está en uso).
    const { count } = await supabase
      .from('patients')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', monthStart.toISOString());

    return {
      todayAppointments,
      monthRevenue,
      newPatients: count ?? 0,
      pendingAppointments: statusBreakdown.pending,
      weeklyTrend,
      statusBreakdown,
      upcoming: upcoming.data ?? [],
    };
  },
};
