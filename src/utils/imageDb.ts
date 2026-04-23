const DB_NAME = "gigachat-images";
const DB_VERSION = 1;
const STORE_NAME = "images";

const openDb = (): Promise<IDBDatabase> =>
  new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE_NAME);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

export const saveImages = async (entries: Array<[string, string]>): Promise<void> => {
  if (entries.length === 0) return;
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    for (const [id, dataUrl] of entries) {
      store.put(dataUrl, id);
    }
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
};

export const loadImages = async (messageIds: string[]): Promise<Record<string, string>> => {
  if (messageIds.length === 0) return {};
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const result: Record<string, string> = {};
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    for (const id of messageIds) {
      const req = store.get(id);
      req.onsuccess = () => {
        if (req.result) result[id] = req.result as string;
      };
    }
    tx.oncomplete = () => { db.close(); resolve(result); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
};

export const deleteImages = async (messageIds: string[]): Promise<void> => {
  if (messageIds.length === 0) return;
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    for (const id of messageIds) {
      store.delete(id);
    }
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
};
