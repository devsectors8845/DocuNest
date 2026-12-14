import { initializeApp, getApps } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { firebaseConfig } from '../src/services/firebaseConfig';
import { ensureUserDoc, ensureLiveVault } from '../src/services/vaults';
import { listDocuments } from '../src/services/documents';

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

beforeAll(() => {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
});

describe('auth + vault flow (emulator)', () => {
  it('signs up, creates user doc and vault, lists docs', async () => {
    const { createUserWithEmailAndPassword } = await import('firebase/auth');
    const cred = await createUserWithEmailAndPassword(auth, `t${Date.now()}@test.com`, 'password123');
    const uid = cred.user.uid;
    await ensureUserDoc(uid, 'Test User');
    const vault = await ensureLiveVault(uid);
    expect(vault.id).toBeTruthy();
    expect(vault.ownerId).toBe(uid);
    const docs = await listDocuments(vault.id);
    expect(Array.isArray(docs)).toBe(true);
    expect(docs.length).toBe(0);
  });

  it('queries vaults by membership without permission error', async () => {
    const { collection, query, where, getDocs } = await import('firebase/firestore');
    const snap = await getDocs(query(collection(db, 'vaults'), where('memberIds', 'array-contains', (auth as any).currentUser.uid)));
    expect(snap.size).toBeGreaterThanOrEqual(1);
  });

  it('writes and reads a document in a vault subcollection', async () => {
    const { collection, addDoc, getDocs, doc, getDoc } = await import('firebase/firestore');
    const uid = (auth as any).currentUser.uid;
    // find the vault
    const { query, where } = await import('firebase/firestore');
    const vsnap2 = await getDocs(query(collection(db, 'vaults'), where('memberIds', 'array-contains', uid)));
    const vaultId = vsnap2.docs[0].id;
    const ref = await addDoc(collection(db, 'vaults', vaultId, 'documents'), {
      vaultId, ownerId: uid, title: 'Test Doc', docType: 'other', category: 'other',
      fileURL: '', mimeType: 'image/jpeg', ocrText: '', expiryDate: null, expiryStatus: 'none',
      docNumber: null, holderName: null, confidence: 0, tags: [], notes: '', isFavourite: false,
      createdAt: Date.now(), updatedAt: Date.now(),
    });
    const got = await getDoc(doc(db, 'vaults', vaultId, 'documents', ref.id));
    expect(got.exists()).toBe(true);
    expect(got.data().title).toBe('Test Doc');
  });
});

describe('signup with full name (emulator)', () => {
  it('saves displayName to Firestore user doc', async () => {
    const { signUpWithEmail } = await import('../src/services/auth');
    const unique = Date.now();
    const { user, vault } = await signUpWithEmail(`name${unique}@test.com`, 'password123', 'Ali Khan');
    expect(user.displayName).toBe('Ali Khan');
    const { doc, getDoc } = await import('firebase/firestore');
    const { db } = await import('../src/services/firebase');
    const snap = await getDoc(doc(db!, 'users', user.uid));
    expect(snap.exists()).toBe(true);
    expect(snap.data().displayName).toBe('Ali Khan');
    expect(vault.ownerId).toBe(user.uid);
  });
});
