

import React, { useEffect, useState } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialCloseIcon, MaterialSchoolIcon } from '@/shared/components/MaterialIcons';
import { Translations } from '@/core/types';

interface TutorialStartModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartTutorial: () => void;
  themeStyles: ThemeModeStyles;
  translations: Translations;
}

const ANIMATION_DURATION = 300; // ms, should match CSS

const TutorialStartModal: React.FC<TutorialStartModalProps> = ({
  isOpen,
  onClose,
  onStartTutorial,
  themeStyles,
  translations,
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

  const modalTitle = translations['tutorial.modalTitle'] || "Modo Tutorial";
  const welcomeMessage = translations['tutorial.welcomePrompt'] || "Bem-vindo ao WorldWeaver! Gostaria de um tour rápido para conhecer as funcionalidades?";
  const startButtonText = translations['tutorial.start'] || "Iniciar";
  const cancelButtonText = translations['general.cancel'] || "Cancelar";
  const closeButtonAriaLabel = translations['general.close'] || "Fechar";


  return (
    <div
      className={`fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[100] p-4 ${animationClasses.backdrop}`}
      onClick={() => onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-start-title"
    >
      <div
        className={`${modalBg} ${animationClasses.modal} w-full max-w-sm flex flex-col shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`${themeStyles.cardTitleBarClasses} flex-shrink-0`}>
          <WindowControls />
          <h3 id="tutorial-start-title" className="font-bold text-sm flex items-center">
            <MaterialSchoolIcon className="w-4 h-4 mr-2" />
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
        <div className={`p-5 sm:p-6 ${themeStyles.text.startsWith('text-') ? themeStyles.text : ''}`} style={!themeStyles.text.startsWith('text-') ? { color: themeStyles.text } : {}}>
          <p className="mb-6 text-sm text-center">
            {welcomeMessage}
          </p>
          <div className="flex justify-center space-x-3">
            <button
              onClick={() => onStartTutorial()}
              className={`${themeStyles.primaryButtonClasses} px-6 py-2`}
              aria-label={startButtonText}
            >
              {startButtonText}
            </button>
            <button
              onClick={() => onClose()}
              className={`${themeStyles.secondaryButtonClasses} px-6 py-2`}
              aria-label={cancelButtonText}
            >
              {cancelButtonText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TutorialStartModal;