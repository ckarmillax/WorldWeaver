/**
 * Teia das Relacoes — tipos
 * Relacoes explicitas entre entidades (personagem, cultura/nacao, lingua, mundo, etc).
 */
import { STORE_NAMES, type StoreNameValue } from "@/core/data/IndexedDBProvider";

export type EntityKind =
  | "world" | "character" | "culture" | "language" | "biome"
  | "creature" | "plant" | "glossary" | "literature" | "currency"
  | "map" | "calendar" | "event" | "custom" | "artifact";

export interface KindInfo {
  store: StoreNameValue;
  plural: string;
  color: string;       // cor do no na teia
  worldId?: boolean;
  cultureId?: boolean;
}

export const KIND: Record<EntityKind, KindInfo> = {
  world:     { store: STORE_NAMES.WORLDS,     plural: "Mundos",            color: "#e0b058" },
  character: { store: STORE_NAMES.CHARACTERS, plural: "Personagens",       color: "#e25b5b" },
  culture:   { store: STORE_NAMES.CULTURES,   plural: "Culturas/Nacoes",   color: "#d9833a" },
  language:  { store: STORE_NAMES.CONLANG_LANGS, plural: "Linguas",        color: "#5bc0de" },
  biome:     { store: STORE_NAMES.BIOMES,     plural: "Biomas",            color: "#4caf50", worldId: true },
  creature:  { store: STORE_NAMES.CREATURES,  plural: "Criaturas",         color: "#b96ae0", worldId: true, cultureId: true },
  plant:     { store: STORE_NAMES.PLANTS,     plural: "Plantas",           color: "#8bc34a", worldId: true },
  glossary:  { store: STORE_NAMES.GLOSSARY_ENTRIES, plural: "Termos",      color: "#9e9e9e", worldId: true },
  literature:{ store: STORE_NAMES.LITERARY_WORKS,  plural: "Obras",        color: "#ffa726", worldId: true },
  currency:  { store: STORE_NAMES.CURRENCIES, plural: "Moedas",            color: "#fdd835", worldId: true, cultureId: true },
  map:       { store: STORE_NAMES.MAPS,       plural: "Mapas",             color: "#26a69a", worldId: true },
  calendar:  { store: STORE_NAMES.CALENDARS,  plural: "Calendarios",       color: "#7986cb", worldId: true },
  event:     { store: STORE_NAMES.EVENTS,     plural: "Eventos",           color: "#ef5350", worldId: true },
  custom:    { store: STORE_NAMES.CUSTOM_CULTURAL_ATTRIBUTES, plural: "Costumes", color: "#c0a080", cultureId: true },
  artifact:  { store: STORE_NAMES.ARTIFACTS, plural: "Artefatos", color: "#e6b31c", worldId: true, cultureId: true },
};

export const KIND_KEYS = Object.keys(KIND) as EntityKind[];

export type RelationType = "membership" | "kinship" | "affective" | "nations" | "ownership" | "custom";

export const RELATION_TYPE: Record<RelationType, { label: string; color: string; description: string }> = {
  membership: { label: "Pertencimento",   color: "#fef08a", description: "X pertence a Y (membro de, habita em, e a cultura/lugar de...)" },
  kinship:    { label: "Parentesco",      color: "#f9a8d4", description: "Relacoes de familia entre personagens (pai, mae, irmao, conjugue...)" },
  affective:  { label: "Afetivas",        color: "#f472b6", description: "Amizade, inimizade, aliado, rival, mentor..." },
  nations:    { label: "Nacoes",          color: "#93c5fd", description: "Alianca, guerra, comercio, vassalagem entre nacoes/culturas." },
  ownership:  { label: "Posse",           color: "#a3e635", description: "X e dono de Y (arma, reliquia, artefato, territorio...)" },
  custom:     { label: "Livres",          color: "#cbd5e1", description: "Qualquer outra relacao definida por voce." },
};

export const RELATION_TYPES = Object.keys(RELATION_TYPE) as RelationType[];

export interface Relation {
  id?: number;
  worldId: number | null;
  sourceKind: EntityKind;
  sourceId: number;
  sourceName: string;
  targetKind: EntityKind;
  targetId: number;
  targetName: string;
  type: RelationType;
  label: string;
  direction: "both" | "directed";
  note?: string;
  createdAt?: string;
  updatedAt?: string;
  userId?: number;
}

export interface EntityRef {
  kind: EntityKind;
  id: number;
  name: string;
}
