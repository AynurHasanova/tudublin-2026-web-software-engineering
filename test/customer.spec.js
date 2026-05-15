const { test, expect } = require("@playwright/test");

async function loginAsCustomer(page) {
  await page.goto("/login");
  await page.getByLabel("Email Address").fill("customer@quickbites.com");
  await page.getByLabel("Password").fill("customer123");
  await page.getByRole("button", { name: "Sign In" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

test("customer can search, manage the cart, checkout, and see recent orders", async ({
  page,
}) => {
  await loginAsCustomer(page);

  await page.getByPlaceholder("Search sandwiches or wraps").fill("club");
  await expect(page.getByRole("heading", { name: "Club Sandwich" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Tuna Sandwich" })).toHaveCount(0);

  await page.getByRole("button", { name: "Clear", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Tuna Sandwich" })).toBeVisible();

  await page.getByLabel("Increase Club Sandwich quantity").first().click();
  await page.getByLabel("Increase Cheese Sandwich quantity").first().click();

  await expect(page.getByLabel("Increase Club Sandwich quantity in cart")).toBeVisible();
  await expect(page.getByRole("button", { name: "Remove" }).first()).toBeVisible();

  await page.getByLabel("Increase Club Sandwich quantity in cart").click();
  await page.getByLabel("Decrease Club Sandwich quantity in cart").click();
  await page.getByRole("button", { name: "Remove" }).first().click();

  await expect(page.getByRole("button", { name: "Remove" })).toHaveCount(1);

  await page.getByRole("button", { name: "Checkout & Pay" }).click();
  await expect(page.getByText(/Order placed successfully/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Recent Orders" })).toBeVisible();
  await expect(page.getByText(/Order #/).first()).toBeVisible();
});
