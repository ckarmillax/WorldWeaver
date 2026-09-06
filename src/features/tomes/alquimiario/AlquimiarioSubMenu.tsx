/**
 * AlquimiarioSubMenu — tomo Alquimiário (materiais + receitas/transmutação).
 * Filtrado pelo MUNDO ATIVO + USUÁRIO ativo. Receitas com conectores (ingredientes/produtos).
 */
import React, { useState } from "react";
import type { ThemeModeStyles } from "@/themes/defaultTheme";
import { WindowControls } from "@/shared/components/CommonControls";
import type { Translations } from "@/core/types";
import ConnectorList from "@/shared/components/ConnectorList";
import { useAlquimiarioDB } from "./hooks/useAlquimiarioDB";
import { MATERIAL_TYPES, RECIPE_TYPES, type AlchemyMaterial, type AlchemyRecipe } from "./types";

interface Props {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void;
  activeUserId: number | null;
}

function AttrsEditor({
  theme, value, onChange, show,
}: { theme: ThemeModeStyles; value: Record<string, string>; onChange: (v: Record<string, string>) => void; show: boolean }) {
  const inputCls = `${theme.searchInputClasses} !pl-2 !pr-2 py-1 rounded border text-sm`;
  const keys = Object.keys(value);
  if (!show) return (
    <div className="flex items-center justify-between">
      <label className={`text-sm font-medium ${theme.text}`}>Atributos custom (qualquer sistema)</label>
      <span className="text-xs opacity-70">{keys.length} campo(s)</span>
    </div>
  );
  const setAttr = (k: string, v: string) => onChange({ ...value, [k]: v });
  return (
    <div className="space-y-2">
      {keys.map((k) => (
        <div key={k} className="flex flex-wrap items-center gap-2">
          <input value={k} onChange={(e) => { const v = value[k]; const n = { ...value }; delete n[k]; n[e.target.value] = v || ""; onChange(n); }} className={`${inputCls} w-1/3`} placeholder="nome campo" />
          <input value={value[k] ?? ""} onChange={(e) => setAttr(k, e.target.value)} className={`${inputCls} flex-1`} placeholder="valor" />
          <button type="button" onClick={() => { const n = { ...value }; delete n[k]; onChange(n); }} className={`${theme.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>✕</button>
        </div>
      ))}
      <button type="button" onClick={() => onChange({ ...value, novo_atributo: "" })} className={`${theme.primaryButtonClasses} text-sm !px-3 !py-1`}>＋ adicionar campo</button>
    </div>
  );
}

export const AlquimiarioSubMenu: React.FC<Props> = ({ currentThemeStyles, translations, onGoBack, activeUserId }) => {
  const db = useAlquimiarioDB(activeUserId);
  const [view, setView] = useState<"mat-list" | "mat-form" | "rec-list" | "rec-form">("mat-list");
  const [editingMat, setEditingMat] = useState<AlchemyMaterial | null>(null);
  const [editingRec, setEditingRec] = useState<AlchemyRecipe | null>(null);
  const [showAttrs, setShowAttrs] = useState(false);

  // material form
  const [matName, setMatName] = useState("");
  const [matTipo, setMatTipo] = useState<string>(MATERIAL_TYPES[0]);
  const [matProp, setMatProp] = useState("");
  const [matOrigen, setMatOrigen] = useState("");
  const [matRara, setMatRara] = useState("");
  const [matUsos, setMatUsos] = useState("");
  const [matReacoes, setMatReacoes] = useState("");
  const [matAttrs, setMatAttrs] = useState<Record<string, string>>({});

  // recipe form
  const [recName, setRecName] = useState("");
  const [recTipo, setRecTipo] = useState<string>(RECIPE_TYPES[0]);
  const [recProdutos, setRecProdutos] = useState<AlchemyRecipe["produtos"]>([]);
  const [recIngred, setRecIngred] = useState<AlchemyRecipe["ingredientes"]>([]);
  const [recProcesso, setRecProcesso] = useState("");
  const [recRara, setRecRara] = useState("");
  const [recAttrs, setRecAttrs] = useState<Record<string, string>>({});

  const th = currentThemeStyles;
  const inputCls = `${th.searchInputClasses} !pl-2 !pr-2 py-1 rounded border text-sm`;
  const labelCls = `block text-sm font-medium mb-1 ${th.text}`;
  const savedMsg = translations["alquimiarioSubMenu.saved"] || "Item salvo com sucesso!";

  const openMatCreate = () => {
    setMatName(""); setMatTipo(MATERIAL_TYPES[0]); setMatProp(""); setMatOrigen(""); setMatRara("");
    setMatUsos(""); setMatReacoes(""); setMatAttrs({}); setEditingMat(null); setView("mat-form"); setShowAttrs(false);
  };
  const openMatEdit = (m: AlchemyMaterial) => {
    setMatName(m.name); setMatTipo(m.tipo); setMatProp(m.propriedades); setMatOrigen(m.origem); setMatRara(m.raridade);
    setMatUsos(m.usos); setMatReacoes(m.reacoes); setMatAttrs(m.atributos || {}); setEditingMat(m); setView("mat-form"); setShowAttrs(false);
  };
  const handleMatSave = async () => {
    if (!matName.trim()) return;
    const base = { name: matName.trim(), tipo: matTipo, propriedades: matProp, origem: matOrigen, raridade: matRara, usos: matUsos, reacoes: matReacoes, atributos: matAttrs, worldId: db.worldId, cultureId: null };
    if (editingMat && editingMat.id) await db.updateMaterial({ ...editingMat, ...base });
    else await db.createMaterial(base);
    window.alert(savedMsg); setView("mat-list");
  };
  const handleMatDelete = async (id: number) => { if (window.confirm("Apagar material?")) await db.removeMaterial(id); };

  const openRecCreate = () => {
    setRecName(""); setRecTipo(RECIPE_TYPES[0]); setRecProdutos([]); setRecIngred([]);
    setRecProcesso(""); setRecRara(""); setRecAttrs({}); setEditingRec(null); setView("rec-form"); setShowAttrs(false);
  };
  const openRecEdit = (r: AlchemyRecipe) => {
    setRecName(r.name); setRecTipo(r.tipo); setRecProdutos(r.produtos || []); setRecIngred(r.ingredientes || []);
    setRecProcesso(r.processo); setRecRara(r.raridade); setRecAttrs(r.atributos || {}); setEditingRec(r); setView("rec-form"); setShowAttrs(false);
  };
  const handleRecSave = async () => {
    if (!recName.trim()) return;
    const base = { name: recName.trim(), tipo: recTipo, produtos: recProdutos, ingredientes: recIngred, processo: recProcesso, raridade: recRara, atributos: recAttrs, worldId: db.worldId, cultureId: null };
    if (editingRec && editingRec.id) await db.updateRecipe({ ...editingRec, ...base });
    else await db.createRecipe(base);
    window.alert(savedMsg); setView("rec-list");
  };
  const handleRecDelete = async (id: number) => { if (window.confirm("Apagar receita?")) await db.removeRecipe(id); };
  if (!activeUserId) {
    return (
      <div className={th.cardClasses}>
        <div className={th.cardTitleBarClasses}><WindowControls /><h2 className="font-bold">Alquimiário</h2></div>
        <div className={`p-5 ${th.text}`}>
          {translations["general.selectProfileToContinue"] || "Selecione um usuário ativo para continuar."}
        </div>
      </div>
    );
  }

  const tabBtn = (active: boolean) => `${active ? th.primaryButtonClasses : th.secondaryButtonClasses} px-4 py-1.5 !text-sm`;
  const worldOk = db.worldId != null;

  return (
    <div className={th.cardClasses}>
      <div className={th.cardTitleBarClasses}>
        <WindowControls />
        <h2 className="font-bold">Alquimiário</h2>
        <button onClick={() => { if (window.confirm("Sair do Alquimiário?")) onGoBack(); }} className={`${th.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>Voltar</button>
      </div>
      <div className={`p-5 ${th.text} overflow-y-auto max-h-[calc(100vh-150px)] custom-scrollbar space-y-4`}>
        {!worldOk && (
          <div className="rounded-sm bg-yellow-100 border border-yellow-700 p-2 text-sm text-yellow-900">
            Selecione o <b>mundo ativo</b> no hub dos Tomos para ver e criar itens.
          </div>
        )}
        <div className="flex gap-2">
          <button onClick={() => setView("mat-list")} className={tabBtn(view === "mat-list" || view === "mat-form")}>Materiais</button>
          <button onClick={() => setView("rec-list")} className={tabBtn(view === "rec-list" || view === "rec-form")}>Receitas</button>
        </div>
        {worldOk && (view === "mat-list" || view === "mat-form") && (
          <>
            {view === "mat-list" ? (
              <>
                <button onClick={openMatCreate} className={`${th.primaryButtonClasses} px-4 py-2`}>＋ Adicionar item (Material)</button>
                {db.loading ? <p className="text-sm">Carregando...</p> : db.materials.length === 0 ? (
                  <p className="text-sm opacity-80">Nenhum material no mundo ativo. Clique em "＋ Adicionar item".</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {db.materials.map((m) => (
                      <div key={m.id} className={`${th.cardClasses} p-3`}>
                        <div className="font-semibold">{m.name}</div>
                        <div className="text-xs opacity-80">{m.tipo}{m.raridade ? ` · ${m.raridade}` : ""}</div>
                        <div className="flex gap-2 mt-2">
                          <button onClick={() => openMatEdit(m)} className={`${th.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>Editar</button>
                          <button onClick={() => handleMatDelete(m.id!)} className={`${th.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>Apagar</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-4">
                <div><label className={labelCls}>Nome *</label><input value={matName} onChange={(e) => setMatName(e.target.value)} className={inputCls} placeholder="ex.: Quartzo Negro" /></div>
                <div><label className={labelCls}>Tipo</label><select value={matTipo} onChange={(e) => setMatTipo(e.target.value)} className={inputCls}>{MATERIAL_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}</select></div>
                <div><label className={labelCls}>Raridade</label><input value={matRara} onChange={(e) => setMatRara(e.target.value)} className={inputCls} placeholder="comum / raro..." /></div>
                <div><label className={labelCls}>Propriedades</label><textarea value={matProp} onChange={(e) => setMatProp(e.target.value)} className={inputCls} rows={2} placeholder="cristalino, magnético, reativo..." /></div>
                <div><label className={labelCls}>Origem</label><input value={matOrigen} onChange={(e) => setMatOrigen(e.target.value)} className={inputCls} placeholder="mundo/bioma/região" /></div>
                <div><label className={labelCls}>Usos</label><textarea value={matUsos} onChange={(e) => setMatUsos(e.target.value)} className={inputCls} rows={2} placeholder="para que serve" /></div>
                <div><label className={labelCls}>Reações</label><textarea value={matReacoes} onChange={(e) => setMatReacoes(e.target.value)} className={inputCls} rows={2} placeholder="pares que reagem / neutralizam" /></div>
                <hr className="border-black/20" />
                <AttrsEditor theme={th} value={matAttrs} onChange={setMatAttrs} show={showAttrs} />
                <button onClick={() => setShowAttrs((s) => !s)} className={`${th.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>{showAttrs ? "ocultar atributos" : "mostrar atributos"}</button>
                <div className="flex gap-2 pt-1">
                  <button onClick={handleMatSave} className={`${th.primaryButtonClasses} px-4 py-2`}>Salvar</button>
                  <button onClick={() => setView("mat-list")} className={`${th.secondaryButtonClasses} px-4 py-2`}>Cancelar</button>
                </div>
              </div>
            )}
          </>
        )}
        {worldOk && (view === "rec-list" || view === "rec-form") && (
          <>
            {view === "rec-list" ? (
              <>
                <button onClick={openRecCreate} className={`${th.primaryButtonClasses} px-4 py-2`}>＋ Adicionar item (Receita)</button>
                {db.loading ? <p className="text-sm">Carregando...</p> : db.recipes.length === 0 ? (
                  <p className="text-sm opacity-80">Nenhuma receita no mundo ativo. Clique em "＋ Adicionar item".</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {db.recipes.map((r) => (
                      <div key={r.id} className={`${th.cardClasses} p-3`}>
                        <div className="font-semibold">{r.name}</div>
                        <div className="text-xs opacity-80">{r.tipo}{r.raridade ? ` · ${r.raridade}` : ""}</div>
                        {(r.ingredientes?.length || 0) > 0 && (
                          <div className="text-xs mt-1 flex flex-wrap gap-1">
                            {r.ingredientes!.map((ing, i) => (
                              <span key={i} className="rounded-sm px-1.5 py-0.5 bg-black/5">{ing.kind}: {ing.nome || "(?)"}</span>
                            ))}
                          </div>
                        )}
                        <div className="flex gap-2 mt-2">
                          <button onClick={() => openRecEdit(r)} className={`${th.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>Editar</button>
                          <button onClick={() => handleRecDelete(r.id!)} className={`${th.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>Apagar</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-4">
                <div><label className={labelCls}>Nome *</label><input value={recName} onChange={(e) => setRecName(e.target.value)} className={inputCls} placeholder="ex.: Transmutação de Carne em Pedra" /></div>
                <div><label className={labelCls}>Tipo</label><select value={recTipo} onChange={(e) => setRecTipo(e.target.value)} className={inputCls}>{RECIPE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}</select></div>
                <div><label className={labelCls}>Raridade</label><input value={recRara} onChange={(e) => setRecRara(e.target.value)} className={inputCls} placeholder="rara / lendária..." /></div>
                <div><label className={labelCls}>Ingredientes (com conectores p/ origem)</label>
                  <ConnectorList theme={th} items={recIngred} onChange={setRecIngred} /></div>
                <div><label className={labelCls}>Produtos (resultado)</label>
                  <ConnectorList theme={th} items={recProdutos} onChange={setRecProdutos} /></div>
                <div><label className={labelCls}>Processo</label><textarea value={recProcesso} onChange={(e) => setRecProcesso(e.target.value)} className={inputCls} rows={2} placeholder="destilar, fundir, reagir..." /></div>
                <hr className="border-black/20" />
                <AttrsEditor theme={th} value={recAttrs} onChange={setRecAttrs} show={showAttrs} />
                <button onClick={() => setShowAttrs((s) => !s)} className={`${th.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>{showAttrs ? "ocultar atributos" : "mostrar atributos"}</button>
                <div className="flex gap-2 pt-1">
                  <button onClick={handleRecSave} className={`${th.primaryButtonClasses} px-4 py-2`}>Salvar</button>
                  <button onClick={() => setView("rec-list")} className={`${th.secondaryButtonClasses} px-4 py-2`}>Cancelar</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
export default AlquimiarioSubMenu;