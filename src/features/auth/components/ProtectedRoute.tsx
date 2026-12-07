import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/useAuth';

/**
 * Bloquea rutas privadas.
 * - Sin sesión → /login (guardando el destino en `state.from`).
 * - Con sesión pero sin rol admin/staff → pantalla de acceso denegado.
 */
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isLoading, isAuthenticated, isStaff, profile } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="grid min-h-dvh place-items-center bg-slate-ui">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <Loader2 className="size-6 animate-spin text-brand-500" />
          <p className="text-sm">Verificando sesión…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  // Si el perfil aún no llegó (o no tiene rol válido) no dejamos pasar.
  if (!isStaff && profile) {
    return (
      <div className="grid min-h-dvh place-items-center bg-slate-ui px-6">
        <div className="max-w-sm rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-soft">
          <h1 className="font-display text-lg font-semibold text-slate-900">Acceso restringido</h1>
          <p className="mt-2 text-sm text-slate-500">
            Tu cuenta no tiene permisos de administración. Contacta a la persona responsable de la
            clínica para que habilite tu acceso.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
