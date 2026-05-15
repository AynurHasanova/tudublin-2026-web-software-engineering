const { test, expect } = require("@playwright/test");

async function loginAsManager(page) {
  await page.goto("/login");
  await page.getByLabel("Email Address").fill("manager@quickbites.com");
  await page.getByLabel("Password").fill("manager123");
  await page.getByRole("button", { name: "Sign In" }).click();
  await expect(page).toHaveURL(/\/manager$/);
}

test("manager can review orders and update order status", async ({ page }) => {
  await loginAsManager(page);

  await expect(page.getByText("Total Orders", { exact: true })).toBeVisible();
  await expect(page.getByText("Total Revenue", { exact: true })).toBeVisible();
  await expect(page.getByText("Avg. Order Value", { exact: true })).toBeVisible();

  const firstStatusSelect = page.getByRole("combobox").first();
  await firstStatusSelect.click();
  await page.getByRole("option", { name: "Cancelled" }).click();

  await expect(page.getByText(/marked as cancelled/i)).toBeVisible();
  await expect(firstStatusSelect).toContainText("Cancelled");
});
