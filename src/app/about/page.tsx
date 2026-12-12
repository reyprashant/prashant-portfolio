/**
 * About page. Sections from PORTFOLIO_BRIEF.md 5.2.
 */
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Container } from "@/components/layout/Container";
import { CtaBand } from "@/components/layout/CtaBand";
import { Section } from "@/components/layout/Section";
import { JsonLd } from "@/components/seo/JsonLd";
import { Bios } from "@/components/sections/about/Bios";
import { EducationSkills } from "@/components/sections/about/EducationSkills";
import { HowIWork } from "@/components/sections/about/HowIWork";
import { StoryChapters } from "@/components/sections/about/StoryChapters";
import { Timeline } from "@/components/sections/about/Timeline";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Heading } from "@/components/ui/Heading";
import { buildMetadata } from "@/lib/metadata";
import { profilePageSchema } from "@/lib/schema";
import { getContent } from "@/lib/cms/content";

export function generateMetadata(): Promise<Metadata> {
  return buildMetadata("about");
}

export default async function AboutPage() {
  const content = await getContent();
  const seoPages = content.seo;
  const { hero: aboutHero, cta: aboutCta } = content.about;
  return (
    <>
      <Section cmsEdit="about.hero" surface="black" ariaLabel="About introduction">
        <Container className="flex flex-col gap-10">
          <Breadcrumbs
            items={[{ label: seoPages.about.label, href: seoPages.about.path }]}
          />
          <div className="max-w-3xl">
            <Eyebrow className="mb-6">{aboutHero.eyebrow}</Eyebrow>
            <Heading
              as="h1"
              size="display-1"
              lines={aboutHero.headingLines}
              accentLine={aboutHero.accentLine}
            />
            <p className="type-body-lg mt-7 text-on-dark">{aboutHero.line}</p>
          </div>
        </Container>
      </Section>
      <StoryChapters />
      <Timeline />
      <HowIWork />
      <EducationSkills />
      <Bios />
      <CtaBand cmsEdit="about.cta" {...aboutCta} />
      <JsonLd
        data={profilePageSchema(
          content.site,
          seoPages.about.path,
          seoPages.about.updated,
        )}
      />
    </>
  );
}
