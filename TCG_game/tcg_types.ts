
export enum CardGameSystem {
  YUGIOH = 'Yu-Gi-Oh!',
  MTG = 'Magic: The Gathering',
  WILDFROST = 'Wildfrost',
  DICE_AND_FOLD = 'Dice & Fold', // Renamed from CUSTOM
  CUSTOM_SYSTEM = 'Personalizado', // New generic Custom system
}

export enum CardTypeYGO {
  MONSTER = 'Monstro',
  SPELL = 'Magia',
  TRAP = 'Armadilha',
  SYNCHRO_MONSTER = 'Monstro Sincro',
  XYZ_MONSTER = 'Monstro Xyz',
  PENDULUM_MONSTER = 'Monstro Pêndulo',
  LINK_MONSTER = 'Monstro Link',
}

export enum CardTypeMTG {
  CREATURE = 'Criatura',
  LAND = 'Terreno',
  INSTANT = 'Mágica Instantânea',
  SORCERY = 'Feitiço',
  ENCHANTMENT = 'Encantamento',
  ARTIFACT = 'Artefato',
  PLANESWALKER = 'Planeswalker',
}

export enum CardTypeCustom { // Used by Dice & Fold and Custom System
  CHARACTER = 'Personagem',
  EVENT = 'Evento',
  RESOURCE = 'Recurso',
  ABILITY = 'Habilidade',
  ITEM = 'Item',
}

export enum CardTypeWildfrost {
  COMPANION = 'Companheiro',
  CLUNKER = 'Cacareco',
  ITEM = 'Item',
  CROWN_ABILITY = 'Habilidade de Coroa',
}

export type CardType = CardTypeYGO | CardTypeMTG | CardTypeCustom | CardTypeWildfrost | string; // Allow string for full custom types

export enum CardRarity {
  COMMON = 'Comum',
  UNCOMMON = 'Incomum',
  RARE = 'Rara',
  MYTHIC_RARE = 'Mítica Rara', // MTG
  ULTRA_RARE = 'Ultra Rara', // YGO
  SECRET_RARE = 'Rara Secreta', // YGO
  LEGENDARY = 'Lendária', // Custom
}

export type FoilType = 
  'none' | 
  'prismMetallic' | 
  'spotUv' | 
  'rainbow' |
  'patternedHexagons' | 
  'patternedStars' | 
  'patternedWaves' | 
  'patternedFractals';

export interface Card {
  id: string;
  name: string;
  gameSystem: CardGameSystem;
  cardType: CardType;
  cost: string; // e.g., "2RR", "Discard 1", "Level 4", "2 Crowns"
  attack?: number; // ATK for YGO, Power for MTG, Attack for Wildfrost
  defense?: number; // DEF for YGO, Toughness for MTG, Health for Wildfrost
  levelStar?: number; // For YGO monsters
  rank?: number; // For YGO Xyz monsters or custom systems
  effectText: string;
  flavorText?: string;
  imageUrl?: string; // Base64 string or URL
  rarity: CardRarity;
  customBgColor?: string; // HEX color string, e.g., "#FF0000"
  customTextColor?: string; // HEX color string, e.g., "#FFFFFF" or "#000000"
  foilType?: FoilType; // Replaces isFoil
  // YGO specific
  attribute?: string; // e.g. DARK, LIGHT
  monsterType?: string; // e.g. Warrior, Dragon
  // MTG specific
  colorIdentity?: string[]; // e.g. ['R', 'G']
  cardSuperType?: string; // e.g. Basic, Legendary
  // Wildfrost specific
  counter?: number; // Number of turns before action
  tribe?: string; // e.g. Snow, Shroom, Animal
}

export interface Deck {
  id: string;
  name: string;
  cards: Card[];
  gameSystem: CardGameSystem;
  worldName?: string; // Optional field to associate with a world
}

export interface LoreEntry {
  id: string;
  title: string;
  content: string;
  category: 'Mundo' | 'Facção' | 'Personagem' | 'História' | 'Outro';
}

export interface StoryNodeChoice {
  text: string;
  nextNodeId?: string; // ID of the StoryNode this choice leads to
}

export interface StoryNode {
  id: string;
  title: string;
  storyText: string;
  choices: StoryNodeChoice[];
  isEnding?: boolean;
}

export interface InteractiveStory {
  id: string;
  title: string;
  startNodeId?: string;
  nodes: StoryNode[];
}

export interface GameRules {
  id: string;
  name: string;
  startingLife: number;
  startingHandSize: number;
  maxDeckSize: number;
  minDeckSize: number;
  turnPhases: string[]; // e.g., ["Draw", "Main1", "Combat", "Main2", "End"]
  winConditions: string[];
  customRules: string;
}

export type ActiveTab = 'cardCreator' | 'deckBuilder' | 'worldDeckViewer' | 'rulesForge' | 'cardShowcase';

export enum TCGIntroPhaseType {
  Initial,
  ShowName,
  ShowSlogan,
  FadeOut,
  ShowStudio,
}