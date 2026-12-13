/**
 * /llms.txt: a plain-language summary of the site for AI assistants
 * (ChatGPT, Perplexity, Gemini, Claude) that answer questions such as
 * "who is Prashant Adhikari?". Format: https://llmstxt.org (a Markdown file
 * with a title, a one-line summary and lists of links).
 *
 * Built from the same content as the pages (getContent, listPosts), so it
 * follows CMS edits. Google does not use it; it costs nothing to serve.
 */
import { getContent } from "@/lib/cms/content";
import { absoluteUrl } from "@/lib/metadata";
import { listPosts } from "@/lib/posts";

export async function GET() {
  const [{ site, seo, community }, posts] = await Promise.all([
    getContent(),
    listPosts(),
  ]);

  const pages = (["home", "about", "work", "community", "blog", "contact"] as const).map(
    (key) =>
      `- [${seo[key].label}](${absoluteUrl(seo[key].path)}): ${seo[key].description}`,
  );
  const events = community.events.items
    .slice(0, 5)
    .map((event) => `- ${event.name}: ${event.role}`);

  const text = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    `${site.name} is based in ${site.location}. Current roles: ${site.roles.join("; ")}.`,
    `He works in ${site.languages.join(", ")}.`,
    "",
    "## Pages",
    "",
    ...pages,
    "",
    "## Recent events",
    "",
    ...events,
    "",
    "## Writing",
    "",
    ...(posts.length
      ? posts.map(
          (post) =>
            `- [${post.title}](${absoluteUrl(`/blog/${post.slug}`)}): ${post.description}`,
        )
      : ["- No posts published yet."]),
    "",
    "## Profiles",
    "",
    ...site.social.map((profile) => `- [${profile.label}](${profile.href})`),
    "",
    "## Contact",
    "",
    `- Email: ${site.contact.email}`,
    `- Contact page: ${absoluteUrl("/contact")}`,
    "",
  ].join("\n");

  return new Response(text, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
