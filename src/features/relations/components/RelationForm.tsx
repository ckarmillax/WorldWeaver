/** Formulario p/ criar relacao entre duas entidades. */
import React, { useEffect, useState } from "react";
import { getAllItems } from "@/core/data/IndexedDBProvider";
import type { Relation, RelationType, EntityKind } from "@/features/relations/types";
import { KIND, KIND_KEYS, RELATION_TYPE, RELATION_TYPES } from "@/features/relations/types";
import type { ThemeModeStyles } from "@/themes/defaultTheme";
import type { Translations } from "@/core/types";

interface Props {
  activeUserId: number | null;
  activeWorldId: number | null;
  onSave: (r: Omit<Relation, "id" | "createdAt" | "updatedAt" | "userId">) => Promise<void>;
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
}

interface Opt { id: number; name: string }

function EntityPicker({ kind, activeUserId, onPick }: { kind: EntityKind; activeUserId: number | null; onPick: (o: Opt | null) => void }) {
  const [items, setItems] = useState<Opt[]>([]);
  useEffect(() => {
    let on = true;
    getAllItems(KIND[kind]?.store ?? "", activeUserId)
      .then((rows: unknown[]) => {
        if (!on) return;
        const list = (rows as Array<Record<string, unknown>> || [])
          .map((r) => ({ id: Number(r.id), name: String(r.name || r.displayName || r.title || r.word || r.nome || "#" + r.id) }))
          .filter((o) => Number.isFinite(o.id) && o.id > 0);
        setItems(list);
      })
      .catch(() => setItems([]));
    return () => { on = false; };
  }, [kind, activeUserId]);

  return (
    <select className="w-full px-2 py-1 rounded border text-sm bg-transparent" onChange={(e) => {
      const i = items.find((o) => String(o.id) === e.target.value);
      onPick(i || null);
    }}>
      <option value="">-- escolha {KIND[kind]?.plural.toLowerCase() || ""} --</option>
      {items.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
    </select>
  );
}

const TYPE_HINT: Record<RelationType, string> = {
  membership: "parede de / povo de / e duma cultura",
  kinship: "pai / mae / irmao / conjugue de",
  affective: "aliado / inimigo / amigo / rival de",
  nations: "alianca / guerra / comercio com",
  ownership: "dono de / possui",
  custom: "livre",
};

export default function RelationForm({ activeUserId, activeWorldId, onSave, currentThemeStyles, translations }: Props) {
  const [sourceKind, setSourceKind] = useState<EntityKind>("character");
  const [source, setSource] = useState<Opt | null>(null);
  const [targetKind, setTargetKind] = useState<EntityKind>("culture");
  const [target, setTarget] = useState<Opt | null>(null);
  const [type, setType] = useState<RelationType>("membership");
  const [label, setLabel] = useState("");
  const [direction, setDirection] = useState<"both" | "directed">("both");
  const [worldId, setWorldId] = useState<number | null>(activeWorldId);
  const [worlds, setWorlds] = useState<Opt[]>([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    getAllItems("worlds", activeUserId).then((rows: unknown[]) => {
      setWorlds((rows as Array<Record<string, unknown>> || []).map((r) => ({ id: Number(r.id), name: String(r.name || r.displayName || "#" + r.id) })).filter((o) => Number.isFinite(o.id)));
    }).catch(() => setWorlds([]));
  }, [activeUserId]);

  const sel = "px-2 py-1 rounded border text-sm bg-transparent";
  const lbl = "text-xs opacity-80";

  const submit = async () => {
    setMsg("");
    if (!source || !target) { setMsg("Escolha origem e destino."); return; }
    if (source.id === target.id && sourceKind === targetKind) { setMsg("Origem e destino nao podem ser o mesmo."); return; }
    try {
      await onSave({
        worldId,
        sourceKind, sourceId: source.id, sourceName: source.name,
        targetKind, targetId: target.id, targetName: target.name,
        type,
        label: label.trim() || `${source.name} — ${TYPE_HINT[type]} ${target.name}`,
        direction,
      });
      setSource(null); setTarget(null); setLabel("");
      setMsg("Relacao criada!");
    } catch (e) { setMsg(e instanceof Error ? e.message : String(e)); }
  };

  return (
    <div className={`p-3 border rounded ${currentThemeStyles.cardClasses}`}>
      <h4 className={`text-sm font-semibold mb-2 ${currentThemeStyles.dashboardSectionHeaderTextClasses}`}>Nova relacao</h4>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <div className={lbl}>Origem (tipo)</div>
          <select className={sel + " w-full"} value={sourceKind} onChange={(e) => { setSourceKind(e.target.value as EntityKind); setSource(null); }}>
            {KIND_KEYS.map((k) => <option key={k} value={k}>{KIND[k].plural}</option>)}
          </select>
          <div className="mt-1"><EntityPicker kind={sourceKind} activeUserId={activeUserId} onPick={setSource} /></div>
        </div>
        <div>
          <div className={lbl}>Destino (tipo)</div>
          <select className={sel + " w-full"} value={targetKind} onChange={(e) => { setTargetKind(e.target.value as EntityKind); setTarget(null); }}>
            {KIND_KEYS.map((k) => <option key={k} value={k}>{KIND[k].plural}</option>)}
          </select>
          <div className="mt-1"><EntityPicker kind={targetKind} activeUserId={activeUserId} onPick={setTarget} /></div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
        <div>
          <div className={lbl}>Tipo / teia</div>
          <select className={sel + " w-full"} value={type} onChange={(e) => setType(e.target.value as RelationType)}>
            {RELATION_TYPES.map((t) => <option key={t} value={t}>{RELATION_TYPE[t].label}</option>)}
          </select>
        </div>
        <div>
          <div className={lbl}>Rotulo da relacao</div>
          <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder={TYPE_HINT[type]} className={sel + " w-full"} />
        </div>
        <div>
          <div className={lbl}>Mundo / Direcao</div>
          <div className="flex gap-2">
            <select className={sel + " flex-1"} value={worldId === null ? "" : String(worldId)} onChange={(e) => setWorldId(e.target.value ? Number(e.target.value) : null)}>
              <option value="">sem mundo</option>
              {worlds.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
            <select className={sel} value={direction} onChange={(e) => setDirection(e.target.value as "both" | "directed")}>
              <option value="both">mútua</option>
              <option value="directed">direcionada</option>
            </select>
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <button onClick={submit} className={`px-3 py-1 rounded text-sm ${currentThemeStyles.primaryButtonClasses}`}>Salvar relacao</button>
        <span className="text-xs text-amber-600">{msg}</span>
      </div>
    </div>
  );
}
