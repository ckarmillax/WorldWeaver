/**
 * CharacterDataService — Camada de persistência do Character Studio
 * ==================================================================
 * Usa o IndexedDBProvider global (core/data) em vez de um Dexie local.
 * Isso garante que personagens e partes customizadas sejam visíveis
 * para todo o app (busca semântica, grafo, RAG, avatar maker, etc.).
 */
import { STORE_NAMES, addItem, getAllItems, getItemById, updateItem, deleteItem } from '@/core/data/IndexedDBProvider';
import {
  CustomPartStored,
  SavedCharacterConfiguration,
  PartCategory,
  CharacterPart,
  SavedLayer,
} from '@/core/types/character';
import { generateUUID, getZIndexForCategory, PREVIEW_WIDTH, PREVIEW_HEIGHT } from '@/features/character/char_app/char_constants';

// ---------- Custom Parts ----------
export const addCustomPartToDB = async (
  name: string,
  category: PartCategory,
  imageData: string,
  originalWidth: number,
  originalHeight: number,
  activeUserId?: number | null
): Promise<CustomPartStored> => {
  const partId = generateUUID();
  const aspectRatio = originalWidth / originalHeight;
  let width = 100;

  switch (category) {
    case PartCategory.BACKGROUND:
      width = PREVIEW_WIDTH;
      break;
    case PartCategory.BODY_BASE:
      width = 150;
      break;
  }

  let height = width / aspectRatio;
  const maxHeight = category === PartCategory.BACKGROUND ? PREVIEW_HEIGHT : 300;
  if (height > maxHeight) {
    height = maxHeight;
    width = height * aspectRatio;
  }

  let offsetX = (PREVIEW_WIDTH - width) / 2;
  let offsetY = (PREVIEW_HEIGHT - height) / 2;

  if (category === PartCategory.BACKGROUND) {
    offsetX = 0;
    offsetY = 0;
  } else if (category === PartCategory.HEAD) {
    offsetY = 170;
    offsetX = (PREVIEW_WIDTH - width) / 2;
  } else if (category === PartCategory.HAIR_FRONT) {
    offsetY = 150;
    offsetX = (PREVIEW_WIDTH - width) / 2;
  }

  const newPart = {
    name,
    category,
    partId,
    imageData,
    originalWidth,
    originalHeight,
    zIndex: getZIndexForCategory(category),
    offsetX: Math.round(offsetX),
    offsetY: Math.round(offsetY),
    width: Math.round(width),
    height: Math.round(height),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const id = await addItem<CustomPartStored>(STORE_NAMES.CHAR_CUSTOM_PARTS, newPart as unknown as CustomPartStored, activeUserId);
  return { id, ...newPart } as unknown as CustomPartStored;
};

export const getCustomPartsFromDB = async (activeUserId?: number | null): Promise<CustomPartStored[]> => {
  return getAllItems<CustomPartStored>(STORE_NAMES.CHAR_CUSTOM_PARTS, activeUserId);
};

export const updateCustomPartImage = async (
  partId: string,
  imageData: string,
  originalWidth: number,
  originalHeight: number,
  activeUserId?: number | null
): Promise<CustomPartStored> => {
  const parts = await getAllItems<CustomPartStored>(STORE_NAMES.CHAR_CUSTOM_PARTS, activeUserId);
  const partToUpdate = parts.find(p => p.partId === partId);
  if (!partToUpdate || typeof partToUpdate.id !== 'number') {
    throw new Error("Part not found in DB for update.");
  }

  const updateData = {
    imageData,
    originalWidth,
    originalHeight,
  };

  await updateItem<CustomPartStored>(STORE_NAMES.CHAR_CUSTOM_PARTS, { ...partToUpdate, ...updateData, updatedAt: new Date().toISOString() }, activeUserId);
  return { ...partToUpdate, ...updateData, updatedAt: new Date().toISOString() };
};

export const deleteCustomPartFromDB = async (partId: string, activeUserId?: number | null): Promise<number> => {
  const parts = await getAllItems<CustomPartStored>(STORE_NAMES.CHAR_CUSTOM_PARTS, activeUserId);
  const target = parts.find(p => p.partId === partId);
  if (!target || typeof target.id !== 'number') {
    return 0;
  }
  await deleteItem(STORE_NAMES.CHAR_CUSTOM_PARTS, target.id);
  return 1;
};

// ---------- Saved Characters ----------
export const saveCharacterToDB = async (
  name: string,
  layers: SavedLayer[],
  thumbnail: string,
  activeUserId?: number | null,
  idToUpdate?: number | null
): Promise<number> => {
  const now = new Date().toISOString();
  const characterData: Partial<SavedCharacterConfiguration> = {
    name,
    layers,
    thumbnail,
    timestamp: Date.now(),
    createdAt: now,
    updatedAt: now,
  };

  if (idToUpdate) {
    await updateItem<SavedCharacterConfiguration>(STORE_NAMES.CHAR_SAVED_CONFIGS, { ...characterData as SavedCharacterConfiguration, id: idToUpdate, updatedAt: new Date().toISOString() }, activeUserId);
    return idToUpdate;
  }
  return addItem<SavedCharacterConfiguration>(STORE_NAMES.CHAR_SAVED_CONFIGS, characterData as Omit<SavedCharacterConfiguration, 'id' | 'createdAt' | 'updatedAt' | 'userId'>, activeUserId);
};

export const getAllSavedCharactersFromDB = async (activeUserId?: number | null): Promise<SavedCharacterConfiguration[]> => {
  const items = await getAllItems<SavedCharacterConfiguration>(STORE_NAMES.CHAR_SAVED_CONFIGS, activeUserId);
  return items.sort((a, b) => b.timestamp - a.timestamp);
};

export const loadCharacterFromDB = async (id: number): Promise<SavedCharacterConfiguration | undefined> => {
  return getItemById<SavedCharacterConfiguration>(STORE_NAMES.CHAR_SAVED_CONFIGS, id);
};

export const deleteCharacterFromDB = async (id: number): Promise<void> => {
  await deleteItem(STORE_NAMES.CHAR_SAVED_CONFIGS, id);
};

// Helper to convert CustomPartStored to CharacterPart for use in the app
export const mapCustomPartToCharacterPart = (customPart: CustomPartStored): CharacterPart => {
  return {
    id: customPart.partId,
    name: customPart.name,
    category: customPart.category,
    imageUrl: customPart.imageData,
    zIndex: customPart.zIndex,
    offsetX: customPart.offsetX,
    offsetY: customPart.offsetY,
    width: customPart.width,
    height: customPart.height,
    isDefault: false,
  };
};