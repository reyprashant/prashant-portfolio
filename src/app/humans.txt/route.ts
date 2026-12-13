/**
 * /humans.txt (humanstxt.org): who is behind the site and how it is built.
 * A small credibility signal for people who look; search engines ignore it.
 */
import { getContent } from "@/lib/cms/content";
import { absoluteUrl } from "@/lib/metadata";

export async function GET() {
  const { site, seo } = await getContent();
  const lastUpdate = Object.values(seo)
    .map((page) => page.updated)
    .sort()
    .at(-1);
  const linkedin = site.social.find((profile) => profile.label === "LinkedIn")?.href;

  const text = [
    "/* TEAM */",
    `  Owner: ${site.name}`,
    `  Role: ${site.roles.join("; ")}`,
    `  Contact: ${site.contact.email}`,
    ...(linkedin ? [`  LinkedIn: ${linkedin}`] : []),
    `  Location: ${site.location}`,
    "",
    "/* SITE */",
    ...(lastUpdate ? [`  Last update: ${lastUpdate}`] : []),
    `  Language: English`,
    "  Standards: HTML5, CSS3, WCAG 2.2 AA",
    "  Software: Next.js, React, Tailwind CSS, Django (content management)",
    `  Website: ${absoluteUrl("/")}`,
    "",
  ].join("\n");

  return new Response(text, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
