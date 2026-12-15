// Verifies full-stack beneficiary search (PublicUser), guest invitation, and schema PII bounds locally.
// Owns browser-to-backend E2E coverage using the Firebase Auth Emulator and local backend.
// Does not send real emails or connect to production services.

import { expect, test } from "@playwright/test";
import { API_URL, createVerifiedUser, signInViaUi } from "./helpers/emulatorAuth";

test("owner searches a PublicUser and invites a Guest beneficiary without leaking private User fields", async ({ page }) => {
  test.setTimeout(120_000);
  const unique = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const password = "Cipherwill!E2ePassword1";
  const ownerEmail = `pw-owner-${unique}@example.com`;
  const memberEmail = `pw-member-${unique}@example.com`;
  const guestEmail = `pw-guest-${unique}@example.com`;

  await createVerifiedUser(ownerEmail, password, "Owner", "Tester");
  const member = await createVerifiedUser(memberEmail, password, "Asha", "Patel");

  // Confirm GraphQL rejects private User fields on Person from an authenticated caller.
  const piiProbe = await page.request.post(API_URL, {
    headers: { "Content-Type": "application/json", Authorization: member.token },
    data: { query: `query { searchPerson(email: "${ownerEmail}") { ... on User { address_line1 } } }` },
  });
  const piiBody = await piiProbe.json();
  expect(piiBody.errors?.length).toBeGreaterThan(0);

  await signInViaUi(page, ownerEmail, password);

  await page.goto("/app/beneficiaries");
  await page.getByRole("button", { name: "Add a person" }).click();
  await page.locator('[data-cy="search-person-email-input"]').fill(memberEmail);
  await page.locator('[data-cy="person-item"]').filter({ hasText: memberEmail }).click();
  await expect(page.getByText("Asha Patel")).toBeVisible({ timeout: 20_000 });

  await page.getByText("Asha Patel").click();
  await expect(page.locator('[data-cy="beneficiary-account-status"]')).toHaveText("On Cipherwill");

  await page.goto("/app/beneficiaries");
  await page.getByRole("button", { name: "Add a person" }).click();
  await page.locator('[data-cy="search-person-email-input"]').fill(guestEmail);
  await page.locator('[data-cy="invite-user-option"]').click();
  await page.getByPlaceholder("Enter their first name").fill("Guest Person");
  await page.locator("#send-email").uncheck();
  await page.getByRole("button", { name: "Add person without emailing" }).click();
  await expect(page.getByText("Guest Person")).toBeVisible({ timeout: 20_000 });
});
