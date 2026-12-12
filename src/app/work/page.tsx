/**
 * Work page. Sections from PORTFOLIO_BRIEF.md 5.3. Content: getContent().work
 * (CMS "Roles" with section Work, and the work.* sections).
 */
import type { Metadata } from "next";
import { CtaBand } from "@/components/layout/CtaBand";
import { PageHero } from "@/components/layout/PageHero";
import { RoleList } from "@/components/sections/work/RoleList";
import { getContent } from "@/lib/cms/content";
import { buildMetadata } from "@/lib/metadata";

export function generateMetadata(): Promise<Metadata> {
  return buildMetadata("work");
}

export default async function WorkPage() {
  const { work, seo } = await getContent();
  return (
    <>
      <PageHero
        cmsEdit="work.hero"
        breadcrumb={{ label: seo.work.label, href: seo.work.path }}
        eyebrow={work.hero.eyebrow}
        lines={work.hero.headingLines}
        accentLine={work.hero.accentLine}
        intro={work.hero.intro}
      />
      <RoleList
        cmsEdit="work.ventures"
        surface="white"
        eyebrow={work.venturesHead.eyebrow}
        lines={work.venturesHead.headingLines}
        items={work.ventures}
      />
      <RoleList
        cmsEdit="work.earlierRoles"
        id="earlier"
        surface="grey"
        eyebrow={work.earlierRoles.eyebrow}
        lines={work.earlierRoles.headingLines}
        items={work.earlierRoles.items}
      />
      <CtaBand cmsEdit="work.cta" {...work.cta} />
    </>
  );
}
