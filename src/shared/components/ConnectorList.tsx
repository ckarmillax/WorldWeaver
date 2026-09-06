/**
 * ConnectorList — lista reutilizável de "ingredientes/componentes" com conector de origem.
 * Cada linha tem: tipo (planta/fungo/criatura/mineral/cristal/material/artefato) + nome + qtd +
 * botão "🔗 conector" que abre o item no tomo de origem (onOpen).
 * Usado no Boticário (receitas), Alquimiário (receitas/materiais) e Artefatos (materialBase).
 */
import React from "react";
import type { ThemeModeStyles } from "@/themes/defaultTheme";
import type { ItemSourceKind, ItemLink } from "@/features/tomes/apoteca/types";

const KINDS: ItemSourceKind[] = ["planta", "fungo", "criatura", "mineral", "cristal", "material", "artefato", "outro"];
const KIND_LABEL: Record<ItemSourceKind, string> = {
  planta: "Planta", fungo: "Fungo", criatura: "Criatura", mineral: "Mineral",
  cristal: "Cristal", material: "Material", artefato: "Artefato", outro: "Outro",
};

export interface ConnectorListProps {
  theme: ThemeModeStyles;
  items: ItemLink[];
  onChange: (items: ItemLink[]) => void;
  onOpen?: (link: ItemLink) => void;
  label?: string;
  placeholder?: string;
}

export const ConnectorList: React.FC<ConnectorListProps> = ({ theme, items, onChange, onOpen, label, placeholder }) => {
  const inputCls = `${theme.searchInputClasses} !pl-2 !pr-2 py-1 rounded border text-sm`;
  const update = (i: number, patch: Partial<ItemLink>) => {
    onChange(items.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));
  };
  const add = () => onChange([...items, { kind: "planta", itemId: null, nome: "", quantidade: "" }]);
  const remove = (i: number) => onChange(items.filter((_, idx) => idx !== i));

  return (
    <div className="space-y-2">
      {label && <span className="block text-xs font-semibold opacity-90">{label}</span>}
      {items.map((it, i) => (
        <div key={i} className="flex flex-wrap items-center gap-2">
          <select
            value={it.kind}
            onChange={(e) => update(i, { kind: e.target.value as ItemSourceKind })}
            className={`${theme.searchInputClasses} !pl-1.5 !pr-1.5 py-1 rounded border text-sm w-26`}
          >
            {KINDS.map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}
          </select>
          <input
            type="text"
            placeholder={placeholder || "ex.: coração de orc"}
            value={it.nome}
            onChange={(e) => update(i, { nome: e.target.value })}
            className={`${inputCls} flex-1 min-w-[150px]`}
          />
          <input
            type="text"
            placeholder="qtd"
            value={it.quantidade ?? ""}
            onChange={(e) => update(i, { quantidade: e.target.value })}
            className={`${inputCls} w-20`}
          />
          <button
            type="button"
            onClick={() => onOpen && onOpen(it)}
            disabled={!onOpen || it.itemId == null}
            className={`${theme.secondaryButtonClasses} !px-2 !py-1 !text-xs`}
            title={it.itemId != null ? "Abrir no tomo de origem" : "Conecte a um item de origem"}
          >
            🔗
          </button>
          <button
            type="button"
            onClick={() => remove(i)}
            className={`${theme.secondaryButtonClasses} !px-2 !py-1 !text-xs`}
            title="Remover item"
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={add}
        className={`${theme.primaryButtonClasses} text-sm !px-3 !py-1`}
      >
        ＋ adicionar item
      </button>
    </div>
  );
};

export default ConnectorList;