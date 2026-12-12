/**
 * The JSON contract of the Django CMS API (GET /api/v1/content/).
 *
 * Mirrors api/serializers.py in github.com/reyprashant/prashant-portfolio-cms
 * and its documentation/API.md. Every field is treated as possibly missing:
 * the mapper in content.ts falls back to the built-in src/data value for
 * anything the CMS does not send.
 */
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
  PostMeta,
} from "@/types/content";

/** A generic section header (portfolio.Section). accentLine is 0-based here. */
export type CmsSection = {
  eyebrow?: string;
  headingLines?: string[];
  accentLine?: number;
  intro?: string;
  body?: string;
  cta?: Cta | null;
  secondary?: Cta | null;
  image?: ImageAsset | null;
};

type WithItems<T> = CmsSection & { items?: T[] };

export type CmsPostSummary = PostMeta & { slug: string; readingMinutes: number };

export type CmsPostDetail = CmsPostSummary & {
  html: string;
  toc?: { id: string; name: string; level: number }[];
  canonicalUrl?: string;
};

export type CmsBundle = {
  version: number;
  generatedAt: string;
  site?: {
    name?: string;
    monogram?: string;
    jobTitle?: string;
    description?: string;
    location?: string;
    locality?: string;
    country?: string;
    roles?: string[];
    knowsAbout?: string[];
    languages?: string[];
    alumniOf?: string;
    portrait?: ImageAsset | null;
    social?: NavLink[];
    places?: NavLink[];
    contact?: { email?: string | null; workEmail?: string | null; phone?: string | null };
  };
  pages?: Partial<Record<string, Omit<PageSeo, "path"> & { path: string }>>;
  home?: {
    hero?: {
      title?: string;
      headingLines?: string[];
      accentLine?: number;
      subline?: string;
      primary?: Cta | null;
      secondary?: Cta | null;
      imageDesktop?: ImageAsset | null;
      imageMobile?: ImageAsset | null;
    };
    stats?: Stat[];
    whatIDo?: CmsSection & {
      cards?: (Omit<FeatureCardContent, "image" | "secondary"> & {
        image?: ImageAsset | null;
        secondary?: Cta | null;
      })[];
    };
    programmes?: WithItems<Programme>;
    communityBand?: CmsSection & { pillars?: Pillar[] };
    zenoxFeature?: CmsSection | null;
    organisations?: WithItems<Organisation>;
    testimonials?: WithItems<Testimonial>;
    latestPosts?: CmsSection | null;
    footerCta?: CmsSection | null;
  };
  work?: {
    hero?: CmsSection | null;
    venturesHead?: CmsSection | null;
    ventures?: Role[];
    earlierRoles?: WithItems<Role>;
    cta?: CmsSection | null;
  };
  community?: {
    hero?: CmsSection | null;
    currentRoles?: WithItems<Role>;
    pastRoles?: WithItems<Role>;
    events?: WithItems<EventItem>;
    cta?: CmsSection | null;
  };
  about?: {
    hero?: CmsSection | null;
    chapters?: (Omit<StoryChapter, "image"> & { image?: ImageAsset | null })[];
    timeline?: CmsSection & { entries?: TimelineEntry[] };
    howIWork?: CmsSection & { pillars?: Pillar[] };
    education?:
      | (CmsSection & {
          institution: string;
          degree: string;
          dates: string;
          result: string;
        })
      | null;
    skills?: CmsSection & { groups?: { title: string; items: string[] }[] };
    bios?: CmsSection & { items?: { label: string; text: string }[] };
    cta?: CmsSection | null;
  };
  blog?: {
    hero?: CmsSection | null;
    empty?: CmsSection | null;
    postFooter?: CmsSection | null;
    cta?: CmsSection | null;
    posts?: CmsPostSummary[];
  };
  contact?: {
    hero?: CmsSection | null;
    direct?: CmsSection | null;
    formUnavailable?: CmsSection | null;
  };
  privacy?: {
    hero?: CmsSection;
    sections?: { id?: string; title: string; paragraphs: string[] }[];
  };
  notFound?: CmsSection | null;
};
