// Verifies creating, saving, reloading, and reading a note end-to-end in the browser.
// Owns vault note creation and persistence coverage against the local backend.
// Does not test storage file uploads or hardware security keys.

import { expect, test } from "@playwright/test";
import { createVerifiedUser, signInViaUi } from "./helpers/emulatorAuth";

test("owner creates a note, saves content to backend, and sees it after reload", async ({ page }) => {
  test.setTimeout(120_000);
  const unique = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const email = `pw-vault-${unique}@example.com`;
  const password = "Cipherwill!E2ePassword1";
  const secretText = `Local E2E secret note ${unique}`;

  await createVerifiedUser(email, password, "Vault", "Owner");
  await signInViaUi(page, email, password);

  await page.goto("/app/data/notes");
  await page.getByRole("button", { name: "Add Note" }).click();
  await page.waitForURL(/\/app\/data\/notes\/[^/]+$/, { timeout: 20_000 });

  const editor = page.locator(".ProseMirror");
  await expect(editor).toBeVisible({ timeout: 20_000 });
  await editor.click();
  await editor.fill(secretText);

  // Wait for autosave debounce + uploadSession commit to return to Saved.
  await expect(page.locator("span:visible", { hasText: /^Edited$/ })).toBeVisible({ timeout: 10_000 }).catch(() => {});
  await expect(page.locator("span:visible", { hasText: /^Saved$/ })).toBeVisible({ timeout: 20_000 });

  await page.reload();
  await expect(page.locator(".ProseMirror")).toContainText(secretText, { timeout: 20_000 });
});
