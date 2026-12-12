/**
 * Export the site's built-in content (src/data, src/content/blog) as a seed for
 * the Django CMS (github.com/reyprashant/prashant-portfolio-cms).
 *
 *   npx -y tsx@4.19.2 scripts/cms/export-seed.ts ../prashant-portfolio-cms/portfolio/seed
 *
 * Writes <out>/portfolio.json and copies every referenced image from public/
 * into <out>/media/ with the same relative path. The CMS imports it with
 * `python manage.py import_portfolio`. Run it once to move the content into
 * the CMS; after that the CMS is the source of truth and src/data is only the
 * fallback the site uses when the CMS cannot be reached.
 */
import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import {
  aboutCta,
  aboutHero,
  bios,
  chapters,
  education,
  howIWork,
  skills,
  timeline,
} from "@/data/about";
import { blogCta, blogEmpty, blogHero, latestPosts, postFooter } from "@/data/blog";
import {
  communityCta,
  communityHero,
  currentRoles,
  events,
  pastRoles,
} from "@/data/community";
import { contactHero, directContact, formUnavailable } from "@/data/contact";
import {
  communityBand,
  footerCta,
  hero,
  programmes,
  stats,
  whatIDo,
  zenoxFeature,
} from "@/data/home";
import { images } from "@/data/images";
import { notFoundContent } from "@/data/notFound";
import { organisations } from "@/data/organisations";
import { privacyContent } from "@/data/privacy";
import { seoPages } from "@/data/seo";
import { site } from "@/data/site";
import { testimonials } from "@/data/testimonials";
import { earlierRoles, ventures, venturesHead, workCta, workHero } from "@/data/work";
import type { Cta, ImageAsset, Role } from "@/types/content";

const ROOT = resolve(import.meta.dirname, "../..");
const out = resolve(process.argv[2] ?? join(ROOT, "cms-seed"));
const media = join(out, "media");

type ImageRef = { path: string; alt: string; position?: string } | null;

const copied = new Set<string>();
function img(asset?: ImageAsset | null): ImageRef {
  if (!asset) return null;
  if (!asset.src.startsWith("/"))
    throw new Error(`Only local images can be exported: ${asset.src}`);
  if (!copied.has(asset.src)) {
    const target = join(media, asset.src);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(join(ROOT, "public", asset.src), target);
    copied.add(asset.src);
  }
  return {
    path: asset.src,
    alt: asset.alt,
    ...(asset.position ? { position: asset.position } : {}),
  };
}

const link = (c?: Cta | null) => (c ? { label: c.label, href: c.href } : null);

type SectionSeed = {
  key: string;
  note: string;
  eyebrow?: string;
  heading?: readonly string[];
  accentLine?: number;
  intro?: string;
  body?: string;
  cta?: ReturnType<typeof link>;
  secondary?: ReturnType<typeof link>;
  image?: ImageRef;
};

