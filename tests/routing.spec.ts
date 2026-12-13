/**
 * Redirects, 404, robots, sitemap, OG image rendering and internal link crawl.
 */
import { expect, test } from "@playwright/test";

test("permanent redirects", async ({ request }) => {
  const cases: Array<[string, string]> = [
    ["/events", "/community#events"],
    ["/notes", "/blog"],
    ["/notes/some-post", "/blog/some-post"],
    ["/home", "/"],
    ["/index.html", "/"],
  ];
  for (const [from, to] of cases) {
    const res = await request.get(from, { maxRedirects: 0 });
    expect(res.status(), from).toBe(308);
    expect(res.headers()["location"], from).toContain(to.split("#")[0]);
  }
});

test("custom 404 returns 404", async ({ page }) => {
  const res = await page.goto("/this-page-does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.locator("h1")).toContainText("LOST");
  await expect(page.getByRole("link", { name: "Go home" })).toBeVisible();
});

test("robots and sitemap", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain("sitemap.xml");

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const xml = await sitemap.text();
  for (const path of ["/about", "/work", "/community", "/blog", "/contact", "/privacy"]) {
    expect(xml).toContain(path);
  }
});

test("open graph images render", async ({ request }) => {
  for (const path of [
    "/opengraph-image",
    "/about/opengraph-image",
    "/blog/opengraph-image",
    "/contact/opengraph-image",
  ]) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(200);
    expect(res.headers()["content-type"], path).toContain("image/png");
  }
});

test("no broken internal links", async ({ page, request }) => {
  const seen = new Set<string>();
  for (const start of [
    "/",
    "/about",
    "/work",
    "/community",
    "/blog",
    "/contact",
    "/privacy",
  ]) {
    await page.goto(start);
    const hrefs = await page
      .locator("a[href^='/']")
      .evaluateAll((els) =>
        els.map((el) => (el as HTMLAnchorElement).getAttribute("href") ?? ""),
      );
    for (const href of hrefs) {
      const path = href.split("#")[0] || "/";
      if (seen.has(path)) continue;
      seen.add(path);
      const res = await request.get(path, { maxRedirects: 5 });
      expect(res.status(), `${href} from ${start}`).toBeLessThan(400);
    }
  }
  expect(seen.size).toBeGreaterThan(5);
});

test("structured data is present and valid JSON", async ({ page }) => {
  await page.goto("/about");
  const scripts = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();
  expect(scripts.length).toBeGreaterThanOrEqual(2);
  const types = scripts.flatMap((s) => {
    const parsed = JSON.parse(s);
    return (Array.isArray(parsed) ? parsed : [parsed]).map(
      (d: { "@type": string }) => d["@type"],
    );
  });
  expect(types).toEqual(
    expect.arrayContaining([
      "Person",
      "EducationalOrganization",
      "Organization",
      "WebSite",
      "BreadcrumbList",
    ]),
  );
});

/**
 * Production builds must never advertise a loopback origin. In November 2026
 * the live site shipped canonicals, sitemap, robots and schema on
 * http://localhost:3000; this guards against that regression.
 */
test("production origin in canonicals, sitemap, robots and schema", async ({
  request,
}) => {
  const loopback = /https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)[:/]/;
  // A local CMS (CMS_URL=http://127.0.0.1:8055) legitimately serves images
  // from a loopback host in development; only the site's own origin matters.
  const cms = process.env.CMS_URL?.replace(/\/+$/, "");
  const strip = (text: string) =>
    cms ? text.split(cms).join("").split(encodeURIComponent(cms)).join("") : text;
  for (const path of ["/", "/about", "/robots.txt", "/sitemap.xml"]) {
    const body = strip(await (await request.get(path)).text());
    expect(body, `${path} mentions a loopback origin`).not.toMatch(loopback);
  }
  const home = await (await request.get("/")).text();
  expect(home).toMatch(/<link rel="canonical" href="https:\/\/[^"]+"/);
});

test("favicon, icons and manifest", async ({ request }) => {
  for (const path of ["/favicon.ico", "/icon/32", "/icon/192", "/apple-icon"]) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(200);
  }
  const manifest = await request.get("/manifest.webmanifest");
  expect(manifest.status()).toBe(200);
  const json = await manifest.json();
  expect(json.name).toBe("Prashant Adhikari");
});

