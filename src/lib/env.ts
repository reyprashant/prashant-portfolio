/**
 * Typed access to environment variables.
 *
 * Read every variable through this module so that defaults, trimming and
 * "is this feature configured" checks live in one place. Public values are
 * safe to import in client components; server-only values are not exported
 * to the client because this file is only imported from server code for them.
 */

function read(name: string): string {
  return (process.env[name] ?? "").trim();
}

/**
 * NEXT_PUBLIC_* values must be read with literal `process.env.NAME` access so
 * Next.js inlines them at build time. A dynamic process.env[name] lookup is
 * read again at request time, and on partially prerendered pages (/contact)
 * the static shell and the request-time render then disagree whenever the
 * runtime environment differs from the build, which breaks hydration
 * (React error 418).
 */
function clean(value: string | undefined): string {
  return (value ?? "").trim();
}

/** The live site. Used when a production build is not given a real origin. */
export const PRODUCTION_ORIGIN = "https://prashantadhikari.com";

/**
 * Canonical site origin without a trailing slash.
 *
 * A production build must never advertise localhost: in November 2026 the
 * live site shipped with canonicals, sitemap, robots and schema all pointing
 * at http://localhost:3000 because the Docker build arg defaulted to it. In a
 * production build a missing or loopback value therefore falls back to the
 * live origin. Set ALLOW_LOCAL_SITE_URL=true to keep a loopback origin (QA).
 */
function resolveSiteUrl(): string {
  const configured = clean(process.env.NEXT_PUBLIC_SITE_URL).replace(/\/+$/, "");
  if (process.env.NODE_ENV !== "production") return configured || "http://localhost:3000";
  const isLoopback = /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?$/i.test(
    configured,
  );
  if (!configured || (isLoopback && read("ALLOW_LOCAL_SITE_URL") !== "true")) {
    return PRODUCTION_ORIGIN;
  }
  return configured;
}

export const siteUrl: string = resolveSiteUrl();

export const publicEnv = {
  gaMeasurementId: clean(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID),
  googleSiteVerification: clean(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION),
  contactEmail: clean(process.env.NEXT_PUBLIC_CONTACT_EMAIL),
  contactPhone: clean(process.env.NEXT_PUBLIC_CONTACT_PHONE),
  turnstileSiteKey: read("TURNSTILE_SITE_KEY"),
};

export const serverEnv = {
  /** "resend" (default) sends email; "log" renders the form and only logs, for QA deployments. */
  contactDeliveryMode: (read("CONTACT_DELIVERY_MODE") || "resend") as "resend" | "log",
  resendApiKey: read("RESEND_API_KEY"),
  contactToEmail: read("CONTACT_TO_EMAIL"),
  contactFromEmail: read("CONTACT_FROM_EMAIL"),
  contactFormSecret: read("CONTACT_FORM_SECRET"),
  turnstileSecretKey: read("TURNSTILE_SECRET_KEY"),
  /** "true" includes draft posts in a production build (QA builds only). */
  showDraftPosts: read("SHOW_DRAFT_POSTS") === "true",
  /**
   * Django CMS (github.com/reyprashant/prashant-portfolio-cms), origin without
   * a trailing slash: https://prashantadhikari.com in production (nginx routes
   * /api/v1/ and /media/ to it), http://127.0.0.1:8055 locally. Empty: the site
   * uses the built-in content in src/data. See docs/CMS.md.
   */
  cmsUrl: read("CMS_URL").replace(/\/+$/, ""),
  /** Shared with the CMS (CMS_API_TOKEN there): lets the contact form store messages in the CMS admin. */
  cmsApiToken: read("CMS_API_TOKEN"),
  /** Shared with the CMS (FRONTEND_REVALIDATE_SECRET there): authorises POST /api/revalidate. */
  cmsRevalidateSecret: read("CMS_REVALIDATE_SECRET"),
};

/** True when contact messages can be stored in the CMS admin. */
export function isContactStoreConfigured(): boolean {
  return Boolean(serverEnv.cmsUrl && serverEnv.cmsApiToken);
}

export const isProduction = process.env.NODE_ENV === "production";

/** True when the contact form can actually deliver email. */
export function isContactDeliveryConfigured(): boolean {
  return Boolean(
    serverEnv.resendApiKey && serverEnv.contactToEmail && serverEnv.contactFromEmail,
  );
}

/** True when submissions should be logged instead of emailed or stored. */
export function isContactLogMode(): boolean {
  return (
    serverEnv.contactDeliveryMode === "log" ||
    (!isProduction && !isContactDeliveryConfigured() && !isContactStoreConfigured())
  );
}

/**
 * The form renders in development even without keys (payload is logged), but
 * in production it is hidden unless delivery is configured, so a visitor
 * never meets a form that silently drops their message.
 */
export function shouldRenderContactForm(): boolean {
  return (
    isContactLogMode() || isContactDeliveryConfigured() || isContactStoreConfigured()
  );
}

export function isTurnstileEnabled(): boolean {
  return Boolean(publicEnv.turnstileSiteKey && serverEnv.turnstileSecretKey);
}

/**
 * Draft posts are listed in development and in QA builds made with
 * SHOW_DRAFT_POSTS=true. The flag is read at build time because every blog
 * page is prerendered.
 */
export function shouldShowDraftPosts(): boolean {
  return !isProduction || serverEnv.showDraftPosts;
}
