"use client";

/**
 * Google Analytics 4 with a consent banner.
 *
 *   - Renders nothing at all when no measurement ID is configured.
 *   - Shows a small banner until the visitor accepts or declines; the choice
 *     is kept in localStorage and can be changed from the footer.
 *   - Loads gtag.js only after "Accept". Consent Mode v2 defaults are set to
 *     denied first, then analytics_storage is granted; ad signals stay denied.
 *   - Page views: GA4's enhanced measurement records App Router navigations
 *     through history events, so no manual page_view is sent (that would
 *     double count).
 *   - Conversion clicks (email, LinkedIn, GitHub, phone, CV) are captured by
 *     one delegated listener; see eventForLink in src/lib/analytics.ts.
 */
import Link from "next/link";
import Script from "next/script";
import { useEffect, useState } from "react";
import {
  CONSENT_EVENT,
  eventForLink,
  readConsent,
  trackEvent,
  writeConsent,
  type ConsentChoice,
} from "@/lib/analytics";

export function GoogleAnalytics({ measurementId }: { measurementId: string }) {
  // undefined until mounted, so server and first client render match.
  const [consent, setConsent] = useState<ConsentChoice | null | undefined>(undefined);
  const [bannerOpen, setBannerOpen] = useState(false);

  useEffect(() => {
    const initial = readConsent();
    setConsent(initial);
    setBannerOpen(initial === null);

    const onConsent = (event: Event) => {
      const detail = (event as CustomEvent<ConsentChoice | null | "reopen">).detail;
      if (detail === "reopen") {
        setBannerOpen(true);
        return;
      }
      setConsent(detail);
      setBannerOpen(false);
      // Withdrawal: tell an already loaded gtag to stop setting cookies.
      if (detail === "denied" && typeof window.gtag === "function") {
        window.gtag("consent", "update", { analytics_storage: "denied" });
      }
    };
    window.addEventListener(CONSENT_EVENT, onConsent);
    return () => window.removeEventListener(CONSENT_EVENT, onConsent);
  }, []);

  useEffect(() => {
    if (consent !== "granted") return;
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as Element | null)?.closest?.("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      const mapped = eventForLink(anchor);
      if (mapped) trackEvent(mapped.name, mapped.params);
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, [consent]);

  return (
    <>
      {consent === "granted" && (
        <>
          <Script id="ga-consent-default" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;
gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
gtag('consent','update',{analytics_storage:'granted'});
gtag('js',new Date());gtag('config',${JSON.stringify(measurementId)});`}
          </Script>
          <Script
            id="ga-gtag"
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`}
            strategy="afterInteractive"
          />
        </>
      )}
      {bannerOpen && <ConsentBanner />}
    </>
  );
}

function ConsentBanner() {
  return (
    <section
      aria-label="Analytics consent"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-line-dark bg-black text-on-dark"
    >
      <div className="container-site flex flex-col gap-4 py-4 md:flex-row md:items-center md:justify-between md:gap-8">
        <p className="type-small max-w-2xl">
          May I use Google Analytics to count visits? It sets cookies only if you accept.
          No advertising.{" "}
          <Link
            href="/privacy#analytics"
            className="underline underline-offset-4 hover:text-white"
          >
            Privacy policy
          </Link>
        </p>
        <div className="flex shrink-0 gap-3">
          <button
            type="button"
            onClick={() => writeConsent("denied")}
            className="type-button min-h-(--tap-min) rounded-full border border-line-dark px-6 text-on-dark hover:border-white hover:text-white"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => writeConsent("granted")}
            className="type-button min-h-(--tap-min) rounded-full bg-accent px-6 text-on-accent hover:bg-accent-dark"
          >
            Accept
          </button>
        </div>
      </div>
    </section>
  );
}
