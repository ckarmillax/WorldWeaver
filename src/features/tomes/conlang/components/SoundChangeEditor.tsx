/**
 * SoundChangeEditor — Editor de regras de evolucao:
 * Transformacoes + Sound Changes (usados pelo WordEvolver).
 */
import React, { useMemo, useState } from "react";
import type { ThemeModeStyles } from "@/themes/defaultTheme";
import type { Translations } from "@/core/types";
import { CONLANG_STORES } from "@/features/tomes/conlang/types";
import { useConlangDB } from "@/features/tomes/conlang/hooks/useConlangDB";

interface Props {
  language: { displayName: string; slug: string };
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  activeUserId: number | null;
}

interface TransformRow {
  id?: number; langId: string; seek: string; replace: string; description: string;
  direction: "in" | "out" | "both" | "double"; createdAt?: string; updatedAt?: string; userId?: number;
}
interface SCRow {
  id?: number; langId: string; seek: string; replace: string; context: string; anticontext: string;
  description: string; order: number; createdAt?: string; updatedAt?: string; userId?: number;
}

const DIRS: Array<TransformRow["direction"]> = ["in", "out", "both", "double"];

function Sub(props: { children: React.ReactNode }) {
  return <div className="border-t pt-2 mt-3">{props.children}</div>;
}

