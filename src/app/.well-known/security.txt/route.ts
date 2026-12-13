/**
 * /.well-known/security.txt (RFC 9116): who to contact about a security
 * problem with the site. Expires is required and must be less than a year
 * ahead; it is computed on each request, so the file never goes stale.
 */
import { getContent } from "@/lib/cms/content";
import { absoluteUrl } from "@/lib/metadata";

const VALID_DAYS = 180;

export async function GET() {
  const { site } = await getContent();
  const expires = new Date(Date.now() + VALID_DAYS * 24 * 60 * 60 * 1000);
  expires.setUTCHours(0, 0, 0, 0);

  const text = [
    `Contact: mailto:${site.contact.email}`,
    `Contact: ${absoluteUrl("/contact")}`,
    `Expires: ${expires.toISOString()}`,
    "Preferred-Languages: en, ne",
    `Canonical: ${absoluteUrl("/.well-known/security.txt")}`,
    "",
  ].join("\n");

  return new Response(text, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
