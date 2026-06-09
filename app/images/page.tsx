import Image from "next/image";

export const dynamic = "force-static";

// Optional stretch: each distinct size/quality is a separate /_next/image
// transformation + cache entry. Unrestricted ?w / ?q values create unbounded
// variants — a real Vercel cost driver.
const variants = [
  { w: 200, q: 75 },
  { w: 400, q: 75 },
  { w: 400, q: 40 },
  { w: 800, q: 90 },
];

export default function Page() {
  return (
    <section className="card">
      <h1>/images — Image Optimization</h1>
      <p className="badge">next/image · /_next/image transforms</p>
      <p style={{ color: "var(--muted)" }}>
        Open DevTools → Network and filter for <code>/_next/image</code>. Each tile below is a
        distinct width/quality, so each is a separate optimization + cache entry. On Vercel watch
        <em> Image Transformations</em> and <em>Image Cache Writes/Reads</em> climb.
      </p>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 16 }}>
        {variants.map((v) => (
          <figure key={`${v.w}-${v.q}`} style={{ margin: 0 }}>
            <Image
              src="https://picsum.photos/id/237/1200/800"
              alt={`w=${v.w} q=${v.q}`}
              width={v.w}
              height={Math.round((v.w * 2) / 3)}
              quality={v.q}
            />
            <figcaption style={{ color: "var(--muted)", fontSize: ".8rem" }}>
              w={v.w} · q={v.q}
            </figcaption>
          </figure>
        ))}
      </div>
      <p style={{ marginTop: 16 }}>
        <a href="/">← back to index</a>
      </p>
    </section>
  );
}
