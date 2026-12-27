// Tests verification-form actions for a pending signup and an existing account.
// Owns manual delivery and completion checks without a browser or Firebase.
import assert from "node:assert/strict";
import { beforeEach, mock, test } from "node:test";
import { pathToFileURL } from "node:url";
import React from "react";

const send = mock.fn(async (_client: unknown) => {});
const verifyCode = mock.fn(async (_client: unknown, _code: string) => {});
const refresh = mock.fn(async () => "fresh-token");
const fetchUser = mock.fn(async () => ({ data: { me: { email_verified: true } } }));
const baseFetchUser = async () => ({ data: { me: { email_verified: true } } });
const client = {};
const firebaseUser = { uid: "pending-user" };
let pending = true;
let verified = false;
let enteredCode = "";
let sentState = false;
let useStateCalls = 0;
mock.module("react", { defaultExport: React, namedExports: { ...React,
  useState: (initial: unknown) => {
    useStateCalls += 1;
    if (useStateCalls === 1) return [sentState, (value: unknown) => { sentState = value === true; }];
    return [initial === "" ? enteredCode : initial, () => {}];
  },
  useCallback: (callback: unknown) => callback,
  useEffect: (effect: () => void) => effect(), useRef: (value: unknown) => ({ current: value }),
} });
mock.module(pathToFileURL(require.resolve("@apollo/client/react")), { namedExports: {
  useApolloClient: () => client, useLazyQuery: () => [fetchUser],
} });
mock.module("../../common/auth/emailVerification.ts", { namedExports: { sendVerificationEmail: send, verifyEmailCode: verifyCode } });
mock.module("../../contexts/AuthContext/firebase.ts", { namedExports: { authApp: { currentUser: firebaseUser } } });
mock.module("../../contexts/AuthContext/index.tsx", { namedExports: { useAuth: () => ({
  isLoading: false, user: { uid: "pending-user", email: "pending@example.com", signupPending: pending, emailVerified: verified },
  getIdToken: refresh, logout: () => {}, authStatusError: false,
}) } });

beforeEach(() => {
  pending = true; verified = false; enteredCode = ""; sentState = false; useStateCalls = 0; firebaseUser.uid = "pending-user"; send.mock.resetCalls(); verifyCode.mock.resetCalls(); refresh.mock.resetCalls(); fetchUser.mock.resetCalls();
  Object.defineProperty(globalThis, "window", { configurable: true, value: { location: { search: "", href: "" } } });
  Object.defineProperty(globalThis, "sessionStorage", { configurable: true, value: {
    setItem: () => {}, getItem: () => null, removeItem: () => {},
  } });
});

function findCheckButton(node: any): any {
  if (!node || typeof node !== "object") return undefined;
  if (node.type === "button" && node.props["aria-label"] === "I have verified my email") return node;
  for (const child of React.Children.toArray(node.props?.children)) {
    const button = findCheckButton(child);
    if (button) return button;
  }
  return undefined;
}

function findCodeForm(node: any): any {
  if (!node || typeof node !== "object") return undefined;
  if (node.type === "form") return node;
  for (const child of React.Children.toArray(node.props?.children)) {
    const form = findCodeForm(child);
    if (form) return form;
  }
  return undefined;
}

function findSendButton(node: any): any {
  if (!node || typeof node !== "object") return undefined;
  if (node.type === "button" && String(node.props?.children ?? "").includes("Send Email")) return node;
  for (const child of React.Children.toArray(node.props?.children)) {
    const button = findSendButton(child);
    if (button) return button;
  }
  return undefined;
}

test("does not send email or show the code form before Send Email is clicked", async () => {
  const { default: EmailVerificationForm } = await import("./EmailVerificationForm");
  const form = EmailVerificationForm();
  await Promise.resolve();
  assert.equal(send.mock.callCount(), 0);
  assert.equal(findCodeForm(form), undefined);
  assert.equal(findCheckButton(form), undefined);
});

test("sends the verification email when Send Email is clicked", async () => {
  const { default: EmailVerificationForm } = await import("./EmailVerificationForm");
  await findSendButton(EmailVerificationForm()).props.onClick();
  assert.equal(send.mock.callCount(), 1);
  assert.equal(send.mock.calls[0].arguments[0], client);
});

test("does not automatically send email for an existing account", async () => {
  pending = false;
  const { default: EmailVerificationForm } = await import("./EmailVerificationForm");
  EmailVerificationForm();
  await Promise.resolve();
  assert.equal(send.mock.callCount(), 0);
});

test("automatically completes the flow when the returning Firebase identity is verified", async () => {
  pending = false;
  verified = true;
  const { default: EmailVerificationForm } = await import("./EmailVerificationForm");
  EmailVerificationForm();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(refresh.mock.callCount(), 1);
  assert.equal(fetchUser.mock.callCount(), 1);
  assert.equal(window.location.href, "/app");
});

test("refreshes Firebase before completing signup and returning to the requested page", async () => {
  sentState = true;
  Object.defineProperty(globalThis, "window", { configurable: true,
    value: { location: { search: "?redirect=%2Fapp%2Fnotes", href: "" } } });
  const { default: EmailVerificationForm } = await import("./EmailVerificationForm");
  const form = EmailVerificationForm();
  await findCheckButton(form).props.onClick();
  assert.deepEqual(refresh.mock.calls[0].arguments, [true]);
  assert.equal(fetchUser.mock.callCount(), 1);
  assert.equal(window.location.href, "/app/notes");
});

test("does not continue when the backend still reports an unverified email", async () => {
  sentState = true;
  Object.defineProperty(globalThis, "window", { configurable: true,
    value: { location: { search: "", href: "" } } });
  fetchUser.mock.mockImplementation(async () => ({ data: { me: { email_verified: false } } }));
  const { default: EmailVerificationForm } = await import("./EmailVerificationForm");
  await findCheckButton(EmailVerificationForm()).props.onClick();
  const href = window.location.href;
  fetchUser.mock.mockImplementation(baseFetchUser);
  assert.equal(href, "");
});

test("stops retrying when the active account changes between attempts", async () => {
  sentState = true;
  Object.defineProperty(globalThis, "window", { configurable: true,
    value: { location: { search: "", href: "" } } });
  fetchUser.mock.mockImplementationOnce(async () => {
    firebaseUser.uid = "other-user";
    return { data: { me: { email_verified: false } } };
  });
  const { default: EmailVerificationForm } = await import("./EmailVerificationForm");
  await findCheckButton(EmailVerificationForm()).props.onClick();
  assert.equal(fetchUser.mock.callCount(), 1);
  assert.equal(refresh.mock.callCount(), 1);
  assert.equal(window.location.href, "");
});

test("submits the pasted code and refreshes the verified account", async () => {
  sentState = true;
  enteredCode = "012345";
  const { default: EmailVerificationForm } = await import("./EmailVerificationForm");
  findCodeForm(EmailVerificationForm()).props.onSubmit({ preventDefault: () => {} });
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(verifyCode.mock.calls[0]?.arguments, [client, "012345"]);
  assert.deepEqual(refresh.mock.calls[0]?.arguments, [true]);
  assert.equal(window.location.href, "/app");
});

test("does not complete signup when the code is rejected", async () => {
  sentState = true;
  enteredCode = "012345";
  verifyCode.mock.mockImplementationOnce(async () => { throw new Error("Invalid code"); });
  const { default: EmailVerificationForm } = await import("./EmailVerificationForm");
  findCodeForm(EmailVerificationForm()).props.onSubmit({ preventDefault: () => {} });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(refresh.mock.callCount(), 0);
  assert.equal(window.location.href, "");
});
