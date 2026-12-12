/**
 * Web app manifest (/manifest.webmanifest). Gives Android and desktop
 * browsers the site name, colours and icons when the site is bookmarked or
 * installed. Icon URLs are the routes produced by app/icon.tsx.
 */
import type { MetadataRoute } from "next";
import { getContent } from "@/lib/cms/content";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const { site } = await getContent();
  return {
    name: site.name,
    short_name: site.name,
    description: `${site.name}: ${site.roles[0]}, ${site.roles[1]}. ${site.location}.`,
    start_url: "/",
    scope: "/",
    display: "browser",
    background_color: "#000000",
    theme_color: "#000000",
    icons: [
      { src: "/icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png", purpose: "maskable" },
    ],
  };
}
