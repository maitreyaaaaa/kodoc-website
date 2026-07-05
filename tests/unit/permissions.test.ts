import { describe, expect, it } from "vitest";
import { canAccessPage, getAllowedPages, getDefaultPage } from "../../src/lib/permissions";

describe("role permissions", () => {
  it("allows admins to access all current clinic pages", () => {
    const pages = getAllowedPages(["admin"]);

    expect(pages.has("settings")).toBe(true);
    expect(pages.has("reports")).toBe(true);
    expect(pages.has("patients")).toBe(true);
  });

  it("keeps receptionist out of setup, settings, and reports", () => {
    expect(canAccessPage(["receptionist"], "patients")).toBe(true);
    expect(canAccessPage(["receptionist"], "settings")).toBe(false);
    expect(canAccessPage(["receptionist"], "reports")).toBe(false);
    expect(canAccessPage(["receptionist"], "doctors")).toBe(false);
  });

  it("routes doctors to consultations as their default page", () => {
    expect(getDefaultPage(["doctor"])).toBe("consultations");
  });
});

