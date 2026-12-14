// Real Firebase config for project docunest-dd467 — supplied by Jahanzaib.
// ⚠️ A fresh zip contains this file, so DO NOT share the zip publicly.
// If you extract a newer zip later, re-paste these values here — a fresh
// zip overwrites this file with the placeholder.
// In production use EAS Secrets / env vars instead of keys in app code.
export const firebaseConfig = {
  apiKey: "AIzaSyCWn892hdRbgp3INfhAyLYHUjLPCALTk3M",
  authDomain: "docunest-dd467.firebaseapp.com",
  databaseURL: "https://docunest-dd467-default-rtdb.firebaseio.com",
  projectId: "docunest-dd467",
  storageBucket: "docunest-dd467.firebasestorage.app",
  messagingSenderId: "673933131501",
  appId: "1:673933131501:web:ce8e53e6e58bc6fdd256e4",
  measurementId: "G-2GJN290P82"
};

export const isFirebaseConfigured =
  firebaseConfig.apiKey !== 'YOUR_API_KEY' && firebaseConfig.projectId !== 'YOUR_PROJECT_ID';
