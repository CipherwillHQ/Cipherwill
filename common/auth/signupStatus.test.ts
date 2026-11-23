// Tests the authenticated pending-signup status request.
// Owns response and failure handling, not Firebase or network integration.
import assert from "node:assert/strict";
import { mock, test } from "node:test";
import type { User } from "firebase/auth";
import signupStatus from "./signupStatus";

const user = { getIdToken: async () => "firebase-token" } as User;

test("reads pending status using the Firebase token", async () => {
  const fetchMock = mock.method(globalThis, "fetch", async (_url, init) => {
    assert.equal((init?.headers as Record<string, string>).Authorization, "firebase-token");
    return new Response(JSON.stringify({ data: { signupPending: true } }));
  });
  try { assert.equal(await signupStatus(user), true); } finally { fetchMock.mock.restore(); }
});

test("does not treat a failed status request as an existing account", async () => {
  const fetchMock = mock.method(globalThis, "fetch", async () => new Response(JSON.stringify({ errors: [{ message: "failed" }] })));
  try { await assert.rejects(signupStatus(user), /Unable to check your account/); } finally { fetchMock.mock.restore(); }
});
