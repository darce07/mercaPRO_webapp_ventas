import { NextResponse } from "next/server";

import { requireAdminServer } from "@/lib/auth/server";

export async function enforceAdminApi() {
  const result = await requireAdminServer();

  if (!result.ok) {
    return {
      denied: true as const,
      response: NextResponse.json(
        { message: result.message },
        { status: result.status },
      ),
    };
  }

  return {
    denied: false as const,
    auth: result.auth,
  };
}
