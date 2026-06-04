import { test, expect } from '@playwright/test';

test('dashboard page renders core elements', async ({ page }) => {
  // Assume app is running on a port defined by playwright config (e.g. 5173 or 3000)
  // Vite's default is 5173, wait for it or just navigate.
  await page.goto('http://127.0.0.1:5173/greenleaf-family-clinic/today');

  // Verify TopBar elements
  await expect(page.getByText('Greenleaf Family Clinic')).toBeVisible();

  // Verify KPI Cards
  await expect(page.getByText("Today's appointments")).toBeVisible();
  await expect(page.getByText("Arrived").first()).toBeVisible();
  await expect(page.getByText("Completed").first()).toBeVisible();

  // Verify major dashboard panels
  await expect(page.getByText("Live Queue")).toBeVisible();
  await expect(page.getByText("Today's Queue")).toBeVisible();
  await expect(page.getByText("Today Board")).toBeVisible();
  await expect(page.getByText("Upcoming Appointments")).toBeVisible();
  await expect(page.getByText("Doctors on duty")).toBeVisible();
  await expect(page.getByText("Front Desk Actions")).toBeVisible();
  await expect(page.getByText("WhatsApp Status")).toBeVisible();
});
