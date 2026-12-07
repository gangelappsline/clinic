import { supabase } from '@/lib/supabaseClient';
import { isDemoMode } from '@/lib/env';
import { demoDb, slugify } from '@/lib/demo/db';
import type { Service, ServiceInput } from '@/types/database';

/** Capa de acceso a datos. Toda la UI habla con estas funciones, nunca con Supabase directo. */
export const servicesApi = {
  async list(onlyActive = false): Promise<Service[]> {
    if (isDemoMode) return demoDb.listServices(onlyActive);

    let query = supabase.from('services').select('*').order('sort_order', { ascending: true });
    if (onlyActive) query = query.eq('is_active', true);

    const { data, error } = await query.returns<Service[]>();
    if (error) throw new Error(error.message);
    return data ?? [];
  },

  async create(input: ServiceInput): Promise<Service> {
    if (isDemoMode) return demoDb.createService(input);

    const { data, error } = await supabase
      .from('services')
      .insert({ ...input, slug: input.slug || slugify(input.name) })
      .select()
      .single<Service>();
    if (error) throw new Error(error.message);
    return data;
  },

  async update(id: string, input: Partial<ServiceInput>): Promise<Service> {
    if (isDemoMode) return demoDb.updateService(id, input);

    const { data, error } = await supabase
      .from('services')
      .update(input)
      .eq('id', id)
      .select()
      .single<Service>();
    if (error) throw new Error(error.message);
    return data;
  },

  async remove(id: string): Promise<void> {
    if (isDemoMode) {
      await demoDb.deleteService(id);
      return;
    }
    const { error } = await supabase.from('services').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },
};
