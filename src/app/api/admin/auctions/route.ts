import { NextRequest, NextResponse } from "next/server";

import { enforceAdminApi } from "@/lib/auth/api-guard";
import { createAuction, type AuctionInput } from "@/lib/product-repository";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const guard = await enforceAdminApi();
  if (guard.denied) return guard.response;

  const body = (await request.json().catch(() => null)) as AuctionInput | null;
  if (!isValidAuctionInput(body)) {
    return NextResponse.json(
      { message: "Payload invalido para crear subasta." },
      { status: 400 },
    );
  }

  const id = await createAuction(body);
  return NextResponse.json({ id }, { status: 201 });
}

function isValidAuctionInput(value: unknown): value is AuctionInput {
  if (!value || typeof value !== "object") return false;
  const payload = value as Record<string, unknown>;

  return (
    typeof payload.productId === "string" &&
    typeof payload.startPrice === "number" &&
    typeof payload.endsAt === "string"
  );
}
