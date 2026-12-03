// Captures fatal React root rendering errors and reports them to PostHog.
// Owns the top-level fallback UI when the root layout fails to render.
// Does not handle per-route error recovery or server-side request logging.
"use client";
import NextError from "next/error";
import posthog from "posthog-js";
import { useEffect } from "react";

export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
}) {
  useEffect(() => {
    posthog.captureException(error, error.digest ? { digest: error.digest } : undefined);
  }, [error]);

  return (
    <html>
      <body>
        {/* This is the default Next.js error component but it doesn't allow omitting the statusCode property yet. */}
        <NextError statusCode={undefined as any} />
      </body>
    </html>
  );
}
