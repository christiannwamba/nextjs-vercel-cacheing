// Tiny in-memory "mock CMS" — stands in for the Sitecore GraphQL fetch.
//
// Two access paths use this module:
//  1. Server Components read it directly via getRecord() (build-safe, no HTTP).
//     This is how /ssg, /ssr, /isr-time and /isr-on-demand get their data, so
//     caching is controlled purely by Next route-segment config.
//  2. The /api/cms route handler exposes it over HTTP so it is curl-able and so
//     the /tag/* pages can `fetch()` it with `next: { tags }` (tag-based
//     revalidation requires a real fetch).
//
// NOTE: the store is in-memory. With `next start` (single process) it persists,
// so value-bumps are visible. On Vercel's ephemeral serverless instances the
// version counter may reset per instance — but the `generatedAt` timestamp is
// freshly computed on every read, so revalidation is always visibly observable.

type Record = { value: string; version: number };

const store = new Map<string, Record>();

function ensure(key: string): Record {
  let rec = store.get(key);
  if (!rec) {
    rec = { value: `${key}-content`, version: 1 };
    store.set(key, rec);
  }
  return rec;
}

export type CmsPayload = {
  key: string;
  value: string;
  version: number;
  /** When this read happened — changes every time the CMS is hit. */
  generatedAt: string;
};

/** Optionally simulate a slow upstream (Sitecore GraphQL) with `delayMs`. */
export async function getRecord(
  key: string,
  opts: { delayMs?: number } = {},
): Promise<CmsPayload> {
  const rec = ensure(key);
  if (opts.delayMs && opts.delayMs > 0) {
    await new Promise((r) => setTimeout(r, opts.delayMs));
  }
  return {
    key,
    value: rec.value,
    version: rec.version,
    generatedAt: new Date().toISOString(),
  };
}

/** Mutate the stored record — simulates an editor publishing in the CMS. */
export function bumpRecord(key: string): CmsPayload {
  const rec = ensure(key);
  rec.version += 1;
  rec.value = `${key}-content-v${rec.version}`;
  return {
    key,
    value: rec.value,
    version: rec.version,
    generatedAt: new Date().toISOString(),
  };
}
