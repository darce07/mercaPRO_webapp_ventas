import { NextRequest, NextResponse } from "next/server";

import { enforceAdminApi } from "@/lib/auth/api-guard";

export const dynamic = "force-dynamic";

type Params = {
  params: Promise<{ id: string }>;
};

type AttachImageBody = {
  imageUrl?: string;
};

export async function POST(request: NextRequest, { params }: Params) {
  const guard = await enforceAdminApi();
  if (guard.denied) return guard.response;

  const { id } = await params;
  const body = (await request.json().catch(() => ({}))) as AttachImageBody;
  const imageUrl = body.imageUrl?.trim();

  if (!imageUrl) {
    return NextResponse.json(
      { message: "Debes enviar imageUrl." },
      { status: 400 },
    );
  }

  // Punto de extension para integrar storage real de imagenes.
  return NextResponse.json({
    ok: true,
    productId: id,
    imageUrl,
    message: "Imagen validada para asociacion.",
  });
}
