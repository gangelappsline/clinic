-- ============================================================================
--  CLÍNICA DENTAL — Esquema de base de datos (Supabase / PostgreSQL)
--  Ejecutar completo en: Supabase Dashboard → SQL Editor → New query
--  Es idempotente: puede ejecutarse varias veces sin romper nada.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 0. Extensiones
-- ----------------------------------------------------------------------------
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Tipos enumerados
-- ----------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'user_role') then
    create type public.user_role as enum ('admin', 'staff');
  end if;
  if not exists (select 1 from pg_type where typname = 'appointment_status') then
    create type public.appointment_status as enum ('pending', 'confirmed', 'cancelled', 'completed');
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 2. Tablas
-- ----------------------------------------------------------------------------

-- 2.1 profiles — vinculada 1:1 con auth.users
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text,
  role        public.user_role not null default 'staff',
  avatar_url  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.profiles is 'Perfil de usuarios internos (admin / staff).';

-- 2.2 services — catálogo de tratamientos
create table if not exists public.services (
  id                uuid primary key default gen_random_uuid(),
  name              text not null,
  slug              text unique,
  description       text,
  duration_minutes  integer not null default 30 check (duration_minutes > 0),
  price             numeric(10, 2) not null default 0 check (price >= 0),
  is_active         boolean not null default true,
  image_url         text,
  icon              text, -- nombre de icono lucide (opcional, para la landing)
  sort_order        integer not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

comment on table public.services is 'Tratamientos dentales ofrecidos por la clínica.';

-- 2.3 business_hours — horario de atención (0 = domingo … 6 = sábado)
create table if not exists public.business_hours (
  id           uuid primary key default gen_random_uuid(),
  day_of_week  smallint not null check (day_of_week between 0 and 6),
  start_time   time not null default '09:00',
  end_time     time not null default '18:00',
  is_active    boolean not null default true,
  created_at   timestamptz not null default now(),
  constraint business_hours_day_unique unique (day_of_week),
  constraint business_hours_range_check check (end_time > start_time)
);

comment on table public.business_hours is 'Horario de apertura por día de la semana.';

-- 2.4 dentists — odontólogos (permite filtrar la agenda por profesional)
create table if not exists public.dentists (
  id          uuid primary key default gen_random_uuid(),
  full_name   text not null,
  specialty   text,
  bio         text,
  photo_url   text,
  is_active   boolean not null default true,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);

-- 2.5 patients — ficha del paciente (se puede derivar de las citas)
create table if not exists public.patients (
  id          uuid primary key default gen_random_uuid(),
  full_name   text not null,
  phone       text,
  email       text,
  birth_date  date,
  notes       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- 2.6 appointments — citas
create table if not exists public.appointments (
  id                uuid primary key default gen_random_uuid(),
  patient_id        uuid references public.patients (id) on delete set null,
  patient_name      text not null,
  patient_phone     text not null,
  patient_email     text,
  service_id        uuid references public.services (id) on delete set null,
  dentist_id        uuid references public.dentists (id) on delete set null,
  appointment_date  timestamptz not null,
  status            public.appointment_status not null default 'pending',
  notes             text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

comment on table public.appointments is 'Citas agendadas (presenciales u online).';

create index if not exists appointments_date_idx on public.appointments (appointment_date);
create index if not exists appointments_status_idx on public.appointments (status);
create index if not exists appointments_patient_idx on public.appointments (patient_id);

-- 2.7 contact_submissions — mensajes del formulario público de contacto
create table if not exists public.contact_submissions (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  email       text not null,
  phone       text,
  message     text not null,
  is_read     boolean not null default false,
  created_at  timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. Función de apoyo para RLS  (security definer evita recursión infinita)
-- ----------------------------------------------------------------------------
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role in ('admin', 'staff')
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  );
$$;

-- ----------------------------------------------------------------------------
-- 4. Trigger: mantener updated_at
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare
  t text;
begin
  foreach t in array array['profiles', 'services', 'patients', 'appointments']
  loop
    execute format(
      'drop trigger if exists set_updated_at on public.%I;
       create trigger set_updated_at before update on public.%I
       for each row execute function public.set_updated_at();',
      t, t
    );
  end loop;
end $$;

-- ----------------------------------------------------------------------------
-- 5. Trigger: crear automáticamente el profile al registrarse en auth.users
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    coalesce((new.raw_user_meta_data ->> 'role')::public.user_role, 'staff')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 6. Row Level Security
-- ----------------------------------------------------------------------------
alter table public.profiles            enable row level security;
alter table public.services            enable row level security;
alter table public.business_hours      enable row level security;
alter table public.dentists            enable row level security;
alter table public.patients            enable row level security;
alter table public.appointments        enable row level security;
alter table public.contact_submissions enable row level security;

-- ── profiles ───────────────────────────────────────────────────────────────
drop policy if exists "profiles: cada usuario ve su perfil" on public.profiles;
create policy "profiles: cada usuario ve su perfil"
  on public.profiles for select
  to authenticated
  using (id = auth.uid() or public.is_staff());

drop policy if exists "profiles: cada usuario edita su perfil" on public.profiles;
create policy "profiles: cada usuario edita su perfil"
  on public.profiles for update
  to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

drop policy if exists "profiles: solo admin inserta" on public.profiles;
create policy "profiles: solo admin inserta"
  on public.profiles for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "profiles: solo admin elimina" on public.profiles;
create policy "profiles: solo admin elimina"
  on public.profiles for delete
  to authenticated
  using (public.is_admin());

-- ── services: lectura pública de los activos, escritura solo staff ─────────
drop policy if exists "services: lectura pública" on public.services;
create policy "services: lectura pública"
  on public.services for select
  to anon, authenticated
  using (is_active or public.is_staff());

drop policy if exists "services: staff crea" on public.services;
create policy "services: staff crea"
  on public.services for insert
  to authenticated
  with check (public.is_staff());

drop policy if exists "services: staff actualiza" on public.services;
create policy "services: staff actualiza"
  on public.services for update
  to authenticated
  using (public.is_staff())
  with check (public.is_staff());

drop policy if exists "services: staff elimina" on public.services;
create policy "services: staff elimina"
  on public.services for delete
  to authenticated
  using (public.is_staff());

-- ── business_hours: lectura pública, escritura staff ───────────────────────
drop policy if exists "business_hours: lectura pública" on public.business_hours;
create policy "business_hours: lectura pública"
  on public.business_hours for select
  to anon, authenticated
  using (true);

drop policy if exists "business_hours: staff escribe" on public.business_hours;
create policy "business_hours: staff escribe"
  on public.business_hours for all
  to authenticated
  using (public.is_staff())
  with check (public.is_staff());

-- ── dentists: lectura pública, escritura staff ─────────────────────────────
drop policy if exists "dentists: lectura pública" on public.dentists;
create policy "dentists: lectura pública"
  on public.dentists for select
  to anon, authenticated
  using (is_active or public.is_staff());

drop policy if exists "dentists: staff escribe" on public.dentists;
create policy "dentists: staff escribe"
  on public.dentists for all
  to authenticated
  using (public.is_staff())
  with check (public.is_staff());

-- ── patients: datos sensibles → solo staff autenticado ────────────────────
drop policy if exists "patients: solo staff lee" on public.patients;
create policy "patients: solo staff lee"
  on public.patients for select
  to authenticated
  using (public.is_staff());

drop policy if exists "patients: solo staff escribe" on public.patients;
create policy "patients: solo staff escribe"
  on public.patients for all
  to authenticated
  using (public.is_staff())
  with check (public.is_staff());

-- ── appointments ──────────────────────────────────────────────────────────
-- El público (anon) puede CREAR una cita desde el sitio, pero no leer las ajenas.
drop policy if exists "appointments: cualquiera puede agendar" on public.appointments;
create policy "appointments: cualquiera puede agendar"
  on public.appointments for insert
  to anon, authenticated
  with check (status = 'pending');

-- Solo el staff puede leer / actualizar / borrar citas.
drop policy if exists "appointments: solo staff lee" on public.appointments;
create policy "appointments: solo staff lee"
  on public.appointments for select
  to authenticated
  using (public.is_staff());

drop policy if exists "appointments: solo staff actualiza" on public.appointments;
create policy "appointments: solo staff actualiza"
  on public.appointments for update
  to authenticated
  using (public.is_staff())
  with check (public.is_staff());

drop policy if exists "appointments: solo staff elimina" on public.appointments;
create policy "appointments: solo staff elimina"
  on public.appointments for delete
  to authenticated
  using (public.is_staff());

-- ── contact_submissions ───────────────────────────────────────────────────
drop policy if exists "contact: cualquiera puede enviar" on public.contact_submissions;
create policy "contact: cualquiera puede enviar"
  on public.contact_submissions for insert
  to anon, authenticated
  with check (true);

drop policy if exists "contact: solo staff lee" on public.contact_submissions;
create policy "contact: solo staff lee"
  on public.contact_submissions for select
  to authenticated
  using (public.is_staff());

drop policy if exists "contact: solo staff actualiza" on public.contact_submissions;
create policy "contact: solo staff actualiza"
  on public.contact_submissions for update
  to authenticated
  using (public.is_staff())
  with check (public.is_staff());

-- ----------------------------------------------------------------------------
-- 7. Vista de apoyo: pacientes derivados de las citas
--    (útil para /admin/pacientes sin duplicar registros)
-- ----------------------------------------------------------------------------
create or replace view public.patient_overview
with (security_invoker = true) as
select
  coalesce(p.id, a.patient_id)        as id,
  coalesce(p.full_name, a.patient_name) as full_name,
  coalesce(p.phone, a.patient_phone)  as phone,
  coalesce(p.email, a.patient_email)  as email,
  count(a.id)                         as total_appointments,
  max(a.appointment_date)             as last_appointment_at,
  min(a.appointment_date)             as first_appointment_at,
  sum(case when a.status = 'completed' then s.price else 0 end) as total_spent
from public.appointments a
left join public.patients p on p.id = a.patient_id
left join public.services s on s.id = a.service_id
group by coalesce(p.id, a.patient_id), coalesce(p.full_name, a.patient_name),
         coalesce(p.phone, a.patient_phone), coalesce(p.email, a.patient_email);

-- ----------------------------------------------------------------------------
-- 8. Seed inicial (datos de ejemplo)
-- ----------------------------------------------------------------------------
insert into public.services (name, slug, description, duration_minutes, price, is_active, icon, sort_order)
values
  ('Limpieza dental', 'limpieza-dental', 'Profilaxis profesional, eliminación de sarro y pulido para mantener encías sanas.', 45, 850, true, 'Sparkles', 1),
  ('Ortodoncia', 'ortodoncia', 'Brackets metálicos y estéticos con seguimiento mensual y plan personalizado.', 60, 25000, true, 'AlignCenter', 2),
  ('Implantes dentales', 'implantes-dentales', 'Reemplazo de piezas perdidas con implantes de titanio de grado médico.', 120, 18500, true, 'Bone', 3),
  ('Blanqueamiento', 'blanqueamiento', 'Aclaramiento dental con luz LED, sin dolor y con resultados visibles.', 60, 3500, true, 'Sun', 4),
  ('Endodoncia', 'endodoncia', 'Tratamiento de conducto para salvar piezas dañadas y eliminar el dolor.', 90, 4200, true, 'HeartPulse', 5),
  ('Odontopediatría', 'odontopediatria', 'Atención especializada para niños en un ambiente amable y seguro.', 40, 700, true, 'Baby', 6)
on conflict (slug) do nothing;

insert into public.business_hours (day_of_week, start_time, end_time, is_active)
values
  (1, '09:00', '19:00', true),
  (2, '09:00', '19:00', true),
  (3, '09:00', '19:00', true),
  (4, '09:00', '19:00', true),
  (5, '09:00', '19:00', true),
  (6, '09:00', '14:00', true),
  (0, '09:00', '14:00', false)
on conflict (day_of_week) do nothing;

insert into public.dentists (full_name, specialty, bio, is_active, sort_order)
values
  ('Dra. Valeria Ríos', 'Ortodoncia y Estética dental', 'Especialista en ortodoncia invisible y diseño de sonrisa con más de 12 años de experiencia.', true, 1),
  ('Dr. Andrés Márquez', 'Implantología y Cirugía oral', 'Miembro de la Asociación Mexicana de Implantología. Enfoque en cirugía mínimamente invasiva.', true, 2),
  ('Dra. Camila Ortega', 'Odontopediatría', 'Acompaña a los más pequeños con técnicas de manejo conductual amables y sin miedo.', true, 3)
on conflict do nothing;

-- ----------------------------------------------------------------------------
-- 9. NOTA: promover un usuario a admin
--    Después de crear el usuario en Authentication → Users, ejecutar:
--      update public.profiles set role = 'admin' where id = '<UUID-del-usuario>';
-- ----------------------------------------------------------------------------
