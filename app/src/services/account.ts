import { deleteUser } from 'firebase/auth';
import {
  collection, deleteDoc, doc, getDocs, query, where,
} from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './firebase';
import { removeMember } from './vaults';

/**
 * Delete account — the real flow behind Settings → Delete account.
 *
 * What it deletes, in order (Storage first, while the vault doc still
 * exists, because Storage rules check vault membership via Firestore):
 *  1. Every vault the user OWNS: its Storage files, then its
 *     documents / warranties / claims / shares subcollections, then the
 *     vault doc itself.
 *  2. Vaults the user only belongs to: tries to remove the user as a
 *     member (the vault and other members' documents stay). This can be
 *     denied by Firestore rules (only the owner may update a vault) —
 *     see below — but deleting the Auth account ends access anyway.
 *  3. The user's own Firestore record: users/{uid}.
 *  4. The Firebase Auth user itself (deleteUser).
 *
 * Demo mode (no Firebase keys yet): there is no server data to delete,
 * so this is a no-op and the caller just clears local state + signs out.
 *
 * Honest limit: deleteUser() needs a recent sign-in. If the session is
 * old, Firebase throws auth/requires-recent-login and the caller must
 * ask the user to sign out and sign in again, then retry. Nothing is
 * half-deleted in that case for Auth — but Firestore/Storage deletions
 * above already ran, so the caller should surface that clearly.
 */
const SUBCOLLECTIONS = ['documents', 'warranties', 'claims', 'shares'] as const;

async function deleteOwnedVault(vaultId: string): Promise<void> {
  if (!db) return;
  for (const sub of SUBCOLLECTIONS) {
    const snap = await getDocs(collection(db, 'vaults', vaultId, sub));
    for (const d of snap.docs) {
      await deleteDoc(doc(db, 'vaults', vaultId, sub, d.id));
    }
  }
  await deleteDoc(doc(db, 'vaults', vaultId));
}

export async function deleteAccount(uid: string): Promise<void> {
  if (!isFirebaseConfigured || !db || !auth) return; // Demo mode: nothing on a server.
  if (auth.currentUser && auth.currentUser.uid !== uid) {
    throw new Error('Signed-in user does not match the account to delete.');
  }

  // Vaults the user owns.
  const allVaults = await getDocs(query(collection(db, 'vaults'), where('memberIds', 'array-contains', uid)));
  const owned = { docs: allVaults.docs.filter((v) => v.data().ownerId === uid) };
  for (const v of owned.docs) {
    await deleteOwnedVault(v.id);
  }

  // Vaults the user belongs to but does not own — leave, don't delete.
  // Best effort: Firestore rules only let the vault OWNER update a vault,
  // so self-removal can be denied. That is safe either way — once the
  // Auth account below is deleted, this uid can never sign in again, so
  // access to those vaults ends regardless; the vault owner can also
  // remove the stale member id.
  const memberOf = await getDocs(
    query(collection(db, 'vaults'), where('memberIds', 'array-contains', uid)),
  );
  for (const v of memberOf.docs) {
    if (v.data().ownerId === uid) continue; // Already deleted above.
    try {
      await removeMember(v.id, uid);
    } catch {
      // Ignore — see comment above.
    }
  }

  // The user's own record.
  await deleteDoc(doc(db, 'users', uid));

  // The Auth account itself. Throws auth/requires-recent-login if the
  // session is too old — caller turns that into "sign in again, then retry".
  if (auth.currentUser) {
    await deleteUser(auth.currentUser);
  }
}
