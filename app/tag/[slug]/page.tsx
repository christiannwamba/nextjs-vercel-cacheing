import { notFound } from "next/navigation";
import { Diagnostics } from "@/app/_components/Diagnostics";
import type { CmsPayload } from "@/lib/cms";

// Tag-based on-demand ISR (App Router ONLY).
//
// /tag/a, /tag/b and /tag/c ALL fetch the SAME shared record and tag that fetch
// with `next: { tags: ['shared-content'] }`. A single revalidateTag(
// 'shared-content') refreshes all three at once — WITHOUT listing their paths.
// This is the "one content change -> many pages" cascade.
//
// We intentionally do NOT use generateStaticParams, so each page is generated
// on its FIRST request (when the server is running) rather than at build time —
// this is why fetching our own /api/cms over HTTP is safe here.

const VALID = new Set(["a", "b", "c"]);

// Returning [] (instead of [{slug:'a'},…]) means NOTHING is prerendered at build
// — so we never fetch localhost during `next build`. With dynamicParams = true
// (default), each /tag/* page is generated + cached on its FIRST request (ISR),
// giving every path its own full-route cache. That per-path cache is what makes
// the path-vs-tag contrast work.
export function generateStaticParams() {
  return [];
}

function baseUrl(): string {
  if (process.env.BASE_URL) return process.env.BASE_URL;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!VALID.has(slug)) notFound();

  const renderedAt = new Date().toISOString();

  // force-cache + tags => cached indefinitely until revalidateTag / revalidatePath.
  const res = await fetch(`${baseUrl()}/api/cms?key=shared`, {
    cache: "force-cache",
    next: { tags: ["shared-content"] },
  });
  const data: CmsPayload = await res.json();

  return (
    <Diagnostics
      title={`/tag/${slug} — Tag-based ISR`}
      mode="fetch · next: { tags: ['shared-content'] }"
      renderedAt={renderedAt}
      data={data}
      expectedCache="x-vercel-cache: MISS (first) → HIT → refreshed together after revalidateTag"
      notes={[
        "All of /tag/a, /tag/b, /tag/c share ONE tagged fetch — same value & timestamp.",
        "POST /api/revalidate-tag → ALL THREE show the new value on next request, no paths listed.",
        "Contrast: POST /api/revalidate-path?path=/tag/a refreshes ONLY /tag/a; b & c stay stale.",
        "That contrast is the whole point: tag = invalidate by content, path = enumerate every URL.",
      ]}
      curl={[
        "# cascade (refreshes a, b AND c):",
        'curl -X POST "http://localhost:3000/api/revalidate-tag"',
        "# path-only contrast (refreshes a; b & c stay stale):",
        'curl -X POST "http://localhost:3000/api/revalidate-path?path=/tag/a"',
      ]}
    />
  );
}
