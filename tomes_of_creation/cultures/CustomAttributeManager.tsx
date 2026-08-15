// tomes_of_creation/cultures/CustomAttributeManager.tsx
import React from 'react';
import { ThemeModeStyles } from '../../themes/defaultTheme';
import { Translations, CustomCulturalAttribute } from '../../types';
import { WindowControls } from '../../components/shared/CommonControls';
import { MaterialCloseIcon, MaterialEditIcon, MaterialDeleteIcon } from '../../components/shared/MaterialIcons';

interface CustomAttributeManagerProps {
  isOpen: boolean;
  onClose: () => void;
  onEdit: (attribute: CustomCulturalAttribute) => void;
  onDelete: (attribute: CustomCulturalAttribute) => void;
  themeStyles: ThemeModeStyles;
  translations: Translations;
  customAttributes: CustomCulturalAttribute[];
  isLoading: boolean;
}

const CustomAttributeManager: React.FC<CustomAttributeManagerProps> = ({
  isOpen, onClose, onEdit, onDelete, themeStyles, translations, customAttributes, isLoading
}) => {
  if (!isOpen) return null;

  const modalBg = themeStyles.cardClasses.match(/bg-\[?(#[0-9a-fA-F]{3,6})\]?/)?.[1] || themeStyles.bodyBg;
  const isTailwindBg = modalBg.startsWith('bg-') && !modalBg.startsWith('bg-[');
  const inlineBgStyle: React.CSSProperties = !isTailwindBg && (modalBg.startsWith('#') || modalBg.startsWith('rgb')) ? { backgroundColor: modalBg } : {};
  const textColorClass = themeStyles.text.startsWith('text-') ? themeStyles.text : '';
  const inlineTextStyle: React.CSSProperties = !themeStyles.text.startsWith('text-') ? { color: themeStyles.text } : {};
  
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-[110]" onClick={onClose}>
      <div className={`w-full max-w-lg flex flex-col shadow-2xl rounded-lg overflow-hidden animate-modal-open ${isTailwindBg ? modalBg.replace(/bg-opacity-\d+/,'') : ''}`} style={inlineBgStyle} onClick={(e) => e.stopPropagation()}>
        <div className={`${themeStyles.cardTitleBarClasses} flex-shrink-0`}>
            <h2 className="font-bold text-sm truncate px-2 flex-grow text-center">{translations['customAttributeManager.title'] || "Gerenciar Atributos Personalizados"}</h2>
            <button onClick={onClose} className={`${themeStyles.secondaryButtonClasses} !p-1 !px-1.5 text-xs !border-none !shadow-none hover:!bg-black/10 active:!bg-black/20`}><MaterialCloseIcon className="w-4 h-4"/></button>
        </div>
        <div className={`p-6 overflow-y-auto max-h-[70vh] custom-scrollbar ${textColorClass}`} style={inlineTextStyle}>
            {isLoading && <p>{translations['general.loadingData'] || 'Carregando dados...'}</p>}
            {!isLoading && customAttributes.length === 0 && (
                <p className="text-center opacity-70 p-4">{translations['customAttributeManager.noAttributes'] || "Nenhum atributo personalizado criado ainda."}</p>
            )}
            {!isLoading && customAttributes.length > 0 && (
                <ul className="space-y-2">
                    {customAttributes.map(attr => (
                        <li key={attr.id} className={`${themeStyles.dashboardSectionClasses} !bg-opacity-50 p-2 rounded-md flex items-center justify-between`}>
                            <div className="flex items-center space-x-3">
                                <div className="w-6 h-6 rounded-sm flex-shrink-0" style={{background: `linear-gradient(to right, ${attr.gradientStartColor}, ${attr.gradientEndColor})`}}></div>
                                <span className="font-medium">{attr.name}</span>
                            </div>
                            <div className="flex-shrink-0 flex space-x-1">
                                <button onClick={() => onEdit(attr)} className={`${themeStyles.secondaryButtonClasses} !p-1.5 !text-xs`}><MaterialEditIcon className="w-4 h-4"/></button>
                                <button onClick={() => onDelete(attr)} className={`${themeStyles.secondaryButtonClasses} !bg-red-600 hover:!bg-red-700 !text-white !p-1.5 !text-xs`}><MaterialDeleteIcon className="w-4 h-4"/></button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
      </div>
    </div>
  );
};

export default CustomAttributeManager;