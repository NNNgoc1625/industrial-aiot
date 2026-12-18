import { expect, test } from "@playwright/test";
import { openDemoDashboard } from "./dashboard";

test("shows source and analyzer warnings without masking the sample measurements", async ({ page }) => {
  await openDemoDashboard(page);
  await expect(page.getByRole("heading", { name: "Sức khỏe nguồn" })).toBeVisible();
  await expect(page.getByText("cam02", { exact: true }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Xem chi tiết camera cam02" }))
    .toContainText("Connection timed out");

  await page.getByRole("button", { name: "Xem chi tiết camera cam02" }).click();
  await expect(page.getByRole("region", { name: "Chi tiết camera cam02" }))
    .toContainText("Source is reconnecting; no current frame.");

  await page.getByRole("button", { name: "Xem chi tiết camera cam01" }).click();
  const details = page.getByRole("region", { name: "Chi tiết camera cam01" });
  await expect(details.getByText("94.3%", { exact: true })).toBeVisible();
});
