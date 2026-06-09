import { NextRequest, NextResponse } from "next/server";
import { bumpRecord } from "@/lib/cms";

// Simulate an editor publishing a change in the CMS (bumps value + version).
// Does NOT revalidate anything by itself — call /api/revalidate-tag or
// /api/revalidate-path afterwards to push the change to the cached pages.
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const key = req.nextUrl.searchParams.get("key") ?? "shared";
  const updated = bumpRecord(key);
  return NextResponse.json({ ok: true, updated });
}
