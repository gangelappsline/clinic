import { supabase } from '@/lib/supabaseClient';
import { isDemoMode } from '@/lib/env';
import { demoDb } from '@/lib/demo/db';
import type { Appointment, PatientOverview } from '@/types/database';

export const patientsApi = {
  /** Lista derivada de la vista `patient_overview` (agrega citas y gasto total). */
  async list(): Promise<PatientOverview[]> {
    if (isDemoMode) return demoDb.listPatients();

    const { data, error } = await supabase
      .from('patient_overview')
      .select('*')
      .order('full_name', { ascending: true })
      .returns<PatientOverview[]>();
    if (error) throw new Error(error.message);
    return data ?? [];
  },

  async appointments(patientId: string): Promise<Appointment[]> {
    if (isDemoMode) return demoDb.listPatientAppointments(patientId);

    const { data, error } = await supabase
      .from('appointments')
      .select('*, service:services(id, name, price, duration_minutes), dentist:dentists(id, full_name)')
      .eq('patient_id', patientId)
      .order('appointment_date', { ascending: false })
      .returns<Appointment[]>();
    if (error) throw new Error(error.message);
    return data ?? [];
  },
};
