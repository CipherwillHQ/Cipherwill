// Hooks Next.js server request errors into PostHog server-side error tracking.
// Owns Node.js runtime error forwarding without affecting Edge routes or client bundles.
// Does not initialize browser analytics or proxy client traffic through Vercel.
import type { Instrumentation } from "next";

export async function register() {
  // No eager server setup required; errors are captured on demand in onRequestError.
}

export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context,
) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  try {
    const { captureServerRequestError } = await import("./common/analytics/posthogServer");
    await captureServerRequestError(error, request, context);
  } catch (captureError) {
    console.error("Failed to send server error to PostHog:", captureError);
  }
};
