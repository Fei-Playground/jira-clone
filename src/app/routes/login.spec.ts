import { test, expect } from "@playwright/test";

// A real password never lives in the repo: it comes from the environment, and
// the sign-in test is skipped when it is not set.
const adminPassword = process.env.DEMO_ADMIN_PASSWORD;

test("has title", async ({ page }) => {
  await page.goto("/login");
  await expect(page).toHaveTitle(/Jira clone - Sign in/);
});

test("page renders", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
});

test("signs in and redirects to projects", async ({ page }) => {
  test.skip(!adminPassword, "DEMO_ADMIN_PASSWORD is not set");

  await page.goto("/login");
  await page.getByLabel("Username").fill("admin");
  await page.getByLabel("Password").fill(adminPassword as string);
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page).toHaveURL(/.*projects/);
});

test("rejects a wrong password", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Username").fill("admin");
  await page.getByLabel("Password").fill("not-the-password");
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(
    page.getByText("Incorrect username or password")
  ).toBeVisible();
});
