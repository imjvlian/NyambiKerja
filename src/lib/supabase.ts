import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export function supabaseConfig(url?: string, publishableKey?: string) {
  const endpoint = url?.trim().replace(/\/$/, '');
  const key = publishableKey?.trim();
  if (!endpoint || !/^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(endpoint)) {
    throw new Error('Periksa EXPO_PUBLIC_SUPABASE_URL di .env.local.');
  }
  if (!key || !/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) {
    throw new Error('Periksa EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY di .env.local.');
  }
  return { endpoint, key };
}

let client: SupabaseClient | undefined;

// Inisialisasi hanya saat fitur terhubung digunakan. Sesi demo tetap terpisah.
export function getSupabase() {
  if (client) return client;
  const { endpoint, key } = supabaseConfig(
    process.env.EXPO_PUBLIC_SUPABASE_URL,
    process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
  client = createClient(endpoint, key, {
    auth: { persistSession: false, detectSessionInUrl: false, autoRefreshToken: false },
  });
  return client;
}
