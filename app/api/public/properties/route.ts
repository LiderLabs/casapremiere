// The one unauthenticated endpoint: the repository-backed catalogue, in grid order, as the
// components' own `Property` shape.
//
// Cacheable for a minute at the edge (`s-maxage=60`).
import { NextResponse } from "next/server";

import { PROPERTIES } from "@/lib/properties";

export const dynamic = "force-dynamic";

export function GET() {
  const response = NextResponse.json({ properties: PROPERTIES });

  response.headers.set(
    "Cache-Control",
    "public, s-maxage=60, stale-while-revalidate=300",
  );

  return response;
}
