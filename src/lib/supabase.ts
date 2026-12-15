import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Ommaviy ("publishable") kalit: u brauzerda baribir ko'rinadi, shuning uchun kodda turishi xavfsiz.
// Ma'lumotlarni Row Level Security qoidalari himoya qiladi (supabase/setup.sql).
// .env faylida VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY bersangiz, ular ustun turadi.
const DEFAULT_URL = 'https://kuwzknjvvobedpkwkcfs.supabase.co';
const DEFAULT_KEY = 'sb_publishable_GtmzRa_WoUQVC2m4JkW4Sg_XAM61yH4';

const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || DEFAULT_URL;
const key = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || DEFAULT_KEY;

export const isSupabaseConfigured = Boolean(
  url && key && url.startsWith('https://') && !url.includes('YOUR_PROJECT')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url!, key!, {
      auth: { persistSession: true, autoRefreshToken: true },
    })
  : null;

/** Rasmlar va PDF fayllar saqlanadigan Storage bucket nomi (setup.sql bilan bir xil). */
export const STORAGE_BUCKET = 'portfolio';
export const ITEMS_TABLE = 'portfolio_items';
