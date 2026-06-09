import { NextRequest, NextResponse } from "next/server";
import { getRecord } from "@/lib/cms";

// The mock CMS endpoint. Always dynamic so each hit returns a fresh generatedAt;
// caching/tagging is the *caller's* responsibility (e.g. the /tag/* pages).
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const key = req.nextUrl.searchParams.get("key") ?? "shared";
  const delay = Number(req.nextUrl.searchParams.get("delay") ?? "0");
  const data = await getRecord(key, { delayMs: Number.isFinite(delay) ? delay : 0 });
  return NextResponse.json(data, {
    headers: { "cache-control": "no-store" },
  });
}
