// Guides pending signups and existing users through Firebase email verification.
// Owns page layout and account loading gates; does not run the verification steps itself.
"use client";
import { useEffect } from "react";
import { useAuth } from "../../../contexts/AuthContext";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "next/link";
import EmailVerificationForm from "../EmailVerificationForm";

export default function VerifyEmail() {
  const { isLoading, user, authStatusError } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user && !authStatusError) router.replace("/auth");
  }, [isLoading, user, authStatusError, router]);

  if (authStatusError) return <main>Unable to check your account. Please reload and try again.</main>;
  if (!user) return <main className="flex min-h-dvh items-center justify-center px-5 py-6 text-center">Loading verification details...</main>;

  return (
    <main className="flex min-h-dvh items-center justify-center bg-cream px-5 py-6 text-forest">
      <div className="w-full max-w-md">
        <Link href="/" className="mx-auto mb-5 flex w-fit items-center justify-center rounded-lg px-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary" aria-label="Cipherwill home">
          <Image src="/image/black-logo.svg" alt="" width={146} height={20} className="h-auto w-[146px]" priority />
        </Link>
        <div className="rounded-2xl border border-forest/10 bg-parchment p-6 sm:p-8">
          <EmailVerificationForm key={user.uid} />
        </div>
      </div>
    </main>
  );
}
