// Renders the email verification steps for pending signups and existing accounts.
// Owns sending the verification email, code entry, and completion checks; does not own page layout or auth state.
"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useApolloClient, useLazyQuery } from "@apollo/client/react";
import { useAuth } from "../../contexts/AuthContext";
import { authApp } from "../../contexts/AuthContext/firebase";
import ME from "../../graphql/ops/auth/queries/ME";
import { sendVerificationEmail, verifyEmailCode } from "@/common/auth/emailVerification";
import { clearSignupVerificationMarker, clearStoredVerificationRedirect, getStoredVerificationRedirect, storeVerificationRedirect } from "../../common/auth/verificationStorage";
import type { MeQuery } from "@/types/interfaces/metamodel";
import { TbArrowLeft, TbMail } from "react-icons/tb";
import Link from "next/link";

export default function EmailVerificationForm() {
  const { user, getIdToken, logout } = useAuth();
  const client = useApolloClient();
  const checkingRef = useRef(false);
  const completedRef = useRef(false);
  const cancelledRef = useRef(false);

  useEffect(() => {
    cancelledRef.current = false;
    return () => { cancelledRef.current = true; };
  }, []);
  const [emailSent, setEmailSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [sending, setSending] = useState(false);
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [fetchUser] = useLazyQuery<MeQuery>(ME, { fetchPolicy: "network-only" });

  const send = useCallback(async () => {
    setError(null);
    setSending(true);
    try {
      await sendVerificationEmail(client);
      setEmailSent(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to send verification email. Please try again.");
    } finally {
      setSending(false);
    }
  }, [client]);

  const check = useCallback(async () => {
    if (checkingRef.current || completedRef.current || !user) return;
    const expectedUid = user.uid;
    const isStale = () => cancelledRef.current || authApp.currentUser?.uid !== expectedUid;
    checkingRef.current = true;
    setChecking(true);
    setError(null);
    try {
      let verified = false;
      let lastError: unknown = null;
      for (let attempt = 0; attempt < 3 && !verified && !isStale(); attempt++) {
        if (attempt > 0) {
          await new Promise((resolve) => setTimeout(resolve, 1000));
          if (isStale()) break;
        }
        try {
          await getIdToken(true);
          if (isStale()) break;
          const result = await fetchUser();
          verified = result.data?.me?.email_verified === true;
          lastError = null;
        } catch (cause) {
          lastError = cause;
        }
      }
      if (isStale()) return;
      if (!verified) {
        if (lastError) throw lastError;
        setError("Your email isn't verified yet. Open the link in your inbox, then try again.");
        return;
      }
      const destination = new URLSearchParams(window.location.search).get("redirect") || getStoredVerificationRedirect(user.uid);
      clearStoredVerificationRedirect(user.uid);
      clearSignupVerificationMarker(user.uid);
      completedRef.current = true;
      window.location.href = destination?.startsWith("/") && !destination.startsWith("//") && !destination.includes("\\")
        ? destination : "/app";
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to check verification. Please try again.");
    } finally {
      checkingRef.current = false;
      setChecking(false);
    }
  }, [fetchUser, getIdToken, user]);

  const submitCode = useCallback(async () => {
    if (checking || verifying || code.length !== 6) return;
    setVerifying(true);
    setError(null);
    try {
      await verifyEmailCode(client, code);
      await check();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to verify the code. Please try again.");
    } finally {
      setVerifying(false);
    }
  }, [checking, client, code, check, verifying]);

  useEffect(() => {
    const destination = new URLSearchParams(window.location.search).get("redirect");
    if (user?.uid && destination?.startsWith("/") && !destination.startsWith("//") && !destination.includes("\\")) {
      storeVerificationRedirect(user.uid, destination);
    }
  }, [user?.uid]);

  useEffect(() => {
    if (user?.emailVerified) void check();
  }, [user?.emailVerified, check]);

  if (!user) return null;

  return (
    <section aria-labelledby="verify-title">
      <div className="mt-6 mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <TbMail size={23} aria-hidden="true" />
      </div>
      <h1 id="verify-title" className="font-playfair text-2xl leading-tight sm:text-3xl">
        {emailSent ? "Check your inbox." : "Verify your email."}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-forest/70" aria-live="polite">
        {emailSent ? "We sent a link and code to" : "We'll send a link and code to"}{" "}
        <span className="break-all font-semibold text-forest">{user.email}</span>.
      </p>
      {emailSent && <p className="mt-2 text-sm text-forest/60">Enter the code or open the link. Check spam if needed.</p>}
      {error && <p role="alert" className="mt-4 rounded-xl border border-error/20 bg-error/5 px-4 py-3 text-sm text-error">{error}</p>}

      {emailSent && (
        <form className="mt-5" onSubmit={(event) => { event.preventDefault(); void submitCode(); }}>
          <label htmlFor="verification-code" className="text-sm font-semibold">Verification code</label>
          <div className="mt-2 flex gap-2">
            <input id="verification-code" type="text" inputMode="numeric" autoComplete="one-time-code"
              value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="6-digit code" maxLength={6} className="min-h-11 min-w-0 flex-1 rounded-xl border border-forest/20 bg-cream px-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" />
            <button type="submit" disabled={verifying || checking || code.length !== 6}
              className="min-h-11 rounded-xl bg-primary-800 px-5 text-sm font-semibold text-white hover:bg-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50">
              {verifying ? "Verifying..." : "Verify code"}
            </button>
          </div>
        </form>
      )}

      <div className="mt-5 flex gap-2">
        <button type="button" disabled={sending} onClick={send}
          className={`min-h-11 min-w-0 flex-1 rounded-xl px-3 py-2 text-sm font-semibold transition duration-200 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 ${emailSent ? "border border-forest/20 text-forest hover:bg-forest/5" : "bg-primary-800 text-white hover:bg-primary-700"}`}>
          {sending ? "Sending..." : emailSent ? "Resend email" : "Send Email"}
        </button>
        {emailSent && (
          <button type="button" aria-label="I have verified my email" disabled={checking} onClick={check}
            className="min-h-11 min-w-0 flex-1 rounded-xl bg-primary-800 px-3 py-2 text-sm font-semibold text-white transition duration-200 hover:bg-primary-700 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50">
            {checking ? "Checking..." : "I’ve verified"}
          </button>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-4 border-t border-forest/10 pt-4 text-sm font-semibold text-forest/60">
        {!user.signupPending ? <Link href="/app" className="inline-flex items-center gap-1.5 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"><TbArrowLeft size={16} aria-hidden="true" /> Back to app</Link> : <span />}
        <button type="button" onClick={logout} className="rounded text-primary hover:text-primary-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">Sign out</button>
      </div>
    </section>
  );
}
