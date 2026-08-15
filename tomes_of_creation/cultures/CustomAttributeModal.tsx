// tomes_of_creation/cultures/CustomAttributeModal.tsx
import React, { useState, useEffect } from 'react';
import { ThemeModeStyles } from '../../themes/defaultTheme';
import { Translations, CustomCulturalAttribute } from '../../types';
import { WindowControls } from '../../components/shared/CommonControls';
import { MaterialCloseIcon } from '../../components/shared/MaterialIcons';
import ConfirmationModal from '../../components/shared/ConfirmationModal';

interface CustomAttributeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (attributeData: Omit<CustomCulturalAttribute, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => Promise<void>;
  themeStyles: ThemeModeStyles;
  translations: Translations;
  initialData?: CustomCulturalAttribute | null;
}

const defaultLabels = { '-3': '', '-2': '', '-1': '', '0': '', '1': '', '2': '', '3': '' };

const CustomAttributeModal: React.FC<CustomAttributeModalProps> = ({
  isOpen, onClose, onSave, themeStyles, translations, initialData
}) => {
  const [name, setName] = useState('');
  const [labels, setLabels] = useState<Record<string, string>>(defaultLabels);
  const [gradientStartColor, setGradientStartColor] = useState('#ff0000');
  const [gradientEndColor, setGradientEndColor] = useState('#00ff00');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setLabels(initialData.labels || defaultLabels);
      setGradientStartColor(initialData.gradientStartColor);
      setGradientEndColor(initialData.gradientEndColor);
    } else {
      setName('');
      setLabels(defaultLabels);
      setGradientStartColor('#ff0000');
      setGradientEndColor('#00ff00');
    }
    setError(null);
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleLabelChange = (level: string, value: string) => {
    setLabels(prev => ({ ...prev, [level]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(translations['customAttributeModal.error.nameRequired'] || 'O nome do atributo é obrigatório.');
      return;
    }
    setError(null);
    setIsLoading(true);
    const dataToSave = { name, labels, gradientStartColor, gradientEndColor };
    try {
      await onSave(dataToSave);
      onClose();
    } catch (err) {
      setError((err as Error).message || (translations['customAttributeModal.error.saveFailed'] || "Falha ao salvar."));
    } finally {
      setIsLoading(false);
    }
  };
  
  const modalBg = themeStyles.cardClasses.match(/bg-\[?(#[0-9a-fA-F]{3,6})\]?/)?.[1] || themeStyles.bodyBg;
  const isTailwindBg = modalBg.startsWith('bg-') && !modalBg.startsWith('bg-[');
  const inlineBgStyle: React.CSSProperties = !isTailwindBg && (modalBg.startsWith('#') || modalBg.startsWith('rgb')) ? { backgroundColor: modalBg } : {};
  const textColorClass = themeStyles.text.startsWith('text-') ? themeStyles.text : '';
  const inlineTextStyle: React.CSSProperties = !themeStyles.text.startsWith('text-') ? { color: themeStyles.text } : {};
  const inputClasses = `${themeStyles.searchInputClasses} !py-1.5 !text-sm !pl-2.5 w-full`;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-[110]" onClick={onClose}>
      <div className={`w-full max-w-lg flex flex-col shadow-2xl rounded-lg overflow-hidden animate-modal-open ${isTailwindBg ? modalBg.replace(/bg-opacity-\d+/,'') : ''}`} style={inlineBgStyle} onClick={(e) => e.stopPropagation()}>
        <div className={`${themeStyles.cardTitleBarClasses} flex-shrink-0`}>
            <h2 className="font-bold text-sm truncate px-2 flex-grow text-center">{initialData ? translations['customAttributeModal.editTitle'] : translations['customAttributeModal.createTitle']}</h2>
            <button onClick={onClose} className={`${themeStyles.secondaryButtonClasses} !p-1 !px-1.5 text-xs !border-none !shadow-none hover:!bg-black/10 active:!bg-black/20`}><MaterialCloseIcon className="w-4 h-4"/></button>
        </div>
        <form onSubmit={handleSubmit} className={`p-6 space-y-4 overflow-y-auto max-h-[80vh] custom-scrollbar ${textColorClass}`} style={inlineTextStyle}>
            {error && <p className="text-red-500 bg-red-100/20 p-2 rounded-md text-sm">{error}</p>}
            <div>
                <label htmlFor="attr-name" className="block text-sm font-medium mb-1">{translations['customAttributeModal.nameLabel'] || "Nome do Atributo"}</label>
                <input id="attr-name" type="text" value={name} onChange={e => setName(e.target.value)} className={inputClasses} placeholder={translations['customAttributeModal.namePlaceholder'] || "Ex: Mercantilismo/Artesanato"}/>
            </div>
            
            <fieldset>
                <legend className="block text-sm font-medium mb-2">{translations['customAttributeModal.labelsTitle'] || "Rótulos para cada Nível"}</legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                    {Object.keys(labels).sort((a,b) => parseInt(a) - parseInt(b)).map(level => (
                        <div key={level}>
                            <label htmlFor={`label-${level}`} className="block text-xs font-medium mb-0.5">{translations['customAttributeModal.labelForValue']?.replace('{level}', level) || `Rótulo para ${level}`}</label>
                            <input id={`label-${level}`} type="text" value={labels[level]} onChange={e => handleLabelChange(level, e.target.value)} className={inputClasses} />
                        </div>
                    ))}
                </div>
            </fieldset>

            <fieldset>
                <legend className="block text-sm font-medium mb-2">{translations['customAttributeModal.gradientTitle'] || "Gradiente de Cores"}</legend>
                <div className="flex items-center space-x-4">
                    <div className="flex-1">
                        <label htmlFor="grad-start" className="block text-xs font-medium mb-1">{translations['customAttributeModal.gradientStartLabel'] || "Cor Inicial (-3)"}</label>
                        <input id="grad-start" type="color" value={gradientStartColor} onChange={e => setGradientStartColor(e.target.value)} className="w-full h-10 p-0 border-none rounded-md cursor-pointer"/>
                    </div>
                    <div className="flex-1">
                        <label htmlFor="grad-end" className="block text-xs font-medium mb-1">{translations['customAttributeModal.gradientEndLabel'] || "Cor Final (+3)"}</label>
                        <input id="grad-end" type="color" value={gradientEndColor} onChange={e => setGradientEndColor(e.target.value)} className="w-full h-10 p-0 border-none rounded-md cursor-pointer"/>
                    </div>
                    <div className="flex-1 h-10 rounded-md" style={{ background: `linear-gradient(to right, ${gradientStartColor}, ${gradientEndColor})` }}></div>
                </div>
            </fieldset>
            
            <div className="flex justify-end space-x-3 pt-3">
                <button type="button" onClick={onClose} disabled={isLoading} className={`${themeStyles.secondaryButtonClasses} disabled:opacity-50`}>{translations['general.cancel'] || "Cancelar"}</button>
                <button type="submit" disabled={isLoading} className={`${themeStyles.primaryButtonClasses} disabled:opacity-50`}>{isLoading ? translations['general.saving'] : translations['general.save']}</button>
            </div>
        </form>
      </div>
    </div>
  );
};

export default CustomAttributeModal;