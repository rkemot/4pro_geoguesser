import { createClient } from "@supabase/supabase-js";

// Używany tylko po stronie serwera (route handlers i server components).
// Klucz publishable daje rolę anon: tabele są zablokowane, działają tylko funkcje SQL (rpc).
export function supabaseServer() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Brak SUPABASE_URL lub SUPABASE_PUBLISHABLE_KEY w .env.local");
  return createClient(url, key, { auth: { persistSession: false } });
}
