/**
 * Base de datos en memoria para el MODO DEMO.
 * Permite navegar todo el producto (sitio + panel) sin Supabase configurado.
 * Las mutaciones son reales durante la sesión del navegador (se pierden al recargar).
 */
import {
  demoAppointments,
  demoBusinessHours,
  demoContactSubmissions,
  demoDentists,
  demoPatients,
  demoProfile,
  demoServices,
} from '@/lib/demo/data';
import type {
  Appointment,
  AppointmentInput,
  AppointmentStatus,
  BusinessHour,
  ContactInput,
  ContactSubmission,
  DashboardStats,
  Dentist,
  PatientOverview,
  Service,
  ServiceInput,
} from '@/types/database';

const LATENCY = 320;
const wait = <T,>(value: T): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), LATENCY));

let services: Service[] = structuredClone(demoServices);
let appointments: Appointment[] = structuredClone(demoAppointments);
let contactSubmissions: ContactSubmission[] = structuredClone(demoContactSubmissions);
const patients = structuredClone(demoPatients);
const dentists: Dentist[] = structuredClone(demoDentists);
const businessHours: BusinessHour[] = structuredClone(demoBusinessHours);

const uid = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
const iso = () => new Date().toISOString();

/* ────────────────────────────── Servicios ────────────────────────────── */

