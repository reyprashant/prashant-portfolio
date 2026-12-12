/**
 * getContent(): the site's content, from the Django CMS when it is connected,
 * otherwise from the built-in src/data files.
 *
 * Caching (Next.js Cache Components):
 *   - The result is cached with the tag "cms" and is part of each page's
 *     prerendered shell, so pages stay static and fast.
 *   - The CMS calls POST /api/revalidate after every admin save, which expires
 *     the tag: the next visit fetches fresh content.
 *   - Without that call, content still refreshes every 15 minutes.
 *   - If the CMS is down, the built-in content is used and cached for only a
 *     minute, so the site recovers as soon as the CMS is back.
 *
 * The mapper below turns the API's generic sections into the exact shapes the
 * components use. Anything missing in the response falls back to the
 * built-in value for that field, so a partial CMS never breaks a page.
 */
import { cacheLife, cacheTag } from "next/cache";
import type { SeoPageKey } from "@/data/seo";
import { serverEnv } from "@/lib/env";
import { defaultContent } from "@/lib/cms/defaults";
import type { SiteContent, SectionHead, CtaBandContent } from "@/lib/cms/model";
import type { CmsBundle, CmsSection } from "@/lib/cms/types";
import type { Cta, ImageAsset } from "@/types/content";

export const CMS_TAG = "cms";
const TIMEOUT_MS = 5000;

/** GET a CMS API path as JSON, or null when the CMS is not configured or fails. */
export async function fetchCms<T>(path: string): Promise<T | null> {
  if (!serverEnv.cmsUrl) return null;
  try {
    const response = await fetch(`${serverEnv.cmsUrl}/api/v1${path}`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) {
      if (response.status !== 404) console.warn(`[cms] ${path}: HTTP ${response.status}`);
      return null;
    }
    return (await response.json()) as T;
  } catch (error) {
    console.warn(`[cms] ${path}: ${(error as Error).message}`);
    return null;
  }
}

export async function getContent(): Promise<SiteContent> {
  "use cache";
  cacheTag(CMS_TAG);
  const bundle = await fetchCms<CmsBundle>("/content/");
  if (!bundle) {
    // Not configured, or unreachable: built-in content. Retry soon if the CMS should be there.
    if (serverEnv.cmsUrl) cacheLife("minutes");
    else cacheLife("max");
    return defaultContent;
  }
  cacheLife({ stale: 300, revalidate: 900, expire: 60 * 60 * 24 * 30 });
  return mapBundle(bundle, defaultContent);
}

// --- mapping helpers ---------------------------------------------------------------------------------------

const has = <T>(value: T | null | undefined): value is T =>
  value !== null && value !== undefined;
const pick = <T>(value: T | null | undefined, fallback: T): T =>
  has(value) ? value : fallback;

/** Section header fields from a CMS section, falling back per field. */
function head(cms: CmsSection | null | undefined, fallback: SectionHead): SectionHead {
  if (!cms) return fallback;
  return {
    eyebrow: pick(cms.eyebrow, fallback.eyebrow),
    headingLines: pick(cms.headingLines, fallback.headingLines),
    accentLine: has(cms.accentLine)
      ? cms.accentLine
      : cms.headingLines
        ? undefined
        : fallback.accentLine,
  };
}

/** A CTA band (heading, line, button) from a section with one heading line. */
function band(
  cms: CmsSection | null | undefined,
  fallback: CtaBandContent,
): CtaBandContent {
  if (!cms) return fallback;
  return {
    heading: cms.headingLines?.join(" ") || fallback.heading,
    line: pick(cms.intro, fallback.line),
    cta: pick(cms.cta, fallback.cta),
  };
}

const image = (value: ImageAsset | null | undefined, fallback: ImageAsset): ImageAsset =>
  value ?? fallback;
const cta = (value: Cta | null | undefined, fallback: Cta): Cta => value ?? fallback;

