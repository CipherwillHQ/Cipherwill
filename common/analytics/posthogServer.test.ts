// Tests PostHog server error capture and distinctId extraction from headers/cookies.
// Owns unit assertions for server request error reporting behavior.
// Does not send real network requests or test Next.js runtime hooks directly.
import assert from "node:assert/strict";
import { test } from "node:test";
import { captureServerRequestError, extractPostHogDistinctId } from "./posthogServer";

test("extractPostHogDistinctId prefers header and falls back to PostHog cookie", () => {
  assert.equal(
    extractPostHogDistinctId({ "x-posthog-distinct-id": "user-header" }),
    "user-header",
  );

  const encoded = encodeURIComponent(JSON.stringify({ distinct_id: "user-cookie" }));
  assert.equal(
    extractPostHogDistinctId({ cookie: `other=1; ph_phc_abc_posthog=${encoded}` }),
    "user-cookie",
  );

  assert.equal(extractPostHogDistinctId({ cookie: "ph_phc_abc_posthog=%ZZ" }), undefined);
  assert.equal(extractPostHogDistinctId({}), undefined);
});

test("captureServerRequestError forwards error and route metadata immediately", async () => {
  const calls: Array<{ error: unknown; distinctId?: string; props?: Record<string | number, any> }> = [];
  const fakeClient = {
    captureExceptionImmediate: async (
      error: unknown,
      distinctId?: string,
      props?: Record<string | number, any>,
    ) => {
      calls.push({ error, distinctId, props });
    },
  };

  const err = new Error("boom");
  const cookie = `ph_phc_123_posthog=${encodeURIComponent(JSON.stringify({ distinct_id: "u-1" }))}`;

  await captureServerRequestError(
    err,
    { path: "/blog/test", method: "GET", headers: { cookie, "x-posthog-session-id": "s-1" } },
    { routerKind: "App Router", routePath: "/blog/[slug]", routeType: "render", revalidateReason: undefined },
    fakeClient,
  );

  assert.equal(calls.length, 1);
  assert.equal(calls[0].error, err);
  assert.equal(calls[0].distinctId, "u-1");
  assert.deepEqual(calls[0].props, {
    $session_id: "s-1",
    path: "/blog/test",
    method: "GET",
    router_kind: "App Router",
    route_path: "/blog/[slug]",
    route_type: "render",
  });
});

test("captureServerRequestError no-ops when client is null", async () => {
  await assert.doesNotReject(() =>
    captureServerRequestError(
      new Error("ignored"),
      { path: "/", method: "GET", headers: {} },
      { routerKind: "App Router", routePath: "/", routeType: "render", revalidateReason: undefined },
      null,
    ),
  );
});
