// Live Firebase Auth for the MVP.
// Phone OTP with reCAPTCHA does not work cleanly in Expo Go, so live
// sign-in is ANONYMOUS Auth. The demo phone+verify flow is used ONLY
// when Firebase is not configured (see app/(auth)/login.tsx).
// Every failure surfaces the EXACT Firebase error — never a silent
// fallback to demo data while claiming live.
import { signInAnonymously, signOut, signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, type User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, firebaseInitError, isFirebaseConfigured } from './firebase';
import { firebaseConfig } from './firebaseConfig';
import { ensureLiveVault, ensureUserDoc } from './vaults';
import type { AppUser, Vault } from '../types';

export function firebaseErrorText(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

/** Sign in anonymously and load/create the user's real vault + user doc. */
export async function signInLive(displayName = 'Jahanzaib'): Promise<{ user: AppUser; vault: Vault }> {
  if (!isFirebaseConfigured) throw new Error('Firebase is not configured — add your keys in src/services/firebaseConfig.ts');
  if (firebaseInitError) throw new Error(`Firebase failed to initialise: ${firebaseInitError}`);
  if (!auth || !db) throw new Error('Firebase Auth/Firestore is not available. Check src/services/firebaseConfig.ts');
  let fbUser: User;
  try {
    const cred = await signInAnonymously(auth);
    fbUser = cred.user;
  } catch (e) {
    // Most common cause: Anonymous sign-in is OFF in Firebase Console >
    // Authentication > Sign-in method > Anonymous > Enable.
    throw new Error(`Anonymous sign-in failed: ${firebaseErrorText(e)} — enable Anonymous in Firebase Console > Authentication > Sign-in method.`);
  }
  await ensureUserDoc(fbUser.uid, displayName);
  const vault = await ensureLiveVault(fbUser.uid);
  return {
    user: {
      uid: fbUser.uid, displayName, phone: null, email: null, photoURL: null,
      language: 'roman-ur', defaultVaultId: vault.id, plan: 'family',
    },
    vault,
  };
}

export async function signUpWithEmail(email: string, password: string, displayName = 'Jahanzaib'): Promise<{ user: AppUser; vault: Vault }> {
  if (!isFirebaseConfigured) throw new Error('Firebase is not configured — add your keys in src/services/firebaseConfig.ts');
  if (firebaseInitError) throw new Error(`Firebase failed to initialise: ${firebaseInitError}`);
  if (!auth || !db) throw new Error('Firebase Auth/Firestore is not available. Check src/services/firebaseConfig.ts');
  let fbUser: User;
  try {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    fbUser = cred.user;
    if (displayName) {
      try { await updateProfile(fbUser, { displayName }); } catch { /* non-fatal */ }
    }
  } catch (e) {
    throw new Error(`Sign-up failed: ${firebaseErrorText(e)} — enable Email/Password in Firebase Console > Authentication > Sign-in method.`);
  }
  await ensureUserDoc(fbUser.uid, displayName);
  const vault = await ensureLiveVault(fbUser.uid);
  return {
    user: { uid: fbUser.uid, displayName, phone: null, email: fbUser.email, photoURL: fbUser.photoURL, language: 'roman-ur', defaultVaultId: vault.id, plan: 'family' },
    vault,
  };
}

export async function signInWithEmail(email: string, password: string): Promise<{ user: AppUser; vault: Vault }> {
  if (!isFirebaseConfigured) throw new Error('Firebase is not configured — add your keys in src/services/firebaseConfig.ts');
  if (firebaseInitError) throw new Error(`Firebase failed to initialise: ${firebaseInitError}`);
  if (!auth || !db) throw new Error('Firebase Auth/Firestore is not available. Check src/services/firebaseConfig.ts');
  let fbUser: User;
  try {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    fbUser = cred.user;
  } catch (e) {
    throw new Error(`Sign-in failed: ${firebaseErrorText(e)} — check your email/password or enable Email/Password in Firebase Console > Authentication > Sign-in method.`);
  }
  const displayName = fbUser.displayName || 'Jahanzaib';
  await ensureUserDoc(fbUser.uid, displayName);
  const vault = await ensureLiveVault(fbUser.uid);
  return {
    user: { uid: fbUser.uid, displayName, phone: null, email: fbUser.email, photoURL: fbUser.photoURL, language: 'roman-ur', defaultVaultId: vault.id, plan: 'family' },
    vault,
  };
}

export async function restoreLiveSession(): Promise<{ user: AppUser; vault: Vault } | null> {
  if (!isFirebaseConfigured || firebaseInitError || !auth || !db) return null;
  // Wait for Firebase Auth to restore the persisted session from AsyncStorage
  // before reading currentUser (it is null until the initial state resolves).
  try { await (auth as any).authStateReady(); } catch { /* ignore */ }
  if (!auth.currentUser) return null;
  const fbUser = auth.currentUser;
  const displayName = fbUser.displayName || 'Jahanzaib';
  try {
    await ensureUserDoc(fbUser.uid, displayName);
    const vault = await ensureLiveVault(fbUser.uid);
    return {
      user: { uid: fbUser.uid, displayName, phone: null, email: fbUser.email, photoURL: fbUser.photoURL, language: 'roman-ur', defaultVaultId: vault.id, plan: 'family' },
      vault,
    };
  } catch {
    return null;
  }
}

export async function signOutLive(): Promise<void> {
  if (auth?.currentUser) {
    try { await signOut(auth); } catch (e) { console.warn('[DocuNest] signOut failed:', firebaseErrorText(e)); }
  }
}

/**
 * Test Firebase connection (Settings button): writes a ping to
 * users/{uid} then reads the vault doc back. Returns a human result
 * string; on failure the EXACT Firebase error.
 */
export async function testFirebaseConnection(uid: string): Promise<string> {
  if (!isFirebaseConfigured) return 'Not configured — add your Firebase keys in src/services/firebaseConfig.ts first (see app/FIREBASE_SETUP.md).';
  if (firebaseInitError) return `Firebase init failed: ${firebaseInitError}`;
  if (!db) return 'Firestore is not available — Firebase failed to initialise.';
  try {
    await setDoc(doc(db, 'users', uid), { connectionTestAt: serverTimestamp() }, { merge: true });
    const vaults = await getDoc(doc(db, 'users', uid));
    if (!vaults.exists()) return 'Write succeeded but the user doc could not be read back. Check Firestore rules.';
    return `Connected ✓ Project: ${firebaseConfig.projectId} — write + read back OK (users/${uid.slice(0, 8)}…).`;
  } catch (e) {
    return `Connection failed: ${firebaseErrorText(e)}`;
  }
}
