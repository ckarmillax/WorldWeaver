// core/data/IndexedDBProvider.ts
//
// Implementação IndexedDB do IDataProvider. Movida verbatim de utils/db.ts
// (Fase 3) — nenhum comportamento alterado. Mesma DB: 'worldweaver-data', v18.
import type { IDataProvider } from '@/core/data/IDataProvider';
import { BaseItem } from '@/core/types';

const DB_NAME = 'worldweaver-data';
const DB_VERSION = 24; // v24: stores dos novos tomos (concoctions/alchemy_materials/alchemy_recipes/artifacts)

export const STORE_NAMES = {
  TOMES: 'tomes',
  CHARACTERS: 'characters',
  RPGSHEETS: 'rpgSheets',
  INTERACTIVE_BOOKS: 'interactiveBooks',
  TCG_CARDS: 'tcgCards', // Note: TCG_CARDS store is part of main DB but TCG module uses its own DB service.
  FORMS: 'forms',
  USER_PROFILES: 'userProfiles',
  BIOMES: 'biomes', 
  WORLDS: 'worlds',
  MAPS: 'maps',
  PLANTS: 'plants',
  HERBARIA: 'herbaria',
  CREATURES: 'creatures',
  GLOSSARY_ENTRIES: 'glossaryEntries',
  CULTURES: 'cultures',
  CUSTOM_CULTURAL_ATTRIBUTES: 'customCulturalAttributes',
  CALENDARS: 'calendars',
  TIME_SETTINGS: 'timeSettings',
  EVENTS: 'events',
  LITERARY_WORKS: 'literaryWorks',
    CURRENCIES: 'currencies',
  CONLANG_LANGS: 'conlang_languages',
  CONLANG_CHAR_GROUPS: 'conlang_char_groups',
  CONLANG_TRANSFORMS: 'conlang_transforms',
  CONLANG_SOUND_CHANGES: 'conlang_sound_changes',
  CONLANG_LEXICON: 'conlang_lexicon',
  CONLANG_PRESETS: 'conlang_presets',
  CONLANG_SYNTAX: 'conlang_syntax',
  CHAR_CUSTOM_PARTS: 'char_custom_parts',
  CHAR_SAVED_CONFIGS: 'char_saved_configs',
  RELATIONS: 'relations',
  CHAT_MESSAGES: 'chat_messages',
  LORE_ENTRIES: 'lore_entries',
  RINA_CARDS: 'rina_cards',
  TCG_DECKS: 'tcg_decks',
  TCG_LORE_ENTRIES: 'tcg_lore_entries',
  TCG_STORIES: 'tcg_stories',
  TCG_GAME_RULES: 'tcg_game_rules',
  CONCOCTIONS: 'concoctions',
  ALCHEMY_MATERIALS: 'alchemy_materials',
  ALCHEMY_RECIPES: 'alchemy_recipes',
  ARTIFACTS: 'artifacts',
} as const;

export type StoreNameValue = typeof STORE_NAMES[keyof typeof STORE_NAMES];

// Stores that should be scoped by userId
const USER_SCOPED_STORES: StoreNameValue[] = [
  STORE_NAMES.TOMES,
  STORE_NAMES.CHARACTERS,
  STORE_NAMES.RPGSHEETS,
  STORE_NAMES.INTERACTIVE_BOOKS,
  STORE_NAMES.FORMS,
  STORE_NAMES.BIOMES,
  STORE_NAMES.WORLDS,
  STORE_NAMES.MAPS,
  STORE_NAMES.GLOSSARY_ENTRIES,
  STORE_NAMES.CULTURES,
  STORE_NAMES.CUSTOM_CULTURAL_ATTRIBUTES,
  STORE_NAMES.CALENDARS,
  STORE_NAMES.TIME_SETTINGS,
  STORE_NAMES.EVENTS,
  STORE_NAMES.PLANTS,
  STORE_NAMES.HERBARIA,
  STORE_NAMES.LITERARY_WORKS,
     STORE_NAMES.CURRENCIES,
  STORE_NAMES.CREATURES,
  STORE_NAMES.CONLANG_LANGS,
  STORE_NAMES.CONLANG_CHAR_GROUPS,
  STORE_NAMES.CONLANG_TRANSFORMS,
  STORE_NAMES.CONLANG_SOUND_CHANGES,
  STORE_NAMES.CONLANG_LEXICON,
  STORE_NAMES.CONLANG_PRESETS,
  STORE_NAMES.CONLANG_SYNTAX,
  STORE_NAMES.CHAR_CUSTOM_PARTS,
  STORE_NAMES.CHAR_SAVED_CONFIGS,
  STORE_NAMES.RELATIONS,
  STORE_NAMES.CHAT_MESSAGES,
  STORE_NAMES.LORE_ENTRIES,
  STORE_NAMES.RINA_CARDS,
  STORE_NAMES.CONCOCTIONS,
  STORE_NAMES.ALCHEMY_MATERIALS,
  STORE_NAMES.ALCHEMY_RECIPES,
  STORE_NAMES.ARTIFACTS,
];

