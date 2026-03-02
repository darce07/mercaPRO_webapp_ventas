import { NextRequest, NextResponse } from "next/server";

import {
  getCurrentAuthContext,
  resolvePostLoginRedirect,
} from "@/lib/auth/server";

export const dynamic = "force-dynamic";

type RedirectBody = {
  nextPath?: string;
};

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as RedirectBody;
  const auth = await getCurrentAuthContext();

  const redirectTo = resolvePostLoginRedirect(auth, body.nextPath);

  return NextResponse.json({ redirectTo });
}
