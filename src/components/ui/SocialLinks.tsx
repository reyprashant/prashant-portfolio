/**
 * SocialLinks: Prashant's profiles (site.social) as a row of brand logos.
 * Each link is a 44px square tap target with an accessible name, opens in a
 * new tab, and carries rel="me" to mark the profiles as his own.
 */
import { SocialIcon, isSocialIconName } from "@/components/ui/SocialIcon";
import { site } from "@/data/site";
import { cn } from "@/lib/cn";

const tones = {
  dark: "border-line-dark text-on-dark hover:border-accent hover:text-accent",
  light: "border-line text-fg hover:border-accent-text hover:text-accent-text",
};

export function SocialLinks({
  tone = "dark",
  className,
}: {
  tone?: keyof typeof tones;
  className?: string;
}) {
  return (
    <ul className={cn("flex flex-wrap gap-2", className)}>
      {site.social.map((profile) =>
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
