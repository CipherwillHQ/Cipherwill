// Identifies routes that must load analytics eagerly for correct behavior.
// Owns the /app and /executor prefix check shared by analytics loaders.
// Does not schedule or initialize any analytics service.
const EAGER_ANALYTICS_PREFIXES = ["/app", "/executor"] as const;

export function isEagerAnalyticsRoute(
  pathname: string | null | undefined,
): boolean {
  if (!pathname) return false;
  return EAGER_ANALYTICS_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}
