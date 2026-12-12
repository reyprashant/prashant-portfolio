/**
 * robots.txt. Everything public is crawlable, including CSS, JS and images
 * that pages need to render; the sitemap is advertised. robots.txt is not a
 * security control: nothing private is served by this site.
 *
 * Next.js internals that are not pages (server action and RSC requests) are
 * not listed in the sitemap and need no rule. The non-standard `Host:` line
 * was removed; canonicals and redirects choose the hostname instead.
 */
import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/metadata";

export default function robots(): MetadataRoute.Robots {
  return {
    // The CMS admin (/admin/, served by Django) is never for search engines.
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin/"] }],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
