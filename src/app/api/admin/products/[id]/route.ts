import { NextRequest, NextResponse } from "next/server";

import { enforceAdminApi } from "@/lib/auth/api-guard";
import { deleteProduct, updateProduct, type ProductPatchInput } from "@/lib/product-repository";

export const dynamic = "force-dynamic";

type Params = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: NextRequest, { params }: Params) {
  const guard = await enforceAdminApi();
  if (guard.denied) return guard.response;

  const { id } = await params;
  const body = (await request.json().catch(() => null)) as ProductPatchInput | null;

  if (!body || typeof body !== "object") {
    return NextResponse.json({ message: "Payload invalido." }, { status: 400 });
  }

  const updated = await updateProduct(id, body);
  if (!updated) {
    return NextResponse.json(
      { message: "No se pudo actualizar el producto." },
      { status: 404 },
    );
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(_: NextRequest, { params }: Params) {
  const guard = await enforceAdminApi();
  if (guard.denied) return guard.response;

  const { id } = await params;
  const deleted = await deleteProduct(id);

  if (!deleted) {
    return NextResponse.json(
      { message: "No se encontro el producto." },
      { status: 404 },
    );
  }

  return NextResponse.json({ ok: true });
}
