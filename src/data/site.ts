/**
 * Site-wide facts: identity, places, social profiles, contact details.
 * Source: PORTFOLIO_BRIEF.md sections 3, 5.1 (footer), 6 and 9.2.
 * Sensitive contact details come from environment variables (plan 12.1).
 */
import { publicEnv } from "@/lib/env";

export const site = {
  name: "Prashant Adhikari",
  monogram: "PA",
  location: "Pokhara, Nepal",
  locality: "Pokhara",
  country: "Nepal",
  /** Primary professional title (CV headline). Used in Person schema. */
  jobTitle: "Technical Project Manager",
  /** Third-person summary used in Person schema. CV-confirmed facts only. */
  description:
    "Technical Project Manager at Diorite Innovation and Founder and CEO of Zenox Academy in Pokhara, Nepal. Leads Agile software projects and teams of 10 to 15 people, and organises tech communities, hackathons and training programmes.",
  /** First entry is the primary role (footer, OG images). */
  roles: [
    "Technical Project Manager, Diorite Innovation",
    "Founder and CEO, Zenox Academy",
    "Founder and Community Lead, AI Community in Nepal",
  ],
  /** Topics from the CV skills and experience sections (Person.knowsAbout). */
  knowsAbout: [
    "Technical project management",
    "Agile project management",
    "Sprint planning",
    "Stakeholder management",
    "Requirements analysis",
    "Process optimization and automation",
    "Technology education",
    "Tech community building",
    "Hackathon organization",
    "Event management",
  ],
  /**
   * Community and leadership positions from the CV (Person.memberOf).
   * `end` omitted means current. `id` links to an Organization node.
   */
  affiliations: [
    {
      organisation: "AI Community in Nepal",
      id: "ai-community-in-nepal",
      url: "https://aicommunitynepal.org",
      role: "Community Lead",
      start: "2025-11",
    },
    {
      organisation: "National Innovation Center, Student Ambassadors Program",
      url: "https://nicnepal.org/",
      role: "Program Advisor",
      start: "2025-08",
    },
    {
      organisation: "Code For Change Pokhara",
      url: "https://codeforchangenepal.com/",
      role: "Project Lead",
      start: "2025-01",
      end: "2025-12",
    },
    {
      organisation: "LA GRANDEE TechTalk",
      role: "Project Lead",
      start: "2024-04",
      end: "2025-12",
    },
    {
      organisation: "Leo Club of Pokhara Abhiyan",
      role: "President",
      start: "2024-07",
      end: "2025-06",
    },
  ] satisfies Affiliation[],
  languages: ["Nepali", "English", "Hindi"],
  alumniOf: "Pokhara University",
  copyright: "2026 Prashant Adhikari",

  /**
   * Profiles Prashant confirmed on 13 December 2026. Rendered in the footer
   * and used as Person.sameAs, so only his own accounts belong here.
   */
  social: [
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/reyprashant/",
      external: true,
    },
    { label: "GitHub", href: "https://github.com/reyprashant", external: true },
    { label: "Medium", href: "https://medium.com/@subash96240", external: true },
    {
      label: "Instagram",
      href: "https://www.instagram.com/rey.prashant/",
      external: true,
    },
    {
      label: "Facebook",
      href: "https://www.facebook.com/subash.junior.96",
      external: true,
    },
  ],

  /** Organisations where he works. */
  places: [
    { label: "Zenox Academy", href: "https://zenoxacademy.com", external: true },
    {
      label: "Diorite Innovation",
      href: "https://dioriteinnovation.com",
      external: true,
    },
    {
      label: "AI Community in Nepal",
      href: "https://aicommunitynepal.org",
      external: true,
    },
  ],

  contact: {
    /** Personal address: primary contact and Person.email in schema. */
    email: publicEnv.contactEmail || "prashantadhikari1216@gmail.com",
    /** Work address at Diorite Innovation. */
    workEmail: "prashantadhikari@dioriteinnovation.com",
    /** Rendered only when NEXT_PUBLIC_CONTACT_PHONE is set. */
    phone: publicEnv.contactPhone || null,
    linkedin: "https://www.linkedin.com/in/reyprashant/",
    linkedinLabel: "linkedin.com/in/reyprashant",
  },
} as const;

export type Affiliation = {
  organisation: string;
  /** Fragment id of an Organization node defined in src/lib/schema.ts. */
  id?: string;
  url?: string;
  role: string;
  /** YYYY-MM */
  start: string;
  /** YYYY-MM; omitted for a current role. */
  end?: string;
};

export const diorite = {
  name: "Diorite Innovation",
  url: "https://dioriteinnovation.com",
  description:
    "A systems engineering studio in Pokhara, Nepal that designs, builds and maintains software systems.",
} as const;

export const zenox = {
  name: "Zenox Academy",
  url: "https://zenoxacademy.com",
  description:
    "A cohort-based IT training school in Pokhara, Nepal, where small mentor-led groups learn by building real projects, online and in person.",
  /** Corrected by Prashant on 2 November 2026; the CV said August 2025. */
  founded: "2026-08",
} as const;

export const aicn = {
  name: "AI Community in Nepal",
  url: "https://aicommunitynepal.org",
  description:
    "An AI community for research, collaboration and product building, with free, community-run membership.",
  founded: "2025-11",
} as const;
