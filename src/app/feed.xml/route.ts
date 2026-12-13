/**
 * /feed.xml: RSS 2.0 feed of the blog. Feed readers, Bing and other crawlers
 * use it to find new posts quickly. Every page links to it from <head>
 * (alternates.types in app/layout.tsx).
 */
import { getContent } from "@/lib/cms/content";
import { absoluteUrl } from "@/lib/metadata";
import { listPosts } from "@/lib/posts";
import { escapeXml } from "@/lib/xml";

/** RFC 822 date, as RSS requires. Posts carry a YYYY-MM-DD date. */
function rssDate(isoDate: string): string {
  return new Date(`${isoDate}T09:00:00+05:45`).toUTCString();
}

export async function GET() {
  const [{ site, seo }, posts] = await Promise.all([getContent(), listPosts()]);
  const feedUrl = absoluteUrl("/feed.xml");
  const blogUrl = absoluteUrl(seo.blog.path);
  const newest = posts
    .map((post) => post.updated ?? post.date)
    .sort()
    .at(-1);

  const items = posts.map((post) => {
    const url = absoluteUrl(`/blog/${post.slug}`);
    return [
      "    <item>",
      `      <title>${escapeXml(post.title)}</title>`,
      `      <link>${url}</link>`,
      `      <guid isPermaLink="true">${url}</guid>`,
      `      <pubDate>${rssDate(post.date)}</pubDate>`,
      `      <description>${escapeXml(post.description)}</description>`,
      `      <author>${escapeXml(`${site.contact.email} (${site.name})`)}</author>`,
      ...(post.category
        ? [`      <category>${escapeXml(post.category)}</category>`]
        : []),
      ...(post.tags ?? []).map((tag) => `      <category>${escapeXml(tag)}</category>`),
      "    </item>",
    ].join("\n");
  });

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(seo.blog.title)}</title>`,
    `    <link>${blogUrl}</link>`,
    `    <description>${escapeXml(seo.blog.description)}</description>`,
    "    <language>en</language>",
    `    <atom:link href="${feedUrl}" rel="self" type="application/rss+xml" />`,
    ...(newest ? [`    <lastBuildDate>${rssDate(newest)}</lastBuildDate>`] : []),
    ...items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
