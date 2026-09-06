// tomes_of_creation/cultures/CultureViewer.tsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { Culture, World, Translations } from '@/core/types';
import { getAllItems, deleteItem, STORE_NAMES } from '@/core/utils/db';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialGroupsIcon, MaterialEditIcon, MaterialDeleteIcon, MaterialInfoIcon } from '@/shared/components/MaterialIcons';
import ConfirmationModal from '@/shared/components/ConfirmationModal';
import { useActiveWorld } from "@/core/world/activeWorld";
import CultureTooltip from '@/features/tomes/cultures/CultureTooltip';

interface CultureViewerProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void;
  onEditCulture: (cultureId: number) => void;
  activeUserId: number | null;
}

const CultureViewer: React.FC<CultureViewerProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
  onEditCulture,
  activeUserId,
}) => {
  const [cultures, setCultures] = useState<Culture[]>([]);
  const [worlds, setWorlds] = useState<World[]>([]);
  const [selectedWorldId, setSelectedWorldId] = useState<'all' | number | 'none'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeWorldId] = useActiveWorld(activeUserId);
  
  const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState(false);
  const [cultureToDelete, setCultureToDelete] = useState<Culture | null>(null);

  const [activeTooltipCulture, setActiveTooltipCulture] = useState<Culture | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const [isTooltipPinned, setIsTooltipPinned] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const fetchData = useCallback(async () => {
    if (activeUserId === null) {
      setCultures([]);
      setWorlds([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const [cultureItems, worldItems] = await Promise.all([
        getAllItems<Culture>(STORE_NAMES.CULTURES, activeUserId),
        getAllItems<World>(STORE_NAMES.WORLDS, activeUserId)
      ]);
      setCultures(cultureItems.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      setWorlds(worldItems);
    } catch (err) {
      setError(`${translations['cultureViewer.error.fetchFailed'] || "Falha ao buscar dados:"} ${(err as Error).message}`);
    } finally {
      setIsLoading(false);
    }
  }, [activeUserId, translations]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openDeleteConfirmation = (culture: Culture) => {
    setIsTooltipPinned(false);
    setActiveTooltipCulture(null);
    setCultureToDelete(culture);
    setShowDeleteConfirmModal(true);
  };

  const confirmCultureDeletion = async () => {
    if (!cultureToDelete || cultureToDelete.id === undefined) return;
    setShowDeleteConfirmModal(false);
    setError(null);
    try {
      await deleteItem(STORE_NAMES.CULTURES, cultureToDelete.id);
      fetchData(); 
    } catch (err) {
      setError(`${translations['cultureViewer.error.deleteFailed'] || "Falha ao excluir cultura:"} ${(err as Error).message}`);
    } finally {
      setCultureToDelete(null);
    }
  };

  const handleMouseEnterCulture = (event: React.MouseEvent<HTMLLIElement>, culture: Culture) => {
    if (isTooltipPinned) return;
    setActiveTooltipCulture(culture);
    setTooltipPosition({ x: event.clientX, y: event.clientY });
  };

  const handleMouseMoveCulture = (event: React.MouseEvent<HTMLLIElement>) => {
    if (isTooltipPinned) return;
    if (activeTooltipCulture) {
        setTooltipPosition({ x: event.clientX, y: event.clientY });
    }
  };

  const handleMouseLeaveCulture = () => {
    if (isTooltipPinned) return;
    setActiveTooltipCulture(null);
  };

  const handleClickCulture = (event: React.MouseEvent<HTMLLIElement> | React.TouchEvent<HTMLLIElement>, culture: Culture) => {
    event.stopPropagation();
    const clientX = 'touches' in event ? event.touches[0].clientX : event.clientX;
    const clientY = 'touches' in event ? event.touches[0].clientY : event.clientY;

    if (isTooltipPinned && activeTooltipCulture?.id === culture.id) {
      setIsTooltipPinned(false);
      setActiveTooltipCulture(null);
    } else {
      setActiveTooltipCulture(culture);
      setTooltipPosition({ x: clientX, y: clientY });
      setIsTooltipPinned(true);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isTooltipPinned && activeTooltipCulture) {
        const target = event.target as Node;
        const isClickInsideTooltip = tooltipRef.current && tooltipRef.current.contains(target);
        const isClickInsideListItems = listRef.current && listRef.current.contains(target);

        if (!isClickInsideTooltip && !isClickInsideListItems) {
          setIsTooltipPinned(false);
          setActiveTooltipCulture(null);
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isTooltipPinned, activeTooltipCulture]);

  const filteredCultures = React.useMemo(() => {
    let base = cultures;
    if (selectedWorldId === 'all') base = cultures;
    else if (selectedWorldId === 'none') base = cultures.filter(c => c.worldId === undefined || c.worldId === null);
    else base = cultures.filter(c => c.worldId === selectedWorldId);
    if (activeWorldId != null) base = base.filter(c => c.worldId === activeWorldId);
    return base;
  }, [cultures, selectedWorldId, activeWorldId]);

  return (
    <>
      <div className={currentThemeStyles.cardClasses}>
        <div className={currentThemeStyles.cardTitleBarClasses}>
          <WindowControls />
          <h2 className="font-bold text-sm flex items-center">
              <MaterialGroupsIcon className="w-4 h-4 mr-2"/>
              {translations['cultureViewer.title'] || "Visualizador de Culturas"}
          </h2>
          <button onClick={onGoBack} className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>
            {translations['general.goBack'] || "Voltar"}
          </button>
        </div>
        <div className={`p-5 sm:p-6 ${currentThemeStyles.text} space-y-4 overflow-y-auto max-h-[calc(100vh-150px)] custom-scrollbar`}>
          {error && <p className="text-red-700 dark:text-red-200 text-sm mb-4 p-2 rounded-md bg-red-100 dark:bg-red-900/60 border border-red-400 dark:border-red-600">{error}</p>}
          
          <div className={`${currentThemeStyles.dashboardSectionClasses} !p-3`}>
            <label htmlFor="worldFilter" className="block text-sm font-medium mb-1">{translations['cultureViewer.selectWorldPrompt'] || "Selecione um Mundo para ver suas culturas:"}</label>
            <select
              id="worldFilter"
              value={selectedWorldId}
              onChange={(e) => setSelectedWorldId(e.target.value === 'all' ? 'all' : (e.target.value === 'none' ? 'none' : parseInt(e.target.value, 10)))}
              className={`${currentThemeStyles.searchInputClasses} w-full`}
              disabled={isLoading || !activeUserId}
            >
              <option value="all">{translations['cultureViewer.allWorldsOption'] || "Todos os Mundos"}</option>
              <option value="none">{translations['glossaryViewer.noWorldAssociatedOption'] || "Sem Mundo Associado"}</option>
              {worlds.map(world => <option key={world.id} value={world.id}>{world.name}</option>)}
            </select>
          </div>

          {!activeUserId && !isLoading ? (
             <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60 !border-blue-300 dark:!border-blue-600/80 text-blue-700 dark:text-blue-200`} role="alert">
                <MaterialInfoIcon className="w-8 h-8 mb-3" />
                <p>{translations['general.selectProfileToContinue'] || "Por favor, crie ou selecione um perfil de usuário para gerenciar culturas."}</p>
            </div>
          ) : isLoading ? (
            <p>{translations['cultureViewer.loading'] || "Carregando culturas..."}</p>
          ) : activeUserId && filteredCultures.length === 0 && !error ? (
            <p className="text-center opacity-70 py-8">{translations['cultureViewer.noCultures'] || "Nenhuma cultura encontrada para esta seleção."}</p>
          ) : activeUserId && filteredCultures.length > 0 ? (
            <ul className="space-y-3" ref={listRef}>
              {filteredCultures.map((culture) => {
                const isPinned = isTooltipPinned && activeTooltipCulture?.id === culture.id;
                const baseClasses = `p-3 rounded-md flex justify-between items-center ${currentThemeStyles.dashboardSectionClasses} transition-all duration-200 ease-in-out relative cursor-pointer`;
                let dynamicClasses = '';
                const itemInlineStyle: React.CSSProperties = {};
                
                if (isPinned) {
                  dynamicClasses = '!bg-opacity-80 scale-[1.01] ring-2 shadow-lg';
                  const primaryBtnClasses = currentThemeStyles.primaryButtonClasses;
                  const twColorMatch = primaryBtnClasses.match(/bg-([a-zA-Z]+)-(\d{2,3})/);
                  if (twColorMatch) {
                    dynamicClasses += ` ring-${twColorMatch[1]}-${twColorMatch[2]} shadow-${twColorMatch[1]}-${twColorMatch[2]}/40`;
                  }
                } else {
                  dynamicClasses = '!bg-opacity-60 hover:!bg-opacity-75 hover:scale-[1.01]';
                }

                return (
                  <li key={culture.id} className={`${baseClasses} ${dynamicClasses}`} style={itemInlineStyle} tabIndex={0}
                    onClick={(e) => handleClickCulture(e, culture)} onTouchStart={(e) => handleClickCulture(e, culture)}
                    onMouseEnter={(e) => handleMouseEnterCulture(e, culture)} onMouseMove={handleMouseMoveCulture} onMouseLeave={handleMouseLeaveCulture}
                    aria-describedby={activeTooltipCulture?.id === culture.id ? `culture-tooltip-${culture.id}` : undefined} aria-pressed={isPinned}>
                    <div className="flex items-center min-w-0">
                        {culture.photo ? (
                            <img src={culture.photo} alt={culture.name} className="w-10 h-10 rounded-md object-cover mr-3 flex-shrink-0"/>
                        ) : (
                            <MaterialGroupsIcon className={`w-10 h-10 mr-3 opacity-50 flex-shrink-0 ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''}`} style={!currentThemeStyles.text.startsWith('text-') ? {color: currentThemeStyles.text} : {}}/>
                        )}
                        <span className="font-medium truncate" title={culture.name}>{culture.name}</span>
                    </div>
                    <div className="flex-shrink-0 flex space-x-2 ml-2">
                      <button onClick={(e) => { e.stopPropagation(); if (culture.id) onEditCulture(culture.id);}} className={`${currentThemeStyles.secondaryButtonClasses} !p-1.5 !text-xs`} title={translations['cultureViewer.editButtonTitle'] || "Editar Cultura"}><MaterialEditIcon className="w-3.5 h-3.5" /></button>
                      <button onClick={(e) => { e.stopPropagation(); openDeleteConfirmation(culture);}} className={`${currentThemeStyles.secondaryButtonClasses} !bg-red-600 hover:!bg-red-700 !text-white !border-red-700 hover:!border-red-800 !p-1.5 !text-xs`} title={translations['cultureViewer.deleteButtonTitle'] || "Excluir Cultura"}><MaterialDeleteIcon className="w-3.5 h-3.5" /></button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>
      </div>
      
      <CultureTooltip
        ref={tooltipRef}
        isVisible={activeTooltipCulture !== null}
        content={activeTooltipCulture}
        position={tooltipPosition}
        themeStyles={currentThemeStyles}
        translations={translations}
      />

      <ConfirmationModal
        isOpen={showDeleteConfirmModal}
        title={translations['cultureViewer.deleteConfirm.title'] || "Confirmar Exclusão de Cultura"}
        message={(translations['cultureViewer.deleteConfirm.message'] || "Tem certeza que deseja excluir a cultura '{cultureName}'?").replace('{cultureName}', cultureToDelete?.name || '')}
        confirmButtonText={translations['general.confirmDeletion'] || "Confirmar Exclusão"}
        cancelButtonText={translations['general.cancel'] || "Cancelar"}
        onConfirm={confirmCultureDeletion}
        onCancel={() => setCultureToDelete(null)}
        themeStyles={currentThemeStyles}
        translations={translations}
        isDestructiveAction={true}
        titleIcon="warning"
      />
    </>
  );
};

export default CultureViewer;