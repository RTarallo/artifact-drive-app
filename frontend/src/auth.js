import { createClient } from "@supabase/supabase-js";

let client = null;

// Busca a config pública no backend. Se o login não estiver habilitado, retorna null.
export async function initAuth() {
  try {
    const res = await fetch("/api/config");
    const cfg = await res.json();
    if (!cfg.authEnabled) return null;
    client = createClient(cfg.supabaseUrl, cfg.supabasePublishableKey, {
      auth: { persistSession: true, autoRefreshToken: true }
    });
    return client;
  } catch (_) {
    return null;
  }
}

export function getClient() {
  return client;
}

export async function getAccessToken() {
  if (!client) return null;
  const { data } = await client.auth.getSession();
  return data.session?.access_token || null;
}
