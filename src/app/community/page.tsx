/**
 * Community page. Sections from PORTFOLIO_BRIEF.md 5.4. Events live here
 * at launch; /events redirects to #events.
 */
import type { Metadata } from "next";
import { CtaBand } from "@/components/layout/CtaBand";
import { PageHero } from "@/components/layout/PageHero";
import { EventsList } from "@/components/sections/community/EventsList";
import { RoleList } from "@/components/sections/work/RoleList";
import { buildMetadata } from "@/lib/metadata";
import { getContent } from "@/lib/cms/content";

export function generateMetadata(): Promise<Metadata> {
  return buildMetadata("community");
}

export default async function CommunityPage() {
  const content = await getContent();
  const seoPages = content.seo;
  const {
    hero: communityHero,
    currentRoles,
    pastRoles,
    cta: communityCta,
  } = content.community;
  return (
    <>
      <PageHero
        cmsEdit="community.hero"
        breadcrumb={{ label: seoPages.community.label, href: seoPages.community.path }}
        eyebrow={communityHero.eyebrow}
        lines={communityHero.headingLines}
        accentLine={communityHero.accentLine}
        intro={communityHero.intro}
        image={communityHero.image}
      />
      <RoleList
        cmsEdit="community.currentRoles"
        id="current"
        surface="white"
        eyebrow={currentRoles.eyebrow}
        lines={currentRoles.headingLines}
        items={currentRoles.items}
      />
      <RoleList
        cmsEdit="community.pastRoles"
        id="past"
        surface="grey"
        eyebrow={pastRoles.eyebrow}
        lines={pastRoles.headingLines}
        items={pastRoles.items}
      />
      <EventsList />
      <CtaBand cmsEdit="community.cta" {...communityCta} />
    </>
  );
}
