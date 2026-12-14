import Fuse from 'fuse.js';
import type { DocuNestDocument } from '../types';
import { listDocuments } from './documents';

/**
 * Ask Your Docs — local-first.
 * Answers come ONLY from the user's own vault (Firestore + Fuse.js).
 * Roman Urdu keywords are matched: passport, cnic, licence, token, warranty, etc.
 * Cloud AI (Gemini free tier) is opt-in only and is NOT called in MVP by default.
 */
export interface AskAnswer { text: string; docIds: string[]; }

const ROMAN_URDU_MAP: Record<string, string[]> = {
  passport: ['passport', 'pasport'],
  cnic: ['cnic', 'shanakhti', 'card'],
  licence: ['licence', 'license', 'driving'],
  token: ['token', 'car token', 'tax'],
  warranty: ['warranty', 'guarantee'],
  expiry: ['expire', 'expiry', 'kab', 'khatam', 'valid'],
};

export async function askDocs(vaultId: string, question: string): Promise<AskAnswer> {
  const docs = await listDocuments(vaultId);
  const q = question.toLowerCase();

  // Expiry question: "passport kab expire ho rahi hai?"
  const expiring = docs
    .filter((d) => d.expiryDate)
    .sort((a, b) => (a.expiryDate ?? 0) - (b.expiryDate ?? 0));

  // Fuzzy search over titles / OCR text
  const fuse = new Fuse(docs, { keys: ['title', 'docType', 'ocrText', 'tags'], threshold: 0.4 });
  const hits = fuse.search(q).map((r) => r.item);

  // Intent: list expiring soon
  if (q.includes('expir') || q.includes('expire') || q.includes('khatam') || q.includes('kab')) {
    const soon = expiring.filter((d) => d.expiryDate && d.expiryDate - Date.now() <= 90 * 86_400_000);
    if (soon.length) {
      const lines = soon.map((d) => `• ${d.title} — ${new Date(d.expiryDate!).toLocaleDateString('en-GB')}`).join('\n');
      return { text: `These documents expire soon:\n${lines}`, docIds: soon.map((d) => d.id) };
    }
    return { text: 'No documents expire in the next 90 days. Your vault looks good.', docIds: [] };
  }

  // Intent: warranty
  if (q.includes('warranty') || q.includes('guarantee')) {
    return { text: 'Open the Warranty tab to see all warranties and their expiry dates. I can list them from your vault once you add a receipt.', docIds: [] };
  }

  // Keyword / Roman Urdu match
  for (const [key, words] of Object.entries(ROMAN_URDU_MAP)) {
    if (words.some((w) => q.includes(w))) {
      const found = docs.filter((d) => d.docType.includes(key) || d.title.toLowerCase().includes(key));
      if (found.length) {
        return { text: `Found ${found.length} document(s) for "${key}":\n${found.map((d) => `• ${d.title}`).join('\n')}`, docIds: found.map((d) => d.id) };
      }
    }
  }

  if (hits.length) {
    return { text: `I found ${hits.length} matching document(s):\n${hits.slice(0, 5).map((d) => `• ${d.title}`).join('\n')}`, docIds: hits.slice(0, 5).map((d) => d.id) };
  }
  return { text: 'I could not find that in your vault. Try "passport kab expire ho rahi hai?" or "show warranties expiring this month".', docIds: [] };
}
