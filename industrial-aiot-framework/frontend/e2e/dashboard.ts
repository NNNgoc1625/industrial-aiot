import { expect, type Page } from "@playwright/test";

export function testUser(role: "admin" | "operator" = "operator") {
  return {
    id: `e2e-${role}`,
    display_name: role === "admin" ? "E2E Admin" : "E2E Operator",
    email: `${role}@example.test`,
    role,
    is_active: true,
    created_at: "2026-10-23T00:00:00Z",
  };
}

export async function openDemoDashboard(page: Page) {
  await page.route("**/api/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (!path.startsWith("/api/")) {
      await route.continue();
      return;
    }

    if (path === "/api/auth/me") {
      await route.fulfill({
        contentType: "application/json",
        body: JSON.stringify(testUser()),
      });
      return;
    }

    await route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({ detail: "Live API is not part of this UI test." }),
    });
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Giám sát bể xử lý nước thải" })).toBeVisible();
  await page.locator(".demo-toggle .toggle-track").click();
  await expect(page.getByLabel("Dữ liệu mẫu")).toBeChecked();
  await expect(page.getByText("Chế độ minh họa", { exact: false })).toBeVisible();
}
