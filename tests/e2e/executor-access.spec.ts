// Verifies executor dashboard, granted will view (PublicUser donor details), and cross-user denial.
// Owns browser-to-backend E2E coverage for shared will access and unauthorized isolation.
// Does not trigger real release emails or test multi-factor decryption.

import { expect, test } from "@playwright/test";
import { createVerifiedUser, graphqlCall, signInViaUi } from "./helpers/emulatorAuth";

test("beneficiary views a granted will with PublicUser donor details while unauthorized user is blocked", async ({
  browser,
}) => {
  test.setTimeout(120_000);
  const unique = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const password = "Cipherwill!E2ePassword1";
  const donorEmail = `pw-donor-${unique}@example.com`;
  const benefEmail = `pw-exec-benef-${unique}@example.com`;
  const evilEmail = `pw-exec-evil-${unique}@example.com`;

  const donor = await createVerifiedUser(donorEmail, password, "Asha", "Donor");
  const benef = await createVerifiedUser(benefEmail, password, "Ben", "Executor");
  await createVerifiedUser(evilEmail, password, "Evil", "User");

  const addBen = await graphqlCall(
    `mutation Add($id: String!) { addSmartWillBeneficiary(id: $id) }`,
    { id: benef.id },
    donor.token,
  );
  expect(addBen.errors).toBeUndefined();

  const grant = await graphqlCall(
    `mutation Grant($user_id: ID!, $person_id: ID!, $enabled: Boolean!) {
      hqSetBeneficiaryAccess(user_id: $user_id, person_id: $person_id, enabled: $enabled)
    }`,
    { user_id: donor.id, person_id: benef.id, enabled: true },
    donor.token,
  );
  expect(grant.errors).toBeUndefined();
  expect(grant.data?.hqSetBeneficiaryAccess).toBe(true);

  const benefContext = await browser.newContext();
  const benefPage = await benefContext.newPage();
  await signInViaUi(benefPage, benefEmail, password);
  await benefPage.goto("/executor");
  await expect(benefPage.getByText("Asha Donor")).toBeVisible({ timeout: 20_000 });
  await benefPage.locator('[data-cy="executor-access-link"]').first().click();
  await benefPage.waitForURL(/\/executor\/[^/]+$/, { timeout: 20_000 });
  const accessUrl = new URL(benefPage.url()).pathname;

  await expect(benefPage.getByRole("heading", { name: "Will overview" })).toBeVisible({ timeout: 20_000 });
  await expect(benefPage.getByRole("heading", { name: "Asha Donor" })).toBeVisible({ timeout: 20_000 });
  await expect(benefPage.locator('[data-cy="donor-email"]')).toHaveText(donorEmail);
  await benefContext.close();

  const evilContext = await browser.newContext();
  const evilPage = await evilContext.newPage();
  await signInViaUi(evilPage, evilEmail, password);
  await evilPage.goto(accessUrl);
  await evilPage.waitForLoadState("networkidle");
  await expect(evilPage.getByRole("heading", { name: "Will overview" })).toHaveCount(0);
  await expect(evilPage.locator('[data-cy="donor-email"]')).toHaveCount(0);
  await expect(evilPage.getByText("Asha Donor")).toHaveCount(0);
  await evilContext.close();
});
