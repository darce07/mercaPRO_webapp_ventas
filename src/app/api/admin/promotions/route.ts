import { NextRequest, NextResponse } from "next/server";

import { enforceAdminApi } from "@/lib/auth/api-guard";
import { createPromotion, type PromotionInput } from "@/lib/product-repository";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const guard = await enforceAdminApi();
  if (guard.denied) return guard.response;

  const body = (await request.json().catch(() => null)) as PromotionInput | null;
  if (!isValidPromotionInput(body)) {
    return NextResponse.json(
      { message: "Payload invalido para crear promocion." },
      { status: 400 },
    );
  }

  const id = await createPromotion(body);
  return NextResponse.json({ id }, { status: 201 });
}

function isValidPromotionInput(value: unknown): value is PromotionInput {
  if (!value || typeof value !== "object") return false;
  const payload = value as Record<string, unknown>;

  return (
    typeof payload.title === "string" &&
    typeof payload.description === "string" &&
    typeof payload.discountPercent === "number"
  );
}
