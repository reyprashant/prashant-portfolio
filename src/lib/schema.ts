/**
 * JSON-LD builders. Facts come from src/data/site.ts and the CV only; no
 * ratings, reviews or awards are asserted. Entities share stable @id values
 * so search engines can join the Person to the organisations and pages.
 *
 * Current and former positions use the schema.org Role pattern
 * (OrganizationRole wrapping memberOf) so start and end dates stay accurate.
 */
import { aicn, diorite, zenox, type Affiliation } from "@/data/site";
import type { SiteInfo } from "@/lib/cms/model";
import type { ImageAsset } from "@/types/content";
import type { Breadcrumb, Post } from "@/types/content";
import { absoluteUrl } from "@/lib/metadata";

const personId = () => absoluteUrl("/#person");
const zenoxId = () => absoluteUrl("/#zenox-academy");
const dioriteId = () => absoluteUrl("/#diorite-innovation");
const aicnId = () => absoluteUrl("/#ai-community-in-nepal");
const websiteId = () => absoluteUrl("/#website");

const pokhara = (site: SiteInfo) => ({
  "@type": "Place",
  name: "Pokhara, Nepal",
  address: {
    "@type": "PostalAddress",
    addressLocality: site.locality,
    addressRegion: "Gandaki Province",
    addressCountry: "NP",
  },
});

function role(a: Affiliation) {
  return {
    "@type": "OrganizationRole",
    roleName: a.role,
    startDate: a.start,
    ...(a.end ? { endDate: a.end } : {}),
    memberOf: {
      "@type": "Organization",
      ...(a.id ? { "@id": absoluteUrl(`/#${a.id}`) } : {}),
      name: a.organisation,
      ...(a.url ? { url: a.url } : {}),
    },
  };
}

export function personSchema(site: SiteInfo, portrait: ImageAsset) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": personId(),
    name: site.name,
    url: absoluteUrl("/"),
    image: portrait.src.startsWith("/") ? absoluteUrl(portrait.src) : portrait.src,
    description: site.description,
    jobTitle: site.jobTitle,
    hasOccupation: {
      "@type": "Occupation",
      name: site.jobTitle,
      occupationLocation: { "@type": "City", name: "Pokhara" },
      skills: site.knowsAbout.join(", "),
    },
    worksFor: [{ "@id": dioriteId() }, { "@id": zenoxId() }],
    memberOf: site.affiliations.map(role),
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: site.alumniOf,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Pokhara",
        addressCountry: "NP",
      },
    },
    homeLocation: pokhara(site),
    knowsAbout: site.knowsAbout,
    knowsLanguage: site.languages,
    sameAs: site.social.map((s) => s.href),
    email: `mailto:${site.contact.email}`,
  };
}

export function organizationSchema(site: SiteInfo) {
  return {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    "@id": zenoxId(),
    name: zenox.name,
    url: zenox.url,
    description: zenox.description,
    foundingDate: zenox.founded,
    founder: { "@id": personId() },
    address: {
      "@type": "PostalAddress",
      addressLocality: site.locality,
      addressCountry: "NP",
    },
  };
}

export function dioriteSchema(site: SiteInfo) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": dioriteId(),
    name: diorite.name,
    url: diorite.url,
    description: diorite.description,
    address: {
      "@type": "PostalAddress",
      addressLocality: site.locality,
      addressCountry: "NP",
    },
  };
}

/** AI Community in Nepal. */
export function aicnSchema(site: SiteInfo) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": aicnId(),
    name: aicn.name,
    // "AI Community Nepal" is the form people type into Google (autocomplete, Dec 2026).
    alternateName: ["AICN", "AI Community Nepal"],
    url: aicn.url,
    description: aicn.description,
    foundingDate: aicn.founded,
    founder: { "@id": personId() },
    address: {
      "@type": "PostalAddress",
      addressCountry: "NP",
    },
  };
}

export function websiteSchema(site: SiteInfo) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": websiteId(),
    name: site.name,
    alternateName: "prashantadhikari.com",
    url: absoluteUrl("/"),
    author: { "@id": personId() },
    publisher: { "@id": personId() },
    inLanguage: "en",
  };
}

/**
 * ProfilePage for the About page, which is primarily about Prashant.
 * https://developers.google.com/search/docs/appearance/structured-data/profile-page
 */
export function profilePageSchema(site: SiteInfo, path: string, dateModified: string) {
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${url}#profilepage`,
    url,
    name: `About ${site.name}`,
    isPartOf: { "@id": websiteId() },
    dateModified,
    mainEntity: { "@id": personId() },
    inLanguage: "en",
  };
}

export function breadcrumbSchema(items: Breadcrumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: absoluteUrl(item.href),
    })),
  };
}

/** BlogPosting schema for a post. The OG image route doubles as the image. */
export function articleSchema(site: SiteInfo, post: Post) {
  const url = absoluteUrl(`/blog/${post.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    // Name and url inline as well as @id: Google's article parser does not
    // follow @id references for author.
    author: {
      "@type": "Person",
      "@id": personId(),
      name: site.name,
      url: absoluteUrl("/"),
    },
    publisher: { "@id": personId() },
    isPartOf: { "@id": websiteId() },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    image: post.cover
      ? post.cover.src.startsWith("/")
        ? absoluteUrl(post.cover.src)
        : post.cover.src
      : `${url}/opengraph-image`,
    inLanguage: "en",
    ...(post.category ? { articleSection: post.category } : {}),
    ...(post.tags && post.tags.length > 0 ? { keywords: post.tags.join(", ") } : {}),
  };
}
