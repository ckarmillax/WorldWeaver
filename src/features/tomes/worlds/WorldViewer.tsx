// tomes_of_creation/worlds/WorldViewer.tsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { World, Translations } from '@/core/types';
import { getAllItems, deleteItem, STORE_NAMES } from '@/core/utils/db';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialPublicIcon, MaterialEditIcon, MaterialDeleteIcon, MaterialInfoIcon } from '@/shared/components/MaterialIcons';
import ConfirmationModal from '@/shared/components/ConfirmationModal';
import WorldTooltip from '@/features/tomes/worlds/WorldTooltip';

interface WorldViewerProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: (message?: string) => void;
  onEditWorld: (worldId: number) => void;
  activeUserId: number | null;
}

const WorldViewer: React.FC<WorldViewerProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
  onEditWorld,
  activeUserId,
}) => {
  const [worlds, setWorlds] = useState<World[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState(false);
  const [worldToDelete, setWorldToDelete] = useState<World | null>(null);

  const [activeTooltipWorld, setActiveTooltipWorld] = useState<World | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const [isTooltipPinned, setIsTooltipPinned] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const fetchData = useCallback(async () => {
    if (activeUserId === null) {
      setWorlds([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const items = await getAllItems<World>(STORE_NAMES.WORLDS, activeUserId);
      setWorlds(items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    } catch (err) {
      setError(`${translations['worldViewer.error.fetchFailed'] || "Falha ao buscar mundos:"} ${(err as Error).message}`);
    } finally {
      setIsLoading(false);
    }
  }, [activeUserId, translations]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openDeleteConfirmation = (world: World) => {
    setIsTooltipPinned(false);
    setActiveTooltipWorld(null);
    setWorldToDelete(world);
    setShowDeleteConfirmModal(true);
  };

  const confirmWorldDeletion = async () => {
    if (!worldToDelete || worldToDelete.id === undefined) return;
    setShowDeleteConfirmModal(false);
    setError(null);
    try {
      await deleteItem(STORE_NAMES.WORLDS, worldToDelete.id);
      fetchData(); 
    } catch (err) {
      setError(`${translations['worldViewer.error.deleteFailed'] || "Falha ao excluir mundo:"} ${(err as Error).message}`);
    } finally {
      setWorldToDelete(null);
    }
  };

  const handleMouseEnterWorld = (event: React.MouseEvent<HTMLLIElement>, world: World) => {
    if (isTooltipPinned) return;
    setActiveTooltipWorld(world);
    setTooltipPosition({ x: event.clientX, y: event.clientY });
  };

  const handleMouseMoveWorld = (event: React.MouseEvent<HTMLLIElement>) => {
    if (isTooltipPinned) return;
    if (activeTooltipWorld) {
        setTooltipPosition({ x: event.clientX, y: event.clientY });
    }
  };

  const handleMouseLeaveWorld = () => {
    if (isTooltipPinned) return;
    setActiveTooltipWorld(null);
  };

  const handleClickWorld = (event: React.MouseEvent<HTMLLIElement> | React.TouchEvent<HTMLLIElement>, world: World) => {
    event.stopPropagation();
    const clientX = 'touches' in event ? event.touches[0].clientX : event.clientX;
    const clientY = 'touches' in event ? event.touches[0].clientY : event.clientY;

    if (isTooltipPinned && activeTooltipWorld?.id === world.id) {
      setIsTooltipPinned(false);
      setActiveTooltipWorld(null);
    } else {
      setActiveTooltipWorld(world);
      setTooltipPosition({ x: clientX, y: clientY });
      setIsTooltipPinned(true);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isTooltipPinned && activeTooltipWorld) {
        const target = event.target as Node;
        const isClickInsideTooltip = tooltipRef.current && tooltipRef.current.contains(target);
        const isClickInsideListItems = listRef.current && listRef.current.contains(target);

        if (!isClickInsideTooltip && !isClickInsideListItems) {
          setIsTooltipPinned(false);
          setActiveTooltipWorld(null);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isTooltipPinned, activeTooltipWorld]);


  return (
    <>
      <div className={currentThemeStyles.cardClasses}>
        <div className={currentThemeStyles.cardTitleBarClasses}>
          <WindowControls />
          <h2 className="font-bold text-sm flex items-center">
              <MaterialPublicIcon className="w-4 h-4 mr-2"/>
              {translations['worldViewer.title'] || "Visualizador de Mundos"}
          </h2>
          <button onClick={() => onGoBack()} className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>
            {translations['general.goBack'] || "Voltar"}
          </button>
        </div>
        <div className={`p-5 sm:p-6 ${currentThemeStyles.text} overflow-y-auto max-h-[calc(100vh-150px)] custom-scrollbar`}>
          {error && <p className="text-red-700 dark:text-red-200 text-sm mb-4 p-2 rounded-md bg-red-100 dark:bg-red-900/60 border border-red-400 dark:border-red-600">{error}</p>}
          
          {!activeUserId && !isLoading ? (
             <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60 !border-blue-300 dark:!border-blue-600/80 text-blue-700 dark:text-blue-200`} role="alert">
                <MaterialInfoIcon className="w-8 h-8 mb-3" />
                <p>{translations['general.selectProfileToContinue'] || "Por favor, crie ou selecione um perfil de usuário para gerenciar mundos."}</p>
            </div>
          ) : isLoading ? (
            <p>{translations['worldViewer.loading'] || "Carregando mundos..."}</p>
          ) : activeUserId && worlds.length === 0 && !error ? (
            <p className="text-center opacity-75 py-8">{translations['worldViewer.noWorlds'] || "Nenhum mundo criado ainda para este perfil. Crie um no menu de Mundos!"}</p>
          ) : activeUserId && worlds.length > 0 ? (
            <ul className="space-y-3" ref={listRef}>
              {worlds.map((world) => {
                const isPinned = isTooltipPinned && activeTooltipWorld?.id === world.id;
                const baseClasses = `p-3 rounded-md flex justify-between items-center ${currentThemeStyles.dashboardSectionClasses} transition-all duration-200 ease-in-out relative cursor-pointer`;
                let dynamicClasses = '';
                const itemInlineStyle: React.CSSProperties = {};
                
                if (isPinned) {
                  dynamicClasses = '!bg-opacity-80 scale-[1.01] ring-2 shadow-lg';
                  const primaryBtnClasses = currentThemeStyles.primaryButtonClasses;
                  
                  const twColorMatch = primaryBtnClasses.match(/bg-([a-zA-Z]+)-(\d{2,3})/);
                  const hexColorMatch = primaryBtnClasses.match(/bg-\[(#[0-9a-fA-F]{3,6})\]/);

                  if (twColorMatch) {
                    const colorName = twColorMatch[1];
                    const colorShade = twColorMatch[2];
                    dynamicClasses += ` ring-${colorName}-${colorShade} shadow-${colorName}-${colorShade}/40`;
                  } else if (hexColorMatch) {
                    let hex = hexColorMatch[1];
                    if (hex.length === 4) hex = `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`;
                    itemInlineStyle.borderColor = hex; 
                    dynamicClasses = dynamicClasses.replace(/border-\S+/g, '');
                    dynamicClasses += ` border-2`;
                    itemInlineStyle.boxShadow = `0 0 10px 2px ${hex}99`;
                  } else {
                    dynamicClasses += ` ring-yellow-400 shadow-yellow-400/30`;
                  }
                } else {
                  dynamicClasses = '!bg-opacity-60 hover:!bg-opacity-75 hover:scale-[1.01]';
                }

                return (
                  <li
                    key={world.id}
                    className={`${baseClasses} ${dynamicClasses}`}
                    style={itemInlineStyle}
                    tabIndex={0}
                    onClick={(e) => handleClickWorld(e, world)}
                    onTouchStart={(e) => handleClickWorld(e, world)}
                    onMouseEnter={(e) => handleMouseEnterWorld(e, world)}
                    onMouseMove={handleMouseMoveWorld}
                    onMouseLeave={handleMouseLeaveWorld}
                    aria-describedby={activeTooltipWorld?.id === world.id ? `world-tooltip-${world.id}` : undefined}
                    aria-pressed={isPinned}
                  >
                    <div className="flex items-center min-w-0">
                        {world.photo ? (
                            <img src={world.photo} alt={world.name} className="w-10 h-10 rounded-md object-cover mr-3 flex-shrink-0"/>
                        ) : (
                            <MaterialPublicIcon className={`w-10 h-10 mr-3 opacity-50 flex-shrink-0 ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''}`} style={!currentThemeStyles.text.startsWith('text-') ? {color: currentThemeStyles.text} : {}}/>
                        )}
                        <span className="font-medium truncate" title={world.name}>{world.name}</span>
                    </div>
                    <div className="flex-shrink-0 flex space-x-2 ml-2">
                      <button
                        onClick={(e) => { e.stopPropagation(); if (world.id !== undefined) onEditWorld(world.id);}}
                        className={`${currentThemeStyles.secondaryButtonClasses} !p-1.5 !text-xs`}
                        title={translations['worldViewer.editButtonTitle'] || "Editar Mundo"}
                        aria-label={`${translations['worldViewer.editWorldAriaLabel'] || "Editar mundo"} ${world.name}`}
                      >
                        <MaterialEditIcon className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); openDeleteConfirmation(world);}}
                        className={`${currentThemeStyles.secondaryButtonClasses} !bg-red-600 hover:!bg-red-700 !text-white !border-red-700 hover:!border-red-800 !p-1.5 !text-xs`}
                        title={translations['worldViewer.deleteButtonTitle'] || "Excluir Mundo"}
                        aria-label={`${translations['worldViewer.deleteWorldAriaLabel'] || "Excluir mundo"} ${world.name}`}
                      >
                        <MaterialDeleteIcon className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>
      </div>
      
      <WorldTooltip
        ref={tooltipRef}
        isVisible={activeTooltipWorld !== null}
        content={activeTooltipWorld}
        position={tooltipPosition}
        themeStyles={currentThemeStyles}
        translations={translations}
      />

      <ConfirmationModal
        isOpen={showDeleteConfirmModal}
        title={translations['worldViewer.deleteConfirm.title'] || "Confirmar Exclusão de Mundo"}
        message={(translations['worldViewer.deleteConfirm.message'] || "Tem certeza que deseja excluir o mundo '{worldName}'? Esta ação não pode ser desfeita.").replace('{worldName}', worldToDelete?.name || '')}
        confirmButtonText={translations['general.confirmDeletion'] || "Confirmar Exclusão"}
        cancelButtonText={translations['general.cancel'] || "Cancelar"}
        onConfirm={confirmWorldDeletion}
        onCancel={() => { setShowDeleteConfirmModal(false); setWorldToDelete(null); }}
        themeStyles={currentThemeStyles}
        translations={translations}
        isDestructiveAction={true}
        titleIcon="warning"
      />
    </>
  );
};

export default WorldViewer;