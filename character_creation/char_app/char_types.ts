


export enum PartCategory {
  BACKGROUND = 'Fundo',
  TAIL = 'Cauda',
  WING = 'Asa',
  HAIR_BACK = 'Cabelo (Atrás)',
  BODY_BASE = 'Base do Corpo',
  LEG = 'Perna',
  FOOT = 'Pé',
  ARM = 'Braço',
  WAIST = 'Cintura',
  CLOTHING_BOTTOM = 'Roupas (Baixo)',
  SHOES = 'Sapatos',
  CLOTHING_TOP = 'Roupas (Cima)',
  ACCESSORY_GENERAL = 'Acessórios (Geral)',
  NECK = 'Pescoço',
  HEAD = 'Cabeça',
  EAR = 'Orelha',
  MOUTH = 'Boca',
  NOSE = 'Nariz',
  EYES = 'Olhos',
  EYEBROW = 'Sobrancelha',
  HORN = 'Chifre',
  HAIR_SIDE = 'Cabelo (Lado)',
  HAIR_FRONT = 'Cabelo (Frontal)',
  HAIR_TOP = 'Cabelo (Cima)',
  HAIR_AHOGE = 'Cabelo (Ahoge)',
  ACCESSORY_HEAD = 'Acessórios (Cabeça)',
  HAIR_ADDITIONAL = 'Cabelo (Adicionais)',
}

export interface CharacterPart {
  id: string; // Globally unique ID (default_part_X or custom_uuid_Y)
  name: string;
  category: PartCategory;
  imageUrl: string; // URL for defaults, base64 data URI for custom parts
  zIndex: number;
  offsetX: number; // Offset X from top-left of preview area
  offsetY: number; // Offset Y from top-left of preview area
  width: number;   // Display width
  height: number;  // Display height
  isDefault: boolean; // True if it's a pre-defined part
}

export interface CustomPartStored { // Stored in IndexedDB
  id?: number; // Dexie's auto-incrementing primary key
  partId: string; // UUID, unique identifier for this custom part
  name: string;
  category: PartCategory;
  imageData: string; // base64 data
  originalWidth: number;
  originalHeight: number;
  // Rendering properties for when it's converted to CharacterPart
  zIndex: number;
  offsetX: number;
  offsetY: number;
  width: number;
  height: number;
}

export interface Layer {
  instanceId: string;
  part: CharacterPart;
  offsetX: number;
  offsetY: number;
  zIndex: number;
  flipped: boolean;
  scale: number;
}

export interface SavedLayer {
  instanceId: string;
  partId: string;
  offsetX: number;
  offsetY: number;
  zIndex: number;
  flipped: boolean;
  scale?: number;
}

export interface SavedCharacterConfiguration {
  id?: number; // Dexie's auto-incrementing primary key
  name: string;
  timestamp: number;
  layers: SavedLayer[];
  thumbnail?: string;
}

// Props for components that handle part selection
export interface PartSelectionProps {
  onAddPart: (part: CharacterPart) => void;
  availableParts: CharacterPart[];
}
