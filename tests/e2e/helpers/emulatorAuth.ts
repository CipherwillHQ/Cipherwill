// Provides verified Firebase Auth Emulator user creation and browser sign-in helpers for Playwright E2E.
// Owns reusable E2E auth setup and GraphQL helper calls against the local backend.
// Does not connect to production Firebase or remote APIs.

import type { Page } from "@playwright/test";

export const EMULATOR_HOST = process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_URL || "http://127.0.0.1:9099";
export const API_URL = process.env.NEXT_PUBLIC_API_HOST || "http://127.0.0.1:4000/v1/";
const PROJECT_ID = "project-cipherwill";

export async function graphqlCall<T = any>(
  query: string,
  variables: Record<string, unknown> = {},
  token?: string,
) {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = token;
  const res = await fetch(API_URL, {
    method: "POST",
    headers,
    body: JSON.stringify({ query, variables }),
  });
  return (await res.json()) as { data?: T; errors?: Array<{ message: string; extensions?: { code?: string } }> };
}

export async function verifyEmulatorEmail(email: string, password: string) {
  const signInRes = await fetch(
    `${EMULATOR_HOST}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake-key`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    },
  );
  if (!signInRes.ok) throw new Error(`Emulator signIn failed: ${await signInRes.text()}`);
  const { idToken } = (await signInRes.json()) as { idToken: string };

  await fetch(
    `${EMULATOR_HOST}/identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=fake-key`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requestType: "VERIFY_EMAIL", idToken }),
    },
  );
  const oobRes = await fetch(`${EMULATOR_HOST}/emulator/v1/projects/${PROJECT_ID}/oobCodes`);
  const { oobCodes } = (await oobRes.json()) as {
    oobCodes: Array<{ email: string; oobLink: string; requestType: string }>;
  };
  const link = [...oobCodes].reverse().find((c) => c.email === email && c.requestType === "VERIFY_EMAIL");
  if (!link) throw new Error(`Missing verification link for ${email}`);
  const verifyRes = await fetch(link.oobLink);
  if (!verifyRes.ok) throw new Error(`Verification link failed: ${verifyRes.status}`);
}

export async function createVerifiedUser(
  email: string,
  password: string,
  firstName?: string,
  lastName?: string,
) {
  const signUpRes = await fetch(
    `${EMULATOR_HOST}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake-key`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    },
  );
  const signUp = (await signUpRes.json()) as { idToken: string };
  await fetch(
    `${EMULATOR_HOST}/identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=fake-key`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requestType: "VERIFY_EMAIL", idToken: signUp.idToken }),
    },
  );
  const oobRes = await fetch(`${EMULATOR_HOST}/emulator/v1/projects/${PROJECT_ID}/oobCodes`);
  const { oobCodes } = (await oobRes.json()) as {
    oobCodes: Array<{ email: string; oobLink: string; requestType: string }>;
  };
  const link = [...oobCodes].reverse().find((c) => c.email === email && c.requestType === "VERIFY_EMAIL");
  if (!link) throw new Error(`Missing verification link for ${email}`);
  await fetch(link.oobLink);

  const signInRes = await fetch(
    `${EMULATOR_HOST}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake-key`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    },
  );
  const { idToken } = (await signInRes.json()) as { idToken: string };
  const meBody = await graphqlCall<{ me: { id: string } }>("query { me { id } }", {}, idToken);
  if (!meBody.data?.me?.id) throw new Error(`me failed: ${JSON.stringify(meBody.errors)}`);

  const prefBody = await graphqlCall("query { getPreferences { id } }", {}, idToken);
  if (prefBody.errors?.length) throw new Error(`getPreferences failed: ${JSON.stringify(prefBody.errors)}`);

  const skipBody = await graphqlCall(
    `mutation Skip($data: CompleteMyOnboardingInput!) {
      completeMyOnboarding(data: $data) { is_completed }
    }`,
    { data: { skip_questions: true } },
    idToken,
  );
  if (skipBody.errors?.length) throw new Error(`completeMyOnboarding failed: ${JSON.stringify(skipBody.errors)}`);

  if (firstName || lastName) {
    const updBody = await graphqlCall(
      `mutation Update($data: UpdateUserInput!) { updateUser(data: $data) { id } }`,
      { data: { first_name: firstName, last_name: lastName } },
      idToken,
    );
    if (updBody.errors?.length) throw new Error(`updateUser failed: ${JSON.stringify(updBody.errors)}`);
  }
  return { id: meBody.data.me.id, token: idToken };
}

export async function signInViaUi(page: Page, email: string, password: string) {
  await page.goto("/auth");
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole("button", { name: "Sign In" }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/auth"), { timeout: 45_000 });
}
