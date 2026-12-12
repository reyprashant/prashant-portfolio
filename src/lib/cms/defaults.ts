/**
 * The built-in content from src/data, gathered into one object.
 *
 * It has exactly the shape getContent() returns, so the site renders the same
 * way whether the CMS is connected or not. It is used:
 *   - as the whole content when CMS_URL is not set (local development, tests);
 *   - as the fallback when the CMS cannot be reached;
 *   - field by field, for anything the CMS response leaves out.
 * It is also the source of the CMS seed (scripts/cms/export-seed.ts).
 */
import * as about from "@/data/about";
import * as blog from "@/data/blog";
import * as community from "@/data/community";
import * as contact from "@/data/contact";
import * as home from "@/data/home";
import { notFoundContent } from "@/data/notFound";
import { organisations } from "@/data/organisations";
import { privacyContent } from "@/data/privacy";
import { seoPages } from "@/data/seo";
import { site } from "@/data/site";
import { testimonials } from "@/data/testimonials";
import * as work from "@/data/work";
import type { SiteContent } from "@/lib/cms/model";

export const defaultContent: SiteContent = {
  source: "static",
  site,
  seo: seoPages,
  home: {
    hero: home.hero,
    stats: home.stats,
    whatIDo: home.whatIDo,
    programmes: home.programmes,
    communityBand: home.communityBand,
    zenoxFeature: home.zenoxFeature,
    footerCta: home.footerCta,
    organisations,
    testimonials,
  },
  work: {
    hero: work.workHero,
    venturesHead: work.venturesHead,
    ventures: work.ventures,
    earlierRoles: work.earlierRoles,
    cta: work.workCta,
  },
  community: {
    hero: community.communityHero,
    currentRoles: community.currentRoles,
    pastRoles: community.pastRoles,
    events: community.events,
    cta: community.communityCta,
  },
  about: {
    hero: about.aboutHero,
    chapters: about.chapters,
    timeline: about.timeline,
    howIWork: about.howIWork,
    education: about.education,
    skills: about.skills,
    bios: about.bios,
    cta: about.aboutCta,
  },
  blog: {
    hero: blog.blogHero,
    empty: blog.blogEmpty,
    latestPosts: blog.latestPosts,
    postFooter: blog.postFooter,
    cta: blog.blogCta,
  },
  contact: {
    hero: contact.contactHero,
    direct: contact.directContact,
    formUnavailable: contact.formUnavailable,
  },
  privacy: privacyContent,
  notFound: notFoundContent,
};
