/**
 * LanguageCreator — Formulario modal para criar/editar idioma
 */
import React, { useState } from "react";
import type { ThemeModeStyles } from "@/themes/defaultTheme";
import type { Translations } from "@/types";
import type { Language } from "@/tomes_of_creation/conlang_builder/types";
import { LANGUAGE_PRESETS } from "@/tomes_of_creation/conlang_builder/data/presets";

interface Props {
  language: Language | null;
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onSave: (lang: Partial<Language>) => void;
  onCancel: () => void;
}

export const LanguageCreator: React.FC<Props> = ({ language, currentThemeStyles, onSave, onCancel }) => {
  const [name, setName] = useState(language?.name || "");
  const [displayName, setDisplayName] = useState(language?.displayName || "");
  const [description, setDescription] = useState(language?.description || "");
  const [direction, setDirection] = useState<Language["direction"]>(language?.direction || "ltr");
  const [scriptType, setScriptType] = useState<Language["scriptType"]>(language?.scriptType || "latin");
  const [preset, setPreset] = useState<string>(language?.scriptType === "latin" ? "latin-like" : "custom");
  const presetInfo = LANGUAGE_PRESETS.find((p) => p.id === preset);
  const inputCls = `w-full ${currentThemeStyles.searchInputClasses}`;
  const labelCls = `block text-sm font-medium mb-1 ${currentThemeStyles.text}`;

  const save = () => {
    if (!name.trim()) { alert("Nome e obrigatorio"); return; }
    onSave({ name: name.trim(), displayName: displayName.trim(), description: description.trim(), direction, scriptType });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className={`${currentThemeStyles.cardClasses} w-full max-w-lg mx-4`}>
        <header className={currentThemeStyles.cardTitleBarClasses}>
          <h3 className="font-bold text-sm">{language ? "Editar Idioma" : "Criar Idioma"}</h3>
        </header>
        <div className="p-4 space-y-3">
          <div>
            <label className={labelCls}>Nome do Idioma</label>
            <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Quenya, Sindarin..." />
          </div>
          <div>
            <label className={labelCls}>Nome de Exibicao</label>
            <input className={inputCls} value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Descricao</label>
            <textarea className={`w-full border border-current p-2`} value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Direcao</label>
              <select className={`w-full border border-current p-1`} value={direction} onChange={(e) => setDirection(e.target.value as Language["direction"])}>
                <option value="ltr">LTR</option><option value="rtl">RTL</option><option value="bidi">Bidi</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Tipo de Escrita</label>
              <select className={`w-full border border-current p-1`} value={scriptType} onChange={(e) => setScriptType(e.target.value as Language["scriptType"])}>
                <option value="latin">Latim</option><option value="cyrillic">Cirilico</option><option value="arabic">Arabe</option>
                <option value="chinese">Chines</option><option value="custom">Personalizado</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelCls}>Preset de Referencia</label>
            <select className={`w-full border border-current p-1`} value={preset} onChange={(e) => setPreset(e.target.value)}>
              {LANGUAGE_PRESETS.map((p) => <option key={p.id} value={p.id}>{p.displayName}</option>)}
            </select>
            {presetInfo?.description && <p className="text-xs opacity-60 mt-1">{presetInfo.description}</p>}
          </div>
        </div>
        <footer className={`p-4 border-t flex justify-end space-x-2`}>
          <button onClick={onCancel} className={`${currentThemeStyles.secondaryButtonClasses} px-4 py-2`}>Cancelar</button>
          <button onClick={save} className={`${currentThemeStyles.primaryButtonClasses} px-4 py-2`}>Salvar</button>
        </footer>
      </div>
    </div>
  );
};

export default LanguageCreator;