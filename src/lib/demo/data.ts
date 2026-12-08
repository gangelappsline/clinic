import type {
  Appointment,
  BusinessHour,
  ContactSubmission,
  Dentist,
  Patient,
  Profile,
  Service,
} from '@/types/database';

const now = new Date();

/** Devuelve una fecha ISO desplazada N días respecto a hoy, a la hora indicada. */
function dayOffset(days: number, hour = 10, minute = 0): string {
  const d = new Date(now);
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

const iso = (date = now) => date.toISOString();

export const demoProfile: Profile = {
  id: 'demo-user-0001',
  full_name: 'Dra. Valeria Ríos',
  role: 'admin',
  avatar_url: null,
  created_at: iso(),
  updated_at: iso(),
};

export const demoPatients: Patient[] = [
  { id: 'pat-001', full_name: 'María Fernanda López', phone: '555 123 4567', email: 'maria.lopez@example.com', birth_date: '1992-04-18', notes: 'Sensibilidad en molares superiores.', created_at: iso(), updated_at: iso() },
  { id: 'pat-002', full_name: 'Jorge Alberto Ramírez', phone: '555 987 1122', email: 'jorge.ramirez@example.com', birth_date: '1985-11-02', notes: null, created_at: iso(), updated_at: iso() },
  { id: 'pat-003', full_name: 'Ana Sofía Herrera', phone: '555 445 8899', email: 'ana.herrera@example.com', birth_date: '2001-07-25', notes: 'Tratamiento de ortodoncia en curso.', created_at: iso(), updated_at: iso() },
  { id: 'pat-004', full_name: 'Luis Fernando Cruz', phone: '555 332 7788', email: 'luis.cruz@example.com', birth_date: '1978-01-09', notes: 'Alergia a la penicilina.', created_at: iso(), updated_at: iso() },
  { id: 'pat-005', full_name: 'Daniela Vargas', phone: '555 221 6655', email: 'daniela.vargas@example.com', birth_date: '1996-09-14', notes: null, created_at: iso(), updated_at: iso() },
  { id: 'pat-006', full_name: 'Ricardo Mendoza', phone: '555 778 3344', email: null, birth_date: '1969-03-30', notes: 'Paciente de implantes.', created_at: iso(), updated_at: iso() },
];

export const demoServices: Service[] = [
  {
    id: 'srv-001', name: 'Limpieza dental', slug: 'limpieza-dental',
    description: 'Profilaxis profesional, eliminación de sarro y pulido para mantener encías sanas.',
    duration_minutes: 45, price: 850, is_active: true, image_url: null, icon: 'Sparkles', sort_order: 1,
    created_at: iso(), updated_at: iso(),
  },
  {
    id: 'srv-002', name: 'Ortodoncia', slug: 'ortodoncia',
    description: 'Brackets metálicos y estéticos con seguimiento mensual y plan personalizado.',
    duration_minutes: 60, price: 25000, is_active: true, image_url: null, icon: 'AlignCenter', sort_order: 2,
    created_at: iso(), updated_at: iso(),
  },
  {
    id: 'srv-003', name: 'Implantes dentales', slug: 'implantes-dentales',
    description: 'Reemplazo de piezas perdidas con implantes de titanio de grado médico.',
    duration_minutes: 120, price: 18500, is_active: true, image_url: null, icon: 'Bone', sort_order: 3,
    created_at: iso(), updated_at: iso(),
  },
  {
    id: 'srv-004', name: 'Blanqueamiento', slug: 'blanqueamiento',
    description: 'Aclaramiento dental con luz LED, sin dolor y con resultados visibles.',
    duration_minutes: 60, price: 3500, is_active: true, image_url: null, icon: 'Sun', sort_order: 4,
    created_at: iso(), updated_at: iso(),
  },
  {
    id: 'srv-005', name: 'Endodoncia', slug: 'endodoncia',
    description: 'Tratamiento de conducto para salvar piezas dañadas y eliminar el dolor.',
    duration_minutes: 90, price: 4200, is_active: true, image_url: null, icon: 'HeartPulse', sort_order: 5,
    created_at: iso(), updated_at: iso(),
  },
  {
    id: 'srv-006', name: 'Odontopediatría', slug: 'odontopediatria',
    description: 'Atención especializada para niños en un ambiente amable y seguro.',
    duration_minutes: 40, price: 700, is_active: true, image_url: null, icon: 'Baby', sort_order: 6,
    created_at: iso(), updated_at: iso(),
  },
  {
    id: 'srv-007', name: 'Radiografía panorámica', slug: 'radiografia-panoramica',
    description: 'Estudio de imagen digital de toda la dentadura en una sola toma.',
    duration_minutes: 15, price: 550, is_active: false, image_url: null, icon: 'ScanLine', sort_order: 7,
    created_at: iso(), updated_at: iso(),
  },
];

export const demoDentists: Dentist[] = [
  { id: 'den-001', full_name: 'Dra. Valeria Ríos', specialty: 'Ortodoncia y Estética dental', bio: 'Especialista en ortodoncia invisible y diseño de sonrisa con más de 12 años de experiencia.', photo_url: null, is_active: true, sort_order: 1, created_at: iso() },
  { id: 'den-002', full_name: 'Dr. Andrés Márquez', specialty: 'Implantología y Cirugía oral', bio: 'Miembro de la Asociación Mexicana de Implantología. Enfoque en cirugía mínimamente invasiva.', photo_url: null, is_active: true, sort_order: 2, created_at: iso() },
  { id: 'den-003', full_name: 'Dra. Camila Ortega', specialty: 'Odontopediatría', bio: 'Acompaña a los más pequeños con técnicas de manejo conductual amables y sin miedo.', photo_url: null, is_active: true, sort_order: 3, created_at: iso() },
];

export const demoBusinessHours: BusinessHour[] = [
  { id: 'bh-1', day_of_week: 1, start_time: '09:00:00', end_time: '19:00:00', is_active: true, created_at: iso() },
  { id: 'bh-2', day_of_week: 2, start_time: '09:00:00', end_time: '19:00:00', is_active: true, created_at: iso() },
  { id: 'bh-3', day_of_week: 3, start_time: '09:00:00', end_time: '19:00:00', is_active: true, created_at: iso() },
  { id: 'bh-4', day_of_week: 4, start_time: '09:00:00', end_time: '19:00:00', is_active: true, created_at: iso() },
  { id: 'bh-5', day_of_week: 5, start_time: '09:00:00', end_time: '19:00:00', is_active: true, created_at: iso() },
  { id: 'bh-6', day_of_week: 6, start_time: '09:00:00', end_time: '14:00:00', is_active: true, created_at: iso() },
  { id: 'bh-7', day_of_week: 0, start_time: '09:00:00', end_time: '14:00:00', is_active: false, created_at: iso() },
];

type Seed = Omit<Appointment, 'id' | 'created_at' | 'updated_at' | 'service' | 'dentist'> & {
  days: number;
  hour: number;
  minute?: number;
};

const appointmentSeeds: Seed[] = [
  { patient_id: 'pat-001', patient_name: 'María Fernanda López', patient_phone: '555 123 4567', patient_email: 'maria.lopez@example.com', service_id: 'srv-001', dentist_id: 'den-003', appointment_date: '', status: 'confirmed', notes: 'Limpieza semestral.', days: 0, hour: 9, minute: 30 },
  { patient_id: 'pat-002', patient_name: 'Jorge Alberto Ramírez', patient_phone: '555 987 1122', patient_email: 'jorge.ramirez@example.com', service_id: 'srv-003', dentist_id: 'den-002', appointment_date: '', status: 'pending', notes: 'Valoración de implante molar inferior.', days: 0, hour: 11 },
  { patient_id: 'pat-003', patient_name: 'Ana Sofía Herrera', patient_phone: '555 445 8899', patient_email: 'ana.herrera@example.com', service_id: 'srv-002', dentist_id: 'den-001', appointment_date: '', status: 'confirmed', notes: 'Ajuste de brackets.', days: 0, hour: 13 },
  { patient_id: 'pat-004', patient_name: 'Luis Fernando Cruz', patient_phone: '555 332 7788', patient_email: 'luis.cruz@example.com', service_id: 'srv-005', dentist_id: 'den-002', appointment_date: '', status: 'pending', notes: null, days: 0, hour: 16 },
  { patient_id: 'pat-005', patient_name: 'Daniela Vargas', patient_phone: '555 221 6655', patient_email: 'daniela.vargas@example.com', service_id: 'srv-004', dentist_id: 'den-001', appointment_date: '', status: 'confirmed', notes: null, days: 1, hour: 10 },
  { patient_id: 'pat-006', patient_name: 'Ricardo Mendoza', patient_phone: '555 778 3344', patient_email: null, service_id: 'srv-003', dentist_id: 'den-002', appointment_date: '', status: 'pending', notes: 'Segunda fase.', days: 1, hour: 12 },
  { patient_id: 'pat-001', patient_name: 'María Fernanda López', patient_phone: '555 123 4567', patient_email: 'maria.lopez@example.com', service_id: 'srv-004', dentist_id: 'den-001', appointment_date: '', status: 'confirmed', notes: null, days: 2, hour: 9 },
  { patient_id: 'pat-003', patient_name: 'Ana Sofía Herrera', patient_phone: '555 445 8899', patient_email: 'ana.herrera@example.com', service_id: 'srv-001', dentist_id: 'den-003', appointment_date: '', status: 'pending', notes: null, days: 2, hour: 15, minute: 30 },
  { patient_id: 'pat-002', patient_name: 'Jorge Alberto Ramírez', patient_phone: '555 987 1122', patient_email: 'jorge.ramirez@example.com', service_id: 'srv-001', dentist_id: 'den-001', appointment_date: '', status: 'cancelled', notes: 'Reprogramar.', days: 2, hour: 17 },
  { patient_id: 'pat-004', patient_name: 'Luis Fernando Cruz', patient_phone: '555 332 7788', patient_email: 'luis.cruz@example.com', service_id: 'srv-005', dentist_id: 'den-002', appointment_date: '', status: 'confirmed', notes: null, days: 3, hour: 11 },
  { patient_id: 'pat-005', patient_name: 'Daniela Vargas', patient_phone: '555 221 6655', patient_email: 'daniela.vargas@example.com', service_id: 'srv-002', dentist_id: 'den-001', appointment_date: '', status: 'pending', notes: null, days: 4, hour: 10 },
  { patient_id: 'pat-006', patient_name: 'Ricardo Mendoza', patient_phone: '555 778 3344', patient_email: null, service_id: 'srv-001', dentist_id: 'den-003', appointment_date: '', status: 'confirmed', notes: null, days: 5, hour: 12, minute: 30 },
  { patient_id: 'pat-001', patient_name: 'María Fernanda López', patient_phone: '555 123 4567', patient_email: 'maria.lopez@example.com', service_id: 'srv-001', dentist_id: 'den-001', appointment_date: '', status: 'completed', notes: null, days: -14, hour: 10 },
  { patient_id: 'pat-003', patient_name: 'Ana Sofía Herrera', patient_phone: '555 445 8899', patient_email: 'ana.herrera@example.com', service_id: 'srv-004', dentist_id: 'den-001', appointment_date: '', status: 'completed', notes: null, days: -9, hour: 16 },
  { patient_id: 'pat-002', patient_name: 'Jorge Alberto Ramírez', patient_phone: '555 987 1122', patient_email: 'jorge.ramirez@example.com', service_id: 'srv-003', dentist_id: 'den-002', appointment_date: '', status: 'completed', notes: 'Colocación de implante.', days: -6, hour: 12 },
  { patient_id: 'pat-004', patient_name: 'Luis Fernando Cruz', patient_phone: '555 332 7788', patient_email: 'luis.cruz@example.com', service_id: 'srv-002', dentist_id: 'den-001', appointment_date: '', status: 'completed', notes: null, days: -3, hour: 9 },
  { patient_id: 'pat-005', patient_name: 'Daniela Vargas', patient_phone: '555 221 6655', patient_email: 'daniela.vargas@example.com', service_id: 'srv-001', dentist_id: 'den-003', appointment_date: '', status: 'completed', notes: null, days: -2, hour: 18 },
];

export const demoAppointments: Appointment[] = appointmentSeeds.map((seed, index) => {
  const service = demoServices.find((s) => s.id === seed.service_id) ?? null;
  const dentist = demoDentists.find((d) => d.id === seed.dentist_id) ?? null;
  return {
    id: `apt-${String(index + 1).padStart(3, '0')}`,
    patient_id: seed.patient_id,
    patient_name: seed.patient_name,
    patient_phone: seed.patient_phone,
    patient_email: seed.patient_email,
    service_id: seed.service_id,
    dentist_id: seed.dentist_id,
    appointment_date: dayOffset(seed.days, seed.hour, seed.minute ?? 0),
    status: seed.status,
    notes: seed.notes,
    created_at: iso(),
    updated_at: iso(),
    service: service
      ? { id: service.id, name: service.name, price: service.price, duration_minutes: service.duration_minutes }
      : null,
    dentist: dentist ? { id: dentist.id, full_name: dentist.full_name } : null,
  };
});

export const demoContactSubmissions: ContactSubmission[] = [
  {
    id: 'msg-001', name: 'Patricia Gómez', email: 'patricia.gomez@example.com', phone: '555 100 2030',
    message: 'Hola, quisiera saber el costo de la ortodoncia invisible para adultos.',
    is_read: false, created_at: dayOffset(-1, 12),
  },
  {
    id: 'msg-002', name: 'Emilio Santana', email: 'emilio.santana@example.com', phone: null,
    message: '¿Atienden los sábados? Necesito una limpieza.',
    is_read: true, created_at: dayOffset(-3, 9),
  },
];
