import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Next.js 16 renamed `middleware` -> `proxy` (same capabilities).
// IN-APP redirect: this runs a function on EVERY matched request before the
// response is produced — the "costly" redirect pattern from the A&O case.
// Contrast with /redirect-edge, handled by vercel.json before any compute.
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = "/redirect-target";
  url.searchParams.set("via", "in-app-proxy");
  return NextResponse.redirect(url);
}

export const proxyConfig = {
  matcher: ["/redirect-inapp"],
};
