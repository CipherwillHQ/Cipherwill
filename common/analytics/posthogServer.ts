// Provides a singleton PostHog Node client and request error reporting helper.
// Owns server-side exception forwarding and cookie/header distinctId extraction.
// Does not run in the browser, handle Edge initialization, or initialize in development.
import type { Instrumentation } from "next";
import { PostHog } from "posthog-node";
import { BUILD_ENV } from "../constant";

let posthogServerInstance: PostHog | null = null;

function readHeaderValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function extractPostHogDistinctId(
  headers: Readonly<Record<string, string | string[] | undefined>>,
): string | undefined {
  const headerDistinctId = readHeaderValue(headers["x-posthog-distinct-id"]);
  if (headerDistinctId) return headerDistinctId;

  const cookieHeader = readHeaderValue(headers.cookie);
  if (!cookieHeader) return undefined;

  const match = cookieHeader.match(/(?:^|;\s*)ph_[^=]+_posthog=([^;]+)/);
  if (!match?.[1]) return undefined;

  try {
    const parsed = JSON.parse(decodeURIComponent(match[1])) as { distinct_id?: unknown };
    return typeof parsed.distinct_id === "string" && parsed.distinct_id ? parsed.distinct_id : undefined;
  } catch {
    return undefined;
  }
}

export function getPostHogServer(): PostHog | null {
  const apiKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!apiKey || BUILD_ENV === "development") return null;

  if (!posthogServerInstance) {
    posthogServerInstance = new PostHog(apiKey, {
      host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
      flushAt: 1,
      flushInterval: 0,
    });
  }
  return posthogServerInstance;
}

export async function captureServerRequestError(
  error: unknown,
  request: Parameters<Instrumentation.onRequestError>[1],
  context: Parameters<Instrumentation.onRequestError>[2],
  client: Pick<PostHog, "captureExceptionImmediate"> | null = getPostHogServer(),
): Promise<void> {
  if (!client) return;

  const distinctId = extractPostHogDistinctId(request.headers);
  const sessionId = readHeaderValue(request.headers["x-posthog-session-id"]);

  await client.captureExceptionImmediate(error, distinctId, {
    ...(sessionId ? { $session_id: sessionId } : {}),
    path: request.path,
    method: request.method,
    router_kind: context.routerKind,
    route_path: context.routePath,
    route_type: context.routeType,
  });
}
