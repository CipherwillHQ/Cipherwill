// Provides authentication actions and tracks successful authentication outcomes.
// Owns Firebase calls, backend email requests, loading state, and conversion callbacks.
// Does not initialize profiles or choose post-login destinations.
// Provides login actions and authentication token refresh.
// Reloads current verification state when a fresh token is requested.
// Does not authorize executor data or create application accounts.
"use client";

import { useCallback, useMemo } from "react";
import {
  GoogleAuthProvider,
  signInWithCustomToken,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  getIdToken,
  type UserCredential,
} from "firebase/auth";
import toast from "react-hot-toast";
import {
  capturePostHog,
  resetPostHog,
} from "@/common/analytics/postHogClient";
import trackSignupConversion from "@/common/analytics/trackSignupConversion";
import { authApp } from "./firebase";
import { handle_firebase_error } from "./errors";
import requestPasswordReset from "@/common/auth/requestPasswordReset";
import { clearGoogleRedirectPending, hasGoogleRedirectPending, markGoogleRedirectPending } from "@/common/auth/verificationStorage";
import { requestMobileAuth } from "@/common/auth/mobileAuthBridge";

type LoginConversionFn = (method: string) => Promise<void>;

type AuthActionsDependencies = {
  setIsGoogleLoading: React.Dispatch<React.SetStateAction<boolean>>;
  loginConversion: LoginConversionFn;
  signupConversion?: (credential: UserCredential) => Promise<void>;
  onLogout?: () => void;
};

function trackAuthSubmit(method: string, action: "signup" | "login") {
  try {
    capturePostHog("auth_submit", { method, action });
  } catch { /* Analytics failures must not block authentication. */ }
}

function trackAuthError(method: string, action: "signup" | "login", error: unknown) {
  const errorCode = (error as { code?: string } | null)?.code ?? "unknown";
  try {
    capturePostHog("auth_error", { method, action, error_code: errorCode });
  } catch { /* Analytics failures must not block authentication. */ }
}

export function createAuthActions({
  setIsGoogleLoading,
  loginConversion,
  signupConversion,
  onLogout,
}: AuthActionsDependencies) {
  return {
    login: () => {},
    createUserWithEmailAndPassword: async (email: string, password: string) => {
      trackAuthSubmit("email", "signup");
      try {
        const credential = await createUserWithEmailAndPassword(authApp, email, password);
        await signupConversion?.(credential);
        return credential;
      } catch (error) {
        trackAuthError("email", "signup", error);
        return handle_firebase_error(error);
      }
    },
    signInWithEmailAndPassword: async (email: string, password: string) => {
      trackAuthSubmit("email", "login");
      try {
        return await signInWithEmailAndPassword(authApp, email, password).then(
          async function onSuccess(credential) {
            await signupConversion?.(credential);
            loginConversion("email");
          }
        );
      } catch (error) {
        if (error.code === "auth/user-not-found") {
          trackAuthSubmit("email", "signup");
          try {
            const credential = await createUserWithEmailAndPassword(authApp, email, password);
            await signupConversion?.(credential);
            return credential;
          } catch (innerError) {
            trackAuthError("email", "signup", innerError);
            return handle_firebase_error(innerError);
          }
        } else {
          trackAuthError("email", "login", error);
          return handle_firebase_error(error);
        }
      }
    },
    sendEmailVerification: async () => {
      if (!authApp || !authApp.currentUser) return;
      try {
        return await sendEmailVerification(authApp.currentUser);
      } catch (error) {
        return handle_firebase_error(error);
      }
    },
    sendPasswordResetEmail: requestPasswordReset,
    googleLogin: async () => {
      if (!authApp) return;
      setIsGoogleLoading(true);
      trackAuthSubmit("google", "login");
      const provider = new GoogleAuthProvider();
      provider.addScope("email");
      try {
        return await signInWithPopup(authApp, provider).then(
          async function onSuccess(credential) {
            await signupConversion?.(credential);
            loginConversion("google");
            setIsGoogleLoading(false);
          }
        );
      } catch (error) {
        if ((error as { code?: string })?.code === "auth/popup-blocked") {
          trackAuthError("google", "login", error);
          setIsGoogleLoading(false);
          markGoogleRedirectPending();
          try {
            return await signInWithRedirect(authApp, provider);
          } catch (redirectError) {
            clearGoogleRedirectPending();
            trackAuthError("google", "login", redirectError);
            toast.error("Google sign-in failed. Please try again.", { duration: 8000 });
            return { error: "Google sign-in failed. Please try again." };
          }
        }
        trackAuthError("google", "login", error);
        setIsGoogleLoading(false);
        return handle_firebase_error(error);
      }
    },
    getGoogleRedirectResult: async () => {
      try {
        const credential = await getRedirectResult(authApp);
        if (credential) {
          clearGoogleRedirectPending();
          await signupConversion?.(credential);
          loginConversion("google");
        } else if (hasGoogleRedirectPending()) {
          clearGoogleRedirectPending();
          toast.error("Google sign-in failed. Please try again.", { duration: 8000 });
        }
      } catch (error) {
        clearGoogleRedirectPending();
        trackAuthError("google", "login", error);
        toast.error("Google sign-in failed. Please try again.", { duration: 8000 });
      }
    },
    loginwithCustomToken: async (token) => {
      if (!authApp) return;
      trackAuthSubmit("custom token", "login");
      try {
        return await signInWithCustomToken(authApp, token).then(
          async function onSuccess(credential) {
            await signupConversion?.(credential);
            loginConversion("custom token");
          }
        );
      } catch (error) {
        trackAuthError("custom token", "login", error);
        return handle_firebase_error(error);
      }
    },
    getJWT: async () => await authApp?.currentUser?.getIdToken(),
    logout: async () => {
      onLogout?.();
      await authApp?.signOut();
      await requestMobileAuth("logout");
    },
    getIdToken: async (force = false) => {
      if (!authApp || !authApp.currentUser) return;
      if (force) await authApp.currentUser.reload();
      return await getIdToken(authApp.currentUser, force);
    },
  };
}

export function useAuthActions({
  setIsGoogleLoading,
}: {
  setIsGoogleLoading: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const signupConversion = useCallback(
    (credential: UserCredential) => trackSignupConversion(credential),
    []
  );

  const loginConversion = useCallback(
    async (method: string) => {
      capturePostHog("login", {
        method,
      });
    },
    []
  );

  const onLogout = useCallback(() => {
    resetPostHog();
  }, []);

  return useMemo(
    () =>
      createAuthActions({
        setIsGoogleLoading,
        loginConversion,
        signupConversion,
        onLogout,
      }),
    [loginConversion, signupConversion, onLogout, setIsGoogleLoading]
  );
}

