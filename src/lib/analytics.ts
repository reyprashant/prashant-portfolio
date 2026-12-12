/**
 * Client-side analytics helpers (Google Analytics 4 with Consent Mode v2).
 *
 * GA is loaded only after the visitor accepts analytics in the consent
 * banner ("basic" consent mode): before that, no Google script is requested
 * and no cookie is set. Every helper here is a no-op until then.
 *
 * Never pass personal data (names, email addresses, message text) to
 * trackEvent: GA4 terms forbid it and the privacy policy promises it.
 */

export type ConsentChoice = "granted" | "denied";

const STORAGE_KEY = "pa-analytics-consent";
/** Fired on window when the choice changes or the banner should reopen. */
export const CONSENT_EVENT = "pa:consent";

type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    gtag?: Gtag;
    dataLayer?: unknown[];
  }
}

export function readConsent(): ConsentChoice | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

export function writeConsent(choice: ConsentChoice | null) {
  try {
    if (choice) window.localStorage.setItem(STORAGE_KEY, choice);
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage blocked: the choice lasts for this page view only.
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: choice }));
}

/** Reopen the consent banner (footer "Cookie settings"). */
export function reopenConsent() {
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: "reopen" }));
}

/**
 * Send a GA4 event. Does nothing unless GA has loaded, which only happens
 * after consent. Recommended event names are used where GA4 has one
 * (generate_lead); the rest are custom.
 */
export function trackEvent(name: string, params: Record<string, string | number> = {}) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  if (readConsent() !== "granted") return;
  window.gtag("event", name, params);
}

/**
 * Maps a clicked link to a conversion event, or null. Only the link's
 * category and domain are sent, never the address itself for mailto/tel.
 */
export function eventForLink(anchor: HTMLAnchorElement): {
  name: string;
  params: Record<string, string>;
} | null {
  const explicit = anchor.dataset.analyticsEvent;
  const href = anchor.getAttribute("href") ?? "";
  const location = anchor.dataset.analyticsLocation ?? closestRegion(anchor);

  if (explicit) return { name: explicit, params: { link_location: location } };
  if (href.startsWith("mailto:"))
    return { name: "email_click", params: { link_location: location } };
  if (href.startsWith("tel:"))
    return { name: "phone_click", params: { link_location: location } };

  let url: URL;
  try {
    url = new URL(href, window.location.href);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^www\./, "");
  if (/\.pdf$/i.test(url.pathname) && /cv|resume/i.test(url.pathname))
    return {
      name: "cv_download",
      params: { link_location: location, file_name: url.pathname.split("/").pop() ?? "" },
    };
  if (host === "linkedin.com" || host.endsWith(".linkedin.com"))
    return { name: "linkedin_click", params: { link_location: location } };
  if (host === "github.com")
    return { name: "github_click", params: { link_location: location } };
  const network =
    host === "instagram.com"
      ? "instagram"
      : host === "facebook.com"
        ? "facebook"
        : host === "medium.com" || host.endsWith(".medium.com")
          ? "medium"
          : null;
  if (network)
    return { name: "social_click", params: { link_location: location, network } };
  return null;
}

function closestRegion(el: Element): string {
  if (el.closest("header")) return "header";
  if (el.closest("footer")) return "footer";
  return window.location.pathname;
}
