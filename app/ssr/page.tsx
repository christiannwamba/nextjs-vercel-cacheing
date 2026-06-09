import { Diagnostics } from "@/app/_components/Diagnostics";
import { getRecord } from "@/lib/cms";

// SSR: rendered on every request, never cached. A function runs each time.
export const dynamic = "force-dynamic";

export default async function Page() {
  const renderedAt = new Date().toISOString();
  // small artificial delay so you can FEEL the per-request compute
  const data = await getRecord("ssr", { delayMs: 300 });

  return (
    <Diagnostics
      title="/ssr — Server-rendered (SSR)"
      mode="force-dynamic · rendered per request"
      renderedAt={renderedAt}
      data={data}
      expectedCache="x-vercel-cache: MISS (or absent) — never cached"
      notes={[
        "Both timestamps change on EVERY refresh.",
        "Each request invokes a server function (note the ~300ms delay you feel).",
        "On Vercel this shows up as a function invocation per request.",
      ]}
      curl={[
        "# Run twice — timestamps differ each time, header is MISS/absent",
        'curl -sI http://localhost:3000/ssr | grep -i x-nextjs-cache',
        "curl -s http://localhost:3000/ssr | grep 'CMS generated'",
      ]}
    />
  );
}
