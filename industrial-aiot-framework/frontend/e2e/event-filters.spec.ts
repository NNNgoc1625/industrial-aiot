import { expect, test } from "@playwright/test";
import { openDemoDashboard } from "./dashboard";

test("filters event history by camera and type and rejects an inverted time range", async ({ page }) => {
  await openDemoDashboard(page);
  await page.getByRole("button", { name: "Lịch sử sự kiện" }).click();
  await expect(page.getByRole("heading", { name: "Lịch sử sự kiện" })).toBeVisible();

  await page.getByLabel("Camera").selectOption("cam01");
  await page.getByLabel("Loại sự kiện").selectOption("foreign_object");
  await page.getByRole("button", { name: "Áp dụng bộ lọc" }).click();
  const rows = page.locator(".history-panel tbody tr");
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText("Dị vật");
  await expect(rows.first()).toContainText("cam01");

  await page.getByLabel("Từ thời điểm").fill("2026-10-23T12:00");
  await page.getByLabel("Đến thời điểm").fill("2026-10-23T11:00");
  await page.getByRole("button", { name: "Áp dụng bộ lọc" }).click();
  await expect(page.getByRole("alert")).toContainText("Thời gian bắt đầu phải trước hoặc bằng thời gian kết thúc.");
});
