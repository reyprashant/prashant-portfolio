/**
 * Edit mode (src/components/cms/EditMode.tsx): off for visitors; ?edit=1 puts
 * an Edit button on every marked section, linking to the CMS page editor
 * block; Exit turns it off for the rest of the visit.
 */
import { expect, test } from "@playwright/test";

test("edit mode is off for visitors", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".cms-edit-button")).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Edit mode" })).toHaveCount(0);
});

test("edit mode puts an edit button on every section", async ({ page }) => {
  await page.goto("/?edit=1");
  await expect(page.getByRole("region", { name: "Edit mode" })).toBeVisible();
  const sections = page.locator("[data-cms-edit]");
  const count = await sections.count();
  expect(count).toBeGreaterThan(8);
  await expect(page.locator(".cms-edit-button")).toHaveCount(count);
  await expect(
    page.locator('[data-cms-edit="home.whatIDo"] > .cms-edit-button'),
  ).toHaveAttribute("href", "/admin/pages/home/#home.whatIDo");
  // The address is cleaned, and the mode carries over to other pages.
  expect(new URL(page.url()).search).toBe("");
  await page.goto("/community");
  await expect(
    page.locator('[data-cms-edit="community.events"] > .cms-edit-button'),
  ).toHaveAttribute("href", "/admin/pages/community/#community.events");
  await page.getByRole("button", { name: "Exit edit mode" }).click();
  await expect(page.locator(".cms-edit-button")).toHaveCount(0);
  await page.reload();
  await expect(page.locator(".cms-edit-button")).toHaveCount(0);
});
