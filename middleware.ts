import type { NextRequest } from "next/server";

import { requireAdminMiddleware } from "./src/lib/supabase/middleware";

export function middleware(request: NextRequest) {
  return requireAdminMiddleware(request);
}

export const config = {
  matcher: ["/admin/:path*"],
};
