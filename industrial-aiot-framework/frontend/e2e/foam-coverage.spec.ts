import { expect, test } from "@playwright/test";
import { openDemoDashboard } from "./dashboard";

test("shows the foam coverage percentage and its latest update time", async ({ page }) => {
  await openDemoDashboard(page);

  const tank = page.locator(".tank-analyzer-card").filter({ hasText: "Bể sục khí · tank_a" });
  await expect(tank).toBeVisible();
  const foamReading = tank.locator("dl > div").nth(1);
  await expect(foamReading).toContainText("Độ phủ bọt");
  await expect(foamReading.locator("dd")).toHaveText("94.3%");

  const updatedAt = tank.locator("dl > div").nth(2);
  await expect(updatedAt).toContainText("Cập nhật độ phủ bọt");
  await expect(updatedAt.locator("dd")).not.toHaveText("—");
});
