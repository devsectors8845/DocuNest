import {
  addDoc, collection, deleteDoc, doc, getDocs, orderBy, query, serverTimestamp,
  updateDoc, where, type DocumentData,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { uploadToCloudinary, isCloudinaryConfigured } from './cloudinary';
import type { DocuNestDocument } from '../types';
import { expiryStatusFor, maskDocNumber } from '../utils/docHelpers';
export { expiryStatusFor, maskDocNumber };

const toDoc = (id: string, d: DocumentData): DocuNestDocument => ({
  id,
  vaultId: d.vaultId,
  ownerId: d.ownerId,
  title: d.title,
  docType: d.docType,
  category: d.category,
  fileURL: d.fileURL,
  thumbURL: d.thumbURL ?? null,
  mimeType: d.mimeType,
  ocrText: d.ocrText ?? '',
  expiryDate: d.expiryDate?.toMillis?.() ?? d.expiryDate ?? null,
  expiryStatus: d.expiryStatus ?? 'none',
  docNumber: d.docNumber ?? null,
  holderName: d.holderName ?? null,
  confidence: d.confidence ?? 0,
  tags: d.tags ?? [],
  notes: d.notes ?? '',
  isFavourite: !!d.isFavourite,
  createdAt: d.createdAt?.toMillis?.() ?? Date.now(),
  updatedAt: d.updatedAt?.toMillis?.() ?? Date.now(),
});

/** Demo data used when Firebase is not configured — so the UI is testable on first run. */
export const DEMO_DOCS: DocuNestDocument[] = [
  {
    id: 'demo-passport', vaultId: 'demo-vault', ownerId: 'demo-user', title: 'Passport — Ahmed',
    docType: 'passport', category: 'travel', fileURL: '', thumbURL: null, mimeType: 'image/jpeg',
    ocrText: 'Passport Islamic Republic of Pakistan', expiryDate: Date.now() + 45 * 86_400_000,
    expiryStatus: 'expiring', docNumber: 'AB1234567', holderName: 'Ahmed Khan', confidence: 0.85,
    tags: ['travel'], notes: '', isFavourite: true, createdAt: Date.now(), updatedAt: Date.now(),
  },
  {
    id: 'demo-cnic', vaultId: 'demo-vault', ownerId: 'demo-user', title: 'CNIC — Ahmed',
    docType: 'cnic', category: 'identity', fileURL: '', thumbURL: null, mimeType: 'image/jpeg',
    ocrText: 'National Identity Card', expiryDate: Date.now() + 400 * 86_400_000,
    expiryStatus: 'ok', docNumber: '35202-1234567-1', holderName: 'Ahmed Khan', confidence: 0.9,
    tags: [], notes: '', isFavourite: false, createdAt: Date.now(), updatedAt: Date.now(),
  },
  {
    id: 'demo-token', vaultId: 'demo-vault', ownerId: 'demo-user', title: 'Car Token Tax 2026',
    docType: 'vehicle_token', category: 'vehicle', fileURL: '', thumbURL: null, mimeType: 'image/jpeg',
    ocrText: 'Motor Vehicle Token Tax', expiryDate: Date.now() + 12 * 86_400_000,
    expiryStatus: 'expiring', docNumber: null, holderName: null, confidence: 0.7,
    tags: ['car'], notes: '', isFavourite: false, createdAt: Date.now(), updatedAt: Date.now(),
  },
];

export async function listDocuments(vaultId: string): Promise<DocuNestDocument[]> {
  if (!isFirebaseConfigured || !db) return DEMO_DOCS.filter((d) => d.vaultId === vaultId || vaultId === 'demo-vault');
  // Live mode: the demo vault id must NEVER return demo docs. An empty
  // live vault returns [] and the UI shows the empty state.
  if (!vaultId || vaultId === 'demo-vault') return [];
  const q = query(collection(db, 'vaults', vaultId, 'documents'), orderBy('expiryDate', 'asc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => toDoc(d.id, d.data()));
}

export async function saveDocument(input: {
  vaultId: string; ownerId: string; title: string; docType: string; category: DocuNestDocument['category'];
  localUri: string; mimeType: string; ocrText: string; expiryDate: number | null;
  docNumber: string | null; holderName: string | null; confidence: number;
}): Promise<string> {
  const status = expiryStatusFor(input.expiryDate);
  if (!isFirebaseConfigured || !db) {
    // Demo mode: return a local id; the store keeps it in memory.
    return `local-${Date.now()}`;
  }
  // 1. Create Firestore metadata first (Storage rules need the vault to exist / membership).
  const refDoc = await addDoc(collection(db, 'vaults', input.vaultId, 'documents'), {
    vaultId: input.vaultId, ownerId: input.ownerId, title: input.title, docType: input.docType,
    category: input.category, fileURL: '', thumbURL: null, mimeType: input.mimeType,
    ocrText: input.ocrText, expiryDate: input.expiryDate, expiryStatus: status,
    docNumber: input.docNumber, holderName: input.holderName, confidence: input.confidence,
    tags: [], notes: '', isFavourite: false, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  });
  // 2. Upload file to Cloudinary (free) and store the secure URL.
  if (!isCloudinaryConfigured) {
    throw new Error('Cloudinary is not configured — add cloudName + uploadPreset in src/services/cloudinary.ts');
  }
  try {
    const url = await uploadToCloudinary(input.localUri);
    await updateDoc(doc(db, 'vaults', input.vaultId, 'documents', refDoc.id), { fileURL: url });
  } catch (e) {
    // Upload failed — metadata is kept, user can retry from Detail screen.
    // eslint-disable-next-line no-console
    console.warn('[DocuNest] Cloudinary upload failed, metadata saved:', e);
  }
  return refDoc.id;
}

export async function deleteDocument(vaultId: string, docId: string): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  // Cloudinary files are not deleted here (unsigned uploads have no delete
  // API); the Firestore record is removed. Add a signed Cloudinary delete
  // later if you need to purge the file too.
  await deleteDoc(doc(db, 'vaults', vaultId, 'documents', docId));
}

export async function searchDocuments(vaultId: string, q: string): Promise<DocuNestDocument[]> {
  const all = await listDocuments(vaultId);
  const needle = q.toLowerCase();
  return all.filter((d) =>
    d.title.toLowerCase().includes(needle) ||
    d.docType.toLowerCase().includes(needle) ||
    d.ocrText.toLowerCase().includes(needle) ||
    d.tags.some((t) => t.toLowerCase().includes(needle)),
  );
}

export async function expiringSoon(vaultId: string, days = 30): Promise<DocuNestDocument[]> {
  const all = await listDocuments(vaultId);
  const now = Date.now();
  return all.filter((d) => d.expiryDate && d.expiryDate - now <= days * 86_400_000 && d.expiryDate - now >= 0);
}

export async function listByCategory(vaultId: string, category: string): Promise<DocuNestDocument[]> {
  if (!isFirebaseConfigured || !db) return DEMO_DOCS.filter((d) => d.category === category);
  if (!vaultId || vaultId === 'demo-vault') return [];
  const q = query(collection(db, 'vaults', vaultId, 'documents'), where('category', '==', category));
  const snap = await getDocs(q);
  return snap.docs.map((d) => toDoc(d.id, d.data()));
}
