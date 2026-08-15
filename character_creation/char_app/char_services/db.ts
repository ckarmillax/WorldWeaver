

import Dexie, { Table } from 'dexie';
import { CustomPartStored, SavedCharacterConfiguration, PartCategory, CharacterPart, SavedLayer } from '../char_types';
import { generateUUID, getZIndexForCategory, PREVIEW_WIDTH, PREVIEW_HEIGHT } from '../char_constants';

export class CharacterCreatorDB extends Dexie {
  customParts!: Table<CustomPartStored, number>;
  savedCharacters!: Table<SavedCharacterConfiguration, number>;

  constructor() {
    super('CharacterCreatorDB');
    (this as any).version(1).stores({
      customParts: '++id, partId, name, category',
      savedCharacters: '++id, name, timestamp',
    });
  }
}

export const db = new CharacterCreatorDB();

// --- Custom Part Functions ---
export const addCustomPartToDB = async (
  name: string,
  category: PartCategory,
  imageData: string,
  originalWidth: number,
  originalHeight: number
): Promise<CustomPartStored> => {
  const partId = generateUUID();
  const aspectRatio = originalWidth / originalHeight;
  let width = 100;

  switch(category) {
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

  const newPart: CustomPartStored = {
    partId,
    name,
    category,
    imageData,
    originalWidth,
    originalHeight,
    zIndex: getZIndexForCategory(category),
    offsetX: Math.round(offsetX),
    offsetY: Math.round(offsetY),
    width: Math.round(width),
    height: Math.round(height),
  };

  const id = await db.customParts.add(newPart);
  return { ...newPart, id };
};

export const getCustomPartsFromDB = async (): Promise<CustomPartStored[]> => {
  return db.customParts.toArray();
};

export const updateCustomPartImage = async (
  partId: string,
  imageData: string,
  originalWidth: number,
  originalHeight: number
): Promise<CustomPartStored> => {
  const partToUpdate = await db.customParts.where('partId').equals(partId).first();
  if (!partToUpdate || typeof partToUpdate.id !== 'number') {
    throw new Error("Part not found in DB for update.");
  }
  
  const updateData = {
    imageData,
    originalWidth,
    originalHeight,
  };

  await db.customParts.update(partToUpdate.id, updateData);
  return { ...partToUpdate, ...updateData };
};


export const deleteCustomPartFromDB = async (partId: string): Promise<number> => {
  // Using .where().delete() is more direct and efficient.
  // It returns a promise with the number of deleted items.
  return await db.customParts.where('partId').equals(partId).delete();
};

// --- Saved Character Functions ---
export const saveCharacterToDB = async (
  name: string,
  layers: SavedLayer[],
  thumbnail: string,
  idToUpdate?: number | null
): Promise<number> => {
  const characterData: Partial<SavedCharacterConfiguration> = {
    name,
    layers,
    thumbnail,
    timestamp: Date.now(),
  };

  if (idToUpdate) {
    await db.savedCharacters.update(idToUpdate, characterData);
    return idToUpdate;
  } else {
    return db.savedCharacters.add(characterData as SavedCharacterConfiguration);
  }
};

export const getAllSavedCharactersFromDB = async (): Promise<SavedCharacterConfiguration[]> => {
  return db.savedCharacters.orderBy('timestamp').reverse().toArray();
};

export const loadCharacterFromDB = async (id: number): Promise<SavedCharacterConfiguration | undefined> => {
  return db.savedCharacters.get(id);
};

export const deleteCharacterFromDB = async (id: number): Promise<void> => {
  await db.savedCharacters.delete(id);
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
