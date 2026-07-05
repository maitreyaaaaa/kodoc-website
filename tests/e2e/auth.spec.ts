import { expect, test } from "@playwright/test";

test("shows Supabase setup warning when CRM env is missing", async ({ page }) => {
  await page.goto("/greenleaf-family-clinic/today");

  await expect(page.getByRole("heading", { name: "Sign in before opening clinic operations." })).toBeVisible();
  await expect(page.getByText("Supabase env values are missing")).toBeVisible();
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeDisabled();
});

test("auth screen has no horizontal overflow on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/greenleaf-family-clinic/today");

  const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(hasOverflow).toBe(false);
});

