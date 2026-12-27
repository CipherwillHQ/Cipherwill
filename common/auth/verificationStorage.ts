// Persists email-verification state for the current tab.
// Owns optional session-storage markers and return paths; storage failures never block sign-in.

export function hasSignupVerificationMarker(uid: string): boolean {
  try {
    return sessionStorage.getItem(`signup-verification:${uid}`) === "1";
  } catch {
    return false;
  }
}

export function markSignupVerification(uid: string): void {
  try {
    sessionStorage.setItem(`signup-verification:${uid}`, "1");
  } catch {
    // Storage is optional; the in-memory flow still works for this mount.
  }
}

export function clearSignupVerificationMarker(uid: string): void {
  try {
    sessionStorage.removeItem(`signup-verification:${uid}`);
  } catch {
    // Nothing to clean up when storage is unavailable.
  }
}

export function getStoredVerificationRedirect(uid: string): string | null {
  try {
    return sessionStorage.getItem(`verification-redirect:${uid}`);
  } catch {
    return null;
  }
}

export function storeVerificationRedirect(uid: string, destination: string): void {
  try {
    sessionStorage.setItem(`verification-redirect:${uid}`, destination);
  } catch {
    // The URL parameter still carries the destination.
  }
}

export function clearStoredVerificationRedirect(uid: string): void {
  try {
    sessionStorage.removeItem(`verification-redirect:${uid}`);
  } catch {
    // Nothing to clean up when storage is unavailable.
  }
}

const GOOGLE_REDIRECT_PENDING_KEY = "google-redirect-pending";
const GOOGLE_REDIRECT_PENDING_TTL_MS = 10 * 60 * 1000;

export function markGoogleRedirectPending(): void {
  try {
    sessionStorage.setItem(GOOGLE_REDIRECT_PENDING_KEY, String(Date.now()));
  } catch {
    // Storage is optional; the redirect itself still proceeds.
  }
}

export function hasGoogleRedirectPending(): boolean {
  try {
    const markedAt = Number(sessionStorage.getItem(GOOGLE_REDIRECT_PENDING_KEY));
    if (!markedAt) return false;
    if (Date.now() - markedAt > GOOGLE_REDIRECT_PENDING_TTL_MS) {
      sessionStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function clearGoogleRedirectPending(): void {
  try {
    sessionStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);
  } catch {
    // Nothing to clean up when storage is unavailable.
  }
}
