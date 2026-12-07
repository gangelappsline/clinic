import { createClient } from '@supabase/supabase-js';
import { isDemoMode, supabaseAnonKey, supabaseUrl } from '@/lib/env';

/**
 * Cliente único de Supabase para toda la app.
 *
 * En modo demo no se habla con Supabase, pero el cliente se construye igual
 * contra una URL ficticia para no propagar `null` por toda la aplicación
 * (las llamadas reales se interceptan en `src/lib/demo/`).
 */
export const supabase = createClient(
  isDemoMode && !supabaseUrl ? 'https://demo.supabase.local' : supabaseUrl,
  isDemoMode && !supabaseAnonKey ? 'demo-anon-key' : supabaseAnonKey,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  },
);
