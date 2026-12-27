// What it does: Verifies signup conversion against actual authentication outcomes.
// What it owns: Signup outcomes, conversion failures, and verification token refresh.
// What it does NOT do: Open a browser or call Firebase, PostHog, or Google services.

import assert from "node:assert/strict";
import { beforeEach, mock, test } from "node:test";
import { pathToFileURL } from "node:url";
import type { UserCredential } from "firebase/auth";
import type { MobileAuthWindow } from "@/types/interfaces";

const credential = { user: { uid: "firebase_user", email: "test@example.com" } } as UserCredential;
let isNewUser = true;
let authFailure: { code: string } | undefined;
const capture = mock.fn();
const googleConversion = mock.fn<() => void | Promise<void>>();
const setIsGoogleLoading = mock.fn();
const createAccount = mock.fn(async () => credential);
const handleError = mock.fn((error: unknown) => ({ error }));
const firebasePasswordReset = mock.fn();
const signOut = mock.fn();
const toastError = mock.fn();
const sessionStorageValues = new Map<string, string>();
const redirectSignIn = mock.fn(async () => {});
const redirectResult = mock.fn(async (): Promise<UserCredential | null> => null);
const refreshCalls: string[] = [];
const providerUser = { reload: async () => { refreshCalls.push("reload"); } };
const providerGetIdToken = mock.fn(async () => { refreshCalls.push("token"); return "fresh-token"; });
const conversionError = new Error("Analytics unavailable");
Object.defineProperty(globalThis, "window", {
  configurable: true, value: { GoogleConverted: googleConversion },
});
Object.defineProperty(globalThis, "sessionStorage", {
  configurable: true, value: {
    getItem: (key: string) => sessionStorageValues.get(key) ?? null,
    setItem: (key: string, value: string) => { sessionStorageValues.set(key, value); },
    removeItem: (key: string) => { sessionStorageValues.delete(key); },
  },
});

mock.module(pathToFileURL(require.resolve("react-hot-toast")), { defaultExport: { error: toastError, success: mock.fn() } });
mock.module("react", { namedExports: {
  useCallback: (callback: unknown) => callback,
  useMemo: (factory: () => unknown) => factory(),
} });
mock.module(pathToFileURL(require.resolve("firebase/auth")), { namedExports: {
  GoogleAuthProvider: class { addScope() {} },
  createUserWithEmailAndPassword: createAccount,
  signInWithEmailAndPassword: async () => {
    if (authFailure) throw authFailure;
    return credential;
  },
  signInWithPopup: async () => {
    if (authFailure) throw authFailure;
    return credential;
  },
  signInWithRedirect: redirectSignIn,
  getRedirectResult: redirectResult,
  signInWithCustomToken: async () => credential,
  getAdditionalUserInfo: () => ({ isNewUser }),
  sendEmailVerification: mock.fn(),
  sendPasswordResetEmail: firebasePasswordReset,
  getIdToken: providerGetIdToken,
} });
mock.module("./firebase.ts", { namedExports: { authApp: { signOut, currentUser: providerUser } } });
mock.module("./errors.ts", { namedExports: { handle_firebase_error: handleError } });
mock.module(pathToFileURL(require.resolve("../../common/analytics/postHogClient.ts")), { namedExports: {
  capturePostHog: capture,
  identifyPostHog: mock.fn(),
  initPostHog: mock.fn(),
  resetPostHog: mock.fn(),
} });
mock.module("../../common/debug/logger.ts", { defaultExport: { error: mock.fn() } });

beforeEach(() => {
  isNewUser = true;
  authFailure = undefined;
  capture.mock.resetCalls();
  googleConversion.mock.resetCalls();
  createAccount.mock.resetCalls();
  handleError.mock.resetCalls();
  signOut.mock.resetCalls();
  toastError.mock.resetCalls();
  sessionStorageValues.clear();
  redirectSignIn.mock.resetCalls();
  redirectResult.mock.resetCalls();
  refreshCalls.length = 0;
  providerGetIdToken.mock.resetCalls();
});

test("a new email registration records one signup and retains its credential", async () => {
  const { useAuthActions } = await import("./useAuthActions");
  const actions = useAuthActions({ setIsGoogleLoading });
  assert.equal(await actions.createUserWithEmailAndPassword("test@example.com", "password"), credential);
  assert.deepEqual(capture.mock.calls.map(call => call.arguments[0]), ["auth_submit", "signup"]);
  assert.equal(googleConversion.mock.callCount(), 1);
});

test("forced token refresh reloads verification before requesting a new token", async () => {
  const { createAuthActions } = await import("./useAuthActions");
  const actions = createAuthActions({ setIsGoogleLoading, loginConversion: async () => {} });
  assert.equal(await actions.getIdToken(true), "fresh-token");
  assert.deepEqual(refreshCalls, ["reload", "token"]);
  assert.deepEqual(providerGetIdToken.mock.calls[0].arguments, [providerUser, true]);
});

