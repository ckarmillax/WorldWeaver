// tomes_of_creation/BiomeViewer.tsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { Biome, Translations } from '@/core/types';
import { getAllItems, deleteItem, STORE_NAMES } from '@/core/utils/db';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialNaturePeopleIcon, MaterialTerrainIcon, MaterialEditIcon, MaterialDeleteIcon, MaterialInfoIcon } from '@/shared/components/MaterialIcons';
import ConfirmationModal from '@/shared/components/ConfirmationModal';
import Tooltip from '@/shared/components/Tooltip';
import { calculateBrightness, tailwindColorToHex } from '@/core/utils/colorUtils';


interface BiomeViewerProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: (message?: string) => void;
  onEditBiome: (biomeId: number) => void;
  activeUserId: number | null;
}

const BiomeViewer: React.FC<BiomeViewerProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
  onEditBiome,
  activeUserId,
}) => {
  const [biomes, setBiomes] = useState<Biome[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState(false);
  const [biomeToDelete, setBiomeToDelete] = useState<Biome | null>(null);

  const [activeTooltipBiome, setActiveTooltipBiome] = useState<Biome | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const [isTooltipPinned, setIsTooltipPinned] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const fetchData = useCallback(async () => {
    if (activeUserId === null) {
      setBiomes([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const items = await getAllItems<Biome>(STORE_NAMES.BIOMES, activeUserId);
      setBiomes(items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    } catch (err) {
      setError(`${translations['biomeViewer.error.fetchFailed'] || "Falha ao buscar biomas:"} ${(err as Error).message}`);
    } finally {
      setIsLoading(false);
    }
  }, [activeUserId, translations]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openDeleteConfirmation = (biome: Biome) => {
    setIsTooltipPinned(false);
    setActiveTooltipBiome(null);
    setBiomeToDelete(biome);
    setShowDeleteConfirmModal(true);
  };

  const confirmBiomeDeletion = async () => {
    if (!biomeToDelete || biomeToDelete.id === undefined) return;
    setShowDeleteConfirmModal(false);
    setError(null);
    try {
      await deleteItem(STORE_NAMES.BIOMES, biomeToDelete.id);
      fetchData(); 
    } catch (err) {
      setError(`${translations['biomeViewer.error.deleteFailed'] || "Falha ao excluir bioma:"} ${(err as Error).message}`);
    } finally {
      setBiomeToDelete(null);
    }
  };

  const handleMouseEnterBiome = (event: React.MouseEvent<HTMLLIElement>, biome: Biome) => {
    if (isTooltipPinned) return;
    setActiveTooltipBiome(biome);
    setTooltipPosition({ x: event.clientX, y: event.clientY });
  };

  const handleMouseMoveBiome = (event: React.MouseEvent<HTMLLIElement>) => {
    if (isTooltipPinned) return;
    if (activeTooltipBiome) {
        setTooltipPosition({ x: event.clientX, y: event.clientY });
    }
  };

  const handleMouseLeaveBiome = () => {
    if (isTooltipPinned) return;
    setActiveTooltipBiome(null);
  };

  const handleClickBiome = (event: React.MouseEvent<HTMLLIElement> | React.TouchEvent<HTMLLIElement>, biome: Biome) => {
    event.stopPropagation();
    const clientX = 'touches' in event ? event.touches[0].clientX : event.clientX;
    const clientY = 'touches' in event ? event.touches[0].clientY : event.clientY;

    if (isTooltipPinned && activeTooltipBiome?.id === biome.id) {
      setIsTooltipPinned(false);
      setActiveTooltipBiome(null);
    } else {
      setActiveTooltipBiome(biome);
      setTooltipPosition({ x: clientX, y: clientY });
      setIsTooltipPinned(true);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isTooltipPinned && activeTooltipBiome) {
        const target = event.target as Node;
        const isClickInsideTooltip = tooltipRef.current && tooltipRef.current.contains(target);
        const isClickInsideListItems = listRef.current && listRef.current.contains(target);

        if (!isClickInsideTooltip && !isClickInsideListItems) {
          setIsTooltipPinned(false);
          setActiveTooltipBiome(null);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isTooltipPinned, activeTooltipBiome]);

  const renderTooltipContent = (biome: Biome | null): React.ReactNode => {
      if (!biome) return null;
      
      const appIsDarkTheme = document.documentElement.classList.contains('dark');
      let tooltipBackgroundColor = appIsDarkTheme ? '#2D3748' : '#FFFFFF';
      const titleBarClasses = currentThemeStyles.cardTitleBarClasses || '';
      
      let bgMatch = titleBarClasses.match(/bg-\[(#[0-9a-fA-F]{3,6})\]/); 
      if (bgMatch) {
        const hex = bgMatch[1].length === 4 ? `#${bgMatch[1][1]}${bgMatch[1][1]}${bgMatch[1][2]}${bgMatch[1][2]}${bgMatch[1][3]}${bgMatch[1][3]}` : bgMatch[1];
        tooltipBackgroundColor = hex;
      } else {
        bgMatch = titleBarClasses.match(/bg-([a-zA-Z0-9-]+)(?:\/\d+)?/); 
        if (bgMatch) {
          const resolvedColor = tailwindColorToHex(bgMatch[1]);
          if (resolvedColor) tooltipBackgroundColor = resolvedColor;
        }
      }
      
      const internalBorderColor = calculateBrightness(tooltipBackgroundColor) > 128 ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.15)';
      const textKeyStyle: React.CSSProperties = { fontWeight: 500, opacity: 0.8, marginRight: '0.25rem' };
      const characteristicsPreview = biome.characteristics.length > 100 ? `${biome.characteristics.substring(0, 100)}...` : biome.characteristics;
      const rarityLabelKey = `biomeCreator.rarity.${biome.rarity.toLowerCase().replace(/\s+/g, '')}`;
      const degradationLabelKey = `biomeCreator.degradationResistance.${biome.degradationResistance.toLowerCase().replace(/\s+/g, '')}`;

      return (
        <div>
           <h4 style={{ fontWeight: 600, marginBottom: '0.375rem', paddingBottom: '0.375rem', borderBottom: `1px solid ${internalBorderColor}` }}>
             {translations['biomeViewer.tooltip.title'] || "Detalhes do Bioma"}
           </h4>
           <div style={{ fontSize: '0.75rem' }} className="space-y-1">
             <div><span style={textKeyStyle}>{translations['biomeCreator.name.label'] || "Nome"}:</span> {biome.name}</div>
             <div><span style={textKeyStyle}>{translations['biomeCreator.rarity.label'] || "Raridade"}:</span> {translations[rarityLabelKey] || biome.rarity}</div>
             {biome.photo && ( <div className="flex items-center"><span style={textKeyStyle}>{translations['biomeCreator.photo.label'] || "Foto"}:</span> <img src={biome.photo} alt={biome.name} className="w-8 h-8 object-cover rounded ml-1 border" style={{borderColor: internalBorderColor}} /></div> )}
             <div><span style={textKeyStyle}>{translations['biomeCreator.characteristics.label'] || "Características"}:</span> {characteristicsPreview}</div>
             <div><span style={textKeyStyle}>{translations['biomeCreator.buff.label'] || "Buff"}:</span> {biome.buff}</div>
             <div><span style={textKeyStyle}>{translations['biomeCreator.debuff.label'] || "Debuff"}:</span> {biome.debuff}</div>
             <div><span style={textKeyStyle}>{translations['biomeCreator.colonizationCapacity.label'] || "Cap. Colonização"}:</span> {biome.colonizationCapacity}</div>
             <div><span style={textKeyStyle}>{translations['biomeCreator.degradationResistance.label'] || "Res. Degradação"}:</span> {translations[degradationLabelKey] || biome.degradationResistance}</div>
             {biome.races && biome.races.length > 0 && (<div><span style={textKeyStyle}>{translations['biomeCreator.races.label'] || "Raças"}:</span> {biome.races.join(', ')}</div>)}
           </div>
        </div>
      );
  }

  return (
    <>
      <div className={currentThemeStyles.cardClasses}>
        <div className={currentThemeStyles.cardTitleBarClasses}>
          <WindowControls />
          <h2 className="font-bold text-sm flex items-center">
              <MaterialTerrainIcon className="w-4 h-4 mr-2"/>
              {translations['biomeViewer.title'] || "Visualizador de Biomas"}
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
                <p>{translations['general.selectProfileToContinue'] || "Por favor, crie ou selecione um perfil de usuário para gerenciar biomas."}</p>
            </div>
          ) : isLoading ? (
            <p>{translations['biomeViewer.loading'] || "Carregando biomas..."}</p>
          ) : activeUserId && biomes.length === 0 && !error ? (
            <p className="text-center opacity-75 py-8">{translations['biomeViewer.noBiomes'] || "Nenhum bioma criado ainda para este perfil. Crie um no menu de Biomas!"}</p>
          ) : activeUserId && biomes.length > 0 ? (
            <ul className="space-y-3" ref={listRef}>
              {biomes.map((biome) => {
                const isPinned = isTooltipPinned && activeTooltipBiome?.id === biome.id;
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
                    key={biome.id}
                    className={`${baseClasses} ${dynamicClasses}`}
                    style={itemInlineStyle}
                    tabIndex={0}
                    onClick={(e) => handleClickBiome(e, biome)}
                    onTouchStart={(e) => handleClickBiome(e, biome)}
                    onMouseEnter={(e) => handleMouseEnterBiome(e, biome)}
                    onMouseMove={handleMouseMoveBiome}
                    onMouseLeave={handleMouseLeaveBiome}
                    aria-describedby={activeTooltipBiome?.id === biome.id ? `biome-tooltip-${biome.id}` : undefined}
                    aria-pressed={isPinned}
                  >
                    <div className="flex items-center min-w-0">
                        {biome.photo ? (
                            <img src={biome.photo} alt={biome.name} className="w-10 h-10 rounded-md object-cover mr-3 flex-shrink-0"/>
                        ) : (
                            <MaterialNaturePeopleIcon className={`w-10 h-10 mr-3 opacity-50 flex-shrink-0 ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''}`} style={!currentThemeStyles.text.startsWith('text-') ? {color: currentThemeStyles.text} : {}}/>
                        )}
                        <span className="font-medium truncate" title={biome.name}>{biome.name}</span>
                    </div>
                    <div className="flex-shrink-0 flex space-x-2 ml-2">
                      <button
                        onClick={(e) => { e.stopPropagation(); if (biome.id !== undefined) onEditBiome(biome.id);}}
                        className={`${currentThemeStyles.secondaryButtonClasses} !p-1.5 !text-xs`}
                        title={translations['biomeViewer.editButtonTitle'] || "Editar Bioma"}
                        aria-label={`${translations['biomeViewer.editBiomeAriaLabel'] || "Editar bioma"} ${biome.name}`}
                      >
                        <MaterialEditIcon className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); openDeleteConfirmation(biome);}}
                        className={`${currentThemeStyles.secondaryButtonClasses} !bg-red-600 hover:!bg-red-700 !text-white !border-red-700 hover:!border-red-800 !p-1.5 !text-xs`}
                        title={translations['biomeViewer.deleteButtonTitle'] || "Excluir Bioma"}
                        aria-label={`${translations['biomeViewer.deleteBiomeAriaLabel'] || "Excluir bioma"} ${biome.name}`}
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
      
      <Tooltip
        ref={tooltipRef}
        id={activeTooltipBiome ? `biome-tooltip-${activeTooltipBiome.id}` : undefined}
        isVisible={activeTooltipBiome !== null}
        content={renderTooltipContent(activeTooltipBiome)}
        position={tooltipPosition}
        themeStyles={currentThemeStyles}
        translations={translations}
      />

      <ConfirmationModal
        isOpen={showDeleteConfirmModal}
        title={translations['biomeViewer.deleteConfirm.title'] || "Confirmar Exclusão de Bioma"}
        message={(translations['biomeViewer.deleteConfirm.message'] || "Tem certeza que deseja excluir o bioma '{biomeName}'? Esta ação não pode ser desfeita.").replace('{biomeName}', biomeToDelete?.name || '')}
        confirmButtonText={translations['general.confirmDeletion'] || "Confirmar Exclusão"}
        cancelButtonText={translations['general.cancel'] || "Cancelar"}
        onConfirm={confirmBiomeDeletion}
        onCancel={() => { setShowDeleteConfirmModal(false); setBiomeToDelete(null); }}
        themeStyles={currentThemeStyles}
        translations={translations}
        isDestructiveAction={true}
        titleIcon="warning"
      />
    </>
  );
};

export default BiomeViewer;
