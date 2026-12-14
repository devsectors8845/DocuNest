import { create } from 'zustand';
import type { AppUser, DocuNestDocument, Vault } from '../types';
import { DEMO_VAULT } from '../services/vaults';
import { isFirebaseConfigured } from '../services/firebase';

export type AppMode = 'demo' | 'live';

interface AuthState {
  // No auto-login: first launch must show Onboarding, then Login.
  // The old build shipped a demo user here, so the app skipped straight
  // to Home and Onboarding/Login were unreachable. That is fixed here.
  user: AppUser | null;
  hasSeenOnboarding: boolean;
  /** 'live' only when Firebase is configured AND the user signed in via Firebase Auth. */
  mode: AppMode;
  firebaseError: string | null;
  setUser: (u: AppUser | null) => void;
  setMode: (m: AppMode) => void;
  setFirebaseError: (e: string | null) => void;
  setHasSeenOnboarding: (v: boolean) => void;
  logout: () => void;
}
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  hasSeenOnboarding: false,
  mode: 'demo',
  firebaseError: null,
  setUser: (user) => set({ user }),
  setMode: (mode) => set({ mode }),
  setFirebaseError: (firebaseError) => set({ firebaseError }),
  setHasSeenOnboarding: (hasSeenOnboarding) => set({ hasSeenOnboarding }),
  logout: () => set({ user: null, mode: 'demo', firebaseError: null }),
}));

interface VaultState {
  vault: Vault;
  setVault: (v: Vault) => void;
}
export const useVaultStore = create<VaultState>((set) => ({ vault: DEMO_VAULT, setVault: (vault) => set({ vault }) }));

interface DocsState {
  // Starts EMPTY on purpose. Demo data is loaded by Home only in demo
  // mode (listDocuments('demo-vault')); live mode loads Firestore only
  // and an empty vault shows the empty state — never DEMO_DOCS.
  docs: DocuNestDocument[];
  setDocs: (d: DocuNestDocument[]) => void;
  addDoc: (d: DocuNestDocument) => void;
}
export const useDocumentsStore = create<DocsState>((set) => ({
  docs: [],
  setDocs: (docs) => set({ docs }),
  addDoc: (d) => set((s) => ({ docs: [d, ...s.docs] })),
}));

export { isFirebaseConfigured };
