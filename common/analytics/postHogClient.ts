// Owns the lazy PostHog singleton and the queue for calls made before init.
// Does not schedule deferred loading, evaluate feature flags, or initialize without a token or in development.
import type { PostHog } from "posthog-js";
import { BUILD_ENV } from "../constant";

type PostHogClient = Pick<PostHog, "init" | "identify" | "capture" | "reset">;

type QueuedCall =
  | {
      kind: "identify";
      id: string;
      traits: Record<string, unknown>;
      generation: number;
    }
  | {
      kind: "capture";
      event: string;
      properties?: Record<string, unknown>;
      generation: number;
    };

let clientPromise: Promise<PostHogClient> | null = null;
let client: PostHogClient | null = null;
let generation = 0;
let resetPendingAfterInit = false;
const pendingCalls: QueuedCall[] = [];

const disabledClient = {
  init: () => undefined,
  identify: () => undefined,
  capture: () => undefined,
  reset: () => undefined,
} as unknown as PostHogClient;

function flushPendingCalls(activeClient: PostHogClient) {
  const queued = pendingCalls.splice(
    0,
    pendingCalls.length,
  );
  for (const call of queued) {
    if (call.generation !== generation) continue;
    if (call.kind === "identify") {
      activeClient.identify(call.id, call.traits);
    } else {
      activeClient.capture(call.event, call.properties);
    }
  }
}

export function initPostHog(): Promise<PostHogClient> {
  if (clientPromise) return clientPromise;

  const apiKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!apiKey || BUILD_ENV === "development") {
    client = disabledClient;
    resetPendingAfterInit = false;
    pendingCalls.length = 0;
    clientPromise = Promise.resolve(disabledClient);
    return clientPromise;
  }

  clientPromise = import("posthog-js")
    .then((posthogModule) => {
      const activeClient = (posthogModule.default ??
        posthogModule) as unknown as PostHogClient;
      activeClient.init(apiKey, {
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
        capture_exceptions: true,
        debug: process.env.NODE_ENV === "development",
      });
      client = activeClient;
      if (resetPendingAfterInit) {
        // Logout happened before init: clear any persisted identity first,
        // then apply calls queued by the next user.
        activeClient.reset();
        resetPendingAfterInit = false;
      }
      flushPendingCalls(activeClient);
      return activeClient;
    })
    .catch((error: unknown) => {
      clientPromise = null;
      throw error;
    });

  return clientPromise;
}

export function capturePostHog(
  event: string,
  properties?: Record<string, unknown>,
): void {
  if (client) {
    client.capture(event, properties);
    return;
  }
  pendingCalls.push({ kind: "capture", event, properties, generation });
  void initPostHog().catch(() => undefined);
}

export function identifyPostHog(
  id: string,
  traits: Record<string, unknown>,
): void {
  if (client) {
    client.identify(id, traits);
    return;
  }
  pendingCalls.push({ kind: "identify", id, traits, generation });
  void initPostHog().catch(() => undefined);
}

export function resetPostHog(): void {
  generation += 1;
  // Calls queued before this reset belong to the previous identity.
  for (let i = pendingCalls.length - 1; i >= 0; i--) {
    if (pendingCalls[i].generation !== generation) {
      pendingCalls.splice(i, 1);
    }
  }
  if (client) {
    client.reset();
    return;
  }
  // Init has not completed: reset the persisted identity once it does,
  // and make sure initialization actually runs so that reset happens.
  resetPendingAfterInit = true;
  void initPostHog().catch(() => undefined);
}
