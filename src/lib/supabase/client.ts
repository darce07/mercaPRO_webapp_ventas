"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

import { getSupabaseEnv } from "@/lib/supabase/env";

let client: SupabaseClient | null = null;

export function getSupabaseBrowserClient() {
  const env = getSupabaseEnv();
  if (!env.configured || !env.url || !env.anonKey) return null;

  if (!client) {
    client = createBrowserClient(env.url, env.anonKey);
  }

  return client;
}
