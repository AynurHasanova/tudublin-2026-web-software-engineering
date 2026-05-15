const { test, expect } = require("@playwright/test");

test("new customer can register and sign in", async ({ page }) => {
  const email = `playwright-${Date.now()}@quickbites.com`;

  await page.goto("/register");
  await page.getByLabel("Full Name").fill("Playwright Customer");
  await page.getByLabel("Email Address").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("secret123");
  await page.getByLabel("Confirm Password").fill("secret123");
  await page.getByRole("button", { name: "Create Account" }).click();

  await expect(page).toHaveURL(/\/login\?registered=1$/);
  await expect(page.getByText("Account created. Sign in to continue.")).toBeVisible();

  await page.getByLabel("Email Address").fill(email);
  await page.getByLabel("Password").fill("secret123");
  await page.getByRole("button", { name: "Sign In" }).click();

  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("heading", { name: /Welcome back/i })).toBeVisible();
});
