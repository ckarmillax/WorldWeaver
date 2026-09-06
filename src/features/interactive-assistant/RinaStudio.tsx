/**
 * RinaStudio — painel avancado do chat (estilo Silly Tavern, local):
 * Cartao chara_card_v2 + Minha Persona + Lorebooks evoluidos + import/export.
 */
import React, { useState } from "react";
import type { ThemeModeStyles } from "@/themes/defaultTheme";
import { getAllItems } from "@/core/data/IndexedDBProvider";
import { exportCharaCard, importCharaCard, newRinaCard, type useRinaCardStore } from "./cardStore";
import type { useLoreStore } from "./chatStore";
import type { LoreEntryRow } from "./chatStore";

interface Props {
  currentThemeStyles: ThemeModeStyles;
  cardStore: ReturnType<typeof useRinaCardStore>;
  lore: ReturnType<typeof useLoreStore>;
  userPersona: string;
  setUserPersona: (v: string) => void;
}

type LoreRow = LoreEntryRow;

export const RinaStudio: React.FC<Props> = ({ currentThemeStyles, cardStore, lore, userPersona, setUserPersona }) => {
  const [draft, setDraft] = useState(() => (cardStore.active ? { ...cardStore.active } : newRinaCard()));
  const [loreF, setLoreF] = useState({ keyword: "", text: "", constant: false, priority: 0, worldId: null as number | null });
  const [worlds, setWorlds] = useState<{ id: number; name: string }[]>([]);
  const [msg, setMsg] = useState("");
  const inp = "px-2 py-1 text-sm rounded border bg-transparent text-xs";

  React.useEffect(() => {
    getAllItems("worlds", undefined).then((rows: unknown[]) => {
      setWorlds((rows as Array<Record<string, unknown>> || []).map((r) => ({ id: Number(r.id), name: String(r.name || r.displayName || "#" + r.id) })).filter((o) => Number.isFinite(o.id)));
    }).catch(() => setWorlds([]));
  }, []);

  const saveDraft = async () => {
    try { const id = await cardStore.save({ ...draft } as never); cardStore.pickActive(Number(id)); setMsg("Cartao salvo."); }
    catch (e) { setMsg(e instanceof Error ? e.message : String(e)); }
  };
  const exportCard = () => {
    if (!cardStore.active) { setMsg("Nenhum cartao ativo p/ exportar."); return; }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(exportCharaCard(cardStore.active), null, 2)], { type: "application/json" }));
    a.download = (cardStore.active.name || "rina") + "_card_v2.json"; a.click();
  };
  const importCard = async (file: File) => {
    try {
      const card = importCharaCard(JSON.parse(await file.text()));
      await cardStore.save(card as never); setDraft(card); setMsg("Cartao importado (chara_card_v2).");
    } catch (e) { setMsg("Erro ao importar: " + (e instanceof Error ? e.message : String(e))); }
  };
  const addLore = async () => {
    if (!loreF.keyword.trim() && !loreF.constant) { setMsg("Informe palavra-chave (ou marque sempre-presente)."); return; }
    try {
      await (lore as unknown as { addFull: (r: { keyword: string; text: string; constant: boolean; priority: number; worldId: number | null }) => Promise<void> }).addFull(loreF);
      setLoreF({ keyword: "", text: "", constant: false, priority: 0, worldId: null }); setMsg("Lore adicionado.");
    } catch (e) { setMsg(e instanceof Error ? e.message : String(e)); }
  };

  return (
    <div className="space-y-3">
      <p className="text-xs opacity-80">{msg || "Edite o cartao da Rina, sua persona e os lorebooks (tudo local)."}</p>

      <div className="p-2 border rounded">
        <div className="text-sm font-semibold mb-1">Cartao da Rina (chara_card_v2)</div>
        <div className="flex flex-wrap gap-1 mb-1">
          <select value={cardStore.activeId || ""} onChange={(e) => cardStore.pickActive(Number(e.target.value))} className={inp}>
            <option value="">sem cartao</option>
            {cardStore.cards.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <button onClick={() => setDraft(newRinaCard())} className="px-2 py-1 rounded text-xs border">Novo</button>
          <button onClick={() => cardStore.active && typeof cardStore.active.id === "number" && cardStore.remove(cardStore.active.id)} className="px-2 py-1 rounded text-xs border opacity-80">Apagar</button>
          <button onClick={exportCard} className="px-2 py-1 rounded text-xs border">Exportar</button>
          <label className="px-2 py-1 rounded text-xs border cursor-pointer">Importar<input type="file" accept=".json" className="hidden" onChange={(e) => e.target.files?.[0] && importCard(e.target.files[0])} /></label>
        </div>
        <div className="flex flex-wrap gap-2">
          <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="nome" className={"w-28 " + inp} />
          <textarea value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} rows={2} placeholder="descricao" className={"flex-1 min-w-[160px] " + inp} />
          <textarea value={draft.personality} onChange={(e) => setDraft({ ...draft, personality: e.target.value })} rows={2} placeholder="personalidade" className={"flex-1 min-w-[160px] " + inp} />
        </div>
        <div className="mt-1 flex flex-wrap gap-2">
          <textarea value={draft.scenario} onChange={(e) => setDraft({ ...draft, scenario: e.target.value })} rows={2} placeholder="cenario" className={"flex-1 min-w-[160px] " + inp} />
          <textarea value={draft.mesExample} onChange={(e) => setDraft({ ...draft, mesExample: e.target.value })} rows={2} placeholder="exemplos de dialogo" className={"flex-1 min-w-[160px] " + inp} />
        </div>
        <div className="mt-1 flex flex-wrap gap-2">
          <textarea value={draft.firstMes} onChange={(e) => setDraft({ ...draft, firstMes: e.target.value })} rows={1} placeholder="primeira mensagem" className={"flex-1 min-w-[160px] " + inp} />
          <textarea value={draft.greetings.join("\n")} onChange={(e) => setDraft({ ...draft, greetings: e.target.value.split("\n") })} rows={1} placeholder="saudacoes alternativas (uma por linha)" className={"flex-1 min-w-[160px] " + inp} />
          <textarea value={draft.systemPrompt} onChange={(e) => setDraft({ ...draft, systemPrompt: e.target.value })} rows={2} placeholder="system prompt (override)" className={"flex-1 min-w-[200px] " + inp} />
        </div>
        <button onClick={saveDraft} className="mt-1 px-3 py-1 rounded text-sm border">Salvar cartao</button>
      </div>

      <div className="p-2 border rounded">
        <div className="text-sm font-semibold mb-1">Minha persona (quem sou eu no RP)</div>
        <textarea value={userPersona} onChange={(e) => setUserPersona(e.target.value)} rows={2} className={"w-full " + inp} placeholder="ex.: Uma arqueira elfa chamada Sylia, calma e curiosa" />
      </div>

      <div className="p-2 border rounded">
        <div className="text-sm font-semibold mb-1">Lorebooks (palavras-chave / sempre-presente)</div>
        <div className="flex flex-wrap gap-2">
          <input value={loreF.keyword} onChange={(e) => setLoreF({ ...loreF, keyword: e.target.value })} placeholder="palavra-chave" className={"w-32 " + inp} />
          <input value={loreF.text} onChange={(e) => setLoreF({ ...loreF, text: e.target.value })} placeholder="texto do lore" className={"flex-1 min-w-[140px] " + inp} />
          <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={loreF.constant} onChange={(e) => setLoreF({ ...loreF, constant: e.target.checked })} />sempre</label>
          <input type="number" value={loreF.priority || 0} onChange={(e) => setLoreF({ ...loreF, priority: Number(e.target.value) || 0 })} className={"w-16 " + inp} title="prioridade" />
          <select value={loreF.worldId === null ? "" : String(loreF.worldId)} onChange={(e) => setLoreF({ ...loreF, worldId: e.target.value ? Number(e.target.value) : null })} className={inp}>
            <option value="">todos os mundos</option>
            {worlds.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </select>
          <button onClick={addLore} className="px-2 py-1 rounded text-xs border">+ Lore</button>
        </div>
        {lore.entries.length > 0 && (
          <ul className="mt-1 space-y-1 max-h-40 overflow-y-auto">
            {lore.entries.map((en: LoreRow, i) => (
              <li key={i} className="text-xs flex justify-between gap-2 items-start">
                <span><b>{en.constant ? "sempre " : ""}{en.keyword || "(sempre)"}</b> #{en.priority || 0}{en.worldId ? ` (mundo ${en.worldId})` : ""}: {en.text}</span>
                <button onClick={() => typeof en.id === "number" && lore.remove(en.id)} className="opacity-60 shrink-0">x</button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
