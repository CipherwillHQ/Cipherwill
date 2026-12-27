// Tests that the standalone verification page keeps its form mounted during auth refreshes.
// Owns the loading gate behavior without a browser or Firebase.
import assert from "node:assert/strict";
import { beforeEach, mock, test } from "node:test";
import React from "react";

let EmailVerificationFormType: any;
let authUser: any = null;
let authLoading = true;
mock.module("react", { defaultExport: React, namedExports: { ...React,
  useEffect: (effect: () => void) => effect(),
} });
mock.module("next/image", { defaultExport: () => null });
mock.module("next/navigation", { namedExports: { useRouter: () => ({ replace: () => {} }) } });
mock.module("../../../contexts/AuthContext/firebase.ts", { namedExports: { authApp: { currentUser: { uid: "pending-user" } } } });
mock.module("../../../contexts/AuthContext/index.tsx", { namedExports: { useAuth: () => ({
  user: authUser, isLoading: authLoading, authStatusError: false,
}) } });

beforeEach(() => {
  authUser = null;
  authLoading = true;
});

function containsForm(node: any): boolean {
  if (!node || typeof node !== "object") return false;
  if (node.type === EmailVerificationFormType) return true;
  return React.Children.toArray(node.props?.children).some(containsForm);
}

function containsText(node: any, text: string): boolean {
  if (typeof node === "string") return node.includes(text);
  if (!node || typeof node !== "object") return false;
  return React.Children.toArray(node.props?.children).some((child) => containsText(child, text));
}

test("keeps the verification form mounted while auth refreshes for a known user", async () => {
  authUser = { uid: "pending-user", email: "pending@example.com", emailVerified: false, signupPending: true };
  authLoading = true;
  EmailVerificationFormType = (await import("../EmailVerificationForm")).default;
  const { default: VerifyEmail } = await import("./page");
  assert.equal(containsForm(VerifyEmail()), true);
});

test("shows centered loading text before the user is known", async () => {
  EmailVerificationFormType = (await import("../EmailVerificationForm")).default;
  const { default: VerifyEmail } = await import("./page");
  assert.equal(containsText(VerifyEmail(), "Loading verification details..."), true);
});
