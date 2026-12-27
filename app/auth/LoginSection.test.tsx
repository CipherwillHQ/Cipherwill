// Tests inline verification display and navigation ownership on the auth screen.
// Owns pending-signup rendering during loading refreshes, after verification flips, and across reloads.
import assert from "node:assert/strict";
import { beforeEach, mock, test } from "node:test";
import React from "react";

let EmailVerificationFormType: any;
let sawSignupPendingUid: string | null = null;
let prevUid: string | null = null;
let useStateCalls = 0;
let authUser: any = null;
let authLoading = false;
let storage = new Map<string, string>();
mock.module("react", { defaultExport: React, namedExports: { ...React,
  useState: (initial: unknown) => {
    useStateCalls += 1;
    if (useStateCalls === 1) return [sawSignupPendingUid, (value: unknown) => { sawSignupPendingUid = value as string | null; }];
    if (useStateCalls === 2) return [prevUid, (value: unknown) => { prevUid = value as string | null; }];
    return [initial, () => {}];
  },
  useEffect: (effect: () => void) => effect(),
} });
mock.module("next/dynamic", { defaultExport: () => () => null });
mock.module("next/navigation", { namedExports: { useSearchParams: () => new URLSearchParams("") } });
mock.module("../../contexts/AuthContext/firebase.ts", { namedExports: { authApp: { currentUser: { uid: "pending-user" } } } });
mock.module("../../contexts/AuthContext/index.tsx", { namedExports: { useAuth: () => ({
  user: authUser, isLoading: authLoading, isGoogleLoading: false,
  googleLogin: () => {}, authStatusError: false,
}) } });

beforeEach(() => {
  sawSignupPendingUid = null;
  prevUid = null;
  useStateCalls = 0;
  authUser = null;
  authLoading = false;
  storage = new Map();
  Object.defineProperty(globalThis, "window", { configurable: true,
    value: { location: { origin: "http://localhost:3000", href: "" } } });
  Object.defineProperty(globalThis, "sessionStorage", { configurable: true, value: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => { storage.set(key, value); },
    removeItem: (key: string) => { storage.delete(key); },
  } });
});

function containsForm(node: any): boolean {
  if (!node || typeof node !== "object") return false;
  if (node.type === EmailVerificationFormType) return true;
  return React.Children.toArray(node.props?.children).some(containsForm);
}

function formKey(node: any): string | null {
  if (!node || typeof node !== "object") return null;
  if (node.type === EmailVerificationFormType) return node.key;
  for (const child of React.Children.toArray(node.props?.children)) {
    const key = formKey(child);
    if (key !== null) return key;
  }
  return null;
}

async function render() {
  EmailVerificationFormType = (await import("./EmailVerificationForm")).default;
  const { default: LoginSection } = await import("./LoginSection");
  useStateCalls = 0;
  return LoginSection();
}

const pendingUser = { uid: "pending-user", email: "pending@example.com", emailVerified: false, signupPending: true };
const verifiedUser = { uid: "pending-user", email: "pending@example.com", emailVerified: true, signupPending: false };
const otherUser = { uid: "other-user", email: "other@example.com", emailVerified: true, signupPending: false };

test("pending signup shows the verification form instead of redirecting", async () => {
  authUser = pendingUser;
  const tree = await render();
  assert.equal(containsForm(tree), true);
  assert.ok(formKey(tree)?.endsWith("pending-user"));
  assert.equal(window.location.href, "");
  assert.equal(storage.get("signup-verification:pending-user"), "1");
});

test("pending signup keeps the verification form while auth is refreshing", async () => {
  authUser = pendingUser;
  authLoading = true;
  assert.equal(containsForm(await render()), true);
});

test("a signup that just verified stays with the form for backend confirmation", async () => {
  authUser = verifiedUser;
  sawSignupPendingUid = "pending-user";
  prevUid = "pending-user";
  assert.equal(containsForm(await render()), true);
  assert.equal(window.location.href, "");
});

test("a verified user with no pending signup is redirected as before", async () => {
  authUser = verifiedUser;
  await render();
  assert.equal(window.location.href, "http://localhost:3000/");
});

test("after reload, the signup marker keeps a verified user on the form for backend confirmation", async () => {
  authUser = verifiedUser;
  storage.set("signup-verification:pending-user", "1");
  assert.equal(containsForm(await render()), true);
  assert.equal(window.location.href, "");
});

test("unavailable session storage does not crash rendering or block redirect", async () => {
  Object.defineProperty(globalThis, "sessionStorage", { configurable: true, value: {
    getItem: () => { throw new Error("SecurityError"); },
    setItem: () => { throw new Error("SecurityError"); },
    removeItem: () => { throw new Error("SecurityError"); },
  } });
  authUser = pendingUser;
  assert.equal(containsForm(await render()), true);
  authUser = verifiedUser;
  sawSignupPendingUid = null;
  prevUid = "pending-user";
  await render();
  assert.equal(window.location.href, "http://localhost:3000/");
});

test("a second account does not inherit the first account's verification flow", async () => {
  authUser = pendingUser;
  await render();
  authUser = null;
  await render();
  authUser = otherUser;
  assert.equal(containsForm(await render()), false);
  assert.equal(window.location.href, "http://localhost:3000/");
});
