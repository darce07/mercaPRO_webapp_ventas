import { NextRequest, NextResponse } from "next/server";

import { enforceAdminApi } from "@/lib/auth/api-guard";
import { updateOrderStatus } from "@/lib/product-repository";

export const dynamic = "force-dynamic";

type Params = {
  params: Promise<{ id: string }>;
};

type UpdateOrderStatusBody = {
  status?: string;
};

export async function PATCH(request: NextRequest, { params }: Params) {
  const guard = await enforceAdminApi();
  if (guard.denied) return guard.response;

  const { id } = await params;
  const body = (await request.json().catch(() => ({}))) as UpdateOrderStatusBody;
  const status = body.status?.trim();

  if (!status) {
    return NextResponse.json(
      { message: "Debes enviar el estado del pedido." },
      { status: 400 },
    );
  }

  const updated = await updateOrderStatus(id, status);
  if (!updated) {
    return NextResponse.json(
      { message: "No se encontro el pedido." },
      { status: 404 },
    );
  }

  return NextResponse.json({ ok: true });
}