export const demoDb = {
  async listServices(onlyActive = false): Promise<Service[]> {
    const rows = onlyActive ? services.filter((s) => s.is_active) : services;
    return wait([...rows].sort((a, b) => a.sort_order - b.sort_order));
  },

  async createService(input: ServiceInput): Promise<Service> {
    const created: Service = {
      ...input,
      slug: input.slug || slugify(input.name),
      id: uid('srv'),
      created_at: iso(),
      updated_at: iso(),
    };
    services = [...services, created];
    return wait(created);
  },

  async updateService(id: string, input: Partial<ServiceInput>): Promise<Service> {
    const index = services.findIndex((s) => s.id === id);
    if (index === -1) throw new Error('Servicio no encontrado');
    const current = services[index]!;
    const updated: Service = { ...current, ...input, updated_at: iso() };
    services = services.map((s) => (s.id === id ? updated : s));
    return wait(updated);
  },

  async deleteService(id: string): Promise<{ id: string }> {
    services = services.filter((s) => s.id !== id);
    appointments = appointments.map((a) =>
      a.service_id === id ? { ...a, service_id: null, service: null } : a,
    );
    return wait({ id });
  },

  /* ────────────────────────────── Citas ────────────────────────────── */

  async listAppointments(params: {
    from?: string;
    to?: string;
    status?: AppointmentStatus | 'all';
    serviceId?: string;
    dentistId?: string;
  } = {}): Promise<Appointment[]> {
    const { from, to, status, serviceId, dentistId } = params;
    const rows = appointments.filter((a) => {
      const date = new Date(a.appointment_date).getTime();
      if (from && date < new Date(from).getTime()) return false;
      if (to && date > new Date(to).getTime()) return false;
      if (status && status !== 'all' && a.status !== status) return false;
      if (serviceId && a.service_id !== serviceId) return false;
      if (dentistId && a.dentist_id !== dentistId) return false;
      return true;
    });
    return wait(rows.sort((a, b) => a.appointment_date.localeCompare(b.appointment_date)));
  },

  async createAppointment(input: AppointmentInput): Promise<Appointment> {
    const service = services.find((s) => s.id === input.service_id) ?? null;
    const dentist = dentists.find((d) => d.id === input.dentist_id) ?? null;
    const created: Appointment = {
      id: uid('apt'),
      patient_id: null,
      patient_name: input.patient_name,
      patient_phone: input.patient_phone,
      patient_email: input.patient_email ?? null,
      service_id: input.service_id,
      dentist_id: input.dentist_id ?? null,
      appointment_date: input.appointment_date,
      status: input.status ?? 'pending',
      notes: input.notes ?? null,
      created_at: iso(),
      updated_at: iso(),
      service: service
        ? { id: service.id, name: service.name, price: service.price, duration_minutes: service.duration_minutes }
        : null,
      dentist: dentist ? { id: dentist.id, full_name: dentist.full_name } : null,
    };
    appointments = [...appointments, created];
    return wait(created);
  },

  async updateAppointmentStatus(id: string, status: AppointmentStatus): Promise<Appointment> {
    const index = appointments.findIndex((a) => a.id === id);
    if (index === -1) throw new Error('Cita no encontrada');
    const updated: Appointment = { ...appointments[index]!, status, updated_at: iso() };
    appointments = appointments.map((a) => (a.id === id ? updated : a));
    return wait(updated);
  },

  async deleteAppointment(id: string): Promise<{ id: string }> {
    appointments = appointments.filter((a) => a.id !== id);
    return wait({ id });
  },

  /* ────────────────────────────── Catálogos ────────────────────────────── */

  async listDentists(): Promise<Dentist[]> {
    return wait([...dentists].sort((a, b) => a.sort_order - b.sort_order));
  },

  async listBusinessHours(): Promise<BusinessHour[]> {
    return wait([...businessHours].sort((a, b) => a.day_of_week - b.day_of_week));
  },

  async listPatients(): Promise<PatientOverview[]> {
    const map = new Map<string, PatientOverview>();
    for (const patient of patients) {
      map.set(patient.id, {
        id: patient.id,
        full_name: patient.full_name,
        phone: patient.phone,
        email: patient.email,
        total_appointments: 0,
        last_appointment_at: null,
        first_appointment_at: null,
        total_spent: 0,
      });
    }
    for (const appointment of appointments) {
      const key = appointment.patient_id;
      if (!key) continue;
      const row = map.get(key);
      if (!row) continue;
      row.total_appointments += 1;
      if (!row.last_appointment_at || appointment.appointment_date > row.last_appointment_at) {
        row.last_appointment_at = appointment.appointment_date;
      }
      if (!row.first_appointment_at || appointment.appointment_date < row.first_appointment_at) {
        row.first_appointment_at = appointment.appointment_date;
      }
      if (appointment.status === 'completed') {
        row.total_spent += appointment.service?.price ?? 0;
      }
    }
    return wait([...map.values()].sort((a, b) => a.full_name.localeCompare(b.full_name)));
  },

  async listPatientAppointments(patientId: string): Promise<Appointment[]> {
    return wait(
      appointments
        .filter((a) => a.patient_id === patientId)
        .sort((a, b) => b.appointment_date.localeCompare(a.appointment_date)),
    );
  },

  /* ────────────────────────────── Contacto ────────────────────────────── */

  async createContactSubmission(input: ContactInput): Promise<ContactSubmission> {
    const created: ContactSubmission = {
      id: uid('msg'),
      name: input.name,
      email: input.email,
      phone: input.phone ?? null,
      message: input.message,
      is_read: false,
      created_at: iso(),
    };
    contactSubmissions = [created, ...contactSubmissions];
    return wait(created);
  },

  async listContactSubmissions(): Promise<ContactSubmission[]> {
    return wait([...contactSubmissions].sort((a, b) => b.created_at.localeCompare(a.created_at)));
  },

  /* ────────────────────────────── Dashboard ────────────────────────────── */

  async getDashboardStats(): Promise<DashboardStats> {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date(startOfToday);
    endOfToday.setDate(endOfToday.getDate() + 1);

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const inRange = (value: string, from: Date, to: Date) => {
      const t = new Date(value).getTime();
      return t >= from.getTime() && t < to.getTime();
    };

    const todayAppointments = appointments.filter(
      (a) =>
        inRange(a.appointment_date, startOfToday, endOfToday) &&
        a.status !== 'cancelled',
    ).length;

    const monthRevenue = appointments
      .filter((a) => a.status === 'completed' && inRange(a.appointment_date, startOfMonth, endOfToday))
      .reduce((sum, a) => sum + (a.service?.price ?? 0), 0);

    const newPatients = patients.filter((p) => new Date(p.created_at) >= startOfMonth).length;

    const pendingAppointments = appointments.filter((a) => a.status === 'pending').length;

    const weeklyTrend: { date: string; total: number }[] = [];
    for (let i = 0; i < 7; i += 1) {
      const day = new Date(startOfToday);
      day.setDate(day.getDate() + i);
      const next = new Date(day);
      next.setDate(next.getDate() + 1);
      weeklyTrend.push({
        date: day.toISOString(),
        total: appointments.filter(
          (a) => a.status !== 'cancelled' && inRange(a.appointment_date, day, next),
        ).length,
      });
    }

    const statusBreakdown: Record<AppointmentStatus, number> = {
      pending: 0,
      confirmed: 0,
      cancelled: 0,
      completed: 0,
    };
    for (const appointment of appointments) statusBreakdown[appointment.status] += 1;

    const upcoming = appointments
      .filter(
        (a) =>
          new Date(a.appointment_date).getTime() >= startOfToday.getTime() &&
          a.status !== 'cancelled' &&
          a.status !== 'completed',
      )
      .sort((a, b) => a.appointment_date.localeCompare(b.appointment_date))
      .slice(0, 5);

    return wait({
      todayAppointments,
      monthRevenue,
      newPatients,
      pendingAppointments,
      weeklyTrend,
      statusBreakdown,
      upcoming,
    });
  },

  /* ────────────────────────────── Auth ────────────────────────────── */

  async signIn(email: string, password: string) {
    if (password.length < 6) throw new Error('La contraseña debe tener al menos 6 caracteres.');
    if (!email.includes('@')) throw new Error('Introduce un correo válido.');
    return wait({
      user: { id: demoProfile.id, email },
      profile: { ...demoProfile, full_name: email.split('@')[0] ?? demoProfile.full_name },
    });
  },
};

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}
