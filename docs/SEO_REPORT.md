# SEO, performance and security report: prashantadhikari.com

December 2026. Branch `seo-optimization`. Setup steps: `docs/SEO_DEPLOYMENT.md`.

Stack: Next.js 16.4.3 (App Router, Cache Components, partial prerendering),
React 19, Tailwind 4, MDX blog, standalone Docker image behind nginx 1.24 on
Ubuntu. Pages are prerendered HTML, so all content is crawlable without JS.

---

## A. Audit findings

| # | Problem (production, before) | Severity | Pages | Fix | Status |
| --- | --- | --- | --- | --- | --- |
| 1 | Canonical, `og:url`, `og:image`, sitemap, robots.txt and all JSON-LD pointed at `http://localhost:3000`. The Docker build arg defaulted to localhost. Lighthouse still scored SEO 100. | Critical | All | Production builds fall back to the live origin; Docker defaults fixed; regression test | Awaiting deploy |
| 2 | About 30 URLs from the domain's previous owner (`www.…/machines/*`, `/service`) indexed by Google | High | Branded SERP | 410 Gone with noindex; www 301 in app; GSC removal steps | Awaiting deploy + GSC |
| 3 | `www` has no TLS certificate; `http://www` returns 404 | High | All | nginx config and certbot command documented | Requires you |
| 4 | GA4 not installed (no ID); integration loaded without consent | High | All | Consent-gated GA4 (Consent Mode v2), banner, Cookie settings, conversion events | Requires GA4 ID |
| 5 | No contact form, email or phone in production; LinkedIn is the only route | High | /contact | Code ready; needs Resend keys | Requires you |
| 6 | Next.js 16.4.3: 7 moderate advisories; build stops once on a security notice | Medium | n/a | Upgrade to 16.5.1 recommended | Needs approval |
| 7 | `/favicon.ico` 404; no Apple touch icon or manifest; favicon did not match the logo | Medium | All | Icons from the real lettermark, `favicon.ico` (16/32/48), manifest | Verified locally |
| 8 | React hydration error on /contact whenever runtime env differed from build env (dynamic `process.env[name]` on a partially prerendered page) | Medium | /contact | `NEXT_PUBLIC_*` read literally so they inline at build | Verified locally |
| 9 | 23px horizontal overflow at 390px wide (iPhone 12 to 15) | Medium | /contact | Rows stack below 768px | Verified locally |
| 10 | LCP image lazy-loaded | Medium | /about, /blog | First image preloads | Verified locally |
| 11 | Home H1 was a tagline only ("Building Pokhara's next builders") | Medium | / | H1 now names Prashant and his role; tagline kept as display text | Verified locally |
| 12 | Generic titles (`Work \| Prashant Adhikari`) | Medium | 5 pages | Keyword-mapped titles (section B) | Verified locally |
| 13 | Person schema `jobTitle` was "Founder and CEO", no image, no past roles | Medium | All | Technical Project Manager, image, Occupation, dated roles, knowsAbout | Verified locally |
| 14 | Sitemap `lastmod` hard-coded for every page | Low | Sitemap | Per-page content dates | Verified locally |
| 15 | Non-standard `Host:` line in robots.txt | Low | robots.txt | Removed | Verified locally |
| 16 | HTTP/1.1 only | Low | All | `http2` in nginx config | Requires you |
| 17 | No HSTS or COOP header | Low | All | Added | Verified locally |
| 18 | Rate-limit IP taken from the client-controlled first X-Forwarded-For entry | Low | /contact | Last entry used | Verified locally |
| 19 | Touch targets under 24px (breadcrumb Home, footer legal links) | Low | All | Enlarged | Verified locally |
| 20 | `npm run lint` broken: `eslint@^4` cannot read the flat config | Low | Tooling | Not changed | Open |

## B. Keyword map

Search volumes are **not verified**. Google Ads Keyword Planner needs a payment
method on the account, and only free tools are used, so the signup was
stopped at the payment step (13 Dec 2026; no billing, no campaign). Instead,
Google autocomplete (Nepal, English) was sampled as a free demand signal:

