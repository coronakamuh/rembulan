import { createClient } from "@supabase/supabase-js";

// Kunci "publishable" memang aman ditaruh di aplikasi web.
// Keamanan data dijaga oleh aturan RLS di database (hanya akun yang diizinkan).
const SUPABASE_URL = "https://lebwxqkbpjqqszzvmnas.supabase.co";
const SUPABASE_KEY = "sb_publishable_-ZI4t9ZuLF9LuIee8W_7Fg_EUrgXFat";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    storageKey: "rembulan-auth",
  },
});

export const BUCKET_FOTO = "rembulan-foto";

export function urlFoto(path: string | null | undefined): string | null {
  if (!path) return null;
  return supabase.storage.from(BUCKET_FOTO).getPublicUrl(path).data.publicUrl;
}
