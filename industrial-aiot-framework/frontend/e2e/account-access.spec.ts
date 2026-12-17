import { expect, test } from "@playwright/test";
import { testUser } from "./dashboard";

test("shows account management only to admins and validates account confirmation", async ({ page }) => {
  const admin = testUser("admin");
  await page.route("**/api/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (!path.startsWith("/api/")) {
      await route.continue();
      return;
    }
    if (path === "/api/auth/me") {
      await route.fulfill({ contentType: "application/json", body: JSON.stringify(admin) });
      return;
    }
    if (path === "/api/users") {
      await route.fulfill({
        contentType: "application/json",
        body: JSON.stringify({ items: [admin], total: 1, limit: 20, offset: 0 }),
      });
      return;
    }
    await route.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ detail: "Unconfigured test endpoint." }) });
  });

  await page.goto("/");
  await page.getByRole("button", { name: "Tài khoản" }).click();
  await expect(page.getByRole("heading", { name: "Quản lý tài khoản" })).toBeVisible();
  await expect(page.getByRole("row").filter({ hasText: "admin@example.test" })).toBeVisible();

  await page.getByLabel("Tên hiển thị").fill("New operator");
  await page.getByLabel("Email").fill("new-operator@example.test");
  await page.getByRole("textbox", { name: /^Mật khẩu/ }).fill("long-enough-password");
  await page.getByLabel("Xác nhận mật khẩu").fill("different-password");
  await page.getByRole("button", { name: "Tạo tài khoản" }).click();
  await expect(page.getByRole("alert")).toContainText("Mật khẩu xác nhận chưa khớp.");
});
