import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDocs,
    orderBy,
    query,
    serverTimestamp,
    updateDoc,
} from "firebase/firestore";

import { auth } from "./firebase";
import { db } from "./firestore";

export type DocumentData = {
  name: string;
  category: string;
  uploadDate: string;
  expiryDate: string | null;
  originalFileName: string;
  mimeType: string | null;
  fileSize: number | null;
};

function getDocumentsCollection() {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please sign in to continue.");
  }

  return collection(db, "users", user.uid, "documents");
}

export async function saveDocument(data: DocumentData) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please sign in to continue.");
  }

  const documentRef = await addDoc(getDocumentsCollection(), {
    ...data,
    ownerId: user.uid,
    storageStatus: "not_uploaded",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return documentRef.id;
}

export async function getUserDocuments() {
  const documentsQuery = query(
    getDocumentsCollection(),
    orderBy("createdAt", "desc"),
  );

  const snapshot = await getDocs(documentsQuery);

  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  }));
}

export async function removeDocument(documentId: string) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please sign in to continue.");
  }

  await deleteDoc(doc(db, "users", user.uid, "documents", documentId));
}

export async function updateDocument(
  documentId: string,
  data: Partial<DocumentData>,
) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please sign in to continue.");
  }

  await updateDoc(doc(db, "users", user.uid, "documents", documentId), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}
