import { NextRequest, NextResponse } from "next/server";

import { enforceAdminApi } from "@/lib/auth/api-guard";
import { createProduct, type ProductMutationInput } from "@/lib/product-repository";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const guard = await enforceAdminApi();
  if (guard.denied) return guard.response;

  const body = (await request.json().catch(() => null)) as
    | ProductMutationInput
    | null;

  if (!isValidProductInput(body)) {
    return NextResponse.json(
      { message: "Payload invalido para crear producto." },
      { status: 400 },
    );
  }

  const id = await createProduct(body);
  return NextResponse.json({ id }, { status: 201 });
}

function isValidProductInput(value: unknown): value is ProductMutationInput {
  if (!value || typeof value !== "object") return false;

  const payload = value as Record<string, unknown>;
  return (
    typeof payload.slug === "string" &&
    typeof payload.title === "string" &&
    typeof payload.category === "string" &&
    typeof payload.price === "number" &&
    typeof payload.badge === "string" &&
    typeof payload.condition === "string" &&
    typeof payload.city === "string" &&
    typeof payload.stockLabel === "string" &&
    typeof payload.shippingEta === "string" &&
    typeof payload.image === "string" &&
    typeof payload.description === "string" &&
    Array.isArray(payload.specs)
  );
}
