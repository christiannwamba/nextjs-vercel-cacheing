import { Diagnostics } from "@/app/_components/Diagnostics";
import { getRecord } from "@/lib/cms";

// ISR time-based: static, but regenerated in the background at most every 30s.
export const revalidate = 30;

export default async function Page() {
  const renderedAt = new Date().toISOString();
  const data = await getRecord("isr-time");

  return (
    <Diagnostics
      title="/isr-time — ISR (time-based)"
      mode="revalidate = 30 · stale-while-revalidate"
      renderedAt={renderedAt}
      data={data}
      expectedCache="x-vercel-cache: HIT (fresh) → STALE (just past window) → HIT (refreshed)"
      notes={[
        "Within the 30s window both timestamps are stable (served from cache).",
        "After 30s, the NEXT request still returns the OLD value instantly (STALE)…",
        "…and triggers a background regeneration. A later request shows the new timestamp.",
        "No visitor ever waits for the regeneration.",
      ]}
      curl={[
        "# 1) hit twice quickly: identical timestamp, HIT",
        "# 2) wait > 30s, hit once: OLD timestamp + x-nextjs-cache: STALE",
        "# 3) hit again: NEW timestamp, back to HIT",
        'for i in 1 2; do curl -sI http://localhost:3000/isr-time | grep -i x-nextjs-cache; done',
      ]}
    />
  );
}
