/**
 * sitemap.xml: every page and published blog post, from getContent() (the
 * CMS, or src/data as fallback). Pages list their main photographs and posts
 * their cover (image sitemap), so the photos can appear in Google Images for
 * searches on Prashant's name.
 *
 * Only canonical, indexable 200 URLs belong here: no redirects (/events,
 * /notes), no 404 page. lastmod is the content date recorded in seo.ts or the
 * post's own date, never the build time. changefreq and priority are omitted
 * because Google ignores both.
 */
import type { MetadataRoute } from "next";
import { getContent } from "@/lib/cms/content";
import { listPosts } from "@/lib/posts";
import { absoluteUrl } from "@/lib/metadata";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, content] = await Promise.all([listPosts(), getContent()]);
  const seoPages = content.seo;
  const abs = (src: string) => (src.startsWith("/") ? absoluteUrl(src) : src);
  const unique = (srcs: (string | undefined)[]) =>
    [...new Set(srcs.filter(Boolean) as string[])].map(abs);

  // Main photographs per page (image sitemap). Only real photos, not icons.
  const pageImages: Partial<Record<keyof typeof seoPages, string[]>> = {
    home: unique([
      content.home.hero.imageDesktop.src,
      content.home.hero.imageMobile.src,
      ...content.home.whatIDo.cards.map((card) => card.image.src),
      content.home.communityBand.image.src,
      content.home.zenoxFeature.image.src,
    ]),
    about: unique(content.about.chapters.map((chapter) => chapter.image.src)),
    work: unique(content.work.ventures.map((role) => role.image?.src)),
    community: unique([
      content.community.hero.image.src,
      ...content.community.events.items.map((event) => event.image?.src),
    ]),
  };

  const pages: MetadataRoute.Sitemap = (
    Object.keys(seoPages) as (keyof typeof seoPages)[]
  ).map((key) => ({
    url: absoluteUrl(seoPages[key].path),
    lastModified: new Date(seoPages[key].updated),
    ...(pageImages[key]?.length ? { images: pageImages[key] } : {}),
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
    ...(post.cover ? { images: [abs(post.cover.src)] } : {}),
  }));

  return [...pages, ...postEntries];
}
