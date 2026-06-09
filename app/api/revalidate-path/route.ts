import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { bumpRecord } from "@/lib/cms";

// PATH-based on-demand revalidation. You must name the exact path.
// Defaults to /isr-on-demand; pass ?path=/tag/a for the tag-contrast demo.
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const path = req.nextUrl.searchParams.get("path") ?? "/isr-on-demand";

  // bump the underlying content so the regenerated page visibly changes
  if (path === "/isr-on-demand") bumpRecord("on-demand");
  else if (path.startsWith("/tag/")) bumpRecord("shared");

  revalidatePath(path);

  return NextResponse.json({
    revalidated: true,
    path,
    note: "Only this path was refreshed. Other pages (even with the same content) stay stale.",
    now: new Date().toISOString(),
  });
}