const sections: SectionSeed[] = [
  {
    key: "home.hero",
    note: "Home: big tagline and the two buttons",
    heading: hero.headingLines,
    accentLine: hero.accentLine,
    cta: link(hero.primary),
    secondary: link(hero.secondary),
  },
  {
    key: "home.whatIDo",
    note: "Home: What I do",
    eyebrow: whatIDo.eyebrow,
    heading: whatIDo.headingLines,
    intro: whatIDo.intro,
  },
  {
    key: "home.programmes",
    note: "Home: numbers and programmes",
    eyebrow: programmes.eyebrow,
    heading: programmes.headingLines,
    intro: programmes.intro,
    cta: link(programmes.cta),
  },
  {
    key: "home.organisations",
    note: "Home: organisations list",
    eyebrow: organisations.eyebrow,
    heading: organisations.headingLines,
    intro: organisations.intro,
  },
  {
    key: "home.communityBand",
    note: "Home: community band",
    eyebrow: communityBand.eyebrow,
    heading: communityBand.headingLines,
    accentLine: communityBand.accentLine,
    intro: communityBand.intro,
    cta: link(communityBand.cta),
    image: img(communityBand.image),
  },
  {
    key: "home.testimonials",
    note: "Home: testimonials",
    eyebrow: testimonials.eyebrow,
    heading: testimonials.headingLines,
    intro: testimonials.intro,
  },
  {
    key: "home.zenoxFeature",
    note: "Home: Zenox Academy feature",
    eyebrow: zenoxFeature.eyebrow,
    heading: zenoxFeature.headingLines,
    intro: zenoxFeature.body,
    body: zenoxFeature.programmesLine,
    cta: link(zenoxFeature.primary),
    secondary: link(zenoxFeature.secondary),
    image: img(zenoxFeature.image),
  },
  {
    key: "home.latestPosts",
    note: "Home: latest blog posts",
    eyebrow: latestPosts.eyebrow,
    heading: latestPosts.headingLines,
    cta: link(latestPosts.cta),
  },
  {
    key: "site.footerCta",
    note: "Every page: footer call to action",
    heading: [footerCta.heading],
    intro: footerCta.line,
    cta: link(footerCta.cta),
  },
  {
    key: "site.notFound",
    note: "404 page",
    eyebrow: notFoundContent.title,
    heading: notFoundContent.headingLines,
    accentLine: notFoundContent.accentLine,
    intro: notFoundContent.body,
    cta: link(notFoundContent.cta),
  },
  {
    key: "work.hero",
    note: "Work: page heading",
    eyebrow: workHero.eyebrow,
    heading: workHero.headingLines,
    accentLine: workHero.accentLine,
    intro: workHero.intro,
  },
  {
    key: "work.ventures",
    note: "Work: heading above the current ventures",
    eyebrow: venturesHead.eyebrow,
    heading: venturesHead.headingLines,
  },
  {
    key: "work.earlierRoles",
    note: "Work: earlier roles heading",
    eyebrow: earlierRoles.eyebrow,
    heading: earlierRoles.headingLines,
  },
  {
    key: "work.cta",
    note: "Work: closing call to action",
    heading: [workCta.heading],
    intro: workCta.line,
    cta: link(workCta.cta),
  },
  {
    key: "community.hero",
    note: "Community: page heading and photo",
    eyebrow: communityHero.eyebrow,
    heading: communityHero.headingLines,
    accentLine: communityHero.accentLine,
    intro: communityHero.intro,
    image: img(communityHero.image),
  },
  {
    key: "community.currentRoles",
    note: "Community: current roles heading",
    eyebrow: currentRoles.eyebrow,
    heading: currentRoles.headingLines,
  },
  {
    key: "community.pastRoles",
    note: "Community: past roles heading",
    eyebrow: pastRoles.eyebrow,
    heading: pastRoles.headingLines,
  },
  {
    key: "community.events",
    note: "Community: events heading",
    eyebrow: events.eyebrow,
    heading: events.headingLines,
  },
  {
    key: "community.cta",
    note: "Community: closing call to action",
    heading: [communityCta.heading],
    intro: communityCta.line,
    cta: link(communityCta.cta),
  },
  {
    key: "about.hero",
    note: "About: page heading",
    eyebrow: aboutHero.eyebrow,
    heading: aboutHero.headingLines,
    accentLine: aboutHero.accentLine,
    intro: aboutHero.line,
  },
  {
    key: "about.timeline",
    note: "About: timeline heading",
    eyebrow: timeline.eyebrow,
    heading: timeline.headingLines,
  },
  {
    key: "about.howIWork",
    note: "About: how I work heading",
    eyebrow: howIWork.eyebrow,
    heading: howIWork.headingLines,
  },
  {
    key: "about.education",
    note: "About: education label (details are under Core > Education)",
    eyebrow: education.eyebrow,
  },
  {
    key: "about.skills",
    note: "About: skills label (groups are under Core > Skill groups)",
    eyebrow: skills.eyebrow,
  },
  {
    key: "about.bios",
    note: "About: short bios heading",
    eyebrow: bios.eyebrow,
    intro: bios.intro,
  },
  {
    key: "about.cta",
    note: "About: closing call to action",
    heading: [aboutCta.heading],
    intro: aboutCta.line,
    cta: link(aboutCta.cta),
  },
  {
    key: "blog.hero",
    note: "Blog: page heading",
    eyebrow: blogHero.eyebrow,
    heading: blogHero.headingLines,
    accentLine: blogHero.accentLine,
    intro: blogHero.intro,
  },
  {
    key: "blog.empty",
    note: "Blog: shown when no post is published",
    heading: [blogEmpty.heading],
    intro: blogEmpty.body,
    cta: link(blogEmpty.cta),
  },
  {
    key: "blog.postFooter",
    note: "Blog post: links under each post",
    eyebrow: postFooter.moreHeading,
    cta: link(postFooter.backLink),
    secondary: link(postFooter.aboutLink),
  },
  {
    key: "blog.cta",
    note: "Blog: closing call to action",
    heading: [blogCta.heading],
    intro: blogCta.line,
    cta: link(blogCta.cta),
  },
  {
    key: "contact.hero",
    note: "Contact: page heading",
    eyebrow: contactHero.eyebrow,
    heading: contactHero.headingLines,
    accentLine: contactHero.accentLine,
    intro: contactHero.intro,
  },
  {
    key: "contact.direct",
    note: "Contact: direct contact column",
    heading: [directContact.heading],
    intro: directContact.intro,
  },
  {
    key: "contact.formUnavailable",
    note: "Contact: shown instead of the form when it is switched off",
    heading: [formUnavailable.heading],
    intro: formUnavailable.body,
  },
  {
    key: "privacy.hero",
    note: "Privacy: page heading and last-updated date",
    eyebrow: privacyContent.eyebrow,
    heading: privacyContent.headingLines,
    intro: privacyContent.intro,
    body: privacyContent.updated,
  },
];

