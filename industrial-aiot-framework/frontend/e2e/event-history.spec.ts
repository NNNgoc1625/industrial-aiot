import { expect, test } from "@playwright/test";
import { openDemoDashboard } from "./dashboard";

test("opens event details and exports the filtered history as CSV", async ({ page }) => {
  await openDemoDashboard(page);
  await page.getByRole("button", { name: "Lịch sử sự kiện" }).click();
  const eventRow = page.locator(".history-panel tbody tr").first();
  await expect(eventRow).toBeVisible();
  await eventRow.getByRole("button", { name: /^Xem chi tiết/ }).click();

  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: "Tràn bể" })).toBeVisible();
  await expect(dialog.getByText("tray_front", { exact: true })).toBeVisible();
  await dialog.getByRole("button", { name: "Đóng chi tiết" }).click();

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Xuất CSV" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("events-demo.csv");

  const jsonDownloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Xuất JSON" }).click();
  const jsonDownload = await jsonDownloadPromise;
  expect(jsonDownload.suggestedFilename()).toBe("events-demo.json");
});
