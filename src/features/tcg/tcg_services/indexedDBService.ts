import { Card, Deck, LoreEntry, InteractiveStory, GameRules } from '@/features/tcg/tcg_types';

// Unificado: usa a MESMA DB central do app (worldweaver-data).
// O TCG continua com ids string e o mesmo contrato; apenas grava na DB central.
// Visual (foil) intacto — só mudou a persistência.
const DB_NAME = 'worldweaver-data';

const CARDS_STORE = 'tcgCards';
const DECKS_STORE = 'tcg_decks';
const LORE_ENTRIES_STORE = 'tcg_lore_entries';
const STORIES_STORE = 'tcg_stories';
const GAME_RULES_STORE = 'tcg_game_rules';
const GAME_RULES_KEY = 'currentRules';

let dbPromise: Promise<IDBDatabase> | null = null;

export const openDB = (): Promise<IDBDatabase> => {
  if (dbPromise) {
    return dbPromise;
  }
  dbPromise = new Promise((resolve, reject) => {
    // Sem onupgradeneeded: o schema (com as stores TCG) e criado pelo provider central (v23).
    const request = indexedDB.open(DB_NAME);

    request.onsuccess = (event) => {
      resolve((event.target as IDBOpenDBRequest).result);
    };

    request.onerror = (event) => {
      console.error('IndexedDB error:', (event.target as IDBOpenDBRequest).error);
      reject((event.target as IDBOpenDBRequest).error);
      dbPromise = null; // Reset promise on error
    };
  });
  return dbPromise;
};

export const putItem = async <T>(storeName: string, item: T): Promise<void> => {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(item);
      request.onsuccess = () => resolve();
      request.onerror = (event) => {
        console.error(`Error putting item into ${storeName}:`, (event.target as IDBRequest).error);
        reject((event.target as IDBRequest).error);
      };
    });
};

export const deleteItem = async (storeName: string, key: string): Promise<void> => {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);
        const request = store.delete(key);
        request.onsuccess = () => resolve();
        request.onerror = (event) => {
            console.error(`Error deleting item from ${storeName} with key ${key}:`, (event.target as IDBRequest).error);
            reject((event.target as IDBRequest).error);
        };
    });
};

export const saveDataList = async <T extends { id: string }>(storeName: string, data: T[]): Promise<void> => {
  const db = await openDB();
  const transaction = db.transaction(storeName, 'readwrite');
  const store = transaction.objectStore(storeName);

  return new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => {
      resolve();
    };
    transaction.onerror = (event) => {
      console.error(`Transaction error saving data list to ${storeName}:`, (event.target as IDBTransaction).error);
      reject((event.target as IDBTransaction).error);
    };

    // 1. Clear the store. This is part of the transaction.
    store.clear();

    // 2. Add all new items. If any put() fails, the whole transaction aborts.
    for (const item of data) {
      store.put(item);
    }
  });
};

export const loadDataList = async <T>(storeName: string, defaultValue: T[] = []): Promise<T[]> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.getAll();

    request.onsuccess = (event) => {
      resolve((event.target as IDBRequest<T[]>).result || defaultValue);
    };
    request.onerror = (event) => {
      console.error(`Error loading data from ${storeName}:`, (event.target as IDBRequest).error);
      resolve(defaultValue);
    };
     transaction.onerror = (event) => {
      console.error(`Transaction error on reading ${storeName}:`, (event.target as IDBTransaction).error);
      resolve(defaultValue);
    };
  });
};

// Functions phased out for GameRules but kept for backward compatibility.
export const saveSingleObject = async <T>(storeName: string, key: string, data: T): Promise<void> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.put(data, key);

    request.onsuccess = () => {
      resolve();
    };
    request.onerror = (event) => {
      console.error(`Error saving single object to ${storeName} with key ${key}:`, (event.target as IDBRequest).error);
      reject((event.target as IDBRequest).error);
    };
     transaction.onerror = (event) => {
      console.error(`Transaction error on saving single object to ${storeName}:`, (event.target as IDBTransaction).error);
      reject((event.target as IDBTransaction).error);
    };
  });
};

export const loadSingleObject = async <T>(storeName: string, key: string, defaultValue: T | null): Promise<T | null> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.get(key);

    request.onsuccess = (event) => {
      resolve((event.target as IDBRequest<T>).result || defaultValue);
    };
    request.onerror = (event) => {
      console.error(`Error loading single object from ${storeName} with key ${key}:`, (event.target as IDBRequest).error);
      resolve(defaultValue);
    };
    transaction.onerror = (event) => {
      console.error(`Transaction error on loading single object from ${storeName}:`, (event.target as IDBTransaction).error);
      resolve(defaultValue);
    };
  });
};

export const clearAllTCGData = async (): Promise<void> => {
  const db = await openDB();
  return new Promise<void>((resolve, reject) => {
    const storeNamesToClear = Object.values(STORES);
    if (storeNamesToClear.length === 0) {
      console.log("No TCG stores to clear.");
      resolve();
      return;
    }
    const transaction = db.transaction(storeNamesToClear, 'readwrite');
    let clearedCount = 0;
    let hasError = false;

    storeNamesToClear.forEach(storeName => {
      try {
        const request = transaction.objectStore(storeName).clear();
        request.onsuccess = () => {
          clearedCount++;
        };
        request.onerror = (event) => {
          console.error(`Error clearing TCG store ${storeName}:`, (event.target as IDBRequest).error);
          hasError = true;
        };
      } catch (e) {
        console.error(`Error accessing TCG store ${storeName} for clearing:`, e);
        hasError = true;
      }
    });

    transaction.oncomplete = () => {
      if (hasError) {
        console.warn("TCG data clear transaction completed, but some store clear operations might have had errors.");
      } else {
        console.log("All TCG data stores cleared successfully.");
      }
      resolve();
    };
    transaction.onerror = (event) => {
      console.error("Transaction error during TCG data clear:", (event.target as IDBTransaction).error);
      reject((event.target as IDBTransaction).error);
    };
  });
};

// Expose store names and keys
export const STORES = {
    CARDS: CARDS_STORE,
    DECKS: DECKS_STORE,
    LORE_ENTRIES: LORE_ENTRIES_STORE,
    STORIES: STORIES_STORE,
    GAME_RULES: GAME_RULES_STORE,
} as const;
export const KEYS = {
    GAME_RULES: GAME_RULES_KEY,
};
