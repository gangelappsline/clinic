import { supabase } from '@/lib/supabaseClient';
import { isDemoMode } from '@/lib/env';
import { demoDb } from '@/lib/demo/db';
import type { ContactInput, ContactSubmission } from '@/types/database';

export const contactApi = {
  async submit(input: ContactInput): Promise<ContactSubmission> {
    if (isDemoMode) return demoDb.createContactSubmission(input);

    const { data, error } = await supabase
      .from('contact_submissions')
      .insert(input)
      .select()
      .single<ContactSubmission>();
    if (error) throw new Error(error.message);
    return data;
  },

  async list(): Promise<ContactSubmission[]> {
    if (isDemoMode) return demoDb.listContactSubmissions();

    const { data, error } = await supabase
      .from('contact_submissions')
      .select('*')
      .order('created_at', { ascending: false })
      .returns<ContactSubmission[]>();
    if (error) throw new Error(error.message);
    return data ?? [];
  },
};
