/**
 * Blog posts from the CMS when it is connected, otherwise from the MDX files
 * in src/content/blog (src/lib/blog.ts).
 *
 * CMS posts are written in Markdown in the Django admin; the CMS renders them
 * to HTML (headings with ids, images, code) and the post page shows that HTML
 * inside the same .prose-site styles as MDX. Both sources produce the same
 * Post type, so lists, cards, metadata and JSON-LD do not care where a post
 * came from.
 */
import type { ComponentType } from "react";
import type { MDXProps } from "mdx/types";
import { cacheLife, cacheTag } from "next/cache";
import { getAllPosts, getPostComponent, listSlugs } from "@/lib/blog";
import { CMS_TAG, fetchCms } from "@/lib/cms/content";
import type { CmsPostDetail, CmsPostSummary } from "@/lib/cms/types";
import { serverEnv } from "@/lib/env";
import type { Post } from "@/types/content";

export type PostBody =
  | { kind: "html"; html: string; canonicalUrl?: string }
  | { kind: "mdx"; Component: ComponentType<MDXProps> };

function toPost(summary: CmsPostSummary): Post {
  return { ...summary, tags: summary.tags ?? [] };
}

/** Published CMS posts, newest first; null when the CMS is not configured or unreachable. */
async function cmsPosts(): Promise<Post[] | null> {
  "use cache";
  cacheTag(CMS_TAG);
  const data = await fetchCms<{ posts: CmsPostSummary[] }>("/posts/");
  if (!data) {
    cacheLife("minutes");
    return null;
  }
  cacheLife({ stale: 300, revalidate: 900, expire: 60 * 60 * 24 * 30 });
  return data.posts.map(toPost);
}

async function cmsPost(slug: string): Promise<CmsPostDetail | null> {
  "use cache";
  cacheTag(CMS_TAG, `cms-post-${slug}`);
  cacheLife({ stale: 300, revalidate: 900, expire: 60 * 60 * 24 * 30 });
  return fetchCms<CmsPostDetail>(`/posts/${encodeURIComponent(slug)}/`);
}

/** Published posts, newest first. */
export async function listPosts(): Promise<Post[]> {
  if (serverEnv.cmsUrl) {
    const posts = await cmsPosts();
    if (posts) return posts;
  }
  return getAllPosts();
}

/** One published post, or null. */
export async function findPost(slug: string): Promise<Post | null> {
  return (await listPosts()).find((post) => post.slug === slug) ?? null;
}

/** The body of a published post: CMS HTML or the compiled MDX component. */
export async function getPostBody(slug: string): Promise<PostBody | null> {
  if (serverEnv.cmsUrl && (await cmsPosts())) {
    const detail = await cmsPost(slug);
    return detail
      ? { kind: "html", html: detail.html, canonicalUrl: detail.canonicalUrl }
      : null;
  }
  if (!listSlugs().includes(slug)) return null;
  return { kind: "mdx", Component: await getPostComponent(slug) };
}

/**
 * Params for /blog/[slug]. Lists every known slug (CMS and MDX files); a slug
 * that is not published renders a 404. Cache Components needs at least one
 * entry, hence the sentinel.
 */
export async function postParams(): Promise<Array<{ slug: string }>> {
  const slugs = new Set(listSlugs());
  for (const post of (await cmsPosts().catch(() => null)) ?? []) slugs.add(post.slug);
  return (slugs.size > 0 ? [...slugs] : ["no-posts-yet"]).map((slug) => ({ slug }));
}
