/** Apple touch icon (home screen bookmark), from the site lettermark. */
import { renderIcon } from "@/lib/icon";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  // iOS draws its own rounded mask over the full square.
  return renderIcon(180, { maskable: true });
}