test("Google signup is counted once; a later login for the same account is not", async () => {
  const { useAuthActions } = await import("./useAuthActions");
  const actions = useAuthActions({ setIsGoogleLoading });
  await actions.googleLogin();
  isNewUser = false;
  await actions.googleLogin();
  assert.equal(capture.mock.calls.filter(call => call.arguments[0] === "signup").length, 1);
  assert.equal(capture.mock.calls.filter(call => call.arguments[0] === "login").length, 2);
  assert.equal(googleConversion.mock.callCount(), 1);
});

test("an existing email login does not record signup", async () => {
  const { useAuthActions } = await import("./useAuthActions");
  isNewUser = false;
  await useAuthActions({ setIsGoogleLoading }).signInWithEmailAndPassword("test@example.com", "password");
  assert.deepEqual(capture.mock.calls.map(call => call.arguments[0]), ["auth_submit", "login"]);
  assert.equal(googleConversion.mock.callCount(), 0);
});

test("the user-not-found fallback records its newly created account", async () => {
  const { useAuthActions } = await import("./useAuthActions");
  authFailure = { code: "auth/user-not-found" };
  assert.equal(await useAuthActions({ setIsGoogleLoading }).signInWithEmailAndPassword("test@example.com", "password"), credential);
  assert.equal(createAccount.mock.callCount(), 1);
  assert.deepEqual(capture.mock.calls.map(call => call.arguments[0]), ["auth_submit", "auth_submit", "signup"]);
});

test("a failed login does not record signup or create an account", async () => {
  const { useAuthActions } = await import("./useAuthActions");
  authFailure = { code: "auth/wrong-password" };
  await useAuthActions({ setIsGoogleLoading }).signInWithEmailAndPassword("test@example.com", "password");
  assert.equal(createAccount.mock.callCount(), 0);
  assert.deepEqual(capture.mock.calls.map(call => call.arguments[0]), ["auth_submit", "auth_error"]);
  assert.deepEqual(capture.mock.calls[1].arguments[1], { method: "email", action: "login", error_code: "auth/wrong-password" });
  assert.equal(handleError.mock.callCount(), 1);
});

test("custom-token login counts only an actual new user", async () => {
  const { useAuthActions } = await import("./useAuthActions");
  const actions = useAuthActions({ setIsGoogleLoading });
  await actions.loginwithCustomToken("token");
  isNewUser = false;
  await actions.loginwithCustomToken("token");
  assert.equal(capture.mock.calls.filter(call => call.arguments[0] === "signup").length, 1);
  assert.equal(googleConversion.mock.callCount(), 1);
});

test("a closed Google popup records auth_error without a signup", async () => {
  const { useAuthActions } = await import("./useAuthActions");
  authFailure = { code: "auth/popup-closed-by-user" };
  await useAuthActions({ setIsGoogleLoading }).googleLogin();
  assert.deepEqual(capture.mock.calls.map(call => call.arguments[0]), ["auth_submit", "auth_error"]);
  assert.deepEqual(capture.mock.calls[1].arguments[1], { method: "google", action: "login", error_code: "auth/popup-closed-by-user" });
});

test("a blocked Google popup falls back to redirect sign-in", async () => {
  const { useAuthActions } = await import("./useAuthActions");
  authFailure = { code: "auth/popup-blocked" };
  await useAuthActions({ setIsGoogleLoading }).googleLogin();
  assert.equal(redirectSignIn.mock.callCount(), 1);
  assert.equal(handleError.mock.callCount(), 0);
  assert.ok(sessionStorageValues.has("google-redirect-pending"));
});

test("returning from a Google redirect without a credential surfaces an error", async () => {
  const { useAuthActions } = await import("./useAuthActions");
  sessionStorageValues.set("google-redirect-pending", String(Date.now()));
  await useAuthActions({ setIsGoogleLoading }).getGoogleRedirectResult();
  assert.equal(toastError.mock.callCount(), 1);
  assert.equal(sessionStorageValues.has("google-redirect-pending"), false);
});

test("a normal page load without a pending Google redirect stays silent", async () => {
  const { useAuthActions } = await import("./useAuthActions");
  await useAuthActions({ setIsGoogleLoading }).getGoogleRedirectResult();
  assert.equal(toastError.mock.callCount(), 0);
});

test("a failed Google redirect after a blocked popup surfaces an error instead of rejecting", async () => {
  const { useAuthActions } = await import("./useAuthActions");
  authFailure = { code: "auth/popup-blocked" };
  redirectSignIn.mock.mockImplementationOnce(async () => { throw { code: "auth/operation-not-allowed" }; });
  assert.deepEqual(await useAuthActions({ setIsGoogleLoading }).googleLogin(), { error: "Google sign-in failed. Please try again." });
  assert.equal(toastError.mock.callCount(), 1);
});

