import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/queryClient';
import { supabase } from '@/lib/supabaseClient';
import { isDemoMode } from '@/lib/env';
import { demoDb } from '@/lib/demo/db';
import type { BusinessHour, Dentist } from '@/types/database';

/** Odontólogos activos (para el paso 2 del formulario público de reserva). */
export function useDentists() {
  return useQuery({
    queryKey: queryKeys.dentists.list,
    queryFn: async (): Promise<Dentist[]> => {
      if (isDemoMode) return demoDb.listDentists();
      const { data, error } = await supabase
        .from('dentists')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true })
        .returns<Dentist[]>();
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });
}

/** Horario de atención de la clínica. */
export function useBusinessHours() {
  return useQuery({
    queryKey: queryKeys.businessHours.list,
    queryFn: async (): Promise<BusinessHour[]> => {
      if (isDemoMode) return demoDb.listBusinessHours();
      const { data, error } = await supabase
        .from('business_hours')
        .select('*')
        .order('day_of_week', { ascending: true })
        .returns<BusinessHour[]>();
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });
}
