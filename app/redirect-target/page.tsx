export const dynamic = "force-static";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ via?: string }>;
}) {
  const { via } = await searchParams;

  return (
    <section className="card">
      <h1>Redirect target</h1>
      <p className="badge">{via ? `arrived via: ${via}` : "arrived"}</p>
      <ul>
        <li>
          <code>/redirect-inapp</code> → handled by <code>proxy.ts</code> (a function
          ran on Vercel = an invocation in Logs).
        </li>
        <li>
          <code>/redirect-edge</code> → handled by <code>vercel.json</code> (resolved
          at the edge BEFORE compute = no invocation).
        </li>
      </ul>
      <p style={{ color: "var(--muted)" }}>
        Verify locally: <code>curl -sI http://localhost:3000/redirect-inapp</code> and{" "}
        <code>curl -sI http://localhost:3000/redirect-edge</code> both return a 3xx with a{" "}
        <code>location</code> header. (Edge redirects via vercel.json only resolve on Vercel
        or <code>vercel dev</code>, not plain <code>next start</code>.)
      </p>
      <p>
        <a href="/">← back to index</a>
      </p>
    </section>
  );
}
