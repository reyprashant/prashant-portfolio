/**
 * SocialLinks: Prashant's profiles (site.social from getContent()) as a row
 * of brand logos. Profiles without a known logo are skipped.
 * Each link is a 44px square tap target with an accessible name, opens in a
 * new tab, and carries rel="me" to mark the profiles as his own.
 */
import { SocialIcon, isSocialIconName } from "@/components/ui/SocialIcon";
import { cn } from "@/lib/cn";
import type { NavLink } from "@/types/content";

const tones = {
  dark: "border-line-dark text-on-dark hover:border-accent hover:text-accent",
  light: "border-line text-fg hover:border-accent-text hover:text-accent-text",
};

export function SocialLinks({
  profiles,
  tone = "dark",
  className,
}: {
  profiles: readonly NavLink[];
  tone?: keyof typeof tones;
  className?: string;
}) {
  return (
    <ul className={cn("flex flex-wrap gap-2", className)}>
      {profiles.map((profile) =>
        isSocialIconName(profile.label) ? (
          <li key={profile.href}>
            <a
              href={profile.href}
              target="_blank"
              rel="me noopener noreferrer"
              aria-label={`${profile.label} (opens in a new tab)`}
              title={profile.label}
              className={cn(
                "flex size-11 items-center justify-center border transition-colors duration-(--duration-fast)",
                tones[tone],
              )}
            >
              <SocialIcon name={profile.label} size={18} />
            </a>
          </li>
        ) : null,
      )}
    </ul>
  );
}