let dbPromise: Promise<IDBDatabase> | null = null;

const openDB = (): Promise<IDBDatabase> => {
  if (dbPromise) {
    return dbPromise;
  }
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      const transaction = (event.target as IDBOpenDBRequest).transaction;

      Object.values(STORE_NAMES).forEach(storeName => {
        let store: IDBObjectStore;
        if (!db.objectStoreNames.contains(storeName)) {
          store = db.createObjectStore(storeName, { keyPath: 'id', autoIncrement: true });
          store.createIndex('name', 'name', { unique: false }); 
          store.createIndex('createdAt', 'createdAt', { unique: false });
          store.createIndex('updatedAt', 'updatedAt', { unique: false });
        } else {
          store = transaction!.objectStore(storeName);
        }
        
        // Add userId index to user-scoped stores if it doesn't exist
        if (USER_SCOPED_STORES.includes(storeName) && !store.indexNames.contains('userId')) {
          store.createIndex('userId', 'userId', { unique: false });
        }

        // Special indexes
        if (storeName === STORE_NAMES.GLOSSARY_ENTRIES) {
          if (!store.indexNames.contains('glossaryName')) store.createIndex('glossaryName', 'glossaryName', { unique: false });
          if (!store.indexNames.contains('worldId')) store.createIndex('worldId', 'worldId', { unique: false });
        }
        if (storeName === STORE_NAMES.CALENDARS || storeName === STORE_NAMES.EVENTS) {
            if (!store.indexNames.contains('worldId')) store.createIndex('worldId', 'worldId', { unique: false });
        }
        if (storeName === STORE_NAMES.TIME_SETTINGS || storeName === STORE_NAMES.EVENTS) {
            if (!store.indexNames.contains('associatedCalendarId')) store.createIndex('associatedCalendarId', 'associatedCalendarId', { unique: false });
        }
        if (storeName === STORE_NAMES.CURRENCIES) { 
          if (!store.indexNames.contains('worldId')) store.createIndex('worldId', 'worldId', { unique: false });
          if (!store.indexNames.contains('cultureId')) store.createIndex('cultureId', 'cultureId', { unique: false });
        }
      });
    };

    request.onsuccess = (event) => {
      resolve((event.target as IDBOpenDBRequest).result);
    };

    request.onerror = (event) => {
      console.error('IndexedDB error:', (event.target as IDBOpenDBRequest).error);
      dbPromise = null; 
      reject(`Error opening IndexedDB: ${(event.target as IDBOpenDBRequest).error?.message}`);
    };
  });
  return dbPromise;
};

export const initDB = async (): Promise<IDBDatabase> => {
  return openDB();
};

export const addItem = async <ItemType extends BaseItem>(
  storeName: StoreNameValue,
  itemData: Omit<ItemType, 'id' | 'createdAt' | 'updatedAt' | 'userId'>, 
  activeUserId?: number | null 
): Promise<number> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    
    const newItemDataWithTimestamps = {
      ...itemData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const itemWithTimestamps: Partial<ItemType> = newItemDataWithTimestamps as Partial<ItemType>;

    if (USER_SCOPED_STORES.includes(storeName) && activeUserId !== null && activeUserId !== undefined) {
      (itemWithTimestamps as BaseItem).userId = activeUserId;
    }

    const request = store.add(itemWithTimestamps);

    request.onsuccess = (event) => {
      resolve((event.target as IDBRequest).result as number);
    };
    request.onerror = (event) => {
      reject(`Error adding item to ${storeName}: ${(event.target as IDBRequest).error?.message}`);
    };
  });
};

export const getAllItems = async <T extends BaseItem>(
  storeName: StoreNameValue,
  activeUserId?: number | null 
): Promise<T[]> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    let request: IDBRequest<T[]>;

    if (USER_SCOPED_STORES.includes(storeName)) {
      if (activeUserId !== null && activeUserId !== undefined) {
        const index = store.index('userId');
        request = index.getAll(IDBKeyRange.only(activeUserId));
      } else {
        // If it's a user-scoped store but no user ID is provided, return empty array
        resolve([]);
        return;
      }
    } else { 
      // For global stores like USER_PROFILES or if activeUserId is intentionally not for filtering
      request = store.getAll();
    }

    request.onsuccess = (event) => {
      resolve((event.target as IDBRequest).result as T[]);
    };
    request.onerror = (event) => {
      reject(`Error getting all items from ${storeName}: ${(event.target as IDBRequest).error?.message}`);
    };
  });
};