const role = (section: string) => (r: Role, order: number) => ({
  section,
  order,
  anchor: r.id ?? "",
  organisation: r.organisation,
  role: r.role,
  dates: r.dates,
  about: r.about ?? "",
  points: r.points,
  link: r.link ? { label: r.link.label, href: r.link.href } : null,
  image: img(r.image),
});

/** MDX post to Markdown: meta evaluated with the image registry in scope, <Figure> to image + caption. */
function exportPosts() {
  const dir = join(ROOT, "src/content/blog");
  return readdirSync(dir)
    .filter((f) => f.endsWith(".mdx"))
    .map((file) => {
      const source = readFileSync(join(dir, file), "utf8");
      const metaMatch = source.match(/export const meta = (\{[\s\S]*?\n\});/);
      if (!metaMatch) throw new Error(`${file}: no meta export`);
      // Our own repository's code: evaluate the object literal with `images` in scope.
      const meta = new Function("images", `return (${metaMatch[1]});`)(images);
      let body = source
        .replace(/^import .*$/gm, "")
        .replace(metaMatch[0], "")
        .trim();
      body = body.replace(
        /<Figure\s+image="(\w+)"\s+caption="([^"]*)"\s*\/>/g,
        (_m, key: keyof typeof images, caption: string) => {
          const ref = img(images[key]);
          return `![${ref!.alt}]({{image:${ref!.path}}})\n\n*${caption}*`;
        },
      );
      if (/<[A-Z]/.test(body))
        throw new Error(`${file}: unconverted JSX component left in the body`);
      return {
        slug: file.replace(/\.mdx$/, ""),
        title: meta.title,
        excerpt: meta.description,
        date: meta.date,
        updated: meta.updated ?? null,
        category: meta.category ?? null,
        tags: meta.tags ?? [],
        draft: Boolean(meta.draft),
        cover: img(meta.cover),
        origin: meta.originallyPublished ?? null,
        body,
      };
    });
}

