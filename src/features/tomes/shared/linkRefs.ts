/**
 * linkRefs — helpers p/ o formato híbrido {id, nome} de vínculos entre tomos.
 */
import type { LinkRef } from "@/core/types";

/** Converte formas (nativas/legadas) para o formato híbrido {id, nome}. */
export function normalizeLinkRef(value: unknown): LinkRef | undefined {
  if (value == null) return undefined;
  if (typeof value === "number" && Number.isFinite(value)) return { id: value, nome: "" };
  if (typeof value === "object") {
    const v = value as LinkRef;
    if (v != null && v.id != null && typeof v.id === "number" && typeof v.nome === "string") {
      return { id: v.id, nome: v.nome };
    }
  }
  return undefined;
}

/** Chave estável p/ <option value>: ID quando existir, senão o nome. */
export function linkKey(link?: LinkRef): string {
  if (!link) return "";
  return link.id > 0 ? String(link.id) : link.nome;
}

/** Nome para exibir; resolve pelo id se faltar o nome (busca em lookup [{id,name}]). */
export function linkDisplay(link: LinkRef | undefined, lookup: Array<{ id?: number; name?: string }> = []): string {
  if (!link) return "";
  if (link.nome) return link.nome;
  const hit = lookup.find((x) => x.id === link.id);
  return hit?.name ?? "";
}