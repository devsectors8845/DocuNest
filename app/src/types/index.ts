export type Category =
  | 'identity' | 'travel' | 'vehicle' | 'education'
  | 'finance' | 'health' | 'property' | 'legal' | 'other';

export type ExpiryStatus = 'ok' | 'expiring' | 'expired' | 'none';
export type VaultRole = 'owner' | 'member';
export type Plan = 'free' | 'family' | 'business';
export type ClaimStatus = 'draft' | 'sent' | 'in_progress' | 'resolved' | 'rejected';
export type Language = 'en' | 'ur' | 'roman-ur';

export interface AppUser {
  uid: string;
  displayName: string;
  phone: string | null;
  email: string | null;
  photoURL: string | null;
  language: Language;
  defaultVaultId: string | null;
  plan: Plan;
}

export interface Vault {
  id: string;
  name: string;
  type: 'personal' | 'family' | 'business';
  ownerId: string;
  members: Record<string, VaultRole>;
  memberIds: string[];
  inviteCode: string;
  createdAt: number;
}

export interface DocuNestDocument {
  id: string;
  vaultId: string;
  ownerId: string;
  title: string;
  docType: string;
  category: Category;
  fileURL: string;
  thumbURL: string | null;
  mimeType: string;
  ocrText: string;
  expiryDate: number | null;
  expiryStatus: ExpiryStatus;
  docNumber: string | null;
  holderName: string | null;
  confidence: number;
  tags: string[];
  notes: string;
  isFavourite: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface PlaybookStep { title: string; titleUr: string; detail: string; }
export interface Playbook {
  id: string;
  title: string;
  titleUr: string;
  category: Category;
  feePKR: number | null;
  feeNote: string;
  challan: string;
  requiredDocs: string[];
  requiredDocsUr: string[];
  office: string;
  steps: PlaybookStep[];
  processingTime: string;
}

export interface Warranty {
  id: string;
  vaultId: string;
  documentId: string | null;
  productName: string;
  brand: string;
  shopName: string;
  purchaseDate: number;
  warrantyMonths: number;
  warrantyEnd: number;
  status: 'active' | 'expiring' | 'expired' | 'claimed';
}

export interface Claim {
  id: string;
  vaultId: string;
  warrantyId: string;
  title: string;
  message: string;
  channel: 'whatsapp' | 'email';
  status: ClaimStatus;
  sentAt: number | null;
}
