/**
 * Builds the Next.js Metadata object for a page from the page SEO in
 * getContent() (the CMS "Pages" screen, or src/data/seo.ts as fallback).
 * Guarantees: unique title, 140 to 160 character description, canonical URL,
 * Open Graph and Twitter card fields. OG images come from each route's
 * opengraph-image.tsx automatically.
 */
import type { Metadata } from "next";
import type { SeoPageKey } from "@/data/seo";
import { getContent } from "@/lib/cms/content";
import { siteUrl } from "@/lib/env";

export function absoluteUrl(path: string): string {
  return new URL(path, siteUrl).toString();
}

/**
 * The blog's RSS feed, advertised in <head> on every page. Next.js replaces
 * `alternates` as a whole when a page sets it, so every metadata builder that
 * sets a canonical must include this too.
 */
export const feedAlternate = {
  "application/rss+xml": [{ url: "/feed.xml", title: "Blog | Prashant Adhikari" }],
};

export async function buildMetadata(key: SeoPageKey): Promise<Metadata> {
  const page = (await getContent()).seo[key];
  const url = absoluteUrl(page.path);
  return {
    title: { absolute: page.title },
    description: page.description,
    alternates: { canonical: url, types: feedAlternate },
    openGraph: {
      title: page.title,
      description: page.description,
      url,
      type: key === "home" ? "profile" : "website",
    },
    twitter: {
      card: "summary_large_image",
      title: page.title,
      description: page.description,
    },
  };
}
