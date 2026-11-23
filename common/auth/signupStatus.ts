// Reads whether a Firebase identity is awaiting its first application account.
// Owns the authenticated status request, not account creation or navigation.
import type { User } from "firebase/auth";

export default async function signupStatus(user: User): Promise<boolean> {
  const token = await user.getIdToken();
  const response = await fetch(process.env.NEXT_PUBLIC_API_HOST!, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: token },
    body: JSON.stringify({ operationName: "SIGNUP_STATUS", query: "query SIGNUP_STATUS { signupPending }" }),
  });
  if (!response.ok) throw new Error("Unable to check your account. Please try again.");
  const result = await response.json();
  if (result.errors?.length || typeof result.data?.signupPending !== "boolean") {
    throw new Error("Unable to check your account. Please try again.");
  }
  return result.data.signupPending;
}
