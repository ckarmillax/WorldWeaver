// utils/db.ts — shim de compatibilidade (Fase 3).
// A implementação real vive em core/data/IndexedDBProvider.ts.
// TODOS os imports existentes do app continuam funcionando via este re-export.
// Novo código deve importar de '../core/data' quando possível.
export {
  STORE_NAMES,
  initDB,
  addItem,
  getAllItems,
  getItemById,
  updateItem,
  deleteItem,
  deleteItemsByUserId,
  deleteAllDataForUser,
  indexedDBProvider,
} from '../core/data/IndexedDBProvider';
export type { StoreNameValue } from '../core/data/IndexedDBProvider';