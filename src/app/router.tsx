import { createBrowserRouter, Navigate } from 'react-router-dom';
import { PublicLayout } from '@/layouts/PublicLayout';
import { AdminLayout } from '@/layouts/AdminLayout';
import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute';
import { RouteError } from '@/pages/RouteError';
import { NotFound } from '@/pages/NotFound';

/**
 * Router basado en layouts (`<Outlet />`) con code-splitting por ruta.
 *  - Rama pública: animaciones de transición (AnimatePresence en PublicLayout).
 *  - Rama /admin: protegida con <ProtectedRoute /> (sesión + rol admin/staff).
 */
export const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    errorElement: <RouteError />,
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await import('@/pages/public/HomePage')).default }),
      },
      {
        path: 'servicios',
        lazy: async () => ({ Component: (await import('@/pages/public/ServicesPage')).default }),
      },
      {
        path: 'equipo',
        lazy: async () => ({ Component: (await import('@/pages/public/TeamPage')).default }),
      },
      {
        path: 'contacto',
        lazy: async () => ({ Component: (await import('@/pages/public/ContactPage')).default }),
      },
      {
        path: 'agendar',
        lazy: async () => ({ Component: (await import('@/pages/public/BookingPage')).default }),
      },
      { path: '*', element: <NotFound /> },
    ],
  },
  {
    path: '/login',
    errorElement: <RouteError />,
    lazy: async () => ({ Component: (await import('@/pages/public/LoginPage')).default }),
  },
  {
    path: '/admin',
    element: (
      <ProtectedRoute>
        <AdminLayout />
      </ProtectedRoute>
    ),
    errorElement: <RouteError />,
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await import('@/pages/admin/DashboardPage')).default }),
      },
      {
        path: 'agenda',
        lazy: async () => ({ Component: (await import('@/pages/admin/AgendaPage')).default }),
      },
      {
        path: 'servicios',
        lazy: async () => ({ Component: (await import('@/pages/admin/ServicesPage')).default }),
      },
      {
        path: 'pacientes',
        lazy: async () => ({ Component: (await import('@/pages/admin/PatientsPage')).default }),
      },
      { path: '*', element: <Navigate to="/admin" replace /> },
    ],
  },
]);
