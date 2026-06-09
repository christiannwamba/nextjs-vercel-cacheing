export const dynamic = "force-static";

type Item = { route: string; label: string };

const rendering: Item[] = [
  { route: "/ssg", label: "Static (SSG) — timestamp frozen at build, only changes on redeploy." },
  { route: "/ssr", label: "Server-rendered — runs a function every request, timestamp always changes." },
  { route: "/isr-time", label: "ISR time-based (revalidate: 30) — stale-while-revalidate after the window." },
  { route: "/isr-on-demand", label: "ISR on-demand (path) — only refreshes when /api/revalidate-path is called." },
];

const tags: Item[] = [
  { route: "/tag/a", label: "Tag-based page A — fetches shared content tagged 'shared-content'." },
  { route: "/tag/b", label: "Tag-based page B — same shared content, no per-path knowledge needed." },
  { route: "/tag/c", label: "Tag-based page C — one revalidateTag refreshes A, B and C at once." },
];

const redirects: Item[] = [
  { route: "/redirect-inapp", label: "In-app redirect via proxy (middleware) — costs a function invocation." },
  { route: "/redirect-edge", label: "Edge redirect via vercel.json — runs before compute, no invocation." },
];

const extra: Item[] = [
  { route: "/images", label: "(Stretch) next/image — /_next/image transforms & unbounded ?w/?q variants." },
];

function Group({ title, items }: { title: string; items: Item[] }) {
  return (
    <>
      <p className="section-label">{title}</p>
      <div className="index-grid">
        {items.map((it) => (
          <a key={it.route} className="index-item" href={it.route}>
            <div className="route">{it.route}</div>
            <div className="desc">{it.label}</div>
          </a>
        ))}
      </div>
    </>
  );
}

export default function Home() {
  return (
    <>
      <h1>Rendering, Caching &amp; Redirects POC</h1>
      <p style={{ color: "var(--muted)" }}>
        Step through each rendering strategy and watch the timestamp + <code>x-vercel-cache</code> header
        behave differently. Recreates the Allen &amp; Overy cost levers in miniature. See{" "}
        <code>README.md</code> for the full runbook.
      </p>

      <Group title="Rendering strategies" items={rendering} />
      <Group title="On-demand ISR — tag cascade (App Router only)" items={tags} />
      <Group title="Redirects — edge vs in-app" items={redirects} />
      <Group title="Optional stretch" items={extra} />

      <p className="section-label">Revalidation endpoints</p>
      <pre>{`# Path-based: refresh ONE named route (default /isr-on-demand)
curl -X POST "http://localhost:3000/api/revalidate-path?path=/isr-on-demand"

# Tag-based: bump shared content + refresh ALL /tag/* at once
curl -X POST "http://localhost:3000/api/revalidate-tag"

# Read the mock CMS directly
curl "http://localhost:3000/api/cms?key=ssr"`}</pre>
    </>
  );
}
