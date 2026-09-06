/**
 * ActiveWorldBar — seletor do "mundo ativo" (filtra todos os tomos p/ o mundo selecionado).
 */
import React, { useEffect, useState } from "react";
import { getAllItems, STORE_NAMES } from "@/core/data/IndexedDBProvider";
import { useActiveWorld } from "@/core/world/activeWorld";
import type { ThemeModeStyles } from "@/themes/defaultTheme";

interface WorldRow { id?: number; name?: string; displayName?: string }

export const ActiveWorldBar: React.FC<{ activeUserId: number | null; theme: ThemeModeStyles }> = ({ activeUserId, theme }) => {
  const [world, setWorld] = useActiveWorld(activeUserId);
  const [worlds, setWorlds] = useState<WorldRow[]>([]);

  useEffect(() => {
    let on = true;
    getAllItems(STORE_NAMES.WORLDS, activeUserId).then((rows: unknown[]) => {
      if (on) setWorlds((rows as WorldRow[]) || []);
    }).catch(() => { if (on) setWorlds([]); });
    return () => { on = false; };
  }, [activeUserId]);

  const sel = `${theme.searchInputClasses} px-2 py-1 rounded border text-sm`;
  const current = worlds.find((w) => w.id === world);

  return (
    <div className="flex flex-wrap items-center gap-2 min-w-[240px]">
      <span className="text-xs opacity-80 whitespace-nowrap">Mundo ativo:</span>
      <select
        value={world == null ? "" : String(world)}
        onChange={(e) => setWorld(e.target.value ? Number(e.target.value) : null)}
        className={sel}
        title="Todos os tomos mostram itens deste mundo apenas."
      >
        <option value="">— selecionar mundo —</option>
        {worlds.map((w) => <option key={w.id} value={w.id}>{w.name || w.displayName || "#" + w.id}</option>)}
      </select>
      {world != null && current && (
        <span className={`text-xs ${theme.secondaryButtonClasses} !px-2 !py-0.5`}>🌍 {current.name || current.displayName}</span>
      )}
    </div>
  );
};

export default ActiveWorldBar;