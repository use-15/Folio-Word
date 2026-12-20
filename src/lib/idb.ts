/**
 * Lightweight IndexedDB storage adapter for Folio.
 * Moves documents, embedded base64 images, and version snapshots off the 5MB localStorage limit
 * while keeping synchronous localStorage fallback for immediate first-paint boot.
 */

import type { DocumentSnapshot, FolioDocument } from '../types/editor';

const DB_NAME = 'folio-studio-db';
const DB_VERSION = 1;
const STORE_DOCS = 'documents';
const STORE_SNAPSHOTS = 'snapshots';
const STORE_META = 'meta';

let dbPromise: Promise<IDBDatabase> | null = null;

function openFolioDb(): Promise<IDBDatabase> | null {
  if (typeof window === 'undefined' || !('indexedDB' in window)) return null;
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_DOCS)) {
        db.createObjectStore(STORE_DOCS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_SNAPSHOTS)) {
        db.createObjectStore(STORE_SNAPSHOTS, { keyPath: 'docId' });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

  return dbPromise;
}

export async function idbSaveLibrary(docs: FolioDocument[], activeDocId: string): Promise<boolean> {
  const promise = openFolioDb();
  if (!promise) return false;
  try {
    const db = await promise;
    return await new Promise((resolve) => {
      const tx = db.transaction([STORE_DOCS, STORE_META], 'readwrite');
      const docStore = tx.objectStore(STORE_DOCS);
      const metaStore = tx.objectStore(STORE_META);

      docStore.clear();
      for (const doc of docs) {
        docStore.put(doc);
      }
      metaStore.put({ key: 'activeDocId', value: activeDocId });
      metaStore.put({ key: 'updatedAt', value: Date.now() });

      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch {
    return false;
  }
}

export async function idbLoadLibrary(): Promise<{ docs: FolioDocument[]; activeDocId: string } | null> {
  const promise = openFolioDb();
  if (!promise) return null;
  try {
    const db = await promise;
    return await new Promise((resolve) => {
      const tx = db.transaction([STORE_DOCS, STORE_META], 'readonly');
      const docReq = tx.objectStore(STORE_DOCS).getAll();
      const metaReq = tx.objectStore(STORE_META).get('activeDocId');
      tx.oncomplete = () => {
        const docs = (docReq.result as FolioDocument[]) || [];
        if (docs.length === 0) {
          resolve(null);
          return;
        }
        docs.sort((a, b) => (b.metadata?.updatedAt || b.updatedAt) - (a.metadata?.updatedAt || a.updatedAt));
        const activeId = (metaReq.result as { value?: string } | undefined)?.value;
        const resolvedId = activeId && docs.some((d) => d.id === activeId) ? activeId : docs[0].id;
        resolve({ docs, activeDocId: resolvedId });
      };
      tx.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function idbSaveSnapshots(docId: string, snapshots: DocumentSnapshot[]): Promise<boolean> {
  const promise = openFolioDb();
  if (!promise) return false;
  try {
    const db = await promise;
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_SNAPSHOTS, 'readwrite');
      tx.objectStore(STORE_SNAPSHOTS).put({ docId, items: snapshots });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch {
    return false;
  }
}

export async function idbLoadSnapshots(docId: string): Promise<DocumentSnapshot[] | null> {
  const promise = openFolioDb();
  if (!promise) return null;
  try {
    const db = await promise;
    return await new Promise((resolve) => {
      const req = db.transaction(STORE_SNAPSHOTS, 'readonly').objectStore(STORE_SNAPSHOTS).get(docId);
      req.onsuccess = () => {
        const entry = req.result as { items?: DocumentSnapshot[] } | undefined;
        resolve(Array.isArray(entry?.items) ? entry!.items! : null);
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function idbDeleteSnapshots(docId: string): Promise<void> {
  const promise = openFolioDb();
  if (!promise) return;
  try {
    const db = await promise;
    const tx = db.transaction(STORE_SNAPSHOTS, 'readwrite');
    tx.objectStore(STORE_SNAPSHOTS).delete(docId);
  } catch {
    // Non-fatal
  }
}

export async function idbEstimateUsage(): Promise<{ usedBytes: number; quotaBytes: number } | null> {
  if (typeof navigator === 'undefined' || !navigator.storage?.estimate) return null;
  try {
    const est = await navigator.storage.estimate();
    return {
      usedBytes: est.usage || 0,
      quotaBytes: est.quota || 0,
    };
  } catch {
    return null;
  }
}
