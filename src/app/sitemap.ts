/**
 * sitemap.xml built from src/data/seo.ts plus every published blog post.
 *
 * Only canonical, indexable 200 URLs belong here: no redirects (/events,
 * /notes), no 404 page. lastmod is the content date recorded in seo.ts or the
 * post's own date, never the build time. changefreq and priority are omitted
 * because Google ignores both.
 */
import type { MetadataRoute } from "next";
import { seoPages } from "@/data/seo";
import { getAllPosts } from "@/lib/blog";
import { absoluteUrl } from "@/lib/metadata";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getAllPosts();

  const pages: MetadataRoute.Sitemap = Object.values(seoPages).map((page) => ({
    url: absoluteUrl(page.path),
    lastModified: new Date(page.updated),
  }));

  // The blog index changes whenever a post is added or updated.
  const newestPost = posts
    .map((post) => post.updated ?? post.date)
    .sort()
    .at(-1);
  const blogIndex = pages.find((p) => p.url === absoluteUrl(seoPages.blog.path));
  if (blogIndex && newestPost && new Date(newestPost) > new Date(seoPages.blog.updated)) {
    blogIndex.lastModified = new Date(newestPost);
  }

  const postEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: absoluteUrl(`/blog/${post.slug}`),
    lastModified: new Date(post.updated ?? post.date),
  }));

  return [...pages, ...postEntries];
}
