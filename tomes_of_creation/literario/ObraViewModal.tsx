// tomes_of_creation/literario/ObraViewModal.tsx
import React from 'react';
import { ObraViewModalProps } from '../../types';
import { WindowControls } from '../../components/shared/CommonControls';
import { MaterialCloseIcon } from '../../components/shared/MaterialIcons';

const ObraViewModal: React.FC<ObraViewModalProps> = ({ isOpen, onClose, obra, themeStyles, translations }) => {
  if (!isOpen || !obra) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-[150] animate-backdrop-open" onClick={onClose}>
      <div className={`${themeStyles.cardClasses} w-full max-w-3xl h-[90vh] flex flex-col shadow-2xl animate-modal-open`} onClick={e => e.stopPropagation()}>
        <div className={`${themeStyles.cardTitleBarClasses} flex-shrink-0`}>
          <WindowControls />
          <h3 className="font-bold text-sm truncate">{obra.name}</h3>
          <button onClick={onClose} className={`${themeStyles.secondaryButtonClasses} !p-1 !px-1.5 text-xs !border-none !shadow-none hover:!bg-black/10 active:!bg-black/20`}>
            <MaterialCloseIcon className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-grow custom-scrollbar">
          <h4 className="font-semibold text-lg">{translations['general.description']}</h4>
          <p className="text-sm italic opacity-80 mb-4">{obra.description}</p>
          <hr className="my-4 border-current/20" />
          <h4 className="font-semibold text-lg">{translations['general.content']}</h4>
          <div className="prose prose-sm max-w-none whitespace-pre-wrap">
            {obra.pages}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ObraViewModal;