export const SoundChangeEditor: React.FC<Props> = ({ language, currentThemeStyles, translations, activeUserId }) => {
  const { data: transforms, refresh: refT, add: addT, remove: remT } = useConlangDB<TransformRow>(CONLANG_STORES.TRANSFORMS, activeUserId);
  const { data: scs, refresh: refS, add: addS, remove: remS } = useConlangDB<SCRow>(CONLANG_STORES.SOUND_CHANGES, activeUserId);
  const langT = useMemo(() => transforms.filter((t) => t.langId === language.slug), [transforms, language.slug]);
  const langS = useMemo(() => scs.filter((s) => s.langId === language.slug).sort((a, b) => (a.order || 0) - (b.order || 0)), [scs, language.slug]);

  const [tSeek, setTSeek] = useState(""); const [tRep, setTRep] = useState(""); const [tDesc, setTDesc] = useState(""); const [tDir, setTDir] = useState<TransformRow["direction"]>("both");
  const [sSeek, setSSeek] = useState(""); const [sRep, setSRep] = useState(""); const [sCtx, setSCtx] = useState(""); const [sAnti, setSAnti] = useState(""); const [sDesc, setSDesc] = useState(""); const [sOrder, setSOrder] = useState(0);
  const [msg, setMsg] = useState("");

  const inp = "px-2 py-1 text-sm rounded border bg-transparent";
  const lbl = "text-xs opacity-70";

  const addTransform = async () => {
    if (!tSeek.trim()) { setMsg("Informe o fonema a buscar (seek)."); return; }
    try {
      await addT({ langId: language.slug, seek: tSeek.trim(), replace: tRep.trim(), description: tDesc.trim(), direction: tDir });
      setTSeek(""); setTRep(""); setTDesc(""); setMsg("Transformacao adicionada."); refT();
    } catch (e) { setMsg(e instanceof Error ? e.message : String(e)); }
  };

  const addSC = async () => {
    if (!sSeek.trim()) { setMsg("Informe o fonema a buscar (seek)."); return; }
    try {
      await addS({ langId: language.slug, seek: sSeek.trim(), replace: sRep.trim(), context: sCtx.trim(), anticontext: sAnti.trim(), description: sDesc.trim(), order: sOrder });
      setSSeek(""); setSRep(""); setSCtx(""); setSAnti(""); setSDesc(""); setSOrder(0); setMsg("Regra adicionada."); refS();
    } catch (e) { setMsg(e instanceof Error ? e.message : String(e)); }
  };

  return (
    <div className="p-4">
      <h3 className={`text-lg font-semibold mb-2 ${currentThemeStyles.dashboardSectionHeaderTextClasses}`}>
        Regras de Evolucao Sonora — {language.displayName}
      </h3>
      <p className={currentThemeStyles.dashboardSectionParagraphClasses}>
        Transformacoes (globais ao lexema) e Sound Changes (ordenadas) aplicadas pelo WordEvolver.
      </p>
      {msg && <p className="text-xs text-amber-600">{msg}</p>}

      <Sub>
        <h4 className="text-sm font-semibold mb-1">Transformacoes</h4>
        <div className="flex flex-wrap gap-2">
          <input value={tSeek} onChange={(e) => setTSeek(e.target.value)} placeholder="buscar (ex: a)" className={"w-28 " + inp} />
          <input value={tRep} onChange={(e) => setTRep(e.target.value)} placeholder="substituir por" className={"w-28 " + inp} />
          <input value={tDesc} onChange={(e) => setTDesc(e.target.value)} placeholder="descricao" className={"flex-1 min-w-[120px] " + inp} />
          <select value={tDir} onChange={(e) => setTDir(e.target.value as TransformRow["direction"])} className={inp}>
            {DIRS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <button onClick={addTransform} className={`px-3 py-1 rounded text-sm ${currentThemeStyles.primaryButtonClasses}`}>Adicionar</button>
        </div>
        {langT.length === 0 && <p className="text-xs opacity-60 mt-1">Nenhuma transformacao ainda.</p>}
        {langT.map((t) => (
          <div key={t.id ?? t.seek + t.replace} className={`flex items-center justify-between gap-2 p-1 border-b text-sm ${currentThemeStyles.cardClasses}`}>
            <span>{t.seek} &rarr; {t.replace} <span className="opacity-60 text-xs">[{t.direction}] {t.description}</span></span>
            {typeof t.id === "number" && <button onClick={() => remT(t.id as number).then(refT)} className="text-xs opacity-70">x</button>}
          </div>
        ))}
      </Sub>

      <Sub>
        <h4 className="text-sm font-semibold mb-1">Sound Changes (em ordem)</h4>
        <div className="flex flex-wrap gap-2">
          <input value={sSeek} onChange={(e) => setSSeek(e.target.value)} placeholder="buscar" className={"w-24 " + inp} />
          <input value={sRep} onChange={(e) => setSRep(e.target.value)} placeholder="vira" className={"w-24 " + inp} />
          <input value={sCtx} onChange={(e) => setSCtx(e.target.value)} placeholder="contexto" className={"w-24 " + inp} />
          <input value={sAnti} onChange={(e) => setSAnti(e.target.value)} placeholder="anti-contexto" className={"w-28 " + inp} />
          <input type="number" value={sOrder} onChange={(e) => setSOrder(Number(e.target.value) || 0)} className={"w-16 " + inp} title="ordem" />
          <input value={sDesc} onChange={(e) => setSDesc(e.target.value)} placeholder="descricao" className={"flex-1 min-w-[140px] " + inp} />
          <button onClick={addSC} className={`px-3 py-1 rounded text-sm ${currentThemeStyles.primaryButtonClasses}`}>Adicionar</button>
        </div>
        {langS.length === 0 && <p className="text-xs opacity-60 mt-1">Nenhuma sound change ainda.</p>}
        {langS.map((s) => (
          <div key={s.id ?? s.seek + s.order} className={`flex items-center justify-between gap-2 p-1 border-b text-sm ${currentThemeStyles.cardClasses}`}>
            <span>#{s.order} {s.seek} &rarr; {s.replace} <span className="opacity-60 text-xs">{s.context ? " / " + s.context : ""}{s.anticontext ? " (! " + s.anticontext + ")" : ""} {s.description}</span></span>
            {typeof s.id === "number" && <button onClick={() => remS(s.id as number).then(refS)} className="text-xs opacity-70">x</button>}
          </div>
        ))}
      </Sub>
    </div>
  );
};

export default SoundChangeEditor;
