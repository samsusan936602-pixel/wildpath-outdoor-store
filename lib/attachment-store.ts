export type StoredAttachment = {
  id: string;
  requestId: string;
  name: string;
  type: string;
  size: number;
  blob: Blob;
};

const DATABASE_NAME = "orsenva-support-attachments";
const DATABASE_VERSION = 1;
const STORE_NAME = "attachments";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is unavailable."));
      return;
    }

    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      const store = db.objectStoreNames.contains(STORE_NAME)
        ? request.transaction!.objectStore(STORE_NAME)
        : db.createObjectStore(STORE_NAME, { keyPath: "id" });
      if (!store.indexNames.contains("requestId")) {
        store.createIndex("requestId", "requestId", { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB open failed."));
    request.onblocked = () => reject(new Error("IndexedDB open was blocked."));
  });
}

export async function saveRequestAttachments(requestId: string, files: File[]): Promise<string[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const ids: string[] = [];
    let transaction: IDBTransaction;
    try {
      transaction = db.transaction(STORE_NAME, "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      for (const file of files) {
        const id = crypto.randomUUID();
        ids.push(id);
        store.put({ id, requestId, name: file.name, type: file.type, size: file.size, blob: file });
      }
      transaction.oncomplete = () => { db.close(); resolve(ids); };
      transaction.onerror = () => { db.close(); reject(transaction.error); };
      transaction.onabort = () => { db.close(); reject(transaction.error ?? new Error("IndexedDB transaction aborted.")); };
    } catch (error) {
      db.close();
      reject(error);
    }
  });
}

export async function getRequestAttachments(requestId: string): Promise<StoredAttachment[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const attachments: StoredAttachment[] = [];
    let transaction: IDBTransaction;
    try {
      transaction = db.transaction(STORE_NAME, "readonly");
      const request = transaction.objectStore(STORE_NAME).index("requestId").openCursor(IDBKeyRange.only(requestId));
      request.onsuccess = () => {
        const cursor = request.result;
        if (cursor) {
          attachments.push(cursor.value as StoredAttachment);
          cursor.continue();
        }
      };
      request.onerror = () => { db.close(); reject(request.error); };
      transaction.oncomplete = () => { db.close(); resolve(attachments); };
      transaction.onerror = () => { db.close(); reject(transaction.error); };
      transaction.onabort = () => { db.close(); reject(transaction.error ?? new Error("IndexedDB transaction aborted.")); };
    } catch (error) {
      db.close();
      reject(error);
    }
  });
}

export async function deleteRequestAttachments(requestId: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    let transaction: IDBTransaction;
    try {
      transaction = db.transaction(STORE_NAME, "readwrite");
      const request = transaction.objectStore(STORE_NAME).index("requestId").openCursor(IDBKeyRange.only(requestId));
      request.onsuccess = () => {
        const cursor = request.result;
        if (cursor) {
          cursor.delete();
          cursor.continue();
        }
      };
      request.onerror = () => { db.close(); reject(request.error); };
      transaction.oncomplete = () => { db.close(); resolve(); };
      transaction.onerror = () => { db.close(); reject(transaction.error); };
      transaction.onabort = () => { db.close(); reject(transaction.error ?? new Error("IndexedDB transaction aborted.")); };
    } catch (error) {
      db.close();
      reject(error);
    }
  });
}
