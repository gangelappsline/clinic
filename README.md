# 🦷 Dentalis — Clínica Dental (Sitio público + Panel administrativo)

Aplicación web completa para una clínica dental: **landing pública** con animaciones y un
**panel administrativo protegido** para gestionar agenda, servicios y pacientes.

> Funciona **sin backend** gracias al *modo demo* integrado (datos en memoria). Al configurar
> Supabase, todas las pantallas usan la base de datos real automáticamente.

---

## Stack

| Área | Tecnología |
| --- | --- |
| Core | **React 19** + **Vite 7** + **TypeScript** (strict) |
| Estilos | **Tailwind CSS v4** vía `@tailwindcss/vite` (tema en CSS, sin `tailwind.config.js`) |
| Rutas | **React Router v7** con layouts (`<Outlet />`) y `createBrowserRouter` |
| Backend | **Supabase** (Auth, Postgres, RLS) |
| Animaciones | **Motion** (antes Framer Motion) |
| Estado servidor | **TanStack Query v5** (caché, mutaciones optimistas) |
| Formularios | **React Hook Form** + **Zod** |
| Iconos | **Lucide React** |

---

## 🚀 Puesta en marcha

```bash
npm install
cp .env.example .env.local   # rellena las credenciales de Supabase (opcional)
npm run dev                  # http://localhost:5173
```

| Script | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Type-check + build de producción |
| `npm run preview` | Sirve el build |
| `npm run typecheck` | Solo comprobación de tipos |

### Modo demo (sin Supabase)

Si no existen `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`, la app arranca en **modo demo**:
datos de ejemplo en memoria, login con cualquier correo y contraseña de 6+ caracteres
(`admin@dentalis.mx` / `demo1234`). También se puede forzar con `VITE_DEMO_MODE=true`.

---

## 🗄️ Configurar Supabase

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. Abre **SQL Editor** y ejecuta el contenido de [`supabase/schema.sql`](supabase/schema.sql).
   Es idempotente e incluye: tablas, tipos, triggers, **21 políticas RLS**, vista
   `patient_overview` y datos semilla.
3. Crea el usuario del personal en **Authentication → Users**.
4. Promuévelo a administrador:

   ```sql
   update public.profiles set role = 'admin' where id = '<UUID-del-usuario>';
   ```

5. Copia `Project URL` y `anon public key` (Project Settings → API) a `.env.local`:

   ```env
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
   ```

### Resumen de RLS

| Tabla | Lectura | Escritura |
| --- | --- | --- |
| `profiles` | propio perfil + staff | propio perfil; admin gestiona todo |
| `services` | público (solo activos) | staff |
| `business_hours`, `dentists` | público | staff |
| `appointments` | **solo staff** | `insert` público con `status = 'pending'`; resto staff |
| `patients` | **solo staff** | solo staff |
| `contact_submissions` | **solo staff** | `insert` público |

> Los datos clínicos de pacientes nunca son accesibles con la clave anónima.

---

## 📁 Estructura

```
src/
├── app/                  # Providers, router (createBrowserRouter), estilos globales
├── assets/
├── components/
│   ├── ui/               # Button, Input, Select, Textarea, Card, Badge, Modal, StatCard…
│   └── marketing/        # Reveal, SectionHeading, ServiceCard, IconByName
├── features/             # Arquitectura modular (Feature-Sliced simplificado)
│   ├── appointments/     # api/ (hooks TanStack Query) · components/ (agenda) · types.ts
│   ├── auth/             # context/ · hooks/ · components/ProtectedRoute
│   ├── booking/          # odontólogos y horarios (sitio público)
│   ├── contact/          # formulario → contact_submissions
│   ├── dashboard/        # métricas agregadas
│   ├── patients/         # vista patient_overview + historial
│   └── services/         # CRUD de servicios
├── layouts/              # PublicLayout (header/footer/transiciones) · AdminLayout (sidebar)
├── lib/                  # supabaseClient, queryClient, env, formatters, demo/
├── pages/
│   ├── public/           # Home, Servicios, Equipo, Contacto, Agendar, Login
│   └── admin/            # Dashboard, Agenda, Servicios, Pacientes
└── types/                # Tipos de la base de datos
```

Cada feature expone su propia capa `api/`: **la UI nunca llama a Supabase directamente**.
Eso permite intercambiar datos reales por el modo demo sin tocar componentes.

---

## 🗺️ Rutas

**Público** (`PublicLayout` con `AnimatePresence` entre páginas)

| Ruta | Página |
| --- | --- |
| `/` | Home: hero, por qué elegirnos, servicios destacados, testimonios |
| `/servicios` | Grid de tratamientos con `whileInView` + stagger |
| `/equipo` | Perfiles de odontólogos |
| `/contacto` | Formulario validado + mapa + horarios |
| `/agendar` | Reserva en línea (3 pasos: servicio → día/hora → datos) |
| `/login` | Acceso al panel (Supabase Auth) |

**Administración** (`ProtectedRoute` + `AdminLayout` con sidebar colapsable)

| Ruta | Página |
| --- | --- |
| `/admin` | Métricas, tendencia 7 días, próximas citas |
| `/admin/agenda` | **Calendario día/semana, cambio de estado, filtros** |
| `/admin/servicios` | CRUD completo con modal |
| `/admin/pacientes` | Lista derivada de citas + historial por paciente |

---

## 🧠 Decisiones técnicas

- **TanStack Query**: `useQuery` con `placeholderData` para no parpadear al cambiar de día y
  `useMutation` + `invalidateQueries`. El cambio de estado de cita usa **actualización optimista**
  con rollback en `onError`.
- **Motion**: `staggerChildren` en listas (`StaggerGroup` + `fadeInUp`), `AnimatePresence`
  `mode="wait"` para transiciones de ruta, `layoutId` para el indicador de navegación activo.
  Se respeta `prefers-reduced-motion` (CSS + Motion).
- **Tailwind v4**: tema declarado en `src/app/styles.css` con `@theme` (`--color-brand-*`,
  `--color-aqua-*`, `--color-mint-*`) y utilidades propias con `@utility`.
- **TypeScript estricto**: `strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`,
  `noUnusedLocals`, y project references (`tsconfig.app.json` / `tsconfig.node.json`).
- **Code splitting** por ruta (`lazy`) y `manualChunks` para react/supabase/motion/query.
- **Seguridad**: sólo la `anon key` llega al cliente; la autorización real vive en RLS.
