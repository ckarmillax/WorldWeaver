

import React, { useEffect, useState } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialCloseIcon, MaterialTranslateIcon } from '@/shared/components/MaterialIcons';
import { Translations, LanguageDisplayNames as LanguageDisplayNamesType } from '@/core/types'; // Use LanguageDisplayNamesType or ensure LanguageDisplayNames from types.ts

interface LanguageSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  themeStyles: ThemeModeStyles;
  translations: Translations; // Added to use translated title and description
  currentLanguage: string;
  onSelectLanguage: (languageCode: string) => void;
  availableLanguages: string[];
  languageDisplayNames: LanguageDisplayNamesType; // Correctly uses the type from props
}

const ANIMATION_DURATION = 300; // ms, should match CSS

const LanguageSelectionModal: React.FC<LanguageSelectionModalProps> = ({
  isOpen,
  onClose,
  themeStyles,
  translations,
  currentLanguage,
  onSelectLanguage,
  availableLanguages,
  languageDisplayNames,
}) => {
  const [isRendered, setIsRendered] = useState(false);
  const [animationClasses, setAnimationClasses] = useState({ backdrop: '', modal: '' });

  useEffect(() => {
    if (isOpen) {
      setIsRendered(true);
      requestAnimationFrame(() => {
        setAnimationClasses({ backdrop: 'animate-backdrop-open', modal: 'animate-modal-open' });
      });
    } else if (isRendered) {
      setAnimationClasses({ backdrop: 'animate-backdrop-close', modal: 'animate-modal-close' });
      setTimeout(() => {
        setIsRendered(false);
      }, ANIMATION_DURATION);
    }
  }, [isOpen, isRendered]);

  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscKey);
    }

    return () => {
      document.removeEventListener('keydown', handleEscKey);
    };
  }, [isOpen, onClose]);

  if (!isRendered && !isOpen) {
    return null;
  }
  
  const modalBg = themeStyles.cardClasses.includes('bg-opacity') ? 
                  themeStyles.cardClasses.replace(/bg-opacity-\d+/, 'bg-opacity-100') : 
                  themeStyles.cardClasses;

  const modalTitle = translations['languageSelection.title'] || "Selecionar Idioma";
  const modalDescription = translations['languageSelection.description'] || "Escolha o idioma para a interface do WorldWeaver:";
  const currentLanguageSuffix = translations['languageSelection.currentLanguageSuffix'] || "(Atual)";
  const closeButtonAriaLabel = translations['general.close'] || "Fechar";


  return (
    <div
      className={`fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 ${animationClasses.backdrop}`}
      onClick={() => onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="language-settings-title"
    >
      <div
        className={`${modalBg} ${animationClasses.modal} w-full max-w-md flex flex-col max-h-[70vh]`} // Increased max-height from 40vh to 70vh
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`${themeStyles.cardTitleBarClasses} flex-shrink-0`}>
          <WindowControls />
          <h3 id="language-settings-title" className="font-bold text-sm flex items-center">
            <MaterialTranslateIcon className="w-4 h-4 mr-2" />
            {modalTitle}
          </h3>
          <button
            onClick={() => onClose()}
            className={`${themeStyles.secondaryButtonClasses} !p-1 !px-1.5 text-xs !border-none !shadow-none hover:!bg-black/10 active:!bg-black/20`}
            aria-label={closeButtonAriaLabel}
            title={closeButtonAriaLabel}
          >
            <MaterialCloseIcon className="w-4 h-4" />
          </button>
        </div>
        <div className={`p-5 sm:p-6 flex-grow ${themeStyles.text.startsWith('text-') ? themeStyles.text : ''} overflow-y-auto`} style={!themeStyles.text.startsWith('text-') ? { color: themeStyles.text } : {}}>
          <p className="mb-4 text-sm">{modalDescription}</p>
          
          <div className="space-y-2">
            {availableLanguages.map((langCode) => (
              <button
                key={langCode}
                className={`${
                  currentLanguage === langCode
                    ? themeStyles.primaryButtonClasses // Mantém o estilo primário, mas agora é clicável
                    : themeStyles.secondaryButtonClasses
                } w-full flex items-center justify-start text-left space-x-2.5 py-2.5 px-3.5`}
                onClick={() => onSelectLanguage(langCode)}
                aria-label={`${translations['languageSelection.selectLanguageAriaPrefix'] || 'Selecionar idioma'} ${languageDisplayNames[langCode] || langCode}`}
                // O atributo disabled foi removido
              >
                <span>{languageDisplayNames[langCode] || langCode}</span>
                {currentLanguage === langCode && <span className="text-xs opacity-80 ml-auto">{currentLanguageSuffix}</span>}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LanguageSelectionModal;