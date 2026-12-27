// What it does: Verifies queued PostHog calls survive deferred init without leaking identity.
// What it owns: Reset-before-init and post-reset identification ordering regressions.
// What it does NOT do: Contact PostHog or load the real SDK.
import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { pathToFileURL } from "node:url";

// postHogClient reads its token and build env when imported/called below.
process.env.NEXT_PUBLIC_POSTHOG_KEY = "phc_test_token";
process.env.NEXT_PUBLIC_BUILD_ENV = "test";

const order: string[] = [];
const fakePostHog = {
  init: mock.fn(() => {
    order.push("init");
  }),
  identify: mock.fn((_id: string) => {
    order.push("identify");
  }),
  capture: mock.fn((event: string) => {
    order.push(`capture:${event}`);
  }),
  reset: mock.fn(() => {
    order.push("reset");
  }),
};

mock.module(pathToFileURL(require.resolve("posthog-js")), {
  defaultExport: fakePostHog,
});

async function flushAsyncWork() {
  for (let i = 0; i < 20; i++) {
    await Promise.resolve();
  }
  await new Promise((resolve) => setTimeout(resolve, 0));
  await new Promise((resolve) => setTimeout(resolve, 0));
}

test("logout before init resets persisted identity and drops queued calls", async () => {
  const { capturePostHog, identifyPostHog, resetPostHog } =
    await import("./postHogClient");

  identifyPostHog("user-a", { plan: "free" });
  capturePostHog("login", { method: "email" });
  resetPostHog();
  identifyPostHog("user-b", { plan: "pro" });

  await flushAsyncWork();

  assert.equal(fakePostHog.init.mock.callCount(), 1);
  assert.equal(fakePostHog.reset.mock.callCount(), 1);
  assert.deepEqual(
    fakePostHog.identify.mock.calls.map((call) => call.arguments[0]),
    ["user-b"],
  );
  assert.equal(fakePostHog.capture.mock.callCount(), 0);
  assert.ok(order.indexOf("reset") < order.indexOf("identify"));

  capturePostHog("signup");
  assert.deepEqual(
    fakePostHog.capture.mock.calls.map((call) => call.arguments[0]),
    ["signup"],
  );

  resetPostHog();
  assert.equal(fakePostHog.reset.mock.callCount(), 2);
});
