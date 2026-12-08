import { supabase } from '@/lib/supabaseClient';
import { isDemoMode } from '@/lib/env';
import { demoDb } from '@/lib/demo/db';
import type {
  Appointment,
  AppointmentInput,
  AppointmentStatus,
} from '@/types/database';

export interface AppointmentFilters {
  /** ISO date-time límite inferior (inclusive). */
  from?: string;
  /** ISO date-time límite superior (inclusive). */
  to?: string;
  status?: AppointmentStatus | 'all';
  serviceId?: string;
  dentistId?: string;
}

/** Columnas relacionadas que se traen en cada consulta de citas. */
const APPOINTMENT_SELECT = `
  *,
  service:services ( id, name, price, duration_minutes ),
  dentist:dentists ( id, full_name )
`;

export const appointmentsApi = {
  async list(filters: AppointmentFilters = {}): Promise<Appointment[]> {
    if (isDemoMode) return demoDb.listAppointments(filters);

    let query = supabase
      .from('appointments')
      .select(APPOINTMENT_SELECT)
      .order('appointment_date', { ascending: true });

    if (filters.from) query = query.gte('appointment_date', filters.from);
    if (filters.to) query = query.lte('appointment_date', filters.to);
    if (filters.status && filters.status !== 'all') query = query.eq('status', filters.status);
    if (filters.serviceId) query = query.eq('service_id', filters.serviceId);
    if (filters.dentistId) query = query.eq('dentist_id', filters.dentistId);

    const { data, error } = await query.returns<Appointment[]>();
    if (error) throw new Error(error.message);
    return data ?? [];
  },

  async create(input: AppointmentInput): Promise<Appointment> {
    if (isDemoMode) return demoDb.createAppointment(input);

    const { data, error } = await supabase
      .from('appointments')
      .insert({ ...input, status: input.status ?? 'pending' })
      .select(APPOINTMENT_SELECT)
      .single<Appointment>();
    if (error) throw new Error(error.message);
    return data;
  },

  /** Cambio de estado (Confirmar / Cancelar / Completar). */
  async updateStatus(id: string, status: AppointmentStatus): Promise<Appointment> {
    if (isDemoMode) return demoDb.updateAppointmentStatus(id, status);

    const { data, error } = await supabase
      .from('appointments')
      .update({ status })
      .eq('id', id)
      .select(APPOINTMENT_SELECT)
      .single<Appointment>();
    if (error) throw new Error(error.message);
    return data;
  },

  /** Reprogramar una cita (nueva fecha/hora). */
  async reschedule(id: string, appointmentDate: string): Promise<Appointment> {
    if (isDemoMode) {
      const updated = await demoDb.updateAppointmentStatus(id, 'pending');
      return { ...updated, appointment_date: appointmentDate };
    }
    const { data, error } = await supabase
      .from('appointments')
      .update({ appointment_date: appointmentDate })
      .eq('id', id)
      .select(APPOINTMENT_SELECT)
      .single<Appointment>();
    if (error) throw new Error(error.message);
    return data;
  },

  async remove(id: string): Promise<void> {
    if (isDemoMode) {
      await demoDb.deleteAppointment(id);
      return;
    }
    const { error } = await supabase.from('appointments').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },
};
