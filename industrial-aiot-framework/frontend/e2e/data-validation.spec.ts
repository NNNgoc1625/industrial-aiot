import { expect, test } from "@playwright/test";
import { openDemoDashboard } from "./dashboard";

test("validates a local event CSV and downloads its JSON report", async ({ page }) => {
  await openDemoDashboard(page);
  await page.getByRole("button", { name: "Kiểm định dữ liệu" }).click();
  await page.getByLabel("Loại dữ liệu").selectOption("events");
  await page.locator('input[type="file"]').setInputFiles({
    name: "events.csv",
    mimeType: "text/csv",
    buffer: Buffer.from([
      "event_id,source_id,event_type,occurred_at,created_at,result",
      'evt-1,cam01,foreign_object,2026-10-23T10:00:00Z,2026-10-23T10:00:01Z,"{""class"":""foreign_object""}"',
    ].join("\r\n")),
  });

  await expect(page.getByRole("heading", { name: "events.csv" })).toBeVisible();
  await expect(page.getByText("Không phát hiện lỗi theo bộ quy tắc đã chọn.")).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Xuất báo cáo" }).click();
  expect((await downloadPromise).suggestedFilename()).toBe("events.csv.validation-report.json");
});

test("reports invalid event rows and rejects unsupported and oversized files", async ({ page }) => {
  await openDemoDashboard(page);
  await page.getByRole("button", { name: "Kiểm định dữ liệu" }).click();
  await page.getByLabel("Loại dữ liệu").selectOption("events");
  await page.locator('input[type="file"]').setInputFiles({
    name: "invalid.csv",
    mimeType: "text/csv",
    buffer: Buffer.from([
      "event_id,source_id,event_type,occurred_at,created_at,result",
      'evt-1,cam01,unknown_event,2026-10-23T10:00:00Z,2026-10-23T10:00:01Z,"{}"',
      'evt-1,cam01,foreign_object,2026-10-23T10:00:00Z,2026-10-23T10:00:01Z,"{}"',
    ].join("\r\n")),
  });
  await expect(page.getByRole("heading", { name: "invalid.csv" })).toBeVisible();
  await expect(page.getByText("Unknown event type", { exact: false })).toBeVisible();
  await expect(page.getByText("Duplicate record identity.", { exact: true })).toBeVisible();

  await page.locator('input[type="file"]').setInputFiles({
    name: "notes.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("not a supported format"),
  });
  await expect(page.getByText("Unsupported file type.", { exact: false })).toBeVisible();
});

test("rejects files above the 50,000-record limit", async ({ page }) => {
  test.setTimeout(90_000);
  await openDemoDashboard(page);
  await page.getByRole("button", { name: "Kiểm định dữ liệu" }).click();
  await page.locator('input[type="file"]').setInputFiles({
    name: "too-many.json",
    mimeType: "application/json",
    buffer: Buffer.from(`[${Array.from({ length: 50_001 }, () => "{}").join(",")}]`),
  });
  await expect(page.getByText("File contains more than 50,000 records.", { exact: true })).toBeVisible();
});

test("rejects files above the 10 MiB limit", async ({ page }) => {
  test.setTimeout(90_000);
  await openDemoDashboard(page);
  await page.getByRole("button", { name: "Kiểm định dữ liệu" }).click();
  await page.locator('input[type="file"]').setInputFiles({
    name: "oversized.json",
    mimeType: "application/json",
    buffer: Buffer.alloc(10 * 1024 * 1024 + 1, 0x20),
  });
  await expect(page.getByText("File exceeds the 10 MB limit.", { exact: false })).toBeVisible();
});

test("validates sensor NDJSON and reports duplicate sensor identities", async ({ page }) => {
  await openDemoDashboard(page);
  await page.getByRole("button", { name: "Kiểm định dữ liệu" }).click();
  await page.locator('input[type="file"]').setInputFiles({
    name: "sensors.ndjson",
    mimeType: "application/x-ndjson",
    buffer: Buffer.from([
      '{"source_id":"sensor-1","measured_at":"2026-10-23T10:00:00Z","received_at":"2026-10-23T10:00:01Z","quality":"good"}',
      '{"source_id":"sensor-1","measured_at":"2026-10-23T10:00:00Z","received_at":"2026-10-23T10:00:02Z","quality":"good"}',
    ].join("\n")),
  });

  await expect(page.getByRole("heading", { name: "sensors.ndjson" })).toBeVisible();
  await expect(page.getByText("Duplicate record identity.", { exact: true })).toBeVisible();
});
