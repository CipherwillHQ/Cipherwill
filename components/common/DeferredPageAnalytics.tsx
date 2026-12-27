// Loads the Google tag script eagerly on private routes and deferred elsewhere.
// Owns the deferred gtag.js download for the conversion and GA4 tags.
// Does not define the gtag stub or configuration, which live in the root layout.
"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { isEagerAnalyticsRoute } from "@/common/analytics/eagerAnalyticsRoute";
import { initPostHog } from "@/common/analytics/postHogClient";
import { scheduleAfterInteractionOrDelay } from "@/common/analytics/scheduleAfterInteractionOrDelay";

const GTAG_SCRIPT_SRC =
  "https://www.googletagmanager.com/gtag/js?id=G-RZFF8FN4JG";
const FALLBACK_DELAY_MS = 5000;

function loadGtagScript() {
  if (document.querySelector(`script[src="${GTAG_SCRIPT_SRC}"]`)) return;
  const script = document.createElement("script");
  script.src = GTAG_SCRIPT_SRC;
  script.async = true;
  document.head.appendChild(script);
}

export default function DeferredPageAnalytics() {
  const pathname = usePathname();

  useEffect(() => {
    if (isEagerAnalyticsRoute(pathname)) {
      loadGtagScript();
      void initPostHog().catch(() => undefined);
      return undefined;
    }
    return scheduleAfterInteractionOrDelay(loadGtagScript, FALLBACK_DELAY_MS);
  }, [pathname]);

  return null;
}
