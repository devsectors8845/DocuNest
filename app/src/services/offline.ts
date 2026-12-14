import * as SQLite from 'expo-sqlite';

// Offline cache — Firestore is the source of truth, SQLite is the cache.
// Tables are created lazily; all calls are safe if SQLite is unavailable (web).
let db: SQLite.SQLiteDatabase | null = null;

export async function getLocalDb(): Promise<SQLite.SQLiteDatabase | null> {
  try {
    if (!db) {
      db = await SQLite.openDatabaseAsync('docunest.db');
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS documents_cache (id TEXT PRIMARY KEY, vaultId TEXT, title TEXT, docType TEXT, category TEXT, expiryDate INTEGER, updatedAt INTEGER);
        CREATE TABLE IF NOT EXISTS outbox (id TEXT PRIMARY KEY, collectionName TEXT, docId TEXT, payloadJson TEXT, operation TEXT, createdAt INTEGER);
        CREATE TABLE IF NOT EXISTS playbooks_cache (docTypeId TEXT PRIMARY KEY, json TEXT, cachedAt INTEGER);
      `);
    }
    return db;
  } catch {
    return null;
  }
}

export async function queueOfflineWrite(collectionName: string, docId: string, payload: unknown, operation = 'set'): Promise<void> {
  const local = await getLocalDb();
  if (!local) return;
  await local.runAsync(
    'INSERT OR REPLACE INTO outbox (id, collectionName, docId, payloadJson, operation, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
    [`${collectionName}-${docId}-${Date.now()}`, collectionName, docId, JSON.stringify(payload), operation, Date.now()],
  );
}

export async function pendingOutboxCount(): Promise<number> {
  const local = await getLocalDb();
  if (!local) return 0;
  const row = await local.getFirstAsync<{ c: number }>('SELECT COUNT(*) as c FROM outbox');
  return row?.c ?? 0;
}
