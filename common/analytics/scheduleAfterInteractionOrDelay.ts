// Schedules non-critical analytics work to run after first user interaction.
// Owns the interaction listeners and fallback timer shared by analytics loaders.
// Does not initialize any analytics service itself.
const INTERACTION_EVENTS = ["pointerdown", "keydown", "touchstart", "scroll"] as const;

export function scheduleAfterInteractionOrDelay(
  task: () => void,
  fallbackDelayMs: number,
): () => void {
  let settled = false;

  const run = () => {
    if (settled) return;
    settled = true;
    cleanup();
    task();
  };

  const cleanupListeners = () => {
    for (const eventName of INTERACTION_EVENTS) {
      window.removeEventListener(eventName, run);
    }
  };

  function cleanup() {
    cleanupListeners();
    window.clearTimeout(timer);
  }

  for (const eventName of INTERACTION_EVENTS) {
    window.addEventListener(eventName, run, { passive: true });
  }
  const timer = window.setTimeout(run, fallbackDelayMs);

  return cleanup;
}
