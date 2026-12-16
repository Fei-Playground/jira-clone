import { test, expect } from "@playwright/test";

test("has title", async ({ page }) => {
  await page.goto("/login");
  await expect(page).toHaveTitle(/Jira clone - Sign in/);
});

test("page renders", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
});

test("signs in and redirects to projects", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Username").fill("admin");
  await page.getByLabel("Password").fill("admin-pass-1");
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
