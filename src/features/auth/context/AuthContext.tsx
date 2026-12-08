import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabaseClient';
import { isDemoMode } from '@/lib/env';
import { demoDb } from '@/lib/demo/db';
import type { Profile, UserRole } from '@/types/database';

export interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  role: UserRole | null;
  /** true mientras se resuelve la sesión inicial (evita parpadeos en /admin). */
  isLoading: boolean;
  isAuthenticated: boolean;
  isStaff: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const DEMO_SESSION_KEY = 'clinic.demo.session';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  /** Carga el perfil (rol) del usuario autenticado desde `profiles`. */
  const loadProfile = useCallback(async (userId: string): Promise<Profile | null> => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle<Profile>();

    if (error) {
      console.error('[auth] No se pudo cargar el perfil:', error.message);
      return null;
    }
    // Si el perfil no existe todavía, asumimos 'staff' (el RLS seguirá mandando).
    return data ?? null;
  }, []);

  useEffect(() => {
    let cancelled = false;

    /* ── Modo demo: sesión persistida en localStorage ─────────────────── */
    if (isDemoMode) {
      const stored = localStorage.getItem(DEMO_SESSION_KEY);
      if (stored) {
        try {
          const parsed = JSON.parse(stored) as { user: User; profile: Profile };
          setSession({ user: parsed.user } as Session);
          setProfile(parsed.profile);
        } catch {
          localStorage.removeItem(DEMO_SESSION_KEY);
        }
      }
      setIsLoading(false);
      return () => {
        cancelled = true;
      };
    }

    /* ── Supabase real: sesión inicial + listener ─────────────────────── */
    const bootstrap = async () => {
      const { data } = await supabase.auth.getSession();
      if (cancelled) return;
      setSession(data.session);
      if (data.session?.user) {
        const p = await loadProfile(data.session.user.id);
        if (!cancelled) setProfile(p);
      }
      if (!cancelled) setIsLoading(false);
    };

    void bootstrap();

    const { data: subscription } = supabase.auth.onAuthStateChange(async (event, nextSession) => {
      if (cancelled) return;

      setSession(nextSession);

      if (event === 'SIGNED_OUT' || !nextSession?.user) {
        setProfile(null);
        setIsLoading(false);
        return;
      }

      if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION' || event === 'TOKEN_REFRESHED') {
        const p = await loadProfile(nextSession.user.id);
        if (!cancelled) setProfile(p);
        setIsLoading(false);
      }
    });

    return () => {
      cancelled = true;
      subscription.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (isDemoMode) {
      const { user, profile: demoProfile } = await demoDb.signIn(email, password);
      const demoUser = { ...user, email } as unknown as User;
      localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify({ user: demoUser, profile: demoProfile }));
      setSession({ user: demoUser } as Session);
      setProfile(demoProfile);
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(translateAuthError(error.message));

    if (data.user) {
      const p = await loadProfile(data.user.id);
      setProfile(p);
    }
  }, [loadProfile]);

  const signOut = useCallback(async () => {
    if (isDemoMode) {
      localStorage.removeItem(DEMO_SESSION_KEY);
      setSession(null);
      setProfile(null);
      return;
    }
    await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
  }, []);

  const value = useMemo<AuthContextValue>(() => {
    const role = profile?.role ?? null;
    return {
      user: session?.user ?? null,
      session,
      profile,
      role,
      isLoading,
      isAuthenticated: Boolean(session?.user),
      isStaff: role === 'admin' || role === 'staff',
      signIn,
      signOut,
    };
  }, [session, profile, isLoading, signIn, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function translateAuthError(message: string): string {
  const map: Record<string, string> = {
    'Invalid login credentials': 'Correo o contraseña incorrectos.',
    'Email not confirmed': 'Debes confirmar tu correo antes de iniciar sesión.',
    'Too many requests': 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.',
  };
  return map[message] ?? message;
}