test("a failed Google redirect result is tracked without throwing", async () => {
  const { useAuthActions } = await import("./useAuthActions");
  redirectResult.mock.mockImplementationOnce(async () => { throw { code: "auth/credential-already-in-use" }; });
  await useAuthActions({ setIsGoogleLoading }).getGoogleRedirectResult();
  assert.deepEqual(capture.mock.calls.map(call => call.arguments[0]), ["auth_error"]);
  assert.deepEqual(capture.mock.calls[0].arguments[1], { method: "google", action: "login", error_code: "auth/credential-already-in-use" });
  assert.equal(toastError.mock.callCount(), 1);
});

test("a completed Google redirect records signup and login conversions", async () => {
  const { useAuthActions } = await import("./useAuthActions");
  sessionStorageValues.set("google-redirect-pending", String(Date.now()));
  redirectResult.mock.mockImplementationOnce(async () => credential);
  await useAuthActions({ setIsGoogleLoading }).getGoogleRedirectResult();
  assert.deepEqual(capture.mock.calls.map(call => call.arguments[0]), ["signup", "login"]);
  assert.equal(sessionStorageValues.has("google-redirect-pending"), false);
  assert.equal(toastError.mock.callCount(), 0);
});

test("an email already in use records auth_error on signup", async () => {
  const { useAuthActions } = await import("./useAuthActions");
  createAccount.mock.mockImplementationOnce(async () => { throw { code: "auth/email-already-in-use" }; });
  await useAuthActions({ setIsGoogleLoading }).createUserWithEmailAndPassword("test@example.com", "password");
  assert.deepEqual(capture.mock.calls.map(call => call.arguments[0]), ["auth_submit", "auth_error"]);
  assert.deepEqual(capture.mock.calls[1].arguments[1], { method: "email", action: "signup", error_code: "auth/email-already-in-use" });
});

test("Google conversion errors do not invalidate a successful signup", async () => {
  const { useAuthActions } = await import("./useAuthActions");
  googleConversion.mock.mockImplementationOnce(() => { throw conversionError; });
  assert.equal(await useAuthActions({ setIsGoogleLoading }).createUserWithEmailAndPassword("test@example.com", "password"), credential);
  assert.equal(handleError.mock.callCount(), 0);
  assert.equal(capture.mock.callCount(), 2);
});

test("an asynchronous Google conversion failure does not invalidate signup", async () => {
  const { useAuthActions } = await import("./useAuthActions");
  googleConversion.mock.mockImplementationOnce(async () => { throw conversionError; });
  assert.equal(await useAuthActions({ setIsGoogleLoading }).createUserWithEmailAndPassword("test@example.com", "password"), credential);
  assert.equal(handleError.mock.callCount(), 0);
  assert.equal(capture.mock.callCount(), 2);
});

test("a PostHog failure does not invalidate signup or block Google conversion", async () => {
  const { useAuthActions } = await import("./useAuthActions");
  capture.mock.mockImplementationOnce(() => { throw conversionError; });
  assert.equal(await useAuthActions({ setIsGoogleLoading }).createUserWithEmailAndPassword("test@example.com", "password"), credential);
  assert.equal(handleError.mock.callCount(), 0);
  assert.equal(googleConversion.mock.callCount(), 1);
});

test("password-reset actions use the backend and preserve skipped outcomes", async () => {
  const fetch = mock.method(globalThis, "fetch", async () => new Response(JSON.stringify({
    data: { requestPasswordReset: { sent: false, reason: "Verify your email first" } },
  })));
  try {
    const { createAuthActions } = await import("./useAuthActions");
    const actions = createAuthActions({ setIsGoogleLoading, loginConversion: async () => {} });
    assert.deepEqual(await actions.sendPasswordResetEmail("user@gmail.com"), { sent: false, reason: "Verify your email first" });
    assert.equal(fetch.mock.callCount(), 1);
    assert.equal(firebasePasswordReset.mock.callCount(), 0);
  } finally {
    fetch.mock.restore();
  }
});

test("logout clears Firebase and asks the native wrapper to sign out", async () => {
  const target = window as MobileAuthWindow;
  const messages: string[] = [];
  target.CipherwillAuth = { postMessage(message) {
    const request = JSON.parse(message);
    messages.push(request.type);
    target.CipherwillAuthResponse?.(request.id, null);
  } };
  try {
    const { createAuthActions } = await import("./useAuthActions");
    const actions = createAuthActions({ setIsGoogleLoading, loginConversion: async () => {} });
    await actions.logout();
    assert.equal(signOut.mock.callCount(), 1);
    assert.deepEqual(messages, ["logout"]);
  } finally {
    delete target.CipherwillAuth;
    delete target.CipherwillAuthResponse;
  }
});
