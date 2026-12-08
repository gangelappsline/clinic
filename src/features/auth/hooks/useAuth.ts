import { useContext } from 'react';
import { AuthContext, type AuthContextValue } from '@/features/auth/context/AuthContext';

/** Acceso tipado al contexto de autenticación. */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  }
  return context;
}
