/**
 * Next.js configuration.
 *
 * Covers standalone output for Docker, image optimisation (AVIF/WebP), permanent
 * redirects for merged or hidden routes, MDX for blog posts and a small set
 * of security headers. See IMPLEMENTATION_PLAN.md sections 6.5 and 9.6.
 */
import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const securityHeaders = [
  // HTTPS only for a year. includeSubDomains is left off until www has a
  // certificate (see docs/SEO_DEPLOYMENT.md); nginx may also set this.
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

/**
 * Images uploaded to the CMS are served from its host (CMS_URL, e.g.
 * https://cms.prashantadhikari.com/media/...). Only that host's /media/ path is
 * allowed through the image optimiser. For local development against a CMS on
 * 127.0.0.1 or localhost, local-IP optimisation is allowed for that host only.
 */
const cmsUrl = process.env.CMS_URL ? new URL(process.env.CMS_URL) : null;
const cmsIsLocal = cmsUrl ? /^(localhost|127\.0\.0\.1)$/.test(cmsUrl.hostname) : false;

/**
 * The admin lives at <site>/admin/. In production nginx sends /admin/,
 * /static/, /media/ and /api/v1/ to the CMS before Next.js sees them. When the
 * CMS runs on another origin (local development: http://127.0.0.1:8055),
 * Next.js forwards those paths itself, so localhost:3000/admin/ works too.
 * Never when the CMS origin is the site's own, which would loop.
 */
const siteOrigin = new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://prashantadhikari.com").origin;
const proxyAdmin = Boolean(cmsUrl && cmsUrl.origin !== siteOrigin);

const nextConfig: NextConfig = {
  // Emits .next/standalone with a minimal server.js and only the traced
  // node_modules, which the Dockerfile copies into the runtime image.
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  reactStrictMode: true,
  // Blog posts are MDX files under src/content/blog, imported by the /blog routes.
  pageExtensions: ["ts", "tsx", "mdx"],

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  images: {
    // AVIF first, WebP fallback. Browsers without either get the original.
    formats: ["image/avif", "image/webp"],
    qualities: [60, 75, 85],
    remotePatterns: cmsUrl ? [new URL("/media/**", cmsUrl)] : [],
    ...(cmsIsLocal ? { dangerouslyAllowLocalIP: true } : {}),
  },

  async redirects() {
    return [
      // Events live inside the Community page at launch (brief 4.1).
      { source: "/events", destination: "/community#events", permanent: true },
      // The writing section is called Blog; "notes" was its working name.
      { source: "/notes", destination: "/blog", permanent: true },
      { source: "/notes/:slug", destination: "/blog/:slug", permanent: true },
      // Common legacy paths.
      { source: "/home", destination: "/", permanent: true },
      { source: "/index", destination: "/", permanent: true },
      { source: "/index.html", destination: "/", permanent: true },
    ];
  },

  async rewrites() {
    if (!proxyAdmin || !cmsUrl) return [];
    const cms = cmsUrl.origin;
    return [
      { source: "/admin", destination: `${cms}/admin/` },
      // Next.js strips trailing slashes; every Django admin URL ends in one.
      { source: "/admin/:path*", destination: `${cms}/admin/:path*/` },
      { source: "/static/:path*", destination: `${cms}/static/:path*` },
      { source: "/media/:path*", destination: `${cms}/media/:path*` },
    ];
  },

  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

// No remark or rehype plugins are configured. Turbopack accepts plugins by
// package name (string) only; add them here if posts need tables or footnotes.
const withMDX = createMDX({});

export default withMDX(nextConfig);