| Query typed | Autocomplete shows | Reading |
| --- | --- | --- |
| prashant adhikari | "… hams", "dr prashant adhikari", "… groww", "… linkedin" | Name shared with others: H1, title and schema must say Technical Project Manager, Pokhara |
| prashant adhikari pokhara / nepal / zenox | nothing | Low volume; still worth matching, cheap to win |
| technical project manager nepal / pokhara | "it project manager in nepal", "project manager salary in nepal" | Mostly job-seeker intent; low value for this site |
| ai community in nepal | "ai community nepal" | Added "AI Community Nepal" as schema alternateName |
| code for change pokhara | "code for change nepal" | Covered on /community |
| hackathon in nepal | "… 2026", "upcoming …", "biggest …", "codefest 2026 nepal" | Real demand: event write-ups on the blog would rank; CodeFest copy now says "hackathon in Nepal" |
| it training in pokhara | "best it training institute in pokhara" | Zenox copy now says "IT training school"; the main target is zenoxacademy.com |

Priorities are judgement: branded queries first.

| Keyword | Target URL | Intent | Priority | Title (live after deploy) | Content action |
| --- | --- | --- | --- | --- | --- |
| Prashant Adhikari; … portfolio | / | Navigational | 1 | Prashant Adhikari \| Technical Project Manager & Zenox Founder | H1 with name and role; Person schema; remove old-owner URLs |
| Prashant Adhikari Pokhara / Nepal | / and /about | Navigational | 1 | as above; About Prashant Adhikari \| Project Manager from Pokhara, Nepal | Location in H1-adjacent intro, schema `homeLocation` |
| Prashant Adhikari Diorite Innovation | / and /work | Navigational | 1 | Technical Project Manager in Pokhara \| Prashant Adhikari | Hero intro names Diorite; `worksFor` |
| Prashant Adhikari Zenox Academy; Founder of Zenox Academy | / and /work#zenox | Navigational | 1 | as above | Zenox section; Organization schema with `founder` |
| Technical Project Manager Pokhara / Nepal | /work | Commercial | 2 | Technical Project Manager in Pokhara \| Prashant Adhikari | Consider a short case study per client project |
| AI Community in Nepal Community Lead; AICN | /community#aicn | Navigational | 2 | Tech Community Leader in Pokhara \| Prashant Adhikari | Resolve title (section G) |
| Code For Change Pokhara | /community#code-for-change | Informational | 2 | as above | Add event dates and photos when available |
| Tech community leader Pokhara; hackathon organizer Nepal | /community | Informational | 3 | as above | Event dates, places and outcomes per event |
| Pokhara Grandest Hackathon; CodeFest Nepal | /community#events | Informational | 3 | as above | A blog write-up per event would rank better than a list entry |
| AI ML Micro Degree Nepal | /work#aiml | Informational | 3 | as above | Link to the official programme page |
| Agile project management Nepal; sprint planning | /blog (future posts) | Informational | 4 | Blog: Leadership and Community Notes \| Prashant Adhikari | Write 2 to 3 posts from real projects |

## C and F. Implementation status and checklist

| Item | Status | Notes |
| --- | --- | --- |
| Google Search Console | Verified access; removals submitted | Sitemap submission and reindex requests wait for the deploy (deployment doc §4) |
| XML sitemap | Implemented, awaiting deploy | 9 URLs, https, content lastmod, no redirects or 404s |
| robots.txt | Implemented, awaiting deploy | Allows all, advertises the https sitemap |
| Google Analytics 4 | Configured, awaiting deploy | G-XYF47VX7J9; stream URL fixed, 14-month retention, generate_lead key event |
| Conversion tracking | Implemented, awaiting deploy | generate_lead, email/phone/LinkedIn/GitHub clicks, cv_download; no PII |
| Mobile testing | Completed and verified (local) | 360, 390, 768, 1024, 1440px across 8 pages; Pixel 7 suite |
| PageSpeed / Lighthouse | Completed (local), production re-run pending | Section D |
| Metadata | Implemented, awaiting deploy | Unique titles and descriptions (140 to 160 chars), OG, Twitter, robots |
| Canonical URLs | Implemented, awaiting deploy | Self-referencing https canonicals |
| Contact form and email | Requires you | Form, validation, honeypot, timing token, rate limit in place; Resend keys missing; delivery untested |
| Bing Webmaster Tools | Requires you | Import from GSC; Bing search showed a CAPTCHA, so its index was not checked |
| GitHub backup | Completed locally | Committed on `seo-optimization`; not pushed |
| CAPTCHA | Implemented, requires keys | Turnstile with server-side verification, timeout, hostname check |
| Open Graph | Implemented, awaiting deploy | 1200×630 per page; home card names both roles |
| Structured data | Implemented, awaiting deploy | Person, WebSite, Organization ×3, ProfilePage, BreadcrumbList, BlogPosting; valid JSON (tested). Not yet run through Google's Rich Results Test |
| Cookie consent and privacy | Implemented, awaiting deploy | Banner, Cookie settings, privacy policy rewritten. Not legal advice |
| llms.txt | Implemented, awaiting deploy | /llms.txt: summary, pages, events, posts and profiles for AI assistants; built from CMS content |
| RSS feed | Implemented, awaiting deploy | /feed.xml (RSS 2.0), linked from <head> on every page |
| security.txt | Implemented, awaiting deploy | /.well-known/security.txt (RFC 9116), Expires always 180 days ahead |
| humans.txt | Implemented, awaiting deploy | /humans.txt: owner, roles, contact, stack |
| Image sitemap | Implemented, awaiting deploy | Photos per page and post covers listed in sitemap.xml for Google Images |
| 404 page | Completed and verified | Real 404 status, noindex, site design |
| Favicon | Implemented, awaiting deploy | favicon.ico, PNG 32/192/512, Apple 180, manifest |
| 301 redirects | Implemented, partly requires you | App: legacy paths, /events, /notes, trailing slash (308), www to apex. nginx: http www and TLS for www |

