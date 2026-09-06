// core/data/IDataProvider.ts
//
// Contrato único de persistência do WorldWeaver.
// Qualquer backend (IndexedDB hoje, API local Flask/SQLite depois)
// deve implementar esta interface. Os módulos NUNCA importam a
// implementação diretamente — importam via utils/db.ts (shim) ou
// diretamente de core/data/index.ts quando a seleção dinâmica de
// provider for ativada (Fase 5).
import { BaseItem } from '@/core/types';

export interface IDataProvider {
  initDB(): Promise<unknown>;

  getAllItems<T extends BaseItem>(
    storeName: string,
    activeUserId?: number | null
  ): Promise<T[]>;

  getItemById<T extends BaseItem>(
    storeName: string,
    id: number
  ): Promise<T | undefined>;

  addItem<ItemType extends BaseItem>(
    storeName: string,
    itemData: Omit<ItemType, 'id' | 'createdAt' | 'updatedAt' | 'userId'>,
    activeUserId?: number | null
  ): Promise<number>;

  updateItem<T extends BaseItem>(
    storeName: string,
    item: T,
    activeUserId?: number | null
  ): Promise<number>;

  deleteItem(storeName: string, id: number): Promise<void>;

  deleteItemsByUserId(storeName: string, userId: number): Promise<void>;

  deleteAllDataForUser(userId: number): Promise<void>;
}
