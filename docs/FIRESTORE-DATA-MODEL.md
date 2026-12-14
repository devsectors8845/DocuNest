# DocuNest 2.0 — Firestore Data Model (7 collections)
**Backend:** Firebase Firestore only. No other database. No NADRA / government database.

## Collections overview

```
users/{uid}
vaults/{vaultId}
vaults/{vaultId}/documents/{docId}
vaults/{vaultId}/warranties/{warrantyId}
vaults/{vaultId}/claims/{claimId}
vaults/{vaultId}/shares/{shareId}
playbooks/{docTypeId}
```

All vault-scoped data lives under `vaults/{vaultId}/...` so Security Rules can enforce membership in one place.

---

## 1. `users/{uid}`

```ts
{
  uid: string;                 // Firebase Auth uid (doc id)
  displayName: string;
  phone: string | null;        // E.164, e.g. +923001234567
  email: string | null;
  photoURL: string | null;
  language: 'en' | 'ur' | 'roman-ur';  // default 'roman-ur' for Pakistan launch
  defaultVaultId: string | null;
  plan: 'free' | 'family' | 'business'; // MVP: 'free' or 'family' (flag, paywall in 1.5)
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

## 2. `vaults/{vaultId}`

```ts
{
  id: string;
  name: string;                // e.g. "Ahmed Family Vault"
  type: 'personal' | 'family' | 'business';
  ownerId: string;             // uid of payer/owner (sender abroad for Family)
  members: { [uid: string]: 'owner' | 'member' };
  memberIds: string[];         // denormalised for rules: array-contains
  inviteCode: string;          // 6-char code, for WhatsApp invite
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

## 3. `vaults/{vaultId}/documents/{docId}`

```ts
{
  id: string;
  vaultId: string;
  ownerId: string;             // uploader uid
  title: string;               // e.g. "Passport — Ahmed"
  docType: string;             // docTypeId, e.g. 'passport', 'cnic', 'vehicle_token'
  category: 'identity' | 'travel' | 'vehicle' | 'education' | 'finance' | 'health' | 'property' | 'legal' | 'other';
  fileURL: string;             // Cloud Storage path: vaults/{vaultId}/docs/{docId}.jpg
  thumbURL: string | null;
  mimeType: 'image/jpeg' | 'image/png' | 'application/pdf';
  ocrText: string;             // extracted text, for search (never sent to Analytics)
  extracted: {
    expiryDate: Timestamp | null;
    issueDate: Timestamp | null;
    docNumber: string | null;  // masked in UI, e.g. "35202-******-1"
    holderName: string | null;
    confidence: number;        // 0..1, ML Kit + rule confidence
  };
  expiryDate: Timestamp | null; // denormalised for queries/reminders
  expiryStatus: 'ok' | 'expiring' | 'expired' | 'none'; // computed on write
  tags: string[];
  notes: string;
  isFavourite: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

**Indexes needed:** `vaultId + expiryDate`, `vaultId + category`, `vaultId + expiryStatus`.

## 4. `vaults/{vaultId}/warranties/{warrantyId}`

```ts
{
  id: string;
  vaultId: string;
  documentId: string | null;   // receipt doc, if scanned
  productName: string;         // e.g. "Samsung Fridge"
  brand: string;
  shopName: string;
  purchaseDate: Timestamp;
  warrantyMonths: number;
  warrantyEnd: Timestamp;
  receiptURL: string | null;
  status: 'active' | 'expiring' | 'expired' | 'claimed';
  createdAt: Timestamp;
}
```

## 5. `vaults/{vaultId}/claims/{claimId}`

```ts
{
  id: string;
  vaultId: string;
  warrantyId: string;
  title: string;
  message: string;             // draft claim text (EN + UR)
  channel: 'whatsapp' | 'email';
  status: 'draft' | 'sent' | 'in_progress' | 'resolved' | 'rejected';
  sentAt: Timestamp | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

## 6. `vaults/{vaultId}/shares/{shareId}`

```ts
{
  id: string;                  // share token, used in deep link
  vaultId: string;
  documentId: string;
  createdBy: string;           // uid
  expiresAt: Timestamp;        // 1h / 24h / 7d from creation
  revoked: boolean;
  viewCount: number;
  createdAt: Timestamp;
}
```

## 7. `playbooks/{docTypeId}` — static content, no government API

```ts
{
  id: string;                  // e.g. 'passport', 'cnic', 'driving_licence'
  title: string;               // "Passport Renewal"
  titleUr: string;
  category: string;
  feePKR: number | null;       // test proposal — verify before publishing
  feeNote: string;             // "Normal / urgent — verify at office"
  challan: string;             // how to pay
  requiredDocs: string[];      // checklist items
  requiredDocsUr: string[];
  office: string;              // generic, e.g. "Nearest Passport Office"
  steps: { title: string; titleUr: string; detail: string }[];
  processingTime: string;      // "Usually 10–15 working days — verify at office"
  updatedAt: Timestamp;
}
```

**Important:** Playbooks are editorial content. They do not call any government service. If a fee or step changes, update the Firestore document — no app release needed.

---

## Security Rules (Firestore) — copy into Firebase Console > Firestore > Rules

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function isSignedIn() { return request.auth != null; }
    function isVaultMember(vaultId) {
      return isSignedIn() &&
        get(/databases/$(database)/documents/vaults/$(vaultId)).data.memberIds
          .hasAny([request.auth.uid]);
    }
    function isVaultOwner(vaultId) {
      return isSignedIn() &&
        get(/databases/$(database)/documents/vaults/$(vaultId)).data.ownerId
          == request.auth.uid;
    }

    match /users/{uid} {
      allow read, write: if isSignedIn() && request.auth.uid == uid;
    }

    match /vaults/{vaultId} {
      allow read: if isVaultMember(vaultId);
      allow create: if isSignedIn() && request.resource.data.ownerId == request.auth.uid;
      allow update: if isVaultOwner(vaultId);
      allow delete: if isVaultOwner(vaultId);

      match /documents/{docId} {
        allow read, write: if isVaultMember(vaultId);
      }
      match /warranties/{warrantyId} {
        allow read, write: if isVaultMember(vaultId);
      }
      match /claims/{claimId} {
        allow read, write: if isVaultMember(vaultId);
      }
      match /shares/{shareId} {
        allow read: if isVaultMember(vaultId);
        allow create: if isVaultMember(vaultId);
        // Revoke = update revoked=true, owner or creator only
        allow update: if isVaultMember(vaultId);
      }
    }

    match /playbooks/{docTypeId} {
      allow read: if isSignedIn();
      allow write: if false; // admin only via Console / Functions
    }
  }
}
```

## Storage Rules (Firebase Console > Storage > Rules)

```js
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /vaults/{vaultId}/{allPaths=**} {
      allow read, write: if request.auth != null
        && firestore.get(/databases/(default)/documents/vaults/$(vaultId))
             .data.memberIds.hasAny([request.auth.uid]);
    }
  }
}
```

Notes:
- `firestore.get()` in Storage rules requires the vault document to exist before upload — the app creates the Firestore document metadata first, then uploads the file (see `src/services/documents.ts`).
- Max file size enforced in code (10 MB) and in Storage rules in production (add `request.resource.size < 10 * 1024 * 1024 && request.resource.contentType.matches('image/.*|application/pdf')`).

## Local SQLite (offline cache — not Firestore)

Tables in `expo-sqlite`:
- `documents_cache` (id, vaultId, title, docType, category, expiryDate, thumbLocalPath, updatedAt)
- `outbox` (id, collection, docId, payloadJson, operation, createdAt) — queued writes when offline
- `playbooks_cache` (docTypeId, json, cachedAt)

SQLite is a cache only. Firestore is the source of truth.
