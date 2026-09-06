/**
 * MorphoSyntaxEditor — Morfossintaxe do idioma (CRUD em conlang_syntax).
 */
import React, { useEffect, useState } from "react";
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

interface CaseRow { c: string; marker: string; position: "pre" | "post" }
interface MRow {
  id?: number; langId: string;
  morphologicalType: "agglutinative" | "fusional" | "isolating" | "polysynthetic" | "mixed";
  wordOrder: "SOV" | "SVO" | "VSO" | "VOS" | "OSV" | "OVS" | "free" | "none";
  caseSystem: CaseRow[];
  verbAgreement: string;
  notes: string;
  createdAt?: string; updatedAt?: string; userId?: number;
}

const MORPH_TYPES: MRow["morphologicalType"][] = ["agglutinative", "fusional", "isolating", "polysynthetic", "mixed"];
const WORD_ORDERS: MRow["wordOrder"][] = ["SOV", "SVO", "VSO", "VOS", "OSV", "OVS", "free", "none"];

function src(agr: string): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  agr.split(/\n/).forEach((line) => {
    const i = line.indexOf(":");
    if (i > 0) out[line.slice(0, i).trim()] = line.slice(i + 1).split(",").map((s) => s.trim()).filter(Boolean);
  });
  return out;
}
function dest(rec: Record<string, string[]>): string {
  return Object.entries(rec || {}).map(([k, v]) => `${k}: ${v.join(", ")}`).join("\n");
}

const defaultCase: CaseRow = { c: "", marker: "", position: "post" };

export const MorphoSyntaxEditor: React.FC<Props> = ({ language, currentThemeStyles, translations, activeUserId }) => {
  const { data, refresh, add, update } = useConlangDB<MRow>(CONLANG_STORES.SYNTAX, activeUserId);

  const existing = data.find((x) => x.langId === language.slug);
  const [mt, setMt] = useState<MRow["morphologicalType"]>("mixed");
  const [wo, setWo] = useState<MRow["wordOrder"]>("SVO");
  const [cases, setCases] = useState<CaseRow[]>([defaultCase]);
  const [agr, setAgr] = useState("");
  const [notes, setNotes] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (existing) {
      setMt(existing.morphologicalType || "mixed");
      setWo(existing.wordOrder || "SVO");
      setCases((existing.caseSystem && existing.caseSystem.length ? existing.caseSystem : [defaultCase]).map((x) => ({ c: x.c, marker: x.marker || "", position: x.position || "post" })));
      setAgr(dest(existing.verbAgreement as unknown as Record<string, string[]>));
      setNotes(existing.notes || "");
    }
  }, [existing]);

  const inp = "px-2 py-1 text-sm rounded border bg-transparent";
  const save = async () => {
    const body = {
      langId: language.slug, morphologicalType: mt, wordOrder: wo,
      caseSystem: cases.filter((x) => x.c.trim()),
      verbAgreement: src(agr) as unknown as string,
      notes,
    };
    try {
      if (existing?.id) { await update({ ...existing, ...body }); setMsg("Salvo de novo (atualizado)."); }
      else { await add(body as never); setMsg("Morfossintaxe salva."); }
      refresh();
    } catch (e) { setMsg(e instanceof Error ? e.message : String(e)); }
  };

  const setCase = (i: number, patch: Partial<CaseRow>) => setCases((cs) => cs.map((x, idx) => (idx === i ? { ...x, ...patch } : x)));

  return (
    <div className="p-4">
      <h3 className={`text-lg font-semibold mb-2 ${currentThemeStyles.dashboardSectionHeaderTextClasses}`}>Morfossintaxe — {language.displayName}</h3>
      <p className={currentThemeStyles.dashboardSectionParagraphClasses}>Tipologia, ordem das palavras, casos e concordancia verbal.</p>

      <div className="flex flex-wrap gap-3">
        <label className="flex flex-col text-xs gap-1">
          <span className="opacity-80">Tipo morfologico</span>
          <select value={mt} onChange={(e) => setMt(e.target.value as MRow["morphologicalType"])} className={inp}>
            {MORPH_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
        <label className="flex flex-col text-xs gap-1">
          <span className="opacity-80">Ordem das palavras</span>
          <select value={wo} onChange={(e) => setWo(e.target.value as MRow["wordOrder"])} className={inp}>
            {WORD_ORDERS.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </label>
      </div>

      <div className="mt-3 border-t pt-2">
        <div className="text-sm font-semibold mb-1">Sistema de casos</div>
        {cases.map((cs, i) => (
          <div key={i} className="flex flex-wrap gap-2 mb-1">
            <input value={cs.c} onChange={(e) => setCase(i, { c: e.target.value })} placeholder="caso (ex: acusativo)" className={"w-36 " + inp} />
            <input value={cs.marker} onChange={(e) => setCase(i, { marker: e.target.value })} placeholder="marcador" className={"w-28 " + inp} />
            <select value={cs.position} onChange={(e) => setCase(i, { position: e.target.value as "pre" | "post" })} className={inp}>
              <option value="pre">pre</option><option value="post">post</option>
            </select>
            {cases.length > 1 && <button onClick={() => setCases((csx) => csx.filter((_, idx) => idx !== i))} className="text-xs opacity-70">x</button>}
          </div>
        ))}
        <button onClick={() => setCases((cs) => [...cs, { ...defaultCase }])} className={`text-xs ${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5`}>+ Case</button>
      </div>

      <div className="mt-3 border-t pt-2">
        <div className="text-sm font-semibold mb-1">Concordancia verbal (linhas: chave: val1, val2)</div>
        <textarea value={agr} onChange={(e) => setAgr(e.target.value)} rows={3} className={`w-full ${currentThemeStyles.searchInputClasses} px-2 py-1 rounded border text-xs`} placeholder={"sujeito: eu, tu\nobjeto: o, a"} />
      </div>

      <div className="mt-3 border-t pt-2">
        <div className="text-sm font-semibold mb-1">Notas</div>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className={`w-full ${currentThemeStyles.searchInputClasses} px-2 py-1 rounded border text-xs`} />
      </div>

      <div className="mt-3">
        <button onClick={save} className={`px-3 py-1 rounded text-sm ${currentThemeStyles.primaryButtonClasses}`}>Salvar morfossintaxe</button>
        <span className="text-xs text-amber-600 ml-2">{msg}</span>
      </div>
    </div>
  );
};

export default MorphoSyntaxEditor;
