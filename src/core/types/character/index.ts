/**
 * Tipos do Character Studio (Avatar Maker)
 * ========================================
 * Centralizados em core/types/character para desacoplar
 * os componentes do antigo silo char_app.
 */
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
  id: string;
  name: string;
  category: PartCategory;
  imageUrl: string;
  zIndex: number;
  offsetX: number;
  offsetY: number;
  width: number;
  height: number;
  isDefault: boolean;
}

export interface CustomPartStored {
  id?: number;
  partId: string;
  name: string;
  category: PartCategory;
  imageData: string;
  originalWidth: number;
  originalHeight: number;
  zIndex: number;
  offsetX: number;
  offsetY: number;
  width: number;
  height: number;
  createdAt: string;
  updatedAt: string;
  userId?: number;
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
  id?: number;
  name: string;
  timestamp: number;
  layers: SavedLayer[];
  thumbnail?: string;
  createdAt: string;
  updatedAt: string;
  userId?: number;
}

export interface PartSelectionProps {
  onAddPart: (part: CharacterPart) => void;
  availableParts: CharacterPart[];
}