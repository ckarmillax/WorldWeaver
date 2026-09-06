// components/shared/CreditsModal.tsx
import React, { useEffect, useState } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialCloseIcon, MaterialHeartIcon } from '@/shared/components/MaterialIcons';
import { Translations } from '@/core/types';

interface CreditsModalProps {
  isOpen: boolean;
  onClose: () => void;
  themeStyles: ThemeModeStyles;
  translations: Translations;
}

const ANIMATION_DURATION = 300;

const CreditsModal: React.FC<CreditsModalProps> = ({
  isOpen,
  onClose,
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

  if (!isRendered && !isOpen) return null;

  const modalBg = themeStyles.cardClasses.includes('bg-opacity') 
                  ? themeStyles.cardClasses.replace(/bg-opacity-\d+/, 'bg-opacity-100') 
                  : themeStyles.cardClasses;

  return (
    <div
      className={`fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[150] p-4 ${animationClasses.backdrop}`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="credits-modal-title"
    >
      <div
        className={`${modalBg} ${animationClasses.modal} w-full max-w-lg flex flex-col shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`${themeStyles.cardTitleBarClasses} flex-shrink-0`}>
          <WindowControls />
          <h3 id="credits-modal-title" className="font-bold text-sm flex items-center">
            {translations['credits.title'] || "Créditos"}
          </h3>
          <button
            onClick={onClose}
            className={`${themeStyles.secondaryButtonClasses} !p-1 !px-1.5 text-xs !border-none !shadow-none hover:!bg-black/10 active:!bg-black/20`}
            aria-label={translations['general.close'] || "Fechar"}
            title={translations['general.close'] || "Fechar"}
          >
            <MaterialCloseIcon className="w-4 h-4" />
          </button>
        </div>
        <div className={`p-5 sm:p-6 ${themeStyles.text.startsWith('text-') ? themeStyles.text : ''} overflow-y-auto max-h-[80vh] custom-scrollbar`} style={!themeStyles.text.startsWith('text-') ? { color: themeStyles.text } : {}}>
          <div className="text-center space-y-4">
            <h4 className="text-xl font-semibold">{translations['credits.greeting'] || "Olá, meu nome é Carmilla Megáira"}</h4>
            <p className="text-sm whitespace-pre-line">
              {translations['credits.body'] || "Eu sou idealizadora do app de worldbuilding WordWeaver, criadora do universo mitológico de Anogh, divulgadora de Paleobiologia da conservação em Ciência em Camadas e ativista transfeminista em Resistência Transfeminista.\nTome um tempo para conhecer meus projetos e para apoiar o desenvolvimento. Você pode apoiar financeiramente ou apenas deixando o seu review na Google Play Store."}
            </p>
            <img 
              src="https://ik.imagekit.io/a41r5t8i9/worldweaver/supportus/support_creator.png" 
              alt="Apoie a criadora" 
              className="mx-auto my-4 rounded-lg shadow-md max-w-xs w-full"
            />
            <p className="flex items-center justify-center text-sm">
              {translations['credits.thanks'] || "Agradeço de coração!"}
              <MaterialHeartIcon className="w-4 h-4 ml-2 text-red-500" />
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreditsModal;
