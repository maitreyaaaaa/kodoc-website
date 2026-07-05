import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("auth page has no critical automated accessibility violations", async ({ page }) => {
  await page.goto("/greenleaf-family-clinic/today");

  const results = await new AxeBuilder({ page })
    .include("main")
    .analyze();
  const critical = results.violations.filter((violation) => violation.impact === "critical");

  expect(critical).toEqual([]);
});

