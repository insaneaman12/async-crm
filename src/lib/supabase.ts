import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'http://localhost:54321';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function resetDemoState() {
  const response = await supabase.functions.invoke('reset-demo-state');
  return response.data;
}

export async function generateConsideration(personId: string) {
  const response = await supabase.functions.invoke('generate-consideration', {
    body: { person_id: personId },
  });
  return response.data;
}
