import { addDoc, collection, getDocs, query, updateDoc, doc, where } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import type { Warranty, Claim } from '../types';

/** Draft a warranty claim message in English + Urdu. No email is sent by the app — the user sends it via WhatsApp/email. */
export function draftClaimMessage(w: Warranty): string {
  const end = new Date(w.warrantyEnd).toLocaleDateString('en-GB');
  return `Hello ${w.shopName || 'Team'},\n\nI bought ${w.productName} (${w.brand}) on ${new Date(w.purchaseDate).toLocaleDateString('en-GB')}. The warranty is valid until ${end}.\n\nThe product has an issue and I would like to claim under warranty. Please advise the next steps. Receipt attached.\n\nThank you.\n\n---\nAssalam-o-Alaikum, main ne ${w.productName} khareeda tha. Warranty ${end} tak valid hai. Baraye meharbani claim ka tareeqa batayein. Receipt attached hai. Shukriya.`;
}

export async function createWarranty(vaultId: string, input: Omit<Warranty, 'id' | 'vaultId' | 'status'>): Promise<string> {
  if (!isFirebaseConfigured || !db) return `local-w-${Date.now()}`;
  const ref = await addDoc(collection(db, 'vaults', vaultId, 'warranties'), {
    ...input, vaultId, status: input.warrantyEnd - Date.now() <= 30 * 86_400_000 ? 'expiring' : 'active',
  });
  return ref.id;
}

export async function listWarranties(vaultId: string): Promise<Warranty[]> {
  if (!isFirebaseConfigured || !db) return [];
  const snap = await getDocs(query(collection(db, 'vaults', vaultId, 'warranties'), where('vaultId', '==', vaultId)));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Warranty, 'id'>) }));
}

export async function createClaim(vaultId: string, warranty: Warranty, channel: 'whatsapp' | 'email'): Promise<string> {
  const message = draftClaimMessage(warranty);
  if (!isFirebaseConfigured || !db) return `local-c-${Date.now()}`;
  const ref = await addDoc(collection(db, 'vaults', vaultId, 'claims'), {
    vaultId, warrantyId: warranty.id, title: `Claim — ${warranty.productName}`,
    message, channel, status: 'draft', sentAt: null, createdAt: Date.now(), updatedAt: Date.now(),
  });
  return ref.id;
}

export async function updateClaimStatus(vaultId: string, claimId: string, status: Claim['status']): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  await updateDoc(doc(db, 'vaults', vaultId, 'claims', claimId), { status, updatedAt: Date.now() });
}
