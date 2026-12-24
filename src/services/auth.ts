import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

import { auth } from "./firebase";
import { db } from "./firestore";

type UsageType = "Personal" | "Family" | "Office";
type PlanType = "Single" | "Family";

export async function signUp(
  name: string,
  email: string,
  password: string,
  usageType: UsageType,
  planType: PlanType,
) {
  const credential = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password,
  );

  await updateProfile(credential.user, { displayName: name.trim() });
  await setDoc(doc(db, "users", credential.user.uid), {
    uid: credential.user.uid,
    name: name.trim(),
    email: email.trim(),
    usageType,
    planType,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return credential.user;
}

export async function signIn(email: string, password: string) {
  const credential = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password,
  );

  const profileRef = doc(db, "users", credential.user.uid);
  const profile = await getDoc(profileRef);
  if (!profile.exists()) {
    await setDoc(profileRef, {
      uid: credential.user.uid,
      name: credential.user.displayName ?? "",
      email: credential.user.email ?? email.trim(),
      usageType: "Personal",
      planType: "Single",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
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
    case "auth/invalid-api-key":
      return "The Firebase API key is missing or invalid. Check the app's Firebase environment settings.";
    case "permission-denied":
      return "Firestore blocked the user profile write. Create the database and publish the user-only rules provided for this app.";
    default:
      return "Authentication or profile setup failed. Check the Firebase project and Firestore security rules, then try again.";
  }
}
