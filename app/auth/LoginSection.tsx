"use client";
import dynamic from "next/dynamic";
const EmailLogin = dynamic(() => import("./EmailLogin"));
import { useSearchParams } from "next/navigation";
import { useAuth } from "../../contexts/AuthContext";
import { useEffect, useState } from "react";
import EmailVerificationForm from "./EmailVerificationForm";
import { hasSignupVerificationMarker, markSignupVerification } from "../../common/auth/verificationStorage";

export default function LoginSection() {
  const searchParams = useSearchParams();
  const { user, googleLogin, isGoogleLoading, isLoading, authStatusError } = useAuth();
  const [sawSignupPendingUid, setSawSignupPendingUid] = useState<string | null>(null);
  const [prevUid, setPrevUid] = useState<string | null>(null);
  const currentUid = user?.uid ?? null;
  const hasSignupMarker = currentUid !== null && hasSignupVerificationMarker(currentUid);
  if (currentUid !== prevUid) {
    setPrevUid(currentUid);
    if (!user?.signupPending && sawSignupPendingUid !== null && sawSignupPendingUid !== currentUid) {
      setSawSignupPendingUid(null);
    }
  }
  if (user?.signupPending && currentUid && sawSignupPendingUid !== currentUid) {
    setSawSignupPendingUid(currentUid);
    markSignupVerification(currentUid);
  }
  const showVerification = !!user && (!!user.signupPending || sawSignupPendingUid === currentUid || hasSignupMarker);

  useEffect(() => {
    if (!isLoading && user && user.uid && !showVerification) {
      window.location.href =
        window.location.origin + (searchParams?.get("redirect") || "/");
    }
  }, [user, searchParams, isLoading, showVerification]);
  if (showVerification) {
    return (
      <div className="max-w-md w-full mx-auto text-forest">
        <EmailVerificationForm key={user.uid} />
      </div>
    );
  }
  return (
    <div className="max-w-md w-full mx-auto">
      {authStatusError && <p>Unable to check your account. Please reload and try again.</p>}
      <EmailLogin />

      <div className="flex items-center justify-between w-full my-6">
        <div className="h-[1px] bg-gray-300 w-full" />
        <div className="text-gray-400 px-4 whitespace-nowrap">
          or continue with
        </div>
        <div className="h-[1px] bg-gray-300 w-full" />
      </div>

      <button
        className="flex items-center bg-white border p-2 rounded-full
       min-w-[150px] w-full justify-center hover:border-gray-400 transition-all duration-300 ease-in-out hover:cursor-pointer"
        onClick={() => {
          googleLogin();
        }}
      >
        <div className="h-6 w-6 mx-2">
          <svg
            version="1.1"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 48 48"
          >
            <g>
              <path
                fill="#EA4335"
                d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
              ></path>
              <path
                fill="#4285F4"
                d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
              ></path>
              <path
                fill="#FBBC05"
                d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
              ></path>
              <path
                fill="#34A853"
                d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
              ></path>
              <path fill="none" d="M0 0h48v48H0z"></path>
            </g>
          </svg>
        </div>
        {isGoogleLoading ? (
          <div className="font-medium text-black animate-pulse">
            Authentication in progress...
          </div>
        ) : (
          <div className="font-semibold text-black">Continue with Google</div>
        )}
      </button>
    </div>
  );
}
