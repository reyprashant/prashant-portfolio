/**
 * SiteContent: everything the pages render, in one typed object.
 *
 * getContent() (content.ts) returns it, from the CMS or the built-in src/data
 * files. Server components read their section from it; nothing else in the
 * app imports page copy from src/data directly. The field names match the
 * src/data exports, so a component works the same with either source.
 */
import type { Affiliation } from "@/data/site";
import type { SeoPageKey } from "@/data/seo";
import type {
  Cta,
  EventItem,
  FeatureCardContent,
  ImageAsset,
  NavLink,
  Organisation,
  PageSeo,
  Pillar,
  Programme,
  Role,
  Stat,
  StoryChapter,
  Testimonial,
  TimelineEntry,
} from "@/types/content";

type Lines = readonly string[];

/** The eyebrow and big stacked heading most sections start with. */
export type SectionHead = { eyebrow: string; headingLines: Lines; accentLine?: number };

/** The closing band on Work, Community, About and Blog, and the footer CTA. */
export type CtaBandContent = { heading: string; line: string; cta: Cta };

export type SiteInfo = {
  name: string;
  monogram: string;
  location: string;
  locality: string;
  country: string;
  jobTitle: string;
  description: string;
  roles: Lines;
  knowsAbout: Lines;
  languages: Lines;
  alumniOf: string;
  copyright: string;
  affiliations: readonly Affiliation[];
  social: readonly NavLink[];
  places: readonly NavLink[];
  contact: {
    email: string;
    workEmail: string;
    phone: string | null;
    linkedin: string;
    linkedinLabel: string;
  };
};

export type SiteContent = {
  /** "static": built-in content. "cms": loaded from the CMS. */
  source: "static" | "cms";
  site: SiteInfo;
  seo: Record<SeoPageKey, PageSeo>;
  home: {
    hero: {
      title: string;
      headingLines: Lines;
      accentLine: number;
      subline: string;
      primary: Cta;
      secondary: Cta;
      imageDesktop: ImageAsset;
      imageMobile: ImageAsset;
    };
    stats: readonly Stat[];
    whatIDo: SectionHead & { intro: string; cards: readonly FeatureCardContent[] };
    programmes: SectionHead & { intro: string; items: readonly Programme[]; cta: Cta };
    communityBand: SectionHead & {
      intro: string;
      pillars: readonly Pillar[];
      cta: Cta;
      image: ImageAsset;
    };
    zenoxFeature: SectionHead & {
      body: string;
      programmesLine: string;
      primary: Cta;
      secondary: Cta;
      image: ImageAsset;
    };
    footerCta: CtaBandContent;
    organisations: SectionHead & { intro: string; items: readonly Organisation[] };
    testimonials: SectionHead & { intro: string; items: readonly Testimonial[] };
  };
  work: {
    hero: SectionHead & { intro: string };
    /** Heading above the current ventures ("Now / Where I work today"). */
    venturesHead: SectionHead;
    ventures: readonly Role[];
    earlierRoles: SectionHead & { items: readonly Role[] };
    cta: CtaBandContent;
  };
  community: {
    hero: SectionHead & { intro: string; image: ImageAsset };
    currentRoles: SectionHead & { items: readonly Role[] };
    pastRoles: SectionHead & { items: readonly Role[] };
    events: SectionHead & { items: readonly EventItem[] };
    cta: CtaBandContent;
  };
  about: {
    hero: SectionHead & { line: string };
    chapters: readonly StoryChapter[];
    timeline: SectionHead & { entries: readonly TimelineEntry[] };
    howIWork: SectionHead & { pillars: readonly Pillar[] };
    education: {
      eyebrow: string;
      institution: string;
      degree: string;
      dates: string;
      result: string;
    };
    skills: { eyebrow: string; groups: readonly { title: string; items: Lines }[] };
    bios: {
      eyebrow: string;
      intro: string;
      items: readonly { label: string; text: string }[];
    };
    cta: CtaBandContent;
  };
  blog: {
    hero: SectionHead & { intro: string };
    empty: { heading: string; body: string; cta: Cta };
    latestPosts: SectionHead & { cta: Cta };
    postFooter: { moreHeading: string; aboutLink: Cta; backLink: Cta };
    cta: CtaBandContent;
  };
  contact: {
    hero: SectionHead & { intro: string };
    direct: {
      heading: string;
      intro: string;
      labels: {
        email: string;
        workEmail: string;
        phone: string;
        linkedin: string;
        social: string;
        location: string;
      };
    };
    formUnavailable: { heading: string; body: string };
  };
  privacy: SectionHead & {
    updated: string;
    intro: string;
    sections: readonly { id?: string; title: string; paragraphs: Lines }[];
  };
  notFound: {
    title: string;
    headingLines: Lines;
    accentLine: number;
    body: string;
    cta: Cta;
  };
};