/** CMS bundle to SiteContent. Exported for tests. */
export function mapBundle(cms: CmsBundle, d: SiteContent): SiteContent {
  const s = cms.site;
  const site: SiteContent["site"] = s
    ? {
        ...d.site,
        name: pick(s.name, d.site.name),
        monogram: pick(s.monogram, d.site.monogram),
        jobTitle: pick(s.jobTitle, d.site.jobTitle),
        description: s.description || d.site.description,
        location: pick(s.location, d.site.location),
        locality: pick(s.locality, d.site.locality),
        country: pick(s.country, d.site.country),
        roles: s.roles?.length ? s.roles : d.site.roles,
        knowsAbout: s.knowsAbout?.length ? s.knowsAbout : d.site.knowsAbout,
        languages: s.languages?.length ? s.languages : d.site.languages,
        alumniOf: pick(s.alumniOf, d.site.alumniOf),
        social: pick(s.social, d.site.social),
        places: pick(s.places, d.site.places),
        contact: {
          ...d.site.contact,
          email: s.contact?.email ?? d.site.contact.email,
          workEmail: s.contact?.workEmail ?? d.site.contact.workEmail,
          phone: s.contact?.phone ?? d.site.contact.phone,
          linkedin:
            s.social?.find((l) => l.label === "LinkedIn")?.href ??
            d.site.contact.linkedin,
        },
      }
    : d.site;

  const seo = { ...d.seo };
  for (const key of Object.keys(d.seo) as SeoPageKey[]) {
    const page = cms.pages?.[key];
    if (page) seo[key] = { ...d.seo[key], ...page, path: d.seo[key].path };
  }

  const h = cms.home;
  const dh = d.home;
  const home: SiteContent["home"] = h
    ? {
        hero: {
          title: h.hero?.title || dh.hero.title,
          headingLines: h.hero?.headingLines?.length
            ? h.hero.headingLines
            : dh.hero.headingLines,
          accentLine: pick(h.hero?.accentLine, dh.hero.accentLine),
          subline: h.hero?.subline || dh.hero.subline,
          primary: cta(h.hero?.primary, dh.hero.primary),
          secondary: cta(h.hero?.secondary, dh.hero.secondary),
          imageDesktop: image(h.hero?.imageDesktop, dh.hero.imageDesktop),
          imageMobile: image(h.hero?.imageMobile, dh.hero.imageMobile),
        },
        stats: pick(h.stats, dh.stats),
        whatIDo: {
          ...head(h.whatIDo, dh.whatIDo),
          intro: pick(h.whatIDo?.intro, dh.whatIDo.intro),
          cards: h.whatIDo?.cards
            ? h.whatIDo.cards.map((c, i) => ({
                ...c,
                secondary: c.secondary ?? undefined,
                image: c.image ?? dh.whatIDo.cards[i % dh.whatIDo.cards.length]!.image,
              }))
            : dh.whatIDo.cards,
        },
        programmes: {
          ...head(h.programmes, dh.programmes),
          intro: pick(h.programmes?.intro, dh.programmes.intro),
          items: pick(h.programmes?.items, dh.programmes.items),
          cta: cta(h.programmes?.cta, dh.programmes.cta),
        },
        communityBand: {
          ...head(h.communityBand, dh.communityBand),
          intro: pick(h.communityBand?.intro, dh.communityBand.intro),
          pillars: pick(h.communityBand?.pillars, dh.communityBand.pillars),
          cta: cta(h.communityBand?.cta, dh.communityBand.cta),
          image: image(h.communityBand?.image, dh.communityBand.image),
        },
        zenoxFeature: h.zenoxFeature
          ? {
              ...head(h.zenoxFeature, dh.zenoxFeature),
              body: pick(h.zenoxFeature.intro, dh.zenoxFeature.body),
              programmesLine: pick(h.zenoxFeature.body, dh.zenoxFeature.programmesLine),
              primary: cta(h.zenoxFeature.cta, dh.zenoxFeature.primary),
              secondary: cta(h.zenoxFeature.secondary, dh.zenoxFeature.secondary),
              image: image(h.zenoxFeature.image, dh.zenoxFeature.image),
            }
          : dh.zenoxFeature,
        footerCta: band(h.footerCta, dh.footerCta),
        organisations: {
          ...head(h.organisations, dh.organisations),
          intro: pick(h.organisations?.intro, dh.organisations.intro),
          items: pick(h.organisations?.items, dh.organisations.items),
        },
        testimonials: {
          ...head(h.testimonials, dh.testimonials),
          intro: pick(h.testimonials?.intro, dh.testimonials.intro),
          items: pick(h.testimonials?.items, dh.testimonials.items),
        },
      }
    : dh;

  const w = cms.work;
  const work: SiteContent["work"] = w
    ? {
        hero: {
          ...head(w.hero, d.work.hero),
          intro: pick(w.hero?.intro, d.work.hero.intro),
        },
        venturesHead: head(w.venturesHead, d.work.venturesHead),
        ventures: pick(w.ventures, d.work.ventures),
        earlierRoles: {
          ...head(w.earlierRoles, d.work.earlierRoles),
          items: pick(w.earlierRoles?.items, d.work.earlierRoles.items),
        },
        cta: band(w.cta, d.work.cta),
      }
    : d.work;

  const c = cms.community;
  const community: SiteContent["community"] = c
    ? {
        hero: {
          ...head(c.hero, d.community.hero),
          intro: pick(c.hero?.intro, d.community.hero.intro),
          image: image(c.hero?.image, d.community.hero.image),
        },
        currentRoles: {
          ...head(c.currentRoles, d.community.currentRoles),
          items: pick(c.currentRoles?.items, d.community.currentRoles.items),
        },
        pastRoles: {
          ...head(c.pastRoles, d.community.pastRoles),
          items: pick(c.pastRoles?.items, d.community.pastRoles.items),
        },
        events: {
          ...head(c.events, d.community.events),
          items: pick(c.events?.items, d.community.events.items),
        },
        cta: band(c.cta, d.community.cta),
      }
    : d.community;

  const a = cms.about;
  const da = d.about;
  const about: SiteContent["about"] = a
    ? {
        hero: { ...head(a.hero, da.hero), line: pick(a.hero?.intro, da.hero.line) },
        chapters: a.chapters
          ? a.chapters.map((ch, i) => ({
              ...ch,
              image: ch.image ?? da.chapters[i % da.chapters.length]!.image,
            }))
          : da.chapters,
        timeline: {
          ...head(a.timeline, da.timeline),
          entries: pick(a.timeline?.entries, da.timeline.entries),
        },
        howIWork: {
          ...head(a.howIWork, da.howIWork),
          pillars: pick(a.howIWork?.pillars, da.howIWork.pillars),
        },
        education: a.education
          ? {
              eyebrow: a.education.eyebrow || da.education.eyebrow,
              institution: a.education.institution,
              degree: a.education.degree,
              dates: a.education.dates,
              result: a.education.result,
            }
          : da.education,
        skills: {
          eyebrow: a.skills?.eyebrow || da.skills.eyebrow,
          groups: pick(a.skills?.groups, da.skills.groups),
        },
        bios: {
          eyebrow: a.bios?.eyebrow || da.bios.eyebrow,
          intro: pick(a.bios?.intro, da.bios.intro),
          items: pick(a.bios?.items, da.bios.items),
        },
        cta: band(a.cta, da.cta),
      }
    : da;

  const b = cms.blog;
  const db = d.blog;
  const blog: SiteContent["blog"] = b
    ? {
        hero: { ...head(b.hero, db.hero), intro: pick(b.hero?.intro, db.hero.intro) },
        empty: b.empty
          ? {
              heading: b.empty.headingLines?.join(" ") || db.empty.heading,
              body: pick(b.empty.intro, db.empty.body),
              cta: cta(b.empty.cta, db.empty.cta),
            }
          : db.empty,
        latestPosts: {
          ...head(h?.latestPosts, db.latestPosts),
          cta: cta(h?.latestPosts?.cta, db.latestPosts.cta),
        },
        postFooter: b.postFooter
          ? {
              moreHeading: b.postFooter.eyebrow || db.postFooter.moreHeading,
              backLink: cta(b.postFooter.cta, db.postFooter.backLink),
              aboutLink: cta(b.postFooter.secondary, db.postFooter.aboutLink),
            }
          : db.postFooter,
        cta: band(b.cta, db.cta),
      }
    : db;

  const ct = cms.contact;
  const dc = d.contact;
  const contact: SiteContent["contact"] = ct
    ? {
        hero: { ...head(ct.hero, dc.hero), intro: pick(ct.hero?.intro, dc.hero.intro) },
        direct: {
          ...dc.direct,
          heading: ct.direct?.headingLines?.join(" ") || dc.direct.heading,
          intro: pick(ct.direct?.intro, dc.direct.intro),
        },
        formUnavailable: ct.formUnavailable
          ? {
              heading:
                ct.formUnavailable.headingLines?.join(" ") || dc.formUnavailable.heading,
              body: pick(ct.formUnavailable.intro, dc.formUnavailable.body),
            }
          : dc.formUnavailable,
      }
    : dc;

  const p = cms.privacy;
  const privacy: SiteContent["privacy"] = p
    ? {
        ...head(p.hero, d.privacy),
        intro: pick(p.hero?.intro, d.privacy.intro),
        updated: p.hero?.body || d.privacy.updated,
        sections: pick(p.sections, d.privacy.sections),
      }
    : d.privacy;

  const nf = cms.notFound;
  const notFound: SiteContent["notFound"] = nf
    ? {
        title: nf.eyebrow || d.notFound.title,
        headingLines: nf.headingLines?.length ? nf.headingLines : d.notFound.headingLines,
        accentLine: pick(nf.accentLine, d.notFound.accentLine),
        body: pick(nf.intro, d.notFound.body),
        cta: cta(nf.cta, d.notFound.cta),
      }
    : d.notFound;

  return {
    source: "cms",
    site,
    seo,
    home,
    work,
    community,
    about,
    blog,
    contact,
    privacy,
    notFound,
  };
}
