/**
 * Per-page SEO. Each page targets one search intent (keyword map below);
 * descriptions are 140 to 160 characters and each names Prashant and Pokhara.
 *
 * Keyword map (December 2026, branded queries first):
 *   home       Prashant Adhikari, Prashant Adhikari Pokhara / Nepal / portfolio
 *   about      Prashant Adhikari biography, background, education
 *   work       Technical Project Manager Pokhara / Nepal, Diorite Innovation, Zenox Academy
 *   community  Code For Change Pokhara, AI Community in Nepal, tech community leader Pokhara
 *   blog       Prashant Adhikari blog, leadership and community writing
 *   contact    contact Prashant Adhikari, hire a project manager in Pokhara
 *
 * `updated` feeds <lastmod> in sitemap.xml. Change it when the page's content
 * changes, not on every deploy, so search engines can trust it.
 */
import type { PageSeo } from "@/types/content";

export const seoPages = {
  home: {
    title: "Prashant Adhikari | Technical Project Manager & Zenox Founder",
    description:
      "Prashant Adhikari is a Technical Project Manager at Diorite Innovation, Founder and CEO of Zenox Academy, and a tech community leader in Pokhara, Nepal.",
    path: "/",
    label: "Home",
    updated: "2026-12-13",
  },
  about: {
    title: "About Prashant Adhikari | Project Manager from Pokhara, Nepal",
    description:
      "The story of Prashant Adhikari, from managing a YouTube news channel in 2019 to founding Zenox Academy in Pokhara: timeline, education, skills and bios.",
    path: "/about",
    label: "About",
    updated: "2026-12-13",
  },
  work: {
    title: "Technical Project Manager in Pokhara | Prashant Adhikari",
    description:
      "Prashant Adhikari's work as Technical Project Manager at Diorite Innovation and Founder of Zenox Academy in Pokhara, Nepal, plus his earlier project roles.",
    path: "/work",
    label: "Work",
    updated: "2026-12-13",
  },
  community: {
    title: "Tech Community Leader in Pokhara | Prashant Adhikari",
    description:
      "Communities and events Prashant Adhikari has led in Pokhara: AI Community in Nepal, Code For Change Pokhara, Leo Club, TechTalk and regional hackathons.",
    path: "/community",
    label: "Community",
    updated: "2026-12-13",
  },
  blog: {
    title: "Blog: Leadership and Community Notes | Prashant Adhikari",
    description:
      "Notes from Prashant Adhikari in Pokhara on running programmes, events and teams: what worked, what did not, and what he would do differently next time.",
    path: "/blog",
    label: "Blog",
    updated: "2026-11-02",
  },
  contact: {
    title: "Contact Prashant Adhikari | Pokhara, Nepal",
    description:
      "Get in touch with Prashant Adhikari in Pokhara about organising an event, starting a programme, project management, or advice on getting into tech.",
    path: "/contact",
    label: "Contact",
    updated: "2026-12-13",
  },
  privacy: {
    title: "Privacy Policy | Prashant Adhikari",
    description:
      "How Prashant Adhikari's personal website in Pokhara handles contact form messages, analytics consent and cookies, and how to ask about your data.",
    path: "/privacy",
    label: "Privacy",
    updated: "2026-12-13",
  },
} as const satisfies Record<string, PageSeo>;

export type SeoPageKey = keyof typeof seoPages;
