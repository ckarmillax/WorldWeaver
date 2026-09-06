

import { CardGameSystem, CardTypeYGO, CardTypeMTG, CardTypeCustom, CardTypeWildfrost, CardRarity } from '@/features/tcg/tcg_types';

export const APP_TITLE = "CardWeaver Studio";

export const GAME_SYSTEMS = Object.values(CardGameSystem);
export const YGO_CARD_TYPES = Object.values(CardTypeYGO);
export const MTG_CARD_TYPES = Object.values(CardTypeMTG);
export const CUSTOM_CARD_TYPES = Object.values(CardTypeCustom); // Used for Dice & Fold and Custom System
export const WILDFROST_CARD_TYPES = Object.values(CardTypeWildfrost);
export const CARD_RARITIES = Object.values(CardRarity);

export const YGO_ATTRIBUTES = ["TREVAS", "LUZ", "TERRA", "ÁGUA", "FOGO", "VENTO", "DIVINO"];
export const YGO_MONSTER_TYPES_SAMPLE = [
  "Dragão", "Mago", "Zumbi", "Guerreiro", "Guerreiro-Besta", "Besta", "Besta Alada", "Demônio", "Fada", "Inseto", 
  "Dinossauro", "Réptil", "Peixe", "Serpente Marinha", "Máquina", "Trovão", "Aqua", "Piro", "Rocha", "Planta", 
  "Psíquico", "Serpe", "Cyberse", "Besta Divina", "Criador de Magias", "Anjo Caído"
];

export const MTG_COLORS = [
  { id: 'W', name: 'Branco', symbol: 'W', className: 'mana-W' },
  { id: 'U', name: 'Azul', symbol: 'U', className: 'mana-U' },
  { id: 'B', name: 'Preto', symbol: 'B', className: 'mana-B' },
  { id: 'R', name: 'Vermelho', symbol: 'R', className: 'mana-R' },
  { id: 'G', name: 'Verde', symbol: 'G', className: 'mana-G' },
  { id: 'C', name: 'Incolor', symbol: 'C', className: 'mana-C' }
];

export const WILDFROST_TRIBES_SAMPLE = ["Neve", "Cogumelo", "Animal", "Gnomo", "Amuleto de Pedra", "Sucata", "Fantasma", "Baga"];

// PREDEFINED_COLORS has been removed. User can save their own swatches.
// export const PREDEFINED_COLORS = [
//   '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF',
//   '#000000', '#FFFFFF', '#800000', '#008000', '#000080', '#808000',
//   '#800080', '#008080', '#808080', '#C0C0C0', '#FFA500', '#A52A2A',
//   '#FFC0CB', '#E6E6FA', '#F5DEB3', '#ADD8E6', '#90EE90', '#FFB6C1',
// ];