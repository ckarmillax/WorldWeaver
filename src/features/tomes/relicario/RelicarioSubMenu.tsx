/**
 * RelicarioSubMenu — tomo Artefatos & Relíquias.
 * Filtrado pelo MUNDO ATIVO + USUÁRIO ativo. materialBase com conectores → Alquimiário.
 */
import React, { useState } from "react";
import type { ThemeModeStyles } from "@/themes/defaultTheme";
import { WindowControls } from "@/shared/components/CommonControls";
import type { Translations } from "@/core/types";
import ConnectorList from "@/shared/components/ConnectorList";
import { useRelicarioDB } from "./hooks/useRelicarioDB";
import { ARTIFACT_TYPES, type Artifact } from "./types";

interface Props {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void;
  activeUserId: number | null;
}

export const RelicarioSubMenu: React.FC<Props> = ({ currentThemeStyles, translations, onGoBack, activeUserId }) => {
  const db = useRelicarioDB(activeUserId);
  const [mode, setMode] = useState<"list" | "create" | "edit">("list");
  const [editing, setEditing] = useState<Artifact | null>(null);
  const [showAttrs, setShowAttrs] = useState(false);

  const [name, setName] = useState("");
  const [tipo, setTipo] = useState<string>(ARTIFACT_TYPES[0]);
  const [portador, setPortador] = useState("");
  const [cultura, setCultura] = useState("");
  const [raridade, setRaridade] = useState("");
  const [condicao, setCondicao] = useState("");
  const [poderes, setPoderes] = useState("");
  const [maldicao, setMaldicao] = useState("");
  const [historia, setHistoria] = useState("");
  const [materialBase, setMaterialBase] = useState<Artifact["materialBase"]>([]);
  const [atributos, setAtributos] = useState<Record<string, string>>({});

  const th = currentThemeStyles;
  const inputCls = `${th.searchInputClasses} !pl-2 !pr-2 py-1 rounded border text-sm`;
  const labelCls = `block text-sm font-medium mb-1 ${th.text}`;
  const savedMsg = translations["relicarioSubMenu.saved"] || "Item salvo com sucesso!";
  const attrKeys = Object.keys(atributos);
  const setAttr = (k: string, v: string) => setAtributos((p) => ({ ...p, [k]: v }));

  const openCreate = () => {
    setName(""); setTipo(ARTIFACT_TYPES[0]); setPortador(""); setCultura(""); setRaridade("");
    setCondicao(""); setPoderes(""); setMaldicao(""); setHistoria(""); setMaterialBase([]);
    setAtributos({}); setEditing(null); setMode("create"); setShowAttrs(false);
  };
  const openEdit = (a: Artifact) => {
    setName(a.name); setTipo(a.tipo); setPortador(a.portador); setCultura(a.cultura); setRaridade(a.raridade);
    setCondicao(a.condicao); setPoderes(a.poderes); setMaldicao(a.maldicao); setHistoria(a.historia);
    setMaterialBase(a.materialBase || []); setAtributos(a.atributos || {}); setEditing(a); setMode("edit"); setShowAttrs(false);
  };
  const handleSave = async () => {
    if (!name.trim()) return;
    const base = {
      name: name.trim(), tipo, portador, cultura, raridade, condicao, poderes, maldicao, historia,
      materialBase, atributos, worldId: db.worldId, cultureId: null,
    };
    if (editing && editing.id) await db.update({ ...editing, ...base });
    else await db.create(base);
    window.alert(savedMsg); setMode("list");
  };
  const handleDelete = async (id: number) => { if (window.confirm("Apagar artefato/relíquia?")) await db.remove(id); };

  if (!activeUserId) {
    return (
      <div className={th.cardClasses}>
        <div className={th.cardTitleBarClasses}><WindowControls /><h2 className="font-bold">Artefatos & Relíquias</h2></div>
        <div className={`p-5 ${th.text}`}>
          {translations["general.selectProfileToContinue"] || "Selecione um usuário ativo para continuar."}
        </div>
      </div>
    );
  }

  if (mode === "create" || mode === "edit") {
    return (
      <div className={th.cardClasses}>
        <div className={th.cardTitleBarClasses}>
          <WindowControls />
          <h2 className="font-bold">{mode === "create" ? "＋ Novo Artefato/Relíquia" : `Editar: ${editing?.name || ""}`}</h2>
          <button onClick={() => setMode("list")} className={`${th.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>Voltar</button>
        </div>
        <div className={`p-5 ${th.text} overflow-y-auto max-h-[calc(100vh-150px)] custom-scrollbar space-y-4`}>
          {db.worldId == null && (
            <div className="rounded-sm bg-yellow-100 border border-yellow-700 p-2 text-sm text-yellow-900">⚠ Selecione o <b>mundo ativo</b> no hub dos Tomos antes de salvar.</div>
          )}
          <div><label className={labelCls}>Nome *</label><input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} placeholder="ex.: Lâmina do Crepúsculo" /></div>
          <div><label className={labelCls}>Tipo</label><select value={tipo} onChange={(e) => setTipo(e.target.value)} className={inputCls}>{ARTIFACT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}</select></div>
          <div><label className={labelCls}>Portador</label><input value={portador} onChange={(e) => setPortador(e.target.value)} className={inputCls} placeholder="personagem que o carrega" /></div>
          <div><label className={labelCls}>Cultura</label><input value={cultura} onChange={(e) => setCultura(e.target.value)} className={inputCls} placeholder="cultura que o venera" /></div>
          <div><label className={labelCls}>Raridade</label><input value={raridade} onChange={(e) => setRaridade(e.target.value)} className={inputCls} placeholder="comum / lendário..." /></div>
          <div><label className={labelCls}>Condição</label><input value={condicao} onChange={(e) => setCondicao(e.target.value)} className={inputCls} placeholder="intacto / danificado / quebrado" /></div>
          <div><label className={labelCls}>Poderes / Efeitos</label><textarea value={poderes} onChange={(e) => setPoderes(e.target.value)} className={inputCls} rows={2} placeholder="o que faz" /></div>
          <div><label className={labelCls}>Maldição</label><textarea value={maldicao} onChange={(e) => setMaldicao(e.target.value)} className={inputCls} rows={2} placeholder="custo/amaldiçoado?" /></div>
          <div><label className={labelCls}>História</label><textarea value={historia} onChange={(e) => setHistoria(e.target.value)} className={inputCls} rows={2} placeholder="lore / origem" /></div>
          <div><label className={labelCls}>Material base (conector → Alquimiário)</label>
            <ConnectorList theme={th} items={materialBase} onChange={setMaterialBase} /></div>
          <hr className="border-black/20" />
          <div className="flex items-center justify-between">
            <label className={`text-sm font-medium ${th.text}`}>Atributos custom</label>
            <button onClick={() => setShowAttrs((s) => !s)} className={`${th.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>{showAttrs ? "ocultar" : "mostrar"}</button>
          </div>
          {showAttrs && (
            <div className="space-y-2">
              {attrKeys.map((k) => (
                <div key={k} className="flex flex-wrap items-center gap-2">
                  <input value={k} onChange={(e) => { const v = atributos[k]; setAtributos((p) => { const n = { ...p }; delete n[k]; n[e.target.value] = v || ""; return n; }); }} className={`${inputCls} w-1/3`} placeholder="nome campo" />
                  <input value={atributos[k] ?? ""} onChange={(e) => setAttr(k, e.target.value)} className={`${inputCls} flex-1`} placeholder="valor" />
                  <button onClick={() => { const n = { ...atributos }; delete n[k]; setAtributos(n); }} className={`${th.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>✕</button>
                </div>
              ))}
              <button onClick={() => setAtributos((p) => ({ ...p, novo_atributo: "" }))} className={`${th.primaryButtonClasses} text-sm !px-3 !py-1`}>＋ adicionar campo</button>
            </div>
          )}
          <div className="flex gap-2 pt-2">
            <button onClick={handleSave} className={`${th.primaryButtonClasses} px-4 py-2`}>Salvar</button>
            <button onClick={() => setMode("list")} className={`${th.secondaryButtonClasses} px-4 py-2`}>Cancelar</button>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className={th.cardClasses}>
      <div className={th.cardTitleBarClasses}>
        <WindowControls />
        <h2 className="font-bold">Artefatos & Relíquias</h2>
        <button onClick={() => { if (window.confirm("Sair do Relicário?")) onGoBack(); }} className={`${th.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>Voltar</button>
      </div>
      <div className={`p-5 ${th.text} overflow-y-auto max-h-[calc(100vh-150px)] custom-scrollbar space-y-4`}>
        <p className="text-sm opacity-90">{translations["relicarioSubMenu.description"] || "Artefatos, armas, relíquias e itens corrompidos do mundo ativo."}</p>
        {db.worldId == null ? (
          <div className="rounded-sm bg-yellow-100 border border-yellow-700 p-2 text-sm text-yellow-900">Selecione o <b>mundo ativo</b> no hub dos Tomos para ver e criar itens.</div>
        ) : (
          <>
            <button onClick={openCreate} className={`${th.primaryButtonClasses} px-4 py-2`}>＋ Adicionar item</button>
            {db.loading ? <p className="text-sm">Carregando...</p> : db.items.length === 0 ? (
              <p className="text-sm opacity-80">Nenhum artefato no mundo ativo ainda. Clique em "＋ Adicionar item".</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {db.items.map((a) => (
                  <div key={a.id} className={`${th.cardClasses} p-3`}>
                    <div className="font-semibold">{a.name}</div>
                    <div className="text-xs opacity-80">{a.tipo}{a.raridade ? ` · ${a.raridade}` : ""}{a.condicao ? ` · ${a.condicao}` : ""}</div>
                    {a.portador && <div className="text-xs opacity-80 mt-0.5">Portador: {a.portador}</div>}
                    {a.cultura && <div className="text-xs opacity-80">Cultura: {a.cultura}</div>}
                    <div className="flex gap-2 mt-2">
                      <button onClick={() => openEdit(a)} className={`${th.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>Editar</button>
                      <button onClick={() => handleDelete(a.id!)} className={`${th.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>Apagar</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
export default RelicarioSubMenu;