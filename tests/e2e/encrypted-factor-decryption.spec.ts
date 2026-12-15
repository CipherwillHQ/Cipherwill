// Verifies end-to-end client-side Master Password encryption, beneficiary key migration, and executor decryption.
// Owns multi-user factor setup, encrypted note creation, key migration, and read-only decryption checks.
// Does not send real emails or test hardware Passkey/MetaMask devices.

import { expect, test, type Page } from "@playwright/test";
import { createVerifiedUser, graphqlCall, signInViaUi } from "./helpers/emulatorAuth";

async function addMasterPasswordFactor(page: Page, factorPassword: string) {
  await page.goto("/app/factors");
  await page.getByRole("button", { name: "Add Factor", exact: true }).click();
  await page.getByRole("button", { name: "Master Password" }).click();
  await page.locator('[data-cy="meta-password-input"]').fill(factorPassword);
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByText("Master password").first()).toBeVisible({ timeout: 30_000 });
}

async function unlockMasterPassword(page: Page, factorPassword: string) {
  const box = page.locator('[data-cy="master-password-box"]').first();
  await box.waitFor({ state: "visible", timeout: 20_000 });
  await box.click();
  await page.locator('[data-cy="master-password-input"]').fill(factorPassword);
  await page.locator('[data-cy="master-password-submit"]').click();
}

async function ensureSessionUnlocked(page: Page, factorPassword: string, readySelector: string) {
  const box = page.locator('[data-cy="master-password-box"]').first();
  const ready = page.locator(readySelector).first();
  const winner = await Promise.race([
    box.waitFor({ state: "visible", timeout: 20_000 }).then(() => "locked" as const),
    ready.waitFor({ state: "visible", timeout: 20_000 }).then(() => "ready" as const),
  ]);
  if (winner === "locked") {
    await unlockMasterPassword(page, factorPassword);
  }
}

test("donor encrypts a note with Master Password, migrates keys, and beneficiary decrypts it", async ({
  browser,
}) => {
  test.setTimeout(180_000);
  const unique = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const authPassword = "Cipherwill!E2ePassword1";
  const donorFactorPass = "DonorSecret!123";
  const benefFactorPass = "BenefSecret!456";
  const donorEmail = `pw-crypto-donor-${unique}@example.com`;
  const benefEmail = `pw-crypto-benef-${unique}@example.com`;
  const secretNote = `Encrypted cipher payload ${unique}`;

  const donor = await createVerifiedUser(donorEmail, authPassword, "Donor", "Crypto");
  const benef = await createVerifiedUser(benefEmail, authPassword, "Ben", "Crypto");

  const benefContext = await browser.newContext();
  const benefPage = await benefContext.newPage();
  await signInViaUi(benefPage, benefEmail, authPassword);
  await addMasterPasswordFactor(benefPage, benefFactorPass);

  const donorContext = await browser.newContext();
  const donorPage = await donorContext.newPage();
  await signInViaUi(donorPage, donorEmail, authPassword);
  await addMasterPasswordFactor(donorPage, donorFactorPass);

  await donorPage.goto("/app/data/notes");
  await donorPage.getByRole("button", { name: "Add Note" }).click();
  await donorPage.waitForURL(/\/app\/data\/notes\/[^/]+$/, { timeout: 20_000 });
  await ensureSessionUnlocked(donorPage, donorFactorPass, ".ProseMirror");

  const editor = donorPage.locator(".ProseMirror");
  await expect(editor).toBeVisible({ timeout: 20_000 });
  await editor.click();
  await editor.fill(secretNote);
  await expect(donorPage.locator("span:visible", { hasText: /^Edited$/ })).toBeVisible({ timeout: 10_000 }).catch(() => {});
  await expect(donorPage.locator("span:visible", { hasText: /^Saved$/ })).toBeVisible({ timeout: 30_000 });

  await donorPage.locator('a[href="/app/beneficiaries"]').first().click();
  await donorPage.waitForURL(/\/app\/beneficiaries$/, { timeout: 20_000 });
  await donorPage.getByRole("button", { name: "Add a person" }).click();
  await donorPage.locator('[data-cy="search-person-email-input"]').fill(benefEmail);
  await donorPage.locator('[data-cy="person-item"]').filter({ hasText: benefEmail }).click();
  await expect(donorPage.getByText("Ben Crypto")).toBeVisible({ timeout: 30_000 });
  await expect(donorPage.locator('[data-cy="in-sync-status"]')).toHaveText("In Sync", { timeout: 30_000 });

  const grant = await graphqlCall(
    `mutation Grant($user_id: ID!, $person_id: ID!, $enabled: Boolean!) {
      hqSetBeneficiaryAccess(user_id: $user_id, person_id: $person_id, enabled: $enabled)
    }`,
    { user_id: donor.id, person_id: benef.id, enabled: true },
    donor.token,
  );
  expect(grant.errors).toBeUndefined();
  expect(grant.data?.hqSetBeneficiaryAccess).toBe(true);
  await donorContext.close();

  await benefPage.goto("/executor");
  await ensureSessionUnlocked(benefPage, benefFactorPass, '[data-cy="executor-access-link"]');
  await benefPage.locator('[data-cy="executor-access-link"]').first().click();
  await benefPage.waitForURL(/\/executor\/[^/]+$/, { timeout: 20_000 });
  await benefPage.locator('[data-cy="executor-sidebar-Notes"]').click();
  await benefPage.locator('[data-cy="donor-models"] a').first().click();
  await ensureSessionUnlocked(benefPage, benefFactorPass, '[data-cy="donor-note-content"]');

  await expect(benefPage.locator('[data-cy="donor-note-content"]')).toContainText(secretNote, {
    timeout: 30_000,
  });
  await benefContext.close();
});
