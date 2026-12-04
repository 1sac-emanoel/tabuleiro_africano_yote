import type { SupabaseClient } from '@supabase/supabase-js';

const url: string = import.meta.env.VITE_SUPABASE_URL || '';
const anonKey: string = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isPostgresConfigured = Boolean(url && anonKey);

let client: Promise<SupabaseClient> | null = null;

/** Carrega a biblioteca só quando o PostgreSQL está configurado. */
export function getSupabaseClient(): Promise<SupabaseClient> {
  client ??= import('@supabase/supabase-js').then(({ createClient }) => createClient(url, anonKey));
  return client;
}
