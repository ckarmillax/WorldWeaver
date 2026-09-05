/**
 * LanguageCreator - Formulário modal para criar/editar idioma
 */
import React, { useState } from 'react';
import { ThemeModeStyles } from '../../themes/defaultTheme';
import { Translations } from '../../types';
import { Language } from '../types';
import { LANGUAGE_PRESETS } from '../data/presets';

interface LanguageCreatorProps {
  language: Language | null;
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onSave: (lang: Partial<Language>) => void;
  onCancel: () => void;
}

export const LanguageCreator: React.FC<LanguageCreatorProps> = ({
  language,
  currentThemeStyles,
  translations,
  onSave,
  onCancel,
}) => {
  const [name, setName] = useState(language?.name || '');
  const [displayName, setDisplayName] = useState(language?.displayName || '');
  const [description, setDescription] = useState(language?.description || '');
  const [direction, setDirection] = useState<Language['direction']>(language?.direction || 'ltr');
  const [scriptType, setScriptType] = useState<Language['scriptType']>(language?.scriptType || 'latin');
  const [preset, setPreset] = useState<string>(language?.scriptType === 'latin' ? 'latin-like' : 'custom');

  const handleSave = () => {
    if (!name.trim()) {
      alert(translations['colangSubMenu.nameRequired'] || 'Nome é obrigatório');
      return;
    }
    onSave({
      name: name.trim(),
      displayName: displayName || name.trim(),
      description: description.trim(),
      direction,
      scriptType,
    });
  };

  const presetSelected = LANGUAGE_PRESETS.find(p => p.id === preset);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className={`${currentThemeStyles.modalClasses} w-full max-w-lg mx-4`}>
        <header className={currentThemeStyles.cardTitleBarClasses}>
          <h3 className="font-bold text-sm">
            {language ? 'Editar Idioma' : 'Criar Idioma'}
          </h3>
        </header>
        <div className="p-4 space-y-4">
          <div>
            <label className={`block text-sm font-medium ${currentThemeStyles.textSecondaryClasses} mb-1`}>
              Nome do Idioma
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`w-full ${currentThemeStyles.inputClasses}`}
              placeholder="Ex: Quenya, Sindarin..."
            />
          </div>
          <div>
            <label className={`block text-sm font-medium ${currentThemeStyles.textSecondaryClasses} mb-1`}>
              Nome de Exibição
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className={`w-full ${currentThemeStyles.inputClasses}`}
            />
          </div>
          <div>
            <label className={`block text-sm font-medium ${currentThemeStyles.textSecondaryClasses} mb-1`}>
              Descrição
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={`w-full ${currentThemeStyles.textareaClasses}`}
              rows={3}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={`block text-sm font-medium ${currentThemeStyles.textSecondaryClasses} mb-1`}>
                Direção
              </label>
              <select value={direction} onChange={(e) => setDirection(e.target.value as any)} className={`w-full ${currentThemeStyles.selectClasses}`}>
                <option value="ltr">LTR</option>
                <option value="rtl">RTL</option>
                <option value="bidi">Bidi</option>
              </select>
            </div>
            <div>
              <label className={`block text-sm font-medium ${currentThemeStyles.textSecondaryClasses} mb-1`}>
                Tipo de Escrita
              </label>
              <select value={scriptType} onChange={(e) => setScriptType(e.target.value as any)} className={`w-full ${currentThemeStyles.selectClasses}`}>
                <option value="latin">Latim</option>
                <option value="cyrillic">Cirílico</option>
                <option value="arabic">Árabe</option>
                <option value="chinese">Chinês</option>
                <option value="custom">Personalizado</option>
              </select>
            </div>
          </div>
          <div>
            <label className={`block text-sm font-medium ${currentThemeStyles.textSecondaryClasses} mb-1`}>
              Preset de Referência
            </label>
            <select value={preset} onChange={(e) => setPreset(e.target.value)} className={`w-full ${currentThemeStyles.selectClasses}`}>
              {LANGUAGE_PRESETS.map(p => <option key={p.id} value={p.id}>{p.displayName}</option>)}
            </select>
            {presetSelected?.description && (
              <p className={`text-xs ${currentThemeStyles.mutedTextClasses} mt-1`}>{presetSelected.description}</p>
            )}
          </div>
        </div>
        <footer className={`p-4 border-t ${currentThemeStyles.sidebarBorderClasses} flex justify-end space-x-2`}>
          <button onClick={onCancel} className={`${currentThemeStyles.secondaryButtonClasses} px-4 py-2`}>Cancelar</button>
          <button onClick={handleSave} className={`${currentThemeStyles.primaryButtonClasses} px-4 py-2`}>Salvar</button>
        </footer>
      </div>
    </div>
  );
};