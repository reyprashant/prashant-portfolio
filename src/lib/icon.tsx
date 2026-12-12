/**
 * Renders the site lettermark (see components/ui/LogoMark.tsx) as a PNG for
 * favicons, the Apple touch icon and the web app manifest: an orange square
 * with the top-right corner notched, "PA" in Bebas Neue.
 *
 * `maskable` adds a black safe-zone margin so Android can crop the icon to a
 * circle without cutting the letters.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/data/site";

const ACCENT = "#FF6A00";
const ON_ACCENT = "#1A0D00";

const bebas = readFile(join(process.cwd(), "src/assets/fonts/bebas-neue-400.ttf"));

export async function renderIcon(size: number, { maskable = false } = {}) {
  // Maskable icons keep content inside the central 80% circle.
  const inner = maskable ? Math.round(size * 0.72) : size;
  const notch = Math.round(inner * (11 / 40));
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: maskable ? ACCENT : "transparent",
      }}
    >
      <div
        style={{
          width: inner,
          height: inner,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          background: ACCENT,
          color: ON_ACCENT,
          fontFamily: "Bebas Neue",
          fontSize: Math.round(inner * 0.72),
          lineHeight: 1,
          paddingBottom: Math.round(inner * 0.06),
          // Notched top-right corner, as in the header mark.
          clipPath: maskable
            ? undefined
            : `polygon(0 0, ${inner - notch}px 0, ${inner}px ${notch}px, ${inner}px ${inner}px, 0 ${inner}px)`,
        }}
      >
        {site.monogram}
      </div>
    </div>,
    {
      width: size,
      height: size,
      fonts: [{ name: "Bebas Neue", data: await bebas, style: "normal", weight: 400 }],
    },
  );
}
