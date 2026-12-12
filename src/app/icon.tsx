/**
 * PNG favicons generated from the site lettermark (src/lib/icon.tsx).
 * 32px for browser tabs, 192px and 512px for the web app manifest and for
 * search result favicons (Google asks for a multiple of 48px; 192 qualifies).
 * /favicon.ico (app/favicon.ico) covers clients that request it directly.
 */
import { renderIcon } from "@/lib/icon";

export function generateImageMetadata() {
  return [
    { id: "32", size: { width: 32, height: 32 }, contentType: "image/png" },
    { id: "192", size: { width: 192, height: 192 }, contentType: "image/png" },
    { id: "512", size: { width: 512, height: 512 }, contentType: "image/png" },
  ];
}

export default async function Icon({ id }: { id: Promise<string> }) {
  return renderIcon(Number(await id));
}
