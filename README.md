# Rendering, Caching & Redirects POC (Next.js 16 · Vercel)

A miniature recreation of the Allen & Overy cost story. Step through **SSG, SSR,
ISR (time-based vs on-demand · path vs tag)** and **edge vs in-app redirects**,
and *see* the difference in the browser, in `curl` headers, and on the Vercel
dashboard.

## Run locally

ISR / caching only behaves correctly in a **production** build — `next dev`
renders everything dynamically.

```bash
npm install
npm run build
npm run start        # http://localhost:3000
```

Locally the cache header is **`x-nextjs-cache`**; on Vercel it is
**`x-vercel-cache`** (`HIT | STALE | MISS | PRERENDER`).

> Local caveat: under `next start`, a served-stale response is still labelled
> `x-nextjs-cache: HIT` — it does **not** print `STALE`. So locally the reliable
> signal for the ISR window expiring is the **timestamp/value changing**
> (old on the first post-expiry request, new on the next). The explicit
> `x-vercel-cache: STALE` only appears once deployed to Vercel.

> Edge redirects (`vercel.json`) and the Vercel dashboard metrics only apply
> once deployed (or under `vercel dev`). Everything else is verifiable locally.

## Routes

| Route | Demonstrates |
|---|---|
| `/` | Index linking everything |
| `/ssg` | Static — timestamp frozen at build |
| `/ssr` | Server-rendered — function + new timestamp every request |
| `/isr-time` | ISR `revalidate = 30` — stale-while-revalidate |
| `/isr-on-demand` | ISR on-demand, **path-based** (`revalidatePath`) |
| `/tag/a`, `/tag/b`, `/tag/c` | ISR on-demand, **tag-based** cascade (`revalidateTag`) |
| `/redirect-inapp` | Redirect via `proxy.ts` — costs a function invocation |
| `/redirect-edge` | Redirect via `vercel.json` — runs before compute |
| `/images` | (Stretch) `next/image` `/_next/image` variants |
| `POST /api/revalidate-path?path=…` | Path revalidation (default `/isr-on-demand`) |
| `POST /api/revalidate-tag` | Tag revalidation (`shared-content`) |
| `GET /api/cms?key=…` | The mock "CMS" (Sitecore stand-in) |

## Architecture note

- `/ssg`, `/ssr`, `/isr-time`, `/isr-on-demand` read the mock CMS **directly**
  via `lib/cms.ts` (build-safe), so caching is controlled purely by route-segment
  config (`force-static` / `force-dynamic` / `revalidate`).
- `/tag/*` use a real `fetch(... next: { tags })` because **tag-based
  revalidation requires a fetch**. They have no `generateStaticParams`, so they
  generate on first request — never fetching localhost at build time.

## Runbook

| Step | Action | Expected result | Where to verify |
|---|---|---|---|
| 1 | Deploy to Vercel; open `/`. | Index lists all routes. | Browser |
| 2 | Request `/ssg` twice. | Timestamps **identical**; `x-vercel-cache: HIT`. | Browser + `curl -sI` |
| 3 | Request `/ssr` twice. | Timestamps **differ** each time; `MISS`/no cache; a function invocation each time. | `curl -sI` + Vercel → Logs |
| 4 | Request `/isr-time` twice quickly. | Timestamps identical; `HIT`. | `curl -sI` |
| 5 | Wait > 30s, request `/isr-time` once. | **OLD** timestamp returned; `x-vercel-cache: STALE` (background refresh kicks off). | `curl -sI` |
| 6 | Request `/isr-time` again. | **NEW** timestamp; back to `HIT`. | `curl` |
| 7 | Refresh `/isr-on-demand` a few times. | Timestamp **frozen** (no timer). | Browser |
| 8 | `POST /api/revalidate-path` then refresh `/isr-on-demand`. | Timestamp updates **only now**. | `curl` |
| 9 | Open `/tag/a`, `/tag/b`, `/tag/c`. | All show the **same** value + timestamp (shared tagged fetch). | Browser |
| 10 | `POST /api/revalidate-tag`, refresh all three. | **All three** show the new value at once — no paths listed. | Browser |
| 11 | `POST /api/revalidate-path?path=/tag/a`, refresh all three. | Only `/tag/a` updates; `b` & `c` stay **stale** → why path-based needs every URL. | Browser |
| 12 | Hit `/redirect-inapp` and `/redirect-edge`. | Both 3xx to `/redirect-target`; in-app shows a function invocation, edge does not. | `curl -sI` + Vercel → Logs |
| 13 | Observability → Query, metric Requests, **Group By → Cache Result**. | SSG→HIT, SSR→MISS/none, isr-time→HIT then STALE, on-demand→HIT. | Vercel dashboard |
| 14 | **Group By → Request Path**. | Per-route request counts (find hot routes). | Vercel dashboard |
| 15 | Watch **ISR Writes** (usage page + Observability ISR tab). | Increments when `/isr-time` revalidates; on-demand writes **only** when triggered. | Vercel dashboard |
| 16 | (Optional) Load `/images` with several `?w`/`?q`. | Image Transformations + Cache Writes climb. | Vercel dashboard |

### Quick local checks

```bash
# SSG frozen / SSR changes
curl -s localhost:3000/ssg | grep 'CMS generated'   # run twice → same
curl -s localhost:3000/ssr | grep 'CMS generated'   # run twice → differs

# Cache header
curl -sI localhost:3000/isr-time | grep -i x-nextjs-cache

# Tag cascade
curl -X POST localhost:3000/api/revalidate-tag
for s in a b c; do curl -s "localhost:3000/tag/$s" | grep 'CMS generated'; done  # all equal

# Path-only contrast
curl -X POST "localhost:3000/api/revalidate-path?path=/tag/a"
for s in a b c; do curl -s "localhost:3000/tag/$s" | grep 'CMS generated'; done  # only a moved

# Redirects
curl -sI localhost:3000/redirect-inapp | grep -i location
```
