/**
 * ApotecaSubMenu — tomo Boticário (poções, elixires, venenos...).
 * Auto-contido: lista + "＋ adicionar item" + formulário + editar/apagar.
 * Filtrado pelo MUNDO ATIVO + USUÁRIO ativo. Receitas com conectores.
 */
import React, { useMemo, useState } from "react";
import type { ThemeModeStyles } from "@/themes/defaultTheme";
import { WindowControls } from "@/shared/components/CommonControls";
import type { Translations } from "@/core/types";
import ConnectorList from "@/shared/components/ConnectorList";
import { useApotecaDB } from "./hooks/useApotecaDB";
import { CONCOCTION_TYPES, type Concoction } from "./types";

interface Props {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void;
  activeUserId: number | null;
}

export const ApotecaSubMenu: React.FC<Props> = ({ currentThemeStyles, translations, onGoBack, activeUserId }) => {
  const db = useApotecaDB(activeUserId);
  const [mode, setMode] = useState<"list" | "create" | "edit">("list");
  const [editing, setEditing] = useState<Concoction | null>(null);
  const [showAttrs, setShowAttrs] = useState(false);
  const [name, setName] = useState("");
  const [tipo, setTipo] = useState<string>(CONCOCTION_TYPES[0]);
  const [efeito, setEfeito] = useState("");
  const [dosagem, setDosagem] = useState("");
  const [preparo, setPreparo] = useState("");
  const [raridade, setRaridade] = useState("");
  const [efeitoColateral, setEfeitoColateral] = useState("");
  const [descricao, setDescricao] = useState("");
  const [ingredientes, setIngredientes] = useState<Concoction["ingredientes"]>([]);
  const [atributos, setAtributos] = useState<Record<string, string>>({});

  const th = currentThemeStyles;
  const inputCls = `${th.searchInputClasses} !pl-2 !pr-2 py-1 rounded border text-sm`;
  const labelCls = `block text-sm font-medium mb-1 ${th.text}`;
  const saveMsg = translations["apotecaSubMenu.saved"] || "Item salvo com sucesso!";

  const openCreate = () => {
    setName(""); setTipo(CONCOCTION_TYPES[0]); setEfeito(""); setDosagem("");
    setPreparo(""); setRaridade(""); setEfeitoColateral(""); setDescricao("");
    setIngredientes([]); setAtributos({}); setEditing(null); setMode("create"); setShowAttrs(false);
  };
  const openEdit = (item: Concoction) => {
    setName(item.name); setTipo(item.tipo); setEfeito(item.efeito); setDosagem(item.dosagem);
    setPreparo(item.preparo); setRaridade(item.raridade); setEfeitoColateral(item.efeitoColateral);
    setDescricao(item.descricao); setIngredientes(item.ingredientes || []);
    setAtributos(item.atributos || {}); setEditing(item); setMode("edit"); setShowAttrs(false);
  };

  const attrKeys = useMemo(() => Object.keys(atributos), [atributos]);
  const setAttr = (key: string, val: string) => setAtributos((prev) => ({ ...prev, [key]: val }));
  const addAttr = () => setAtributos((prev) => ({ ...prev, ["novo_atributo"]: "" }));

  const handleSave = async () => {
    if (!name.trim()) return;
    const base = {
      name: name.trim(), tipo, efeito, dosagem, preparo, raridade, efeitoColateral, descricao,
      ingredientes, atributos, worldId: db.worldId, cultureId: null,
    };
    if (editing && editing.id) await db.update({ ...editing, ...base });
    else await db.create(base);
    window.alert(saveMsg);
    setMode("list");
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Apagar este item?")) return;
    await db.remove(id);
  };

  if (!activeUserId) {
    return (
      <div className={th.cardClasses}>
        <div className={th.cardTitleBarClasses}><WindowControls /><h2 className="font-bold">Apotecário — Boticário</h2></div>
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
          <h2 className="font-bold">{mode === "create" ? "＋ Novo Item (Boticário)" : `Editar: ${editing?.name || ""}`}</h2>
          <button onClick={() => setMode("list")} className={`${th.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>Voltar</button>
        </div>
        <div className={`p-5 ${th.text} overflow-y-auto max-h-[calc(100vh-150px)] custom-scrollbar space-y-4`}>
          {db.worldId == null && (
            <div className="rounded-sm bg-yellow-100 border border-yellow-700 p-2 text-sm text-yellow-900">
              ⚠ Selecione o <b>mundo ativo</b> no hub dos Tomos antes de salvar.
            </div>
          )}
          <div><label className={labelCls}>Nome *</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} placeholder="ex.: Elixir da Noite Eterna" /></div>
          <div><label className={labelCls}>Tipo</label>
            <select value={tipo} onChange={(e) => setTipo(e.target.value)} className={inputCls}>
              {CONCOCTION_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select></div>
          <div><label className={labelCls}>Raridade</label>
            <input value={raridade} onChange={(e) => setRaridade(e.target.value)} className={inputCls} placeholder="comum / rara / lendária" /></div>
          <div><label className={labelCls}>Efeito</label>
            <textarea value={efeito} onChange={(e) => setEfeito(e.target.value)} className={inputCls} rows={2} placeholder="O que faz / mecânica" /></div>
          <div><label className={labelCls}>Dosagem</label>
            <input value={dosagem} onChange={(e) => setDosagem(e.target.value)} className={inputCls} placeholder="gotas, colher, aplicação..." /></div>
          <div><label className={labelCls}>Preparo</label>
            <textarea value={preparo} onChange={(e) => setPreparo(e.target.value)} className={inputCls} rows={2} placeholder="Passos / tempo" /></div>
          <div><label className={labelCls}>Efeito colateral</label>
            <input value={efeitoColateral} onChange={(e) => setEfeitoColateral(e.target.value)} className={inputCls} placeholder="ex.: dependência se usar >10x" /></div>
          <div><label className={labelCls}>Descrição</label>
            <textarea value={descricao} onChange={(e) => setDescricao(e.target.value)} className={inputCls} rows={2} placeholder="Lore / aparência" /></div>
          <div><label className={labelCls}>Ingredientes (com conectores p/ o tomo de origem)</label>
            <ConnectorList theme={th} items={ingredientes} onChange={setIngredientes} /></div>
          <hr className="border-black/20" />
          <div className="flex items-center justify-between">
            <label className={`text-sm font-medium ${th.text}`}>Atributos custom (qualquer sistema)</label>
            <button onClick={() => setShowAttrs((s) => !s)} className={`${th.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>{showAttrs ? "ocultar" : "mostrar"}</button>
          </div>
          {showAttrs && (
            <div className="space-y-2">
              {attrKeys.map((key) => (
                <div key={key} className="flex flex-wrap items-center gap-2">
                  <input value={key} onChange={(e) => { const val = atributos[key]; setAtributos((prev) => { const next = { ...prev }; delete next[key]; next[e.target.value] = val || ""; return next; }); }} className={`${inputCls} w-1/3`} placeholder="nome campo" />
                  <input value={atributos[key] ?? ""} onChange={(e) => setAttr(key, e.target.value)} className={`${inputCls} flex-1`} placeholder="valor" />
                  <button onClick={() => { const n = { ...atributos }; delete n[key]; setAtributos(n); }} className={`${th.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>✕</button>
                </div>
              ))}
              <button onClick={addAttr} className={`${th.primaryButtonClasses} text-sm !px-3 !py-1`}>＋ adicionar campo</button>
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
        <h2 className="font-bold">Apotecário — Boticário</h2>
        <button onClick={() => { if (window.confirm("Sair do Boticário?")) onGoBack(); }} className={`${th.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>Voltar</button>
      </div>
      <div className={`p-5 ${th.text} overflow-y-auto max-h-[calc(100vh-150px)] custom-scrollbar space-y-4`}>
        <p className="text-sm opacity-90">{translations["apotecaSubMenu.description"] || "Poções, elixires, venenos e tônicos do mundo ativo."}</p>
        {db.worldId == null ? (
          <div className="rounded-sm bg-yellow-100 border border-yellow-700 p-2 text-sm text-yellow-900">
            Selecione o <b>mundo ativo</b> no hub dos Tomos para ver e criar itens.
          </div>
        ) : (
          <>
            <button onClick={openCreate} className={`${th.primaryButtonClasses} px-4 py-2`}>＋ Adicionar item</button>
            {db.loading ? <p className="text-sm">Carregando...</p> : db.items.length === 0 ? (
              <p className="text-sm opacity-80">Nenhum item no mundo ativo ainda. Clique em "＋ Adicionar item".</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {db.items.map((it) => (
                  <div key={it.id} className={`${th.cardClasses} p-3`}>
                    <div className="font-semibold">{it.name}</div>
                    <div className="text-xs opacity-80">{it.tipo}{it.raridade ? ` · ${it.raridade}` : ""}</div>
                    {it.ingredientes.length > 0 && (
                      <div className="text-xs mt-1 flex flex-wrap gap-1">
                        {it.ingredientes.map((ing, i) => (
                          <span key={i} className="rounded-sm px-1.5 py-0.5 bg-black/5">{ing.kind}: {ing.nome || "(?)"}</span>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-2 mt-2">
                      <button onClick={() => openEdit(it)} className={`${th.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>Editar</button>
                      <button onClick={() => handleDelete(it.id!)} className={`${th.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>Apagar</button>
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
export default ApotecaSubMenu;