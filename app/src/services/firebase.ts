import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, initializeAuth, type Auth } from 'firebase/auth';
// @ts-ignore - getReactNativePersistence is exported by the React Native bundle of firebase/auth
import { getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { firebaseConfig, isFirebaseConfigured } from './firebaseConfig';

// Firebase JS SDK (web) — works in Expo Go, no native config needed for Auth/Firestore.
// @react-native-firebase would need a dev build; the JS SDK is the simple + free path for MVP.
let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
/** Exact init error, if initializeApp threw (e.g. bad apiKey). Shown in Settings, never hidden. */
export let firebaseInitError: string | null = null;

if (isFirebaseConfigured) {
  try {
    app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    try {
      auth = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
    } catch {
      auth = getAuth(app);
    }
    db = getFirestore(app);
  } catch (e) {
    firebaseInitError = e instanceof Error ? e.message : String(e);
    // eslint-disable-next-line no-console
    console.error('[DocuNest] Firebase init failed:', firebaseInitError);
  }
} else {
  // Demo mode: app runs with local sample data until keys are added.
  // See app/FIREBASE_SETUP.md. No crash — services check `db`/`auth` before calling Firebase.
  // eslint-disable-next-line no-console
  console.warn('[DocuNest] Firebase not configured — running in demo mode. Add keys in src/services/firebaseConfig.ts');
}

export { app, auth, db, isFirebaseConfigured };
