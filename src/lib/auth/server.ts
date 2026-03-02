import type { SupabaseClient } from "@supabase/supabase-js";

import { normalizeRole, type AppRole } from "@/lib/auth/roles";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export type CurrentAuthContext = {
  userId: string | null;
  email: string | null;
  role: AppRole | null;
  isAuthenticated: boolean;
};

export async function getCurrentAuthContext(): Promise<CurrentAuthContext> {
  const supabase = await getSupabaseServerClient();

  if (!supabase) {
    return {
      userId: null,
      email: null,
      role: null,
      isAuthenticated: false,
    };
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return {
      userId: null,
      email: null,
      role: null,
      isAuthenticated: false,
    };
  }

  await ensureProfileAndSyncRole(supabase);

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  return {
    userId: user.id,
    email: user.email ?? null,
    role: normalizeRole(profile?.role),
    isAuthenticated: true,
  };
}

async function ensureProfileAndSyncRole(supabase: SupabaseClient) {
  await supabase.rpc("ensure_profile_for_auth_user");
  await supabase.rpc("sync_profile_role_from_whitelist");
}

export async function requireAdminServer() {
  const auth = await getCurrentAuthContext();

  if (!auth.isAuthenticated) {
    return {
      ok: false as const,
      status: 401 as const,
      message: "No autenticado.",
      auth,
    };
  }

  if (auth.role !== "ADMIN") {
    return {
      ok: false as const,
      status: 403 as const,
      message: "No autorizado.",
      auth,
    };
  }

  return {
    ok: true as const,
    auth,
  };
}

export function resolvePostLoginRedirect(
  auth: Pick<CurrentAuthContext, "isAuthenticated" | "role">,
  nextPath?: string,
) {
  const sanitizedNextPath = sanitizeNextPath(nextPath);
  const isAdmin = auth.role === "ADMIN";

  if (!auth.isAuthenticated) {
    return "/login";
  }

  if (sanitizedNextPath?.startsWith("/admin")) {
    return isAdmin ? sanitizedNextPath : "/403";
  }

  if (sanitizedNextPath) {
    return sanitizedNextPath;
  }

  return isAdmin ? "/admin/dashboard" : "/cuenta";
}

export function sanitizeNextPath(value?: string) {
  if (!value) return undefined;
  if (!value.startsWith("/")) return undefined;
  if (value.startsWith("//")) return undefined;
  return value;
}
