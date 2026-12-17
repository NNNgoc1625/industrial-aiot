import { expect, test } from "@playwright/test";
import { testUser } from "./dashboard";

test("shows credential errors, logs an operator in, and logs out", async ({ page }) => {
  await page.route("**/api/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (!path.startsWith("/api/")) {
      await route.continue();
      return;
    }
    if (path === "/api/auth/me" || path === "/api/auth/refresh") {
      await route.fulfill({ status: 401, contentType: "application/json", body: JSON.stringify({ detail: "Not authenticated." }) });
      return;
    }
    if (path === "/api/auth/login") {
      const body = JSON.parse(route.request().postData() ?? "{}") as { password?: string };
      if (body.password !== "correct-password") {
        await route.fulfill({ status: 401, contentType: "application/json", body: JSON.stringify({ detail: "Email hoặc mật khẩu không đúng." }) });
        return;
      }
      await route.fulfill({ contentType: "application/json", body: JSON.stringify(testUser()) });
      return;
    }
    if (path === "/api/auth/logout") {
      await route.fulfill({ status: 204 });
      return;
    }
    await route.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ detail: "Unconfigured test endpoint." }) });
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Đăng nhập hệ thống" })).toBeVisible();
  await page.getByLabel("Email").fill("operator@example.test");
  await page.getByLabel("Mật khẩu").fill("wrong-password");
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await expect(page.getByRole("alert")).toContainText("Email hoặc mật khẩu không đúng.");

  await page.getByLabel("Mật khẩu").fill("correct-password");
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await expect(page.getByRole("heading", { name: "Giám sát bể xử lý nước thải" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Tài khoản" })).toHaveCount(0);
  await page.getByRole("button", { name: "Đăng xuất" }).click();
  await expect(page.getByRole("heading", { name: "Đăng nhập hệ thống" })).toBeVisible();
});
