import { Diagnostics } from "@/app/_components/Diagnostics";
import { getRecord } from "@/lib/cms";

// ISR on-demand (PATH-based): static with NO timer. It only regenerates when
// something calls revalidatePath('/isr-on-demand'). See /api/revalidate-path.
export const dynamic = "force-static";

export default async function Page() {
  const renderedAt = new Date().toISOString();
  const data = await getRecord("on-demand");

  return (
    <Diagnostics
      title="/isr-on-demand — ISR (on-demand, path-based)"
      mode="force-static · revalidatePath('/isr-on-demand')"
      renderedAt={renderedAt}
      data={data}
      expectedCache="x-vercel-cache: HIT — changes ONLY after a path revalidation"
      notes={[
        "Timestamps stay frozen on refresh — there is NO time window here.",
        "They update only after you POST /api/revalidate-path (path = /isr-on-demand).",
        "This is the 'I must name every URL' model — contrast with the tag pages.",
      ]}
      curl={[
        "# frozen on refresh; then trigger and refresh:",
        'curl -X POST "http://localhost:3000/api/revalidate-path?path=/isr-on-demand"',
        "curl -s http://localhost:3000/isr-on-demand | grep 'CMS generated'",
      ]}
    />
  );
}
