import { expect, test } from "@playwright/test";
import { openDemoDashboard } from "./dashboard";

test("shows the foam coverage percentage and its latest update time", async ({ page }) => {
  await openDemoDashboard(page);

  const details = page.getByRole("region", { name: "Chi tiết camera cam01" });
  const readings = details.locator(".camera-kpi-row-six");
  await expect(readings).toBeVisible();
  await expect(details.locator(".tank-analyzer-card")).toHaveCount(0);
  const foamReading = readings.locator("div").filter({ has: page.getByText("Độ phủ bọt", { exact: true }) });
  await expect(foamReading.locator("dd")).toHaveText("94.3%");

  const updatedAt = readings.locator("div").filter({ has: page.getByText("Cập nhật độ phủ bọt", { exact: true }) });
  await expect(updatedAt.locator("dd")).not.toHaveText("—");
});
