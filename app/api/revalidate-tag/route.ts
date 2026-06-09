import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { bumpRecord } from "@/lib/cms";

// TAG-based on-demand revalidation (App Router only).
// One call refreshes EVERY page that fetched with next: { tags: ['shared-content'] }
// — /tag/a, /tag/b, /tag/c — without naming any of their paths.
export const dynamic = "force-dynamic";

export async function POST(_req: NextRequest) {
  // simulate the editor publishing the shared record
  const updated = bumpRecord("shared");

  revalidateTag("shared-content");

  return NextResponse.json({
    revalidated: true,
    tag: "shared-content",
    updated,
    note: "All pages tagged 'shared-content' (/tag/a, /tag/b, /tag/c) refresh on next request.",
    now: new Date().toISOString(),
  });
}
