// This file configures the initialization of PostHog on the client.
// The added config here will be used whenever a user loads a page in their browser.
// https://posthog.com/docs/integrations/js-integration

import posthog from "posthog-js";

// Initialize PostHog
posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
  api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
  ui_host: "https://us.posthog.com",
  defaults: "2025-05-24",
  person_profiles: "identified_only",
  session_recording: {
    maskAllInputs: true,
    maskTextSelector: "*",
    blockSelector: ".cw-private-guidance",
  },
  mask_all_element_attributes: true,
  mask_all_text: true,
  capture_exceptions: true, // Enables capturing exceptions using Error Tracking
  debug: process.env.NODE_ENV === "development",
});
