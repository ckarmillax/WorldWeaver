/**
 * alquimiario/types.ts — Alquimiário (materiais + receitas/transmutação).
 * Modelo universal "rpgzão": nome/tipo + atributos custom p/ qualquer sistema.
 */
import type { BaseItem } from "@/core/types";
import type { ItemLink } from "@/features/tomes/apoteca/types";

export const MATERIAL_TYPES = [
  "metal", "cristal", "mineral", "essência", "pó", "reagente", "fungo", "madeira", "tecido", "outro",
] as const;
export type MaterialType = (typeof MATERIAL_TYPES)[number];

export const RECIPE_TYPES = ["mistura", "transmutação", "forja", "destilação", "encantamento", "outro"] as const;
export type RecipeType = (typeof RECIPE_TYPES)[number];

export interface AlchemyMaterial extends BaseItem {
  tipo: string;
  propriedades: string;
  origem: string;
  raridade: string;
  usos: string;
  reacoes: string;
  atributos: Record<string, string>;
  worldId: number | null;
  cultureId: number | null;
}

export interface AlchemyRecipe extends BaseItem {
  tipo: string;
  produtos: ItemLink[];
  ingredientes: ItemLink[];
  processo: string;
  raridade: string;
  atributos: Record<string, string>;
  worldId: number | null;
  cultureId: number | null;
}

export type AlchemyRow = AlchemyMaterial | AlchemyRecipe;