import AsyncStorage from "@react-native-async-storage/async-storage";
import { initializeAuth } from "firebase/auth";
// Firebase exposes this only in its React Native entry point. TypeScript's
// public `firebase/auth` declarations describe the web entry point instead.
// @ts-expect-error React Native-only Firebase Auth export
import { getReactNativePersistence } from "@firebase/auth";

import { firebaseApp } from "./firebase-app";

export const auth = initializeAuth(firebaseApp, {
  persistence: getReactNativePersistence(AsyncStorage),
});