const seed = {
  version: 1,
  exportedAt: new Date().toISOString(),
  profile: {
    name: site.name,
    role: site.jobTitle,
    tagline: hero.subline,
    metaDescription: site.description,
    email: site.contact.email,
    location: site.location,
    social: site.social.map((s) => ({ label: s.label, url: s.href })),
  },
  details: {
    monogram: site.monogram,
    locality: site.locality,
    country: site.country,
    workEmail: site.contact.workEmail,
    phone: site.contact.phone ?? "",
    roles: site.roles,
    knowsAbout: site.knowsAbout,
    languages: site.languages,
    alumniOf: site.alumniOf,
    heroTitle: hero.title,
    heroDesktop: img(hero.imageDesktop),
    heroMobile: img(hero.imageMobile),
  },
  pages: Object.entries(seoPages).map(([key, p]) => ({
    key,
    label: p.label,
    title: p.title,
    description: p.description,
    updated: p.updated,
  })),
  sections,
  stats: stats.map((s) => ({ value: s.value, label: s.label })),
  featureCards: whatIDo.cards.map((c) => ({
    category: c.category,
    title: c.title,
    body: c.body,
    primary: link(c.primary),
    secondary: link(c.secondary),
    image: img(c.image),
  })),
  programmes: programmes.items.map((p) => ({
    figure: p.figure,
    figureLabel: p.figureLabel,
    name: p.name,
    role: p.role,
    line: p.line,
    href: p.href,
    featured: Boolean(p.featured),
  })),
  pillars: [
    ...communityBand.pillars.map((p) => ({
      group: "community",
      title: p.title,
      body: p.body,
    })),
    ...howIWork.pillars.map((p) => ({
      group: "how_i_work",
      title: p.title,
      body: p.body,
    })),
  ],
  organisations: organisations.items.map((o) => ({
    name: o.name,
    role: o.role,
    dates: o.dates,
    kind: o.kind,
    href: "href" in o ? o.href : "",
    inFooter: site.places.some((p) => p.label === o.name),
  })),
  testimonials: testimonials.items.map((t) => ({
    quote: t.quote,
    name: t.name,
    role: t.role,
    organisation: "organisation" in t ? t.organisation : "",
  })),
  roles: [
    ...ventures.map(role("venture")),
    ...earlierRoles.items.map(role("earlier")),
    ...currentRoles.items.map(role("community_current")),
    ...pastRoles.items.map(role("community_past")),
  ],
  events: events.items.map((e) => ({
    name: e.name,
    role: e.role,
    description: e.description,
    date: e.date ?? "",
    location: e.location ?? "",
    image: img(e.image),
  })),
  timeline: timeline.entries.map((t) => ({ year: t.year, beats: t.beats })),
  chapters: chapters.map((c) => ({
    anchor: c.id ?? "",
    eyebrow: c.eyebrow,
    title: c.title,
    paragraphs: c.paragraphs,
    image: img(c.image),
  })),
  bios: bios.items.map((b) => ({ label: b.label, text: b.text })),
  privacy: privacyContent.sections.map((s) => ({
    anchor: s.id ?? "",
    title: s.title,
    paragraphs: s.paragraphs,
  })),
  education: {
    institution: education.institution,
    degree: education.degree,
    dates: education.dates,
    result: education.result,
  },
  skills: skills.groups.map((g) => ({ name: g.title, items: g.items })),
  posts: exportPosts(),
};

mkdirSync(out, { recursive: true });
writeFileSync(join(out, "portfolio.json"), JSON.stringify(seed, null, 2) + "\n");
console.log(`Wrote ${join(out, "portfolio.json")} and ${copied.size} images to ${media}`);
