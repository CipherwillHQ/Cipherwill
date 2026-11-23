// Tests Firebase listener behavior when reloading an unverified identity.
// Owns protection against recursive reload notifications, not live authentication.
import assert from "node:assert/strict";
import { mock, test } from "node:test";
import React from "react";

let listener: (user: unknown) => Promise<void>;
const status = mock.fn(async () => true);
const reload = mock.fn(async () => { await listener(user); });
const user = { uid: "pending", email: "pending@example.com", emailVerified: false,
  reload, getIdToken: async () => "token" };
mock.module("react", { defaultExport: React, namedExports: { ...React,
  useState: (initial: unknown) => [initial, () => {}],
  useEffect: (effect: () => void) => effect(),
} });
mock.module("./firebase.ts", { namedExports: { authApp: {
  onIdTokenChanged: (callback: typeof listener) => { listener = callback; return () => {}; },
} } });
mock.module("../../common/auth/initializeMobileAuth.ts", { namedExports: { initializeMobileAuth: async () => {} } });
mock.module("../../common/auth/signupStatus.ts", { defaultExport: status });

test("reload notifications do not recursively reload an unverified identity", async () => {
  const { useAuthState } = await import("./useAuthState");
  useAuthState();
  await new Promise(resolve => setImmediate(resolve));
  await listener(user);
  assert.equal(reload.mock.callCount(), 1);
  assert.equal(status.mock.callCount(), 1);
});
