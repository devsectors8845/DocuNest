import { addDoc, collection, doc, getDoc, getDocs, query, setDoc, updateDoc, where } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import type { Vault } from '../types';

export const DEMO_VAULT: Vault = {
  id: 'demo-vault', name: 'Ahmed Family Vault', type: 'family', ownerId: 'demo-user',
  members: { 'demo-user': 'owner' }, memberIds: ['demo-user'],
  inviteCode: 'NEST42', createdAt: Date.now(),
};

/** Placeholder vault used before a live vault is loaded — never shown with demo docs. */
export const EMPTY_VAULT: Vault = {
  id: '', name: 'My Vault', type: 'family', ownerId: '',
  members: {}, memberIds: [], inviteCode: '—', createdAt: Date.now(),
};

export function makeInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export async function createVault(ownerId: string, name: string, type: Vault['type']): Promise<string> {
  if (!isFirebaseConfigured || !db) return 'demo-vault';
  const ref = await addDoc(collection(db, 'vaults'), {
    name, type, ownerId, members: { [ownerId]: 'owner' }, memberIds: [ownerId],
    inviteCode: makeInviteCode(), createdAt: Date.now(), updatedAt: Date.now(),
  });
  return ref.id;
}

export async function getVault(vaultId: string): Promise<Vault | null> {
  if (!isFirebaseConfigured || !db) return vaultId === 'demo-vault' ? DEMO_VAULT : null;
  const snap = await getDoc(doc(db, 'vaults', vaultId));
  if (!snap.exists()) return null;
  const d = snap.data();
  return { id: snap.id, name: d.name, type: d.type, ownerId: d.ownerId, members: d.members, memberIds: d.memberIds, inviteCode: d.inviteCode, createdAt: d.createdAt };
}

export async function joinVault(vaultId: string, uid: string): Promise<void> {  if (!isFirebaseConfigured || !db) return;
  const vault = await getVault(vaultId);
  if (!vault) throw new Error('Vault not found');
  await updateDoc(doc(db, 'vaults', vaultId), {
    [`members.${uid}`]: 'member',
    memberIds: [...new Set([...vault.memberIds, uid])],
  });
}

export async function removeMember(vaultId: string, uid: string): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  const vault = await getVault(vaultId);
  if (!vault) return;
  const members = { ...vault.members };
  delete members[uid];
  await updateDoc(doc(db, 'vaults', vaultId), { members, memberIds: vault.memberIds.filter((m) => m !== uid) });
}

/** Create users/{uid} if missing (merge, never overwrites). Throws the exact Firebase error. */
export async function ensureUserDoc(uid: string, displayName: string): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  await setDoc(doc(db, 'users', uid), { displayName, plan: 'family', language: 'roman-ur', updatedAt: Date.now() }, { merge: true });
}

/**
 * Live-mode vault: load the vault this UID owns, or create one.
 * Returns the real Firestore vault — never the demo vault.
 * Throws the exact Firebase error (e.g. permission-denied) to the caller.
 */
export async function ensureLiveVault(uid: string): Promise<Vault> {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase is not configured — add your keys in src/services/firebaseConfig.ts');
  const owned = await getDocs(query(collection(db, 'vaults'), where('memberIds', 'array-contains', uid)));
  const ownedDocs = owned.docs.filter((v) => v.data().ownerId === uid);
  if (ownedDocs.length) {
    const v = ownedDocs[0];
    const d = v.data();
    return { id: v.id, name: d.name, type: d.type, ownerId: d.ownerId, members: d.members, memberIds: d.memberIds, inviteCode: d.inviteCode, createdAt: d.createdAt };
  }
  const id = await createVault(uid, 'My Family Vault', 'family');
  const created = await getVault(id);
  if (!created) throw new Error('Vault was created but could not be read back. Check Firestore rules.');
  return created;
}
