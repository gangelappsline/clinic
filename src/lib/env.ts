/**
 * Lectura tipada de las variables de entorno de Vite.
 * Si faltan las credenciales de Supabase la app arranca en MODO DEMO
 * (datos en memoria) para que la UI sea navegable sin backend.
 */

const rawUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabaseUrl = rawUrl?.trim() ?? '';
export const supabaseAnonKey = rawKey?.trim() ?? '';

/** ¿Hay credenciales válidas de Supabase? */
export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    /^https?:\/\//.test(supabaseUrl) &&
    !supabaseUrl.includes('tu-proyecto'),
);

const explicitDemoFlag = (import.meta.env.VITE_DEMO_MODE as string | undefined)?.trim().toLowerCase();

/** Modo demo activo (sin backend real). */
export const isDemoMode =
  explicitDemoFlag === 'true' ? true : explicitDemoFlag === 'false' ? false : !isSupabaseConfigured;

export const env = {
  supabaseUrl,
  supabaseAnonKey,
  isSupabaseConfigured,
  isDemoMode,
} as const;