export const getItemById = async <T extends BaseItem>(storeName: StoreNameValue, id: number): Promise<T | undefined> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.get(id);

    request.onsuccess = (event) => {
      resolve((event.target as IDBRequest).result as T | undefined);
    };
    request.onerror = (event) => {
      reject(`Error getting item by ID from ${storeName}: ${(event.target as IDBRequest).error?.message}`);
    };
  });
};

export const updateItem = async <T extends BaseItem>(
  storeName: StoreNameValue, 
  item: T,
  activeUserId?: number | null 
  ): Promise<number> => {
  if (typeof item.id !== 'number') {
    return Promise.reject(`Item must have an id to be updated in ${storeName}`);
  }
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    
    const itemWithTimestamp: T = {
      ...item,
      updatedAt: new Date().toISOString(),
    };

    if (USER_SCOPED_STORES.includes(storeName) && activeUserId !== null && activeUserId !== undefined && itemWithTimestamp.userId !== activeUserId) {
        itemWithTimestamp.userId = activeUserId;
    }


    const request = store.put(itemWithTimestamp);

    request.onsuccess = (event) => {
      resolve((event.target as IDBRequest).result as number);
    };
    request.onerror = (event) => {
      reject(`Error updating item in ${storeName}: ${(event.target as IDBRequest).error?.message}`);
    };
  });
};

export const deleteItem = async (storeName: StoreNameValue, id: number): Promise<void> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.delete(id);

    request.onsuccess = () => {};

    request.onerror = (event) => {
      const error = (event.target as IDBRequest).error;
      console.error(`Request error deleting item ${id} from ${storeName}:`, error);
      reject(`Request error deleting item ${id} from ${storeName}: ${error?.message}`);
    };

    transaction.oncomplete = () => {
      resolve();
    };

    transaction.onerror = (event) => {
      const error = (event.target as IDBTransaction).error;
      console.error(`Transaction error deleting item from ${storeName} (id: ${id}):`, error);
      reject(`Transaction error deleting item from ${storeName}: ${error?.message}`);
    };
  });
};


export const deleteItemsByUserId = async (storeName: StoreNameValue, userId: number): Promise<void> => {
  if (!USER_SCOPED_STORES.includes(storeName)) {
    console.warn(`Store ${storeName} is not user-scoped. Skipping deletion by userId.`);
    return Promise.resolve();
  }
  const db = await openDB();
  return new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const index = store.index('userId'); // Assumes 'userId' index exists
    const request = index.openCursor(IDBKeyRange.only(userId));

    request.onsuccess = (event) => {
      const cursor = (event.target as IDBRequest<IDBCursorWithValue>).result;
      if (cursor) {
        store.delete(cursor.primaryKey); // Delete the item found by the cursor
        cursor.continue();
      } else {
        // No more items for this userId
      }
    };
    request.onerror = (event) => {
      reject(`Error in cursor request for deleting items by userId from ${storeName}: ${(event.target as IDBRequest).error?.message}`);
    };
    transaction.oncomplete = () => {
      resolve();
    };
    transaction.onerror = (event) => {
      reject(`Transaction error during deleteItemsByUserId for ${storeName}: ${(event.target as IDBTransaction).error?.message}`);
    };
  });
};

export const deleteAllDataForUser = async (userId: number): Promise<void> => {
  const promises: Promise<void>[] = [];
  for (const storeName of USER_SCOPED_STORES) {
    promises.push(deleteItemsByUserId(storeName, userId));
  }
  try {
    await Promise.all(promises);
    console.log(`All scoped data for user ${userId} deleted successfully.`);
  } catch (error) {
    console.error(`Error deleting all data for user ${userId}:`, error);
    throw error; // Re-throw to be caught by the caller
  }
};

/**
 * Instância do provider ativo. Satisfaz IDataProvider; usado por
 * core/data/index.ts quando a seleção dinâmica de provider for ativada (Fase 5).
 */
export const indexedDBProvider: IDataProvider = {
  initDB,
  getAllItems,
  getItemById,
  addItem,
  updateItem,
  deleteItem,
  deleteItemsByUserId,
  deleteAllDataForUser,
};