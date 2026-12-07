/**
 * Tipos globales de la base de datos.
 * Reflejan el esquema definido en `supabase/schema.sql`.
 *
 * Si en el futuro se genera el archivo con:
 *   supabase gen types typescript --project-id <id> > src/types/database.ts
 * basta con sustituir este archivo manteniendo los nombres de tabla.
 */

export type UserRole = 'admin' | 'staff';
export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export interface Profile {
  id: string;
  full_name: string | null;
  role: UserRole;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: string;
  name: string;
  slug: string | null;
  description: string | null;
  duration_minutes: number;
  price: number;
  is_active: boolean;
  image_url: string | null;
  icon: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type ServiceInput = Omit<Service, 'id' | 'created_at' | 'updated_at'>;

export interface BusinessHour {
  id: string;
  day_of_week: number; // 0 = domingo … 6 = sábado
  start_time: string; // 'HH:MM:SS'
  end_time: string;
  is_active: boolean;
  created_at: string;
}

export interface Dentist {
  id: string;
  full_name: string;
  specialty: string | null;
  bio: string | null;
  photo_url: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface Patient {
  id: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  birth_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Appointment {
  id: string;
  patient_id: string | null;
  patient_name: string;
  patient_phone: string;
  patient_email: string | null;
  service_id: string | null;
  dentist_id: string | null;
  appointment_date: string; // ISO timestamp
  status: AppointmentStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
  /** Relaciones embebidas (select con join de Supabase). */
  service?: Pick<Service, 'id' | 'name' | 'price' | 'duration_minutes'> | null;
  dentist?: Pick<Dentist, 'id' | 'full_name'> | null;
}

export interface AppointmentInput {
  patient_name: string;
  patient_phone: string;
  patient_email?: string | null;
  service_id: string | null;
  dentist_id?: string | null;
  appointment_date: string;
  notes?: string | null;
  status?: AppointmentStatus;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
}

export type ContactInput = Pick<ContactSubmission, 'name' | 'email'> & {
  phone?: string | null;
  message: string;
};

/** Fila de la vista `patient_overview`. */
export interface PatientOverview {
  id: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  total_appointments: number;
  last_appointment_at: string | null;
  first_appointment_at: string | null;
  total_spent: number;
}

/** Estadísticas del dashboard. */
export interface DashboardStats {
  todayAppointments: number;
  monthRevenue: number;
  newPatients: number;
  pendingAppointments: number;
  /** Citas de los próximos 7 días, agrupadas por día (ISO date → total). */
  weeklyTrend: { date: string; total: number }[];
  statusBreakdown: Record<AppointmentStatus, number>;
  upcoming: Appointment[];
}

/** Etiquetas y colores por estado de cita. */
export const APPOINTMENT_STATUS_META: Record<
  AppointmentStatus,
  { label: string; tone: 'warning' | 'success' | 'danger' | 'info' }
> = {
  pending: { label: 'Pendiente', tone: 'warning' },
  confirmed: { label: 'Confirmada', tone: 'success' },
  cancelled: { label: 'Cancelada', tone: 'danger' },
  completed: { label: 'Completada', tone: 'info' },
};
