// Guides pending signups and existing users through Firebase email verification.
// Owns email delivery feedback and fresh status checks; does not verify links itself.
"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useApolloClient, useLazyQuery } from "@apollo/client/react";
import { useAuth } from "../../../contexts/AuthContext";
import ME from "../../../graphql/ops/auth/queries/ME";
import { sendVerificationEmail, verifyEmailCode } from "@/common/auth/emailVerification";
import type { MeQuery } from "@/types/interfaces/metamodel";
import Image from "next/image";
import { TbArrowLeft, TbMail } from "react-icons/tb";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function VerifyEmail() {
  const { isLoading, user, getIdToken, logout, authStatusError } = useAuth();
  const client = useApolloClient();
  const router = useRouter();
  const attempted = useRef(false);
  const checkingRef = useRef(false);
  const completedRef = useRef(false);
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
    if (checkingRef.current || completedRef.current) return;
    checkingRef.current = true;
    setChecking(true);
    setError(null);
    try {
      await getIdToken(true);
      const result = await fetchUser();
      if (!result.data?.me?.email_verified) {
        setError("Your email isn't verified yet. Open the link in your inbox, then try again.");
        return;
      }
      const key = `verification-redirect:${user.uid}`;
      const destination = new URLSearchParams(window.location.search).get("redirect") || sessionStorage.getItem(key);
      sessionStorage.removeItem(key);
      completedRef.current = true;
      window.location.href = destination?.startsWith("/") && !destination.startsWith("//") && !destination.includes("\\")
        ? destination : "/app";
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to check verification. Please try again.");
    } finally {
      checkingRef.current = false;
      setChecking(false);
    }
  }, [fetchUser, getIdToken, user?.uid]);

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
    if (!isLoading && !user && !authStatusError) router.replace("/auth");
  }, [isLoading, user, authStatusError, router]);

  useEffect(() => {
    const destination = new URLSearchParams(window.location.search).get("redirect");
    if (user?.uid && destination?.startsWith("/") && !destination.startsWith("//") && !destination.includes("\\")) {
      sessionStorage.setItem(`verification-redirect:${user.uid}`, destination);
    }
  }, [user?.uid]);

  useEffect(() => {
    if (user?.signupPending && !attempted.current) {
      attempted.current = true;
      void send();
    }
  }, [user?.signupPending, send]);

  useEffect(() => {
    if (user?.emailVerified) void check();
  }, [user?.emailVerified, check]);

  if (authStatusError) return <main>Unable to check your account. Please reload and try again.</main>;
  if (isLoading || !user) return <main>Loading verification details...</main>;

  return (
    <main className="flex min-h-dvh items-center justify-center bg-cream px-5 py-6 text-forest">
      <div className="w-full max-w-md">
        <Link href="/" className="mx-auto mb-5 flex w-fit items-center justify-center rounded-lg px-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary" aria-label="Cipherwill home">
          <Image src="/image/black-logo.svg" alt="" width={146} height={20} className="h-auto w-[146px]" priority />
        </Link>
        <section className="rounded-2xl border border-forest/10 bg-parchment p-6 sm:p-8" aria-labelledby="verify-title">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <TbMail size={23} aria-hidden="true" />
            </div>
            <h1 id="verify-title" className="font-playfair text-3xl leading-tight sm:text-4xl">
              {emailSent ? "Check your inbox." : "Verify your email."}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-forest/70" aria-live="polite">
              {emailSent ? "We sent a link and code to" : "Use a link or code to verify"}{" "}
              <span className="break-all font-semibold text-forest">{user.email}</span>.
            </p>
            {emailSent && <p className="mt-2 text-sm text-forest/60">Enter the code or open the link. Check spam if needed.</p>}
            {error && <p role="alert" className="mt-4 rounded-xl border border-error/20 bg-error/5 px-4 py-3 text-sm text-error">{error}</p>}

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

            <div className="mt-5 flex gap-2">
              <button type="button" disabled={sending} onClick={send}
                className={`min-h-11 min-w-0 flex-1 rounded-xl px-3 py-2 text-sm font-semibold transition duration-200 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 ${emailSent ? "border border-forest/20 text-forest hover:bg-forest/5" : "bg-primary-800 text-white hover:bg-primary-700"}`}>
                {sending ? "Sending..." : emailSent ? "Resend email" : "Send email"}
              </button>
              <button type="button" aria-label="I have verified my email" disabled={checking} onClick={check}
                className={`min-h-11 min-w-0 flex-1 rounded-xl px-3 py-2 text-sm font-semibold transition duration-200 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 ${emailSent ? "bg-primary-800 text-white hover:bg-primary-700" : "border border-forest/20 text-forest hover:bg-forest/5"}`}>
                {checking ? "Checking..." : "I’ve verified"}
              </button>
            </div>

            <div className="mt-5 flex items-center justify-between gap-4 border-t border-forest/10 pt-4 text-sm font-semibold text-forest/60">
              {!user.signupPending ? <Link href="/app" className="inline-flex items-center gap-1.5 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"><TbArrowLeft size={16} aria-hidden="true" /> Back to app</Link> : <span />}
              <button type="button" onClick={logout} className="rounded text-primary hover:text-primary-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">Sign out</button>
            </div>
        </section>
      </div>
    </main>
  );
}
