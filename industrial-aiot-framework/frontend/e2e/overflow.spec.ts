import { expect, test } from "@playwright/test";
import { openDemoDashboard } from "./dashboard";

test("filters the recent events list to overflow alerts", async ({ page }) => {
  await openDemoDashboard(page);
  await page.getByLabel("Lọc sự kiện").selectOption("overflow");

  const rows = page.locator(".event-panel tbody tr");
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText("Tràn bể");
  await expect(rows.first()).toContainText("cam01");
});

// test("shows the overflow reading at the same size as the zone labels", async ({ page }) => {
//   await openDemoDashboard(page);
//   const readings = page.getByRole("region", { name: "Chi tiết camera cam01" }).locator(".camera-kpi-row-six");
//   const badge = readings.locator(".event-badge");
//   const zone = readings.locator(".camera-kpi-zone").first();
//   await expect(badge).toHaveText("Tràn bể");
//   await expect(zone).toBeVisible();
//   expect(await badge.evaluate((element) => getComputedStyle(element).fontSize))
//     .toBe(await zone.evaluate((element) => getComputedStyle(element).fontSize));
// });
