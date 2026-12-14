import { addDoc, collection, doc, updateDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';

export type ShareExpiry = '1h' | '24h' | '7d';

export function expiryMs(expiry: ShareExpiry): number {
  return expiry === '1h' ? 3_600_000 : expiry === '24h' ? 86_400_000 : 7 * 86_400_000;
}

export function shareLink(token: string): string {
  return `https://docunest.app/s/${token}`;
}

/** Create an expiring share. In MVP the link is a deep link; the recipient flow is in app/share/[token].tsx. */
export async function createShare(vaultId: string, documentId: string, createdBy: string, expiry: ShareExpiry): Promise<string> {
  const token = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  if (!isFirebaseConfigured || !db) return token;
  await addDoc(collection(db, 'vaults', vaultId, 'shares'), {
    id: token, vaultId, documentId, createdBy,
    expiresAt: Date.now() + expiryMs(expiry), revoked: false, viewCount: 0, createdAt: Date.now(),
  });
  return token;
}

export async function revokeShare(vaultId: string, shareDocId: string): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  await updateDoc(doc(db, 'vaults', vaultId, 'shares', shareDocId), { revoked: true });
}
