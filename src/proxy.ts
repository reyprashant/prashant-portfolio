/**
 * Proxy (Next.js 16's renamed middleware). Runs only for the paths in
 * `config.matcher`, never for pages, assets or images, so it adds no work to
 * normal requests.
 *
 * 1. www to apex. If a request for www.prashantadhikari.com reaches the app,
 *    it is sent to the same path on the canonical host with one 301. nginx
 *    should do this first (docs/SEO_DEPLOYMENT.md); this is the fallback.
 *
 * 2. 410 Gone for a previous owner's pages. Before this site, the domain
 *    hosted a packaging-machinery catalogue, and in December 2026 Google
 *    still listed about 30 of its URLs (www.prashantadhikari.com/machines/...
 *    and /service). 410 tells search engines the pages were removed on
 *    purpose, so they drop out faster than with 404, and nothing redirects
 *    to unrelated content.
 */
import { NextResponse, type NextRequest } from "next/server";

const CANONICAL_HOST = "prashantadhikari.com";

const GONE_HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Page removed | Prashant Adhikari</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#000;color:#fff;font:16px/1.6 system-ui,sans-serif;padding:24px}a{color:#ff6a00}</style></head><body><main><h1>This page no longer exists.</h1><p>This address belonged to an earlier website on this domain. It is now the personal site of Prashant Adhikari.</p><p><a href="https://${CANONICAL_HOST}/">Go to the home page</a></p></main></body></html>`;

function isLegacyPath(pathname: string): boolean {
  return /^\/(machines|service)(\/|$)/.test(pathname);
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (isLegacyPath(pathname)) {
    return new NextResponse(GONE_HTML, {
      status: 410,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "x-robots-tag": "noindex",
        "cache-control": "public, max-age=86400",
      },
    });
  }

  const host = (request.headers.get("host") ?? "").toLowerCase();
  if (host.startsWith(`www.${CANONICAL_HOST}`)) {
    return NextResponse.redirect(`https://${CANONICAL_HOST}${pathname}${search}`, 301);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/machines/:path*",
    "/service/:path*",
    "/service",
    // Static literal required: Next.js parses this config at build time.
    { source: "/:path*", has: [{ type: "host", value: "www.prashantadhikari.com" }] },
  ],
};
