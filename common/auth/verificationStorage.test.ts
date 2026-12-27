// Tests optional verification session storage against working and throwing storage.
// Owns marker and return-path read/write/clear behavior without a browser.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

let storage = new Map<string, string>();

beforeEach(() => {
  storage = new Map();
  Object.defineProperty(globalThis, "sessionStorage", { configurable: true, value: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => { storage.set(key, value); },
    removeItem: (key: string) => { storage.delete(key); },
  } });
});

test("marks, reads, and clears a signup verification marker per user", async () => {
  const { hasSignupVerificationMarker, markSignupVerification, clearSignupVerificationMarker } = await import("./verificationStorage");
  assert.equal(hasSignupVerificationMarker("user-a"), false);
  markSignupVerification("user-a");
  assert.equal(hasSignupVerificationMarker("user-a"), true);
  assert.equal(hasSignupVerificationMarker("user-b"), false);
  clearSignupVerificationMarker("user-a");
  assert.equal(hasSignupVerificationMarker("user-a"), false);
});

test("stores, reads, and clears a verification return path per user", async () => {
  const { getStoredVerificationRedirect, storeVerificationRedirect, clearStoredVerificationRedirect } = await import("./verificationStorage");
  assert.equal(getStoredVerificationRedirect("user-a"), null);
  storeVerificationRedirect("user-a", "/app/notes");
  assert.equal(getStoredVerificationRedirect("user-a"), "/app/notes");
  assert.equal(getStoredVerificationRedirect("user-b"), null);
  clearStoredVerificationRedirect("user-a");
  assert.equal(getStoredVerificationRedirect("user-a"), null);
});

test("tracks a fresh Google redirect pending marker and expires stale ones", async () => {
  const { hasGoogleRedirectPending, markGoogleRedirectPending, clearGoogleRedirectPending } = await import("./verificationStorage");
  assert.equal(hasGoogleRedirectPending(), false);
  markGoogleRedirectPending();
  assert.equal(hasGoogleRedirectPending(), true);
  clearGoogleRedirectPending();
  assert.equal(hasGoogleRedirectPending(), false);
  storage.set("google-redirect-pending", String(Date.now() - 11 * 60 * 1000));
  assert.equal(hasGoogleRedirectPending(), false);
  assert.equal(storage.has("google-redirect-pending"), false);
});

test("storage failures fall back instead of throwing", async () => {
  Object.defineProperty(globalThis, "sessionStorage", { configurable: true, value: {
    getItem: () => { throw new Error("SecurityError"); },
    setItem: () => { throw new Error("SecurityError"); },
    removeItem: () => { throw new Error("SecurityError"); },
  } });
  const storageModule = await import("./verificationStorage");
  assert.equal(storageModule.hasSignupVerificationMarker("user-a"), false);
  assert.equal(storageModule.getStoredVerificationRedirect("user-a"), null);
  assert.equal(storageModule.hasGoogleRedirectPending(), false);
  storageModule.markSignupVerification("user-a");
  storageModule.clearSignupVerificationMarker("user-a");
  storageModule.storeVerificationRedirect("user-a", "/app");
  storageModule.clearStoredVerificationRedirect("user-a");
  storageModule.markGoogleRedirectPending();
  storageModule.clearGoogleRedirectPending();
});
