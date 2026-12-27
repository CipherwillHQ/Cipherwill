// Verifies signup, Firebase email verification, onboarding, logout, and login end-to-end.
// Owns auth-flow coverage matching email verification and onboarding gates.
// Does not send real emails or test security-factor encryption.

import { expect, test } from "@playwright/test";
import { verifyEmulatorEmail } from "./helpers/emulatorAuth";

function createUniqueCredentials() {
  const uniquePart = `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
  return {
    email: `playwright-e2e-${uniquePart}@example.com`,
    password: `Cipherwill!${uniquePart}`,
  };
}

test("signup, verify email, skip onboarding, logout, login, and logout from profile flow", async ({ page }) => {
  test.setTimeout(180_000);

  const { email, password } = createUniqueCredentials();
  const emailInput = page.locator('input[name="email"]');
  const passwordInput = page.locator('input[name="password"]');
  const profileLogoutButton = page.locator("button").filter({ hasText: /^Logout$/ }).first();

  await page.goto("/");
  await page.getByRole("link", { name: "Login/Signup" }).first().click();
  await page.waitForURL(/\/auth/, { timeout: 45_000 });

  await emailInput.fill(email);
  await passwordInput.fill(password);
  await page.getByRole("button", { name: "Sign Up" }).click();
  await expect(page).toHaveURL(/\/auth(\?.*)?$/);
  await expect(page.getByRole("heading", { name: "Verify your email." })).toBeVisible({ timeout: 45_000 });

  await page.getByRole("button", { name: "Send Email" }).click();
  await expect(page.getByRole("button", { name: "I have verified my email" })).toBeVisible({ timeout: 20_000 });
  await verifyEmulatorEmail(email, password);
  await page.reload();
  await page.waitForURL((url) => url.pathname.startsWith("/app"), { timeout: 45_000 });

  await expect(page.getByRole("button", { name: "Skip this step" })).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "Skip this step" }).click();
  await expect(page.getByRole("button", { name: "Skip & finish" })).toBeVisible({ timeout: 20_000 });
  await page.getByRole("button", { name: "Skip & finish" }).click();

  await page.goto("/app/settings?tab=profile");
  await expect(page).toHaveURL(/\/app\/settings\?tab=profile/);
  await expect(profileLogoutButton).toBeVisible({ timeout: 20_000 });
  await profileLogoutButton.click();
  await page.waitForURL(/\/auth/, { timeout: 45_000 });

  await emailInput.fill(email);
  await passwordInput.fill(password);
  await page.getByRole("button", { name: "Sign In" }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/auth"), { timeout: 45_000 });

  await page.goto("/app/settings?tab=profile");
  await expect(page).toHaveURL(/\/app\/settings\?tab=profile/);
  await expect(profileLogoutButton).toBeVisible({ timeout: 20_000 });
  await profileLogoutButton.click();
  await page.waitForURL(/\/auth/, { timeout: 45_000 });

  await expect(emailInput).toBeVisible();
  await expect(passwordInput).toBeVisible();
});
