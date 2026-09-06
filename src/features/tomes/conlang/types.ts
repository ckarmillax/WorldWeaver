/**
 * ColangBuilder Types
 * Módulo para criação de conlangs (idiomas construídos)
 * Baseado no ColangToolbox com melhorias integradas ao WorldWeaver
 */

// ==================== Idioma ====================
export interface Language {
  id?: number;                   // chave numérica autoincrementada (IndexedDB)
  slug: string;                  // identificador estável (UUID) para referência em grafo/FAISS
  worldId: number | null;
  name: string;
  displayName: string;
  description: string;
  direction: 'ltr' | 'rtl' | 'bidi';
  scriptType: 'latin' | 'cyrillic' | 'arabic' | 'chinese' | 'custom' | 'abugida' | 'abjad' | 'syllabary';
  createdAt: string;
  updatedAt: string;
  userId: number | null;
}

// ==================== Character Groups ====================
export type GroupType = 'consonant' | 'vowel' | 'diphthong' | 'liquid' | 'custom';

export interface CharacterGroup {
  id: string;
  langId: string;
  title: string;
  label: string;
  run: string;                    // caractere fonético
  type: GroupType;
  dropoff: number;               // 0-50% de chance de não aparecer
  dropoffOverride: boolean;
}

// ==================== Transformações ====================
export interface Transform {
  id: string;
  langId: string;
  seek: string;                   // caractere buscado
  replace: string;                // caractere substituto
  description: string;
  direction: 'in' | 'out' | 'both' | 'double';
}

// ==================== Sound Changes ====================
export interface SoundChange {
  id: string;
  langId: string;
  seek: string;
  replace: string;
  context: string;
  anticontext: string;
  description: string;
  order: number;                  // ordem de aplicação
}

// ==================== Lexicon ====================
export interface LexiconColumn {
  key: string;
  title: string;
  width: number;
  visible: boolean;
  sortable: boolean;
}

export interface LexiconEntry {
  id: string;
  langId: string;
  word: string;
  phonetic: string;
  definition: string;
  etymology: string;
  notes: string;
  createdAt: string;
  columns: Record<string, string>; // valores customizados
}

// ==================== Word Generation ====================
export interface WordGenConfig {
  languageId: string;
  maxWordLength: number;          // 2-15 sílabas
  monosyllableRate: number;       // 0-100%
  characterGroupDropoff: number;  // 0-100% chance de caractere não aparecer
  maxSyllables: number;           // 2-15
  capitalizeWords: boolean;
  sentencesPerText: number;       // 5-100
  outputStyle: 'text' | 'wordlist' | 'syllables';
  sortBy: 'none' | 'alphabetical' | 'length' | 'frequency';
  sentencePre: { pre: string; post: string };      // declaração
  sentenceInterro: { pre: string; post: string };   // interrogação
  sentenceExcl: { pre: string; post: string };      // exclamação
}

export interface WordGenResult {
  words: string[];
  syllables: string[];
  error?: string;
}

// ==================== Word Evolution ====================
export interface EvolutionTrace {
  word: string;
  rulesApplied: RuleApplication[];
}

export interface RuleApplication {
  rule: SoundChange;
  replaced: string;
  result: string;
}

export type EvolutionOutputStyle = 'outputOnly' | 'inputFirst' | 'outputFirst' | 'rulesApplied';

// ==================== MorphoSyntax ====================
export interface MorphoSyntax {
  id: string;
  langId: string;
  morphologicalType: 'agglutinative' | 'fusional' | 'isolating' | 'polysynthetic' | 'mixed';
  wordOrder: 'SOV' | 'SVO' | 'VSO' | 'VOS' | 'OSV' | 'OVS' | 'free' | 'none';
  caseSystem: Array<{ case: string; marker: string; position: 'pre' | 'post' }>;
  verbAgreement: Record<string, string[]>;
  notes: string;
}

// ==================== Store Names ====================
export const CONLANG_STORES = {
  LANGS: 'conlang_languages',
  CHAR_GROUPS: 'conlang_char_groups',
  TRANSFORMS: 'conlang_transforms',
  SOUND_CHANGES: 'conlang_sound_changes',
  LEXICON: 'conlang_lexicon',
  PRESETS: 'conlang_presets',
  SYNTAX: 'conlang_syntax'
} as const;

// ==================== API Config ====================
export interface ColangApiConfig {
  baseUrl: string;
  timeout: number;
}

export interface GenerateWordRequest {
  config: WordGenConfig;
  charGroups: CharacterGroup[];
}

export interface GenerateWordResponse {
  words: string[];
  syllables: string[];
  error?: string;
}

export interface EvolveWordRequest {
  words: string[];
  charGroups: CharacterGroup[];
  transforms: Transform[];
  soundChanges: SoundChange[];
  outputStyle: EvolutionOutputStyle;
}

export interface EvolveWordResponse {
  results: EvolutionTrace[];
  error?: string;
}