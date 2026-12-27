// This file configures the initialization of PostHog on the client.
// It owns eager startup on /app and /executor and deferred startup elsewhere.
// It does not capture events before PostHog initializes; queued callers
// in common/analytics/postHogClient.ts retain those until init completes.
// https://posthog.com/docs/integrations/js-integration

import { isEagerAnalyticsRoute } from "./common/analytics/eagerAnalyticsRoute";
import { initPostHog } from "./common/analytics/postHogClient";
import { scheduleAfterInteractionOrDelay } from "./common/analytics/scheduleAfterInteractionOrDelay";

const FALLBACK_DELAY_MS = 5000;

function startPostHog() {
  void initPostHog().catch(() => undefined);
}

if (typeof window !== "undefined") {
  if (isEagerAnalyticsRoute(window.location.pathname)) {
    startPostHog();
  } else if (document.readyState === "complete") {
    scheduleAfterInteractionOrDelay(startPostHog, FALLBACK_DELAY_MS);
  } else {
    window.addEventListener(
      "load",
      () => scheduleAfterInteractionOrDelay(startPostHog, FALLBACK_DELAY_MS),
      { once: true },
    );
  }
}
