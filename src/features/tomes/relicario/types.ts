/**
 * relicario/types.ts — Artefatos & Relíquias.
 * Campos: tipo, portador, cultura, raridade, condição, poderes, maldição, história,
 * materialBase (conector → Alquimiário) + atributos custom.
 */
import type { BaseItem } from "@/core/types";
import type { ItemLink } from "@/features/tomes/apoteca/types";

export const ARTIFACT_TYPES = [
  "arma", "armadura", "escudo", "relíquia", "corrompido", "ferramenta", "joia", "foco", "outro",
] as const;
export type ArtifactType = (typeof ARTIFACT_TYPES)[number];

export interface Artifact extends BaseItem {
  tipo: string;
  portador: string;
  cultura: string;
  raridade: string;
  condicao: string;
  poderes: string;
  maldicao: string;
  historia: string;
  materialBase: ItemLink[];
  atributos: Record<string, string>;
  worldId: number | null;
  cultureId: number | null;
}