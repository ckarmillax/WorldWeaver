// components/shared/ConfirmationModal.tsx
import React, { useEffect, useState } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialCloseIcon, MaterialWarningIcon, MaterialInfoIcon } from '@/shared/components/MaterialIcons';
import { Translations } from '@/core/types';

export interface SharedConfirmationModalProps {
  isOpen: boolean;
  title: string; // Pre-translated
  message: string; // Pre-translated
  confirmButtonText: string; // Pre-translated
  cancelButtonText: string; // Pre-translated
  onConfirm: () => void;
  onCancel: () => void;
  themeStyles: ThemeModeStyles;
  translations: Translations; // For very generic aria-labels like "Close"
  isDestructiveAction?: boolean; // Default false, styles confirm button as danger
  titleIcon?: 'warning' | 'info' | React.ReactNode; // Optional icon or predefined types
}

const ANIMATION_DURATION = 300; // ms, should match CSS

const ConfirmationModal: React.FC<SharedConfirmationModalProps> = ({
  isOpen,
  title,
  message,
  confirmButtonText,
  cancelButtonText,
  onConfirm,
  onCancel,
  themeStyles,
  translations,
  isDestructiveAction = false,
  titleIcon,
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
        onCancel();
      }
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEscKey);
    }
    return () => {
      document.removeEventListener('keydown', handleEscKey);
    };
  }, [isOpen, onCancel]);

  if (!isRendered && !isOpen) return null;

  const modalBg = themeStyles.cardClasses.includes('bg-opacity') 
                  ? themeStyles.cardClasses.replace(/bg-opacity-\d+/, 'bg-opacity-100') 
                  : themeStyles.cardClasses;

  const confirmButtonBaseClasses = isDestructiveAction 
    ? `${themeStyles.secondaryButtonClasses} !bg-red-600 hover:!bg-red-700 active:!bg-red-800 !text-white !border-red-700 hover:!border-red-800 focus:!ring-red-500`
    : themeStyles.primaryButtonClasses;

  let renderedTitleIcon: React.ReactNode = null;
  if (typeof titleIcon === 'string') {
    if (titleIcon === 'warning') {
      renderedTitleIcon = <MaterialWarningIcon className="w-4 h-4 mr-2 text-yellow-400 dark:text-yellow-300" />;
    } else if (titleIcon === 'info') {
      renderedTitleIcon = <MaterialInfoIcon className="w-4 h-4 mr-2 text-blue-400 dark:text-blue-300" />;
    }
  } else if (titleIcon) {
    renderedTitleIcon = titleIcon;
  }
  
  const closeButtonAriaLabel = translations['general.close'] || "Close";

  return (
    <div
      className={`fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[150] p-4 ${animationClasses.backdrop}`}
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="shared-confirmation-modal-title"
    >
      <div
        className={`${modalBg} ${animationClasses.modal} w-full max-w-md flex flex-col shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`${themeStyles.cardTitleBarClasses} flex-shrink-0`}>
          <WindowControls />
          <h3 id="shared-confirmation-modal-title" className="font-bold text-sm flex items-center">
            {renderedTitleIcon}
            {title}
          </h3>
          <button
            onClick={onCancel}
            className={`${themeStyles.secondaryButtonClasses} !p-1 !px-1.5 text-xs !border-none !shadow-none hover:!bg-black/10 active:!bg-black/20`}
            aria-label={closeButtonAriaLabel}
            title={closeButtonAriaLabel}
          >
            <MaterialCloseIcon className="w-4 h-4" />
          </button>
        </div>
        <div className={`p-5 sm:p-6 ${themeStyles.text.startsWith('text-') ? themeStyles.text : ''}`} style={!themeStyles.text.startsWith('text-') ? { color: themeStyles.text } : {}}>
          <p className="mb-6 text-sm whitespace-pre-wrap">{message}</p>
          <div className="flex justify-end space-x-3">
            <button
              onClick={onCancel}
              className={`${themeStyles.secondaryButtonClasses} px-4 py-2`}
            >
              {cancelButtonText}
            </button>
            <button
              onClick={onConfirm}
              className={`${confirmButtonBaseClasses} px-4 py-2`}
            >
              {confirmButtonText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;