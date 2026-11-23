// Observes Firebase identity after the optional native session handoff.
// Owns authentication loading state and token-change subscriptions.
// Does not exchange credentials or implement application account setup.
"use client";

import { useEffect, useState } from "react";
import { authApp } from "./firebase";
import { AuthUser } from "./types";
import { initializeMobileAuth } from "@/common/auth/initializeMobileAuth";
import signupStatus from "@/common/auth/signupStatus";

export function useAuthState() {
  const [user, setUser] = useState<AuthUser>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [authStatusError, setAuthStatusError] = useState(false);

  useEffect(() => {
    let active = true;
    let generation = 0;
    let reloadedUid: string | undefined;
    let unsubscribe = () => {};
    initializeMobileAuth(authApp).then(() => {
      if (!active) return;
      unsubscribe = authApp.onIdTokenChanged(async (currentUser) => {
        const current = ++generation;
        setIsLoading(true);
        if (currentUser && currentUser.email) {
          try {
            if (!currentUser.emailVerified && reloadedUid !== currentUser.uid) {
              reloadedUid = currentUser.uid;
              await currentUser.reload();
              if (currentUser.emailVerified) await currentUser.getIdToken(true);
              if (!active || generation !== current) return;
            }
            const signupPending = !currentUser.emailVerified && await signupStatus(currentUser);
            if (!active || generation !== current) return;
            setAuthStatusError(false);
            setUser({ uid: currentUser.uid, email: currentUser.email, emailVerified: currentUser.emailVerified, signupPending });
          } catch {
            if (!active || generation !== current) return;
            setAuthStatusError(true);
            setUser(null);
          }
        } else {
          reloadedUid = undefined;
          setAuthStatusError(false);
          setUser(null);
        }
        setIsLoading(false);
      });
    }).catch(() => {
      if (!active) return;
      setUser(null);
      setIsLoading(false);
    });
    return () => { active = false; unsubscribe(); };
  }, []);

  return { user, isLoading, isGoogleLoading, setIsGoogleLoading, authStatusError };
}
