
// tomes_of_creation/cartography/MapViewModal.tsx
import React, { useEffect, useState } from 'react';
import { MapViewModalProps } from '../../types';
import { WindowControls } from '../../components/shared/CommonControls';
import { MaterialCloseIcon } from '../../components/shared/MaterialIcons';

const ANIMATION_DURATION = 300;

const MapViewModal: React.FC<MapViewModalProps> = ({
  isOpen,
  onClose,
  map,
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
      setTimeout(() => setIsRendered(false), ANIMATION_DURATION);
    }
  }, [isOpen, isRendered]);

  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    if (isOpen) document.addEventListener('keydown', handleEscKey);
    return () => document.removeEventListener('keydown', handleEscKey);
  }, [isOpen, onClose]);

  if (!isRendered && !isOpen) return null;
  if (!map) return null;

  const renderMapContent = () => {
    if (map.mapDataType.startsWith('image/')) {
      return <img src={map.mapData} alt={map.name} className="max-w-full max-h-full object-contain mx-auto" />;
    }
    if (map.mapDataType === 'application/pdf') {
      return (
        <object data={map.mapData} type="application/pdf" width="100%" height="100%">
          <p>{translations['mapViewModal.pdfError'] || "Seu navegador não suporta a pré-visualização de PDFs. Por favor, baixe o mapa para visualizá-lo."}</p>
        </object>
      );
    }
    return <p>{translations['mapViewModal.unsupportedType'] || "Tipo de arquivo não suportado para pré-visualização."}</p>;
  };
  
  const modalBg = themeStyles.cardClasses.includes('bg-opacity') 
    ? themeStyles.cardClasses.replace(/bg-opacity-\d+/, 'bg-opacity-100') 
    : themeStyles.cardClasses;

  return (
    <div
      className={`fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[150] p-4 ${animationClasses.backdrop}`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="map-view-modal-title"
    >
      <div
        className={`${modalBg} ${animationClasses.modal} w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`${themeStyles.cardTitleBarClasses} flex-shrink-0`}>
          <WindowControls />
          <h3 id="map-view-modal-title" className="font-bold text-sm truncate">{map.name}</h3>
          <button
            onClick={onClose}
            className={`${themeStyles.secondaryButtonClasses} !p-1 !px-1.5 text-xs !border-none !shadow-none hover:!bg-black/10 active:!bg-black/20`}
            aria-label={translations['general.close'] || "Fechar"}
            title={translations['general.close'] || "Fechar"}
          >
            <MaterialCloseIcon className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-grow p-4 min-h-0">
          {renderMapContent()}
        </div>
        {map.description && (
          <div className={`p-4 border-t ${themeStyles.cardTitleBarClasses.match(/border-(.+)/)?.[0] || 'border-gray-500'}`}>
            <h4 className="font-semibold text-xs mb-1">{translations['mapViewModal.description'] || "Descrição"}</h4>
            <p className="text-xs opacity-80">{map.description}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MapViewModal;
