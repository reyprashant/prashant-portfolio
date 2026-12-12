"use client";

/** Footer control that reopens the analytics consent banner. */
import { reopenConsent } from "@/lib/analytics";

export function CookieSettingsButton() {
  return (
    <button
      type="button"
      onClick={reopenConsent}
      className="inline-flex min-h-(--tap-min) cursor-pointer items-center underline decoration-on-dark-muted/50 underline-offset-4 hover:text-white md:min-h-0"
    >
      Cookie settings
    </button>
  );
}
