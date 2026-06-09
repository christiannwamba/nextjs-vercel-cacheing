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

  // Next 16 requires a cache-life profile. { expire: 0 } = immediate expiration
  // so the change is visible on the very NEXT request (CMS-webhook semantics).
  // Use "max" instead for stale-while-revalidate behaviour.
  revalidateTag("shared-content", { expire: 0 });

  return NextResponse.json({
    revalidated: true,
    tag: "shared-content",
    updated,
    note: "All pages tagged 'shared-content' (/tag/a, /tag/b, /tag/c) refresh on next request.",
    now: new Date().toISOString(),
  });
}