test("home H1 names Prashant and his role", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toContainText("Prashant Adhikari");
  await expect(page.locator("h1")).toContainText("Technical Project Manager");
});

/** A previous owner's catalogue URLs are still in Google's index: 410 Gone. */
test("legacy catalogue URLs return 410 Gone", async ({ request }) => {
  for (const path of [
    "/service",
    "/machines/packing-material",
    "/machines/pouch-sealing-machine/continous-band-sealer-frb770",
  ]) {
    const res = await request.get(path, { maxRedirects: 0 });
    expect(res.status(), path).toBe(410);
    expect(res.headers()["x-robots-tag"]).toContain("noindex");
  }
  // Real pages are untouched.
  expect((await request.get("/work", { maxRedirects: 0 })).status()).toBe(200);
});

test("www host redirects to the apex in one hop", async ({ request }) => {
  const res = await request.get("/about?x=1", {
    maxRedirects: 0,
    headers: { host: "www.prashantadhikari.com" },
  });
  expect(res.status()).toBe(301);
  expect(res.headers()["location"]).toBe("https://prashantadhikari.com/about?x=1");
});

test("social profiles and emails are linked and in Person.sameAs", async ({ page }) => {
  const profiles = [
    "https://www.linkedin.com/in/reyprashant/",
    "https://github.com/reyprashant",
    "https://medium.com/@subash96240",
    "https://www.instagram.com/rey.prashant/",
    "https://www.facebook.com/subash.junior.96",
  ];
  await page.goto("/contact");
  for (const href of profiles) {
    await expect(page.locator(`footer a[href="${href}"]`)).toHaveCount(1);
  }
  // Personal email: once in the footer, once in the contact block.
  for (const region of ["footer", "main"]) {
    await expect(
      page.locator(`${region} a[href="mailto:prashantadhikari1216@gmail.com"]`),
    ).toHaveCount(1);
  }
  // Social logos in the footer and the contact block, each with a name.
  for (const region of ["footer", "main"]) {
    await expect(page.locator(`${region} a[rel~="me"]`)).toHaveCount(profiles.length);
    for (const name of ["LinkedIn", "GitHub", "Medium", "Instagram", "Facebook"]) {
      await expect(page.locator(`${region} a[aria-label^="${name}"]`)).toHaveCount(1);
    }
  }
  await expect(
    page.locator('a[href="mailto:prashantadhikari@dioriteinnovation.com"]'),
  ).toHaveCount(1);

  const blocks = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();
  const person = blocks
    .flatMap((b) => [JSON.parse(b)].flat())
    .find((d: { "@type": string }) => d["@type"] === "Person");
  expect(person.sameAs).toEqual(profiles);
  expect(person.email).toBe("mailto:prashantadhikari1216@gmail.com");
});

test("SEO support files are served", async ({ request }) => {
  const llms = await request.get("/llms.txt");
  expect(llms.status()).toBe(200);
  const llmsText = await llms.text();
  expect(llmsText).toMatch(/^# Prashant Adhikari/);
  expect(llmsText).toContain("## Pages");

  const feed = await request.get("/feed.xml");
  expect(feed.headers()["content-type"]).toContain("application/rss+xml");
  const feedXml = await feed.text();
  expect(feedXml).toContain("<rss");
  expect(feedXml).toContain("/blog/");

  const security = await (await request.get("/.well-known/security.txt")).text();
  expect(security).toMatch(/^Contact: mailto:/m);
  const expires = new Date(security.match(/^Expires: (.+)$/m)![1]!);
  expect(expires.getTime()).toBeGreaterThan(Date.now());
  expect(expires.getTime()).toBeLessThan(Date.now() + 366 * 24 * 60 * 60 * 1000);

  expect(await (await request.get("/humans.txt")).text()).toContain(
    "Owner: Prashant Adhikari",
  );

  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("<image:loc>");
});

test("every page advertises the RSS feed", async ({ page }) => {
  for (const path of ["/", "/about", "/blog/quantum-computing-dawn-of-new-era"]) {
    await page.goto(path);
    await expect(
      page.locator('link[rel="alternate"][type="application/rss+xml"]'),
    ).toHaveCount(1);
  }
});
