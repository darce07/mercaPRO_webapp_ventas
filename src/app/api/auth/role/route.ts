import { NextResponse } from "next/server";

import { getCurrentAuthContext } from "@/lib/auth/server";
import { getSupabaseEnv } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export async function GET() {
  const env = getSupabaseEnv();
  if (!env.configured) {
    return NextResponse.json({
      configured: false,
      authenticated: false,
      role: null,
      userId: null,
      email: null,
    });
  }

  const context = await getCurrentAuthContext();

  return NextResponse.json({
    configured: true,
    authenticated: context.isAuthenticated,
    role: context.role,
    userId: context.userId,
    email: context.email,
  });
}
