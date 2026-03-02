import { NextRequest, NextResponse } from "next/server";

import { searchProductSuggestions } from "@/lib/product-repository";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  const limitParam = Number(request.nextUrl.searchParams.get("limit"));
  const limit = Number.isFinite(limitParam)
    ? Math.min(Math.max(limitParam, 1), 12)
    : 8;

  if (query.length < 2) {
    return NextResponse.json([]);
  }

  const suggestions = await searchProductSuggestions(query, limit);
  return NextResponse.json(suggestions);
}
