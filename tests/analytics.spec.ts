/**
 * Analytics consent: GA must not load or set cookies before consent; Decline
 * sticks; Cookie settings reopens the banner; Accept loads GA with ad
 * signals denied; contact-link clicks become GA4 events. Runs only when the
 * build had NEXT_PUBLIC_GA_MEASUREMENT_ID set (any value; Google is stubbed).
 */
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("consent gates GA and conversion events fire", async ({ page }) => {
  const gaRequests: string[] = [];
  page.on("request", (r) => {
    if (/googletagmanager|google-analytics/.test(r.url())) gaRequests.push(r.url());
  });
  // Block real network calls to Google; we only check they are attempted.
  await page.route(/googletagmanager\.com|google-analytics\.com/, (route) =>
    route.fulfill({ status: 200, contentType: "text/javascript", body: "" }),
  );
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  test.skip(
    (await page.getByRole("region", { name: "Analytics consent" }).count()) === 0,
    "Built without NEXT_PUBLIC_GA_MEASUREMENT_ID; analytics is off.",
  );
  const banner = page.getByRole("region", { name: "Analytics consent" });
  await expect(banner).toBeVisible();
  await page.waitForTimeout(1500);
  expect(gaRequests, "GA loaded before consent").toHaveLength(0);
  expect(await page.context().cookies()).toHaveLength(0);

  const axe = await new AxeBuilder({ page })
    .include("section[aria-label='Analytics consent']")
    .analyze();
  expect(axe.violations).toEqual([]);

  // Decline: stays off across navigation.
  await banner.getByRole("button", { name: "Decline" }).click();
  await expect(banner).toBeHidden();
  await page.goto("/about");
  await page.waitForTimeout(1000);
  expect(gaRequests).toHaveLength(0);
  await expect(page.getByRole("region", { name: "Analytics consent" })).toBeHidden();

  // Reopen from footer and accept.
  await page.getByRole("button", { name: "Cookie settings" }).click();
  await page
    .getByRole("region", { name: "Analytics consent" })
    .getByRole("button", { name: "Accept" })
    .click();
  await expect.poll(() => gaRequests.length).toBeGreaterThan(0);
  const consentCalls = await page.evaluate(() => JSON.stringify(window.dataLayer));
  expect(consentCalls).toContain('"analytics_storage":"granted"');
  expect(consentCalls).toContain('"ad_storage":"denied"');

  // LinkedIn click -> linkedin_click event (navigation prevented).
  await page.evaluate(() =>
    document.addEventListener("click", (e) => e.preventDefault()),
  );
  await page.locator('footer a[href*="linkedin.com"]').first().click();
  const dl = await page.evaluate(() => JSON.stringify(window.dataLayer));
  expect(dl).toContain('"linkedin_click"');
  expect(dl).toContain('"link_location":"footer"');
});
