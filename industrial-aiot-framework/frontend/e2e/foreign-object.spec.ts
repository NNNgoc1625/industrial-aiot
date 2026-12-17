import { expect, test } from "@playwright/test";
import { openDemoDashboard } from "./dashboard";

test("filters the recent events list to foreign-object alerts", async ({ page }) => {
  await openDemoDashboard(page);
  await page.getByLabel("Lọc sự kiện").selectOption("foreign_object");

  const rows = page.locator(".event-panel tbody tr");
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText("Dị vật");
  await expect(rows.first()).toContainText("cam01");
});
