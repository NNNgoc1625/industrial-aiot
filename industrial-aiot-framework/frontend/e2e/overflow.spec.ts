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
