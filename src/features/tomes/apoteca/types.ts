/**
 * apoteca/types.ts — Boticário (poções, elixires, venenos...).
 * Modelo universal "rpgzão": nome/tipo obrigatórios + atributos custom p/ qualquer sistema.
 */
import type { BaseItem } from "@/core/types";

export type ItemSourceKind =
  | "planta"
  | "fungo"
  | "criatura"
  | "mineral"
  | "cristal"
  | "material"
  | "artefato"
  | "outro";

export interface ItemLink {
  kind: ItemSourceKind;
  itemId: number | null;
  nome: string;
  quantidade?: string;
}

export const CONCOCTION_TYPES = [
  "poção",
  "elixir",
  "veneno",
  "antídoto",
  "tônico",
  "reagente",
  "filtro",
] as const;
export type ConcoctionType = (typeof CONCOCTION_TYPES)[number];

export interface Concoction extends BaseItem {
  tipo: string;
  descricao: string;
  efeito: string;
  dosagem: string;
  preparo: string;
  raridade: string;
  efeitoColateral: string;
  ingredientes: ItemLink[];
  atributos: Record<string, string>;
  worldId: number | null;
  cultureId: number | null;
}

export interface NewConcoction {
  name: string;
  tipo: string;
  descricao: string;
  efeito: string;
  dosagem: string;
  preparo: string;
  raridade: string;
  efeitoColateral: string;
  ingredientes: ItemLink[];
  atributos: Record<string, string>;
  worldId: number | null;
  cultureId: number | null;
}

/** Mapa (tipo do item-ingrediente) -> store a ser aberta pelo conector. */
export const KIND_STORE_MAP: Record<ItemSourceKind, string> = {
  planta: "plants",
  fungo: "plants",
  criatura: "creatures",
  mineral: "alchemy_materials",
  cristal: "alchemy_materials",
  material: "alchemy_materials",
  artefato: "artifacts",
  outro: "",
};