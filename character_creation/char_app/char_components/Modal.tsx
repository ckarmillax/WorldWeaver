

import React from 'react';
import { ThemeModeStyles } from '../../../themes/defaultTheme'; // Adjusted path
import { Translations } from '../../../types'; // Adjusted path
import { WindowControls } from '../../../components/shared/CommonControls';
import { MaterialCloseIcon } from '../../../components/shared/MaterialIcons';


interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string; // Expect pre-translated or key if translations are passed down
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  themeStyles: ThemeModeStyles;
  translations: Translations;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, size = 'md', themeStyles, translations }) => {
  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
  };
  
  const modalBg = themeStyles.cardClasses.match(/bg-\[?(#[0-9a-fA-F]{3,6})\]?/)?.[1] || 
                  themeStyles.cardClasses.match(/bg-([a-zA-Z]+-\d{2,3})/)?.[0] || 
                  themeStyles.bodyBg; // Fallback to bodyBg if cardClasses doesn't have a simple bg
  const isTailwindBg = modalBg.startsWith('bg-') && !modalBg.startsWith('bg-[');
  const inlineBgStyle: React.CSSProperties = {};
  if (!isTailwindBg && (modalBg.startsWith('#') || modalBg.startsWith('rgb'))) {
    inlineBgStyle.backgroundColor = modalBg;
  }

  const textColorClass = themeStyles.text.startsWith('text-') ? themeStyles.text : '';
  const inlineTextStyle: React.CSSProperties = !themeStyles.text.startsWith('text-') ? { color: themeStyles.text } : {};


  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-[100] transition-opacity duration-300 ease-in-out animate-backdrop-open" onClick={onClose}>
      <div 
        className={`w-full ${sizeClasses[size]} flex flex-col shadow-2xl rounded-lg overflow-hidden animate-modal-open
                   ${isTailwindBg ? modalBg : ''} ${textColorClass}
                   ${themeStyles.cardClasses.split(' ').find(c => c.startsWith('border-') || c.startsWith('shadow-')) || 'border border-gray-700 shadow-xl'}`}
        style={inlineBgStyle}
        onClick={(e) => e.stopPropagation()} 
      >
        <div className={`${themeStyles.cardTitleBarClasses} flex-shrink-0`}>
            <WindowControls />
            <h2 className="font-bold text-sm truncate px-2 flex-grow text-center" style={{color: 'inherit'}}>{title}</h2>
            <button onClick={onClose} className={`${themeStyles.secondaryButtonClasses} !p-1 !px-1.5 text-xs !border-none !shadow-none hover:!bg-black/10 active:!bg-black/20`} aria-label={translations['general.close'] || "Fechar modal"}>
                <MaterialCloseIcon className="w-4 h-4"/>
            </button>
        </div>
        <div className="p-6 overflow-y-auto custom-scrollbar flex-grow" style={inlineTextStyle}>
            {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;