## D. Before and after (Lighthouse 12.6.1, mobile, simulated slow 4G)

"Before" is production. "After" is a local production build with GA
configured (consent banner showing). Local and production differ in network,
so treat the comparison as indicative and re-run against production after
deploying. The local server also generates each AVIF/WebP image on its first
request while production serves cached copies, which is why /work and
/contact (unchanged images) measure slower locally.

| Page | Perf before → after | LCP before → after | CLS | A11y / BP / SEO after |
| --- | --- | --- | --- | --- |
| / (mobile) | 91 → 94 | 3.4 s → 3.2 s | 0 | 100 / 100 / 100 |
| / (desktop) | 100 → 100 | 0.5 s → 0.7 s | 0 | 100 / 100 / 100 |
| /about | 92 → 94 | 3.3 s → 3.1 s | 0 | 100 / 100 / 100 |
| /work | 100 → 96 | 1.5 s → 2.8 s | 0 | 100 / 100 / 100 |
| /community | 91 → 96 | 3.6 s → 2.8 s | 0 | 100 / 100 / 100 |
| /blog | 95 → 96 | 3.0 s → 2.8 s | 0 | 100 / 100 / 100 |
| /contact | 100 → 96 | 1.7 s → 2.8 s | 0 → 0.05 | 100 / 100 / 100 |

- LCP load delay (time before the image request starts) fell to 0 ms on every
  page. What remains is download time under simulated throttling. Mobile LCP is
  still above the 2.5 s target in the lab; HTTP/2 (nginx) is the next lever.
- /contact CLS 0.05 comes from the form placeholder being replaced by the
  short "message me directly" text. It disappears when the form is configured.
- Lighthouse SEO was already 100 while every canonical pointed at localhost.
  The score does not check that; the new Playwright test does.
- Field data (CrUX, INP): not available, because no Search Console access and
  probably too little traffic for CrUX.
- Broken links: none (Playwright crawl of internal links). Console errors: none
  on 8 pages after the hydration fix.
- Tests: 64 Playwright tests passed on desktop and Pixel 7 (axe WCAG 2.2 AA on 7
  pages, metadata, routing, redirects, 410s, icons, consent gating). 2 skipped:
  Turnstile and live email, which need real keys.

## E. Setup instructions

See `docs/SEO_DEPLOYMENT.md`.

## G. Content to confirm (CV is the source)

Not changed; please confirm or correct each:

1. **Zenox Academy start date.** CV: August **2025**. Site: August **2026**
   (a code note says you corrected it on 2 November 2026). Schema uses 2026-08.
2. **AICN title.** CV: Community Lead. Site and schema: *Founder* and Community
   Lead. Schema `memberOf` now says Community Lead; the AICN Organization still
   lists you as `founder`.
3. **Not in the CV:** "20+ projects shipped", "75% cost savings" (home, /work),
   "50+ job and internship placements" (home). Either add evidence or remove them.
4. **In the CV but not on the site:** 20% process-efficiency gain at
   Brandbuilders; Dean's List was already used.
5. **Phone and email** are in the CV but not configured on the site.
6. **CV download:** the site has no CV link. If you add one (for example
   `/prashant-adhikari-cv.pdf` in `public/`), `cv_download` is tracked
   automatically. Remove the phone number from the public copy first.
