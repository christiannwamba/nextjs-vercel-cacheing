import { Diagnostics } from "@/app/_components/Diagnostics";
import { getRecord } from "@/lib/cms";

// SSG: fully static. Rendered ONCE at build time and served from cache.
export const dynamic = "force-static";

export default async function Page() {
  const renderedAt = new Date().toISOString();
  const data = await getRecord("ssg");

  return (
    <Diagnostics
      title="/ssg — Static (SSG)"
      mode="force-static · generated at build time"
      renderedAt={renderedAt}
      data={data}
      expectedCache="x-vercel-cache: HIT (or PRERENDER on first hit)"
      notes={[
        "Both timestamps are FROZEN. Refresh as many times as you like — they never change.",
        "They only change when you redeploy / rebuild the app.",
        "No function runs per request; the CDN serves prebuilt HTML.",
      ]}
      curl={[
        "# Run twice — timestamps identical, header is HIT",
        'curl -sI http://localhost:3000/ssg | grep -i x-nextjs-cache',
        "curl -s http://localhost:3000/ssg | grep 'CMS generated'",
      ]}
    />
  );
}
