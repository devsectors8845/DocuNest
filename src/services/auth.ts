import {
  createUserWithEmailAndPassword,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";

import { auth } from "./firebase";

export const EMAIL_NOT_VERIFIED = "auth/email-not-verified";

export async function signUp(name: string, email: string, password: string) {
  const credential = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password,
  );

  // Keep account creation usable even if the optional profile name update fails.
  try {
    await updateProfile(credential.user, { displayName: name.trim() });
  } catch {
    // A profile name is helpful but must not prevent the verification email.
  }

  try {
    await sendEmailVerification(credential.user);
  } finally {
    // Firebase signs a new user in immediately. Sign out until the email is
    // verified so an unverified account cannot enter the app.
    await signOut(auth);
  }
}

export async function signIn(email: string, password: string) {
  const credential = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password,
  );

  await reload(credential.user);
  if (!credential.user.emailVerified) {
    try {
      await sendEmailVerification(credential.user);
    } finally {
      await signOut(auth);
    }

    const error = new Error(EMAIL_NOT_VERIFIED) as Error & { code: string };
    error.code = EMAIL_NOT_VERIFIED;
    throw error;
  }

  return credential.user;
}

export async function resetPassword(email: string) {
  return sendPasswordResetEmail(auth, email.trim());
}

export async function logOut() {
  return signOut(auth);
}

export function getAuthErrorMessage(error: unknown) {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String(error.code)
      : "";

  switch (code) {
    case EMAIL_NOT_VERIFIED:
      return "Your email is not verified yet. We sent another verification link. Open it, then sign in again.";
    case "auth/email-already-in-use":
      return "An account already exists for this email. Try signing in instead.";
    case "auth/invalid-email":
      return "Enter a valid email address and try again.";
    case "auth/weak-password":
      return "Choose a stronger password with at least 8 characters.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "The email or password is incorrect. Check them and try again.";
    case "auth/too-many-requests":
      return "Too many attempts. Wait a little while and try again.";
    case "auth/network-request-failed":
      return "Could not connect. Check your internet connection and try again.";
    case "auth/operation-not-allowed":
      return "Email and password sign-in is not enabled for this Firebase project.";
    default:
      return "Authentication could not be completed. Please try again.";
  }
}
