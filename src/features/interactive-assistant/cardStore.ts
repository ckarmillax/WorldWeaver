/**
 * cardStore — cartão de personagem (style chara_card_v2), persona do usuário
 * e lorebooks evoluídos (constant/selective/prioridade/por mundo). Tudo local.
 */
import { useCallback, useEffect, useState } from "react";
import { getAllItems, addItem, updateItem, deleteItem, STORE_NAMES } from "@/core/data/IndexedDBProvider";
import type { LoreEntryRow } from "./chatStore";

export interface RinaCard {
  id?: number;
  name: string;
  description: string;
  personality: string;
  scenario: string;
  firstMes: string;
  greetings: string[];
  mesExample: string;
  systemPrompt: string;
  createdAt?: string;
  updatedAt?: string;
  userId?: number;
}

export interface CharaCardV2 {
  spec: string;
  spec_version: string;
  data: {
    name: string;
    description: string | string[];
    personality: string;
    scenario: string;
    first_mes: string;
    mes_example: string;
    system_prompt?: string;
    alternate_greetings: string[];
    tags?: string[];
  };
}

const LS_ACTIVE_CARD = "worldweaver-rina-active-card";
const LS_USER_PERSONA = "worldweaver-rina-user-persona";

function loadUserPersona(): string {
  try { return localStorage.getItem(LS_USER_PERSONA) || ""; } catch { return ""; }
}
export { loadUserPersona };

export function saveUserPersona(p: string) {
  try { localStorage.setItem(LS_USER_PERSONA, p); } catch { /* ignore */ }
}

export function newRinaCard(): RinaCard {
  return { name: "Rina", description: "", personality: "", scenario: "", firstMes: "", greetings: [], mesExample: "", systemPrompt: "" };
}

export function useRinaCardStore(userId?: number | null) {
  const [cards, setCards] = useState<RinaCard[]>([]);
  const [activeId, setActiveId] = useState<number>(() => {
    try { return Number(localStorage.getItem(LS_ACTIVE_CARD)) || 0; } catch { return 0; }
  });

  const refresh = useCallback(async () => {
    try { setCards((await getAllItems(STORE_NAMES.RINA_CARDS, userId)) as unknown as RinaCard[]); }
    catch { setCards([]); }
  }, [userId]);

  useEffect(() => { refresh(); }, [refresh]);

  const pickActive = useCallback((id: number) => {
    setActiveId(id);
    try { localStorage.setItem(LS_ACTIVE_CARD, String(id)); } catch { /* ignore */ }
  }, []);

  const save = useCallback(async (c: Partial<RinaCard> & Pick<RinaCard, "name">) => {
    if (c.id) { await updateItem(STORE_NAMES.RINA_CARDS, c as never, userId); await refresh(); return c.id; }
    const id = (await addItem(STORE_NAMES.RINA_CARDS, c as never, userId)) as number;
    await refresh();
    if (!activeId) pickActive(id);
    return id;
  }, [userId, refresh, activeId, pickActive]);

  const remove = useCallback(async (id: number) => {
    await deleteItem(STORE_NAMES.RINA_CARDS, id);
    await refresh();
  }, [refresh]);

  const active = cards.find((c) => c.id === activeId) || null;

  return { cards, active, activeId, pickActive, save, remove, refresh };
}

/** Monta o system prompt a partir do cartão (override ou composto) + persona do usuário. */
export function buildSystemPrompt(card: RinaCard | null, userPersona: string): string {
  const parts: string[] = [];
  if (card?.systemPrompt?.trim()) {
    parts.push(card.systemPrompt.trim());
  } else if (card) {
    if (card.description.trim()) parts.push("Descrição: " + card.description.trim());
    if (card.personality.trim()) parts.push("Personalidade: " + card.personality.trim());
    if (card.scenario.trim()) parts.push("Cenário: " + card.scenario.trim());
    if (card.mesExample.trim()) parts.push("Exemplos de diálogo:\n" + card.mesExample.trim());
    if (parts.length === 0) parts.push("Você é Rina, a assistente do WorldWeaver — responda sempre em português brasileiro.");
    parts.push("Você é " + (card.name || "Rina") + ". Responda em português brasileiro, seja criativa e detalhada.");
  }
  if (userPersona.trim()) parts.push("Sobre o usuário que fala com você: " + userPersona.trim());
  const joined = parts.join("\n\n").trim();
  return joined || "Você é Rina, a assistente do WorldWeaver. Responda sempre em português brasileiro.";
}

/** Lorebook evoluído: entradas constantes (sempre) + seletivas (por keyword), ordenadas por prioridade. */
export function buildLoreContext(lore: LoreEntryRow[], text: string, worldId?: number | null): string {
  const rel = (lore || []).filter((e) => {
    const w = e.worldId == null || worldId == null || e.worldId === worldId;
    if (!w) return false;
    if (e.constant) return true;
    return !!(e.keyword && text.toLowerCase().includes(e.keyword.toLowerCase()));
  });
  rel.sort((a, b) => (a.priority || 0) - (b.priority || 0));
  return rel.map((e) => e.text).join("\n");
}

/** Exporta um cartão para chara_card_v2 (interop com Silly Tavern/NyxTavern). */
export function exportCharaCard(card: RinaCard): CharaCardV2 {
  return {
    spec: "chara_card_v2",
    spec_version: "2.0",
    data: {
      name: card.name,
      description: card.description,
      personality: card.personality,
      scenario: card.scenario,
      first_mes: card.firstMes,
      mes_example: card.mesExample,
      system_prompt: card.systemPrompt || undefined,
      alternate_greetings: card.greetings || [],
    },
  };
}

/** Importa um chara_card_v2 (JSON) para RinaCard. */
export function importCharaCard(json: CharaCardV2): RinaCard {
  const d = json?.data || ({} as CharaCardV2["data"]);
  return {
    name: d.name || "Rina",
    description: Array.isArray(d.description) ? d.description.join("\\n") : (d.description || ""),
    personality: d.personality || "",
    scenario: d.scenario || "",
    firstMes: d.first_mes || "",
    greetings: Array.isArray(d.alternate_greetings) ? d.alternate_greetings : [],
    mesExample: d.mes_example || "",
    systemPrompt: d.system_prompt || "",
  };
}