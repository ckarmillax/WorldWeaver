

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Layer, CharacterPart, SavedCharacterConfiguration, PartCategory, SavedLayer } from '@/core/types/character';
import { DEFAULT_PARTS, PREVIEW_WIDTH, PREVIEW_HEIGHT, PART_CATEGORIES_ORDER, generateUUID } from '@/features/character/char_app/char_constants';
import { addCustomPartToDB, getCustomPartsFromDB, mapCustomPartToCharacterPart, saveCharacterToDB, getAllSavedCharactersFromDB, deleteCharacterFromDB, deleteCustomPartFromDB, updateCustomPartImage } from '@/core/services/CharacterDataService';
import CharacterPreview from '@/features/character/char_app/char_components/CharacterPreview';
import PartSelector from '@/features/character/char_app/char_components/PartSelector';
import PartImporter from '@/features/character/char_app/char_components/PartImporter';
import Toolbar from '@/features/character/char_app/char_components/Toolbar';
import Modal from '@/features/character/char_app/char_components/Modal';
import LayersPanel from '@/features/character/char_app/char_components/LayersPanel';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { Translations } from '@/core/types';
import { WindowControls } from '@/shared/components/CommonControls';
import ConfirmationModal from '@/shared/components/ConfirmationModal';
import Input from '@/features/character/char_app/char_components/tcg_common/Input';
import Button from '@/features/character/char_app/char_components/tcg_common/Button';
import { MaterialInfoIcon, MaterialCheckCircleIcon, MaterialCloseIcon } from '@/shared/components/MaterialIcons';


interface CharAppProps {
  onGoBack: () => void;
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
}

// Drag info state for consolidating event listeners
interface DragInfo {
  instanceId: string;
  startX: number;
  startY: number;
  layerStartX: number;
  layerStartY: number;
}

const TrashIcon: React.FC<{ isHovered: boolean }> = ({ isHovered }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={`h-8 w-8 transition-all duration-200 ${isHovered ? 'scale-125' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
);


export const CharApp: React.FC<CharAppProps> = ({ 
    onGoBack, 
    currentThemeStyles,
    translations, // Consumed
}) => {
  const [layers, setLayers] = useState<Layer[]>([]);
  const [selectedLayerInstanceId, setSelectedLayerInstanceId] = useState<string | null>(null);
  const [availableParts, setAvailableParts] = useState<CharacterPart[]>(DEFAULT_PARTS);
  const [isImporterOpen, setIsImporterOpen] = useState(false);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [characterNameToSave, setCharacterNameToSave] = useState('');
  const [saveModalError, setSaveModalError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [savedCharacters, setSavedCharacters] = useState<SavedCharacterConfiguration[]>([]);
  const [currentLoadedCharacterId, setCurrentLoadedCharacterId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isLayersPanelMinimized, setIsLayersPanelMinimized] = useState(false);

  // Consolidated drag-and-drop state
  const [dragInfo, setDragInfo] = useState<DragInfo | null>(null);
  const trashCanRef = useRef<HTMLDivElement>(null);
  const [isOverTrash, setIsOverTrash] = useState(false);
  
  // State for delete part confirmation modal
  const [partToDelete, setPartToDelete] = useState<CharacterPart | null>(null);
  
  // State for new character confirmation modal
  const [showNewCharacterConfirmModal, setShowNewCharacterConfirmModal] = useState(false);
  
  // State for delete character confirmation modal
  const [characterToDelete, setCharacterToDelete] = useState<SavedCharacterConfiguration | null>(null);

  // Local notification system
  const [notification, setNotification] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const notificationTimeoutRef = useRef<number | undefined>(undefined);

  const showAppNotification = useCallback((args: { type: 'success' | 'error' | 'info'; text: string }, duration = 5000) => {
      if (notificationTimeoutRef.current) {
        window.clearTimeout(notificationTimeoutRef.current);
      }
      setNotification({ type: args.type, text: args.text });
      notificationTimeoutRef.current = window.setTimeout(() => {
        setNotification(null);
      }, duration);
  }, []);

  const fetchAvailableParts = useCallback(async () => {
    try {
        const customPartsStored = await getCustomPartsFromDB();
        const customCharacterParts = customPartsStored.map(item => mapCustomPartToCharacterPart(item));
        setAvailableParts([...DEFAULT_PARTS, ...customCharacterParts]);
    } catch(error) {
        console.error("Failed to fetch custom parts:", error);
        showAppNotification({type: 'error', text: translations['characterStudio.error.loadCustomPartsFailed'] || "Failed to load custom parts from storage."});
    }
  }, [translations, showAppNotification, setAvailableParts]);

  const fetchSavedCharacters = useCallback(async () => {
    try {
      const chars = await getAllSavedCharactersFromDB();
      setSavedCharacters(chars);
    } catch (error) {
      console.error("Erro ao buscar personagens salvos:", error);
      showAppNotification({type: 'error', text: translations['characterStudio.error.loadSavedCharactersFailed'] || "Failed to fetch saved characters."});
    }
  }, [translations, showAppNotification]);

  const loadInitialData = useCallback(async () => {
    setIsLoading(true);
    showAppNotification({type: 'info', text: "Carregando dados..."});
    try {
      await fetchAvailableParts();
      await fetchSavedCharacters();
    } catch (error) {
      console.error("Erro ao carregar dados iniciais:", error);
      showAppNotification({type: 'error', text: "Falha ao carregar dados do armazenamento local. Alguns recursos podem não funcionar."});
    } finally {
      setIsLoading(false);
    }
  }, [fetchAvailableParts, fetchSavedCharacters, showAppNotification]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);
  
  const handleDeleteLayer = useCallback((instanceId: string) => {
    setLayers(prev => prev.filter(l => l.instanceId !== instanceId));
    if(selectedLayerInstanceId === instanceId) {
        setSelectedLayerInstanceId(null);
    }
  }, [selectedLayerInstanceId]);

  const handleUpdateLayer = useCallback((instanceId: string, newProps: Partial<Omit<Layer, 'part'>>) => {
    setLayers(prev => prev.map(layer => 
        layer.instanceId === instanceId ? { ...layer, ...newProps } : layer
    ));
  }, []);

  // Centralized drag-and-drop handler for both mouse and touch
  useEffect(() => {
    const handleMove = (e: MouseEvent | TouchEvent) => {
        if (!dragInfo) return;
        
        if (e.cancelable) e.preventDefault();

        const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

        // Move layer logic
        const dx = clientX - dragInfo.startX;
        const dy = clientY - dragInfo.startY;
        const newX = dragInfo.layerStartX + dx;
        const newY = dragInfo.layerStartY + dy;
        handleUpdateLayer(dragInfo.instanceId, { offsetX: newX, offsetY: newY });

        // Trash can hover logic
        if (trashCanRef.current) {
            const trashRect = trashCanRef.current.getBoundingClientRect();
            const isHovering = clientX >= trashRect.left && clientX <= trashRect.right && clientY >= trashRect.top && clientY <= trashRect.bottom;
            setIsOverTrash(isHovering);
        }
    };

    const handleEnd = () => {
        if (dragInfo && isOverTrash) {
            handleDeleteLayer(dragInfo.instanceId);
        }
        setDragInfo(null);
        setIsOverTrash(false);
    };

    if (dragInfo) {
        document.addEventListener('mousemove', handleMove);
        document.addEventListener('mouseup', handleEnd);
        document.addEventListener('touchmove', handleMove, { passive: false });
        document.addEventListener('touchend', handleEnd);
    }

    return () => {
        document.removeEventListener('mousemove', handleMove);
        document.removeEventListener('mouseup', handleEnd);
        document.removeEventListener('touchmove', handleMove);
        document.removeEventListener('touchend', handleEnd);
    };
  }, [dragInfo, isOverTrash, handleDeleteLayer, handleUpdateLayer, setDragInfo, setIsOverTrash]);

  const handleDragInitiated = (layer: Layer, e: React.MouseEvent | React.TouchEvent) => {
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      setSelectedLayerInstanceId(layer.instanceId);
      setDragInfo({
          instanceId: layer.instanceId,
          startX: clientX,
          startY: clientY,
          layerStartX: layer.offsetX,
          layerStartY: layer.offsetY,
      });
  };


  const handleAddPart = (part: CharacterPart) => {
    const newLayer: Layer = {
        instanceId: generateUUID(),
        part: part,
        offsetX: part.offsetX,
        offsetY: part.offsetY,
        zIndex: part.zIndex,
        flipped: false,
        scale: 1, // Default scale
    };
    setLayers(prev => [...prev, newLayer]);
    setSelectedLayerInstanceId(newLayer.instanceId);
  };

  const handleReorderLayer = (instanceId: string, direction: 'up' | 'down') => {
    setLayers(prevLayers => {
      // Use a stable sort by including instanceId as a tie-breaker.
      const sorted = [...prevLayers].sort((a, b) => {
          if (a.zIndex !== b.zIndex) {
              return a.zIndex - b.zIndex;
          }
          // If z-indices are the same, sort by instanceId to get a consistent order.
          return a.instanceId.localeCompare(b.instanceId);
      });
  
      const currentIndex = sorted.findIndex(l => l.instanceId === instanceId);
  
      if (currentIndex === -1) {
        return prevLayers;
      }
  
      const targetIndex = direction === 'up' ? currentIndex + 1 : currentIndex - 1;
  
      // If we are at the top and try to go up, or at the bottom and try to go down, do nothing.
      if (targetIndex < 0 || targetIndex >= sorted.length) {
        return prevLayers;
      }
  
      const currentLayer = sorted[currentIndex];
      const targetLayer = sorted[targetIndex];
  
      // Simply swap the z-indices.
      const currentZ = currentLayer.zIndex;
      const targetZ = targetLayer.zIndex;

      // Create a new array with the swapped z-indices.
      const newLayers = prevLayers.map(layer => {
        if (layer.instanceId === currentLayer.instanceId) {
          return { ...layer, zIndex: targetZ };
        }
        if (layer.instanceId === targetLayer.instanceId) {
          return { ...layer, zIndex: currentZ };
        }
        return layer;
      });
      
      // After the swap, if the z-indices were the same, the values are still the same.
      // We need to nudge the z-index of the layer we're moving to enforce an order.
      if (currentZ === targetZ) {
          const layerToNudge = newLayers.find(l => l.instanceId === instanceId);
          if (layerToNudge) {
              // Nudge it up or down by a small amount.
              layerToNudge.zIndex += (direction === 'up' ? 1 : -1);
          }
      }
      
      return newLayers;
    });
  };

  const handleImportPart = async (name: string, category: PartCategory, imageData: string, originalWidth: number, originalHeight: number) => {
    try {
      await addCustomPartToDB(name, category, imageData, originalWidth, originalHeight);
      await fetchAvailableParts(); // Refetch all parts to update the selector
      showAppNotification({type: 'success', text: translations['characterStudio.importer.success'] || 'Parte importada com sucesso!'});
    } catch (error) {
      console.error("Erro ao importar parte:", error);
      const errorMessage = error instanceof Error ? error.message : (translations['characterStudio.importer.error.importFailedGeneric'] || "Falha ao importar parte.");
      showAppNotification({type: 'error', text: errorMessage});
      throw error; 
    }
  };

  const handleReplacePartImage = async (partId: string, imageData: string, width: number, height: number) => {
    try {
      await updateCustomPartImage(partId, imageData, width, height);
      await fetchAvailableParts(); // Refetch to get the updated image URL (base64)
      showAppNotification({type: 'success', text: translations['characterStudio.partReplacedSuccess'] || 'Imagem da parte substituída com sucesso.'});
    } catch (error) {
      console.error("Erro ao substituir imagem da parte:", error);
      const errorMessage = error instanceof Error ? error.message : (translations['characterStudio.error.replacePartFailed'] || "Failed to replace part image.");
      showAppNotification({type: 'error', text: errorMessage});
    }
  };
  
  const requestDeleteCustomPart = (part: CharacterPart) => {
    if (part.isDefault) return;
    setPartToDelete(part);
  };
  
  const performDeleteCustomPart = async () => {
    if (!partToDelete) return;
    const partId = partToDelete.id;
    setPartToDelete(null); // Close modal immediately

    try {
        const deleteCount = await deleteCustomPartFromDB(partId);
        if (deleteCount > 0) {
            // Efficiently update state without re-fetching
            setAvailableParts(prev => prev.filter(p => p.id !== partId));
            setLayers(prev => prev.filter(l => l.part.id !== partId));
            showAppNotification({type: 'success', text: translations['characterStudio.partDeletedSuccess'] || "Parte personalizada excluída com sucesso."});
        } else {
            console.warn(`Attempted to delete part ${partId}, but it was not found in the DB.`);
            await fetchAvailableParts(); // Re-sync state just in case
        }
    } catch (error) {
        console.error("Erro ao excluir parte personalizada:", error);
        showAppNotification({type: 'error', text: translations['characterStudio.error.deletePartFailed'] || "Falha ao excluir parte personalizada."});
    }
  };

  const performNewCharacter = () => {
    setLayers([]);
    setSelectedLayerInstanceId(null);
    setCurrentLoadedCharacterId(null);
    setShowNewCharacterConfirmModal(false);
  };

  const handleNewCharacter = () => {
    if (layers.length > 0) {
      setShowNewCharacterConfirmModal(true);
    } else {
      performNewCharacter();
    }
  };

  const handleSaveCharacter = () => {
    if (layers.length === 0) return;
    const currentName = savedCharacters.find(c => c.id === currentLoadedCharacterId)?.name || '';
    setCharacterNameToSave(currentName);
    setSaveModalError(null);
    setIsSaveModalOpen(true);
  };
  
  // Helper to get a safe background color for canvas operations
  const getSafeCanvasBgColor = (themeStyles: ThemeModeStyles): string => {
    const bodyBg = themeStyles.bodyBg;
    if (bodyBg && (bodyBg.startsWith('#') || bodyBg.startsWith('rgb'))) {
        return bodyBg;
    }
    // Fallback for gradients, images, or invalid values
    const isDark = document.documentElement.classList.contains('dark');
    return isDark ? '#1f2937' : '#f0f2f5';
  };

  const generateCharacterThumbnail = async (layersToRender: Layer[]): Promise<string> => {
    const THUMBNAIL_WIDTH = 120;
    const THUMBNAIL_HEIGHT = 200;
    const scale = THUMBNAIL_WIDTH / PREVIEW_WIDTH;

    const canvas = document.createElement('canvas');
    canvas.width = THUMBNAIL_WIDTH;
    canvas.height = THUMBNAIL_HEIGHT;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
        console.error("Could not create canvas context for thumbnail.");
        return ''; // Return empty string or a default thumbnail URL
    }

    const backgroundLayer = layersToRender.find(l => l.part.category === PartCategory.BACKGROUND);
    if (!backgroundLayer) {
        ctx.fillStyle = getSafeCanvasBgColor(currentThemeStyles);
        ctx.fillRect(0, 0, THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT);
    }

    const sortedLayers = [...layersToRender].sort((a, b) => a.zIndex - b.zIndex);
    
    const imagePromises = sortedLayers.map(layer => {
        return new Promise<void>((resolve) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
                ctx.save();
                const layerScale = layer.scale || 1;
                const finalScale = scale * layerScale;

                const scaledWidth = layer.part.width * finalScale;
                const scaledHeight = layer.part.height * finalScale;
                
                const dx = layer.offsetX * scale + (layer.part.width * scale - scaledWidth) / 2;
                const dy = layer.offsetY * scale + (layer.part.height * scale - scaledHeight) / 2;

                if (layer.flipped) {
                    ctx.scale(-1, 1);
                    ctx.drawImage(img, -(dx + scaledWidth), dy, scaledWidth, scaledHeight);
                } else {
                    ctx.drawImage(img, dx, dy, scaledWidth, scaledHeight);
                }
                ctx.restore();
                resolve();
            };
            img.onerror = () => resolve(); // Resolve even if an image fails to load
            img.src = layer.part.imageUrl;
        });
    });

    await Promise.all(imagePromises);
    return canvas.toDataURL('image/png');
  };
  
  const performSaveCharacter = async () => {
    if (!characterNameToSave) {
        setSaveModalError(translations['characterStudio.saveModal.nameRequiredError'] || "Por favor, insira um nome para o seu personagem.");
        return;
    }
    setSaveModalError(null);

    setIsSaving(true);
    const savedLayers: SavedLayer[] = layers.map(l => ({
        instanceId: l.instanceId,
        partId: l.part.id,
        offsetX: l.offsetX,
        offsetY: l.offsetY,
        zIndex: l.zIndex,
        flipped: l.flipped,
        scale: l.scale,
    }));
    
    try {
        const thumbnail = await generateCharacterThumbnail(layers);
        const newId = await saveCharacterToDB(characterNameToSave, savedLayers, thumbnail, currentLoadedCharacterId);
        
        showAppNotification({type: 'success', text: (translations['characterStudio.characterSaved'] || `Personagem "{name}" salvo!`).replace('{name}', characterNameToSave)});
        
        setCurrentLoadedCharacterId(newId);
        await fetchSavedCharacters(); // Refresh gallery
        
        setIsSaveModalOpen(false); // Close modal
        setCharacterNameToSave('');
    } catch (error) {
        console.error("Erro ao salvar personagem:", error);
        showAppNotification({type: 'error', text: translations['characterStudio.error.saveFailed'] || "Falha ao salvar personagem."});
    } finally {
        setIsSaving(false);
    }
  };

  const loadCharacter = async (charConfig: SavedCharacterConfiguration) => {
    if (!charConfig.id) return;
    
    // Ensure parts are up-to-date before loading
    await fetchAvailableParts();
    const customParts = (await getCustomPartsFromDB()).map(item => mapCustomPartToCharacterPart(item));
    const allParts = [...DEFAULT_PARTS, ...customParts];

    const newLayers: Layer[] = charConfig.layers.map(savedLayer => {
        const part = allParts.find(p => p.id === savedLayer.partId);
        if (!part) {
            console.warn(`Part with ID ${savedLayer.partId} not found. It may have been deleted.`);
            return null;
        }
        return {
            instanceId: savedLayer.instanceId,
            part: part,
            offsetX: savedLayer.offsetX,
            offsetY: savedLayer.offsetY,
            zIndex: savedLayer.zIndex,
            flipped: savedLayer.flipped,
            scale: savedLayer.scale || 1,
        };
    }).filter((l): l is Layer => l !== null);

    setLayers(newLayers);
    setCurrentLoadedCharacterId(charConfig.id);
    setSelectedLayerInstanceId(null);
    setIsGalleryOpen(false);
    showAppNotification({type: 'info', text: (translations['characterStudio.characterLoaded'] || `Personagem "{name}" carregado.`).replace('{name}', charConfig.name)});
  };
  
  const requestDeleteSavedCharacter = (char: SavedCharacterConfiguration) => {
    setCharacterToDelete(char);
  };

  const performDeleteSavedCharacter = async () => {
    if (!characterToDelete?.id) return;
    
    try {
      await deleteCharacterFromDB(characterToDelete.id);
      await fetchSavedCharacters(); // Refresh the list
      if (currentLoadedCharacterId === characterToDelete.id) {
        performNewCharacter(); // Clear editor if the deleted character was loaded
      }
      showAppNotification({type: 'success', text: translations['characterStudio.savedCharacterDeleted'] || "Personagem salvo excluído."});
    } catch (error) {
      console.error("Erro ao excluir personagem salvo:", error);
      showAppNotification({type: 'error', text: translations['characterStudio.error.deleteSavedCharacterFailed'] || "Falha ao excluir personagem salvo."});
    } finally {
      setCharacterToDelete(null); // Close modal
    }
  };


  const handleExportCharacter = () => {
    const canvas = document.createElement('canvas');
    canvas.width = PREVIEW_WIDTH;
    canvas.height = PREVIEW_HEIGHT;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      showAppNotification({type: 'error', text: translations['characterStudio.error.canvasExportFailed'] || 'Falha ao criar contexto do canvas para exportação.'});
      return;
    }
    
    const backgroundLayer = layers.find(l => l.part.category === PartCategory.BACKGROUND);
    if (!backgroundLayer) {
        ctx.fillStyle = getSafeCanvasBgColor(currentThemeStyles); 
        ctx.fillRect(0, 0, PREVIEW_WIDTH, PREVIEW_HEIGHT);
    }

    const partsToDraw = [...layers].sort((a, b) => a.zIndex - b.zIndex);

    const imageLoadPromises = partsToDraw.map(layer => {
      return new Promise<void>((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous'; 
        img.onload = () => {
          ctx.save();
          const scale = layer.scale || 1;
          const scaledWidth = layer.part.width * scale;
          const scaledHeight = layer.part.height * scale;
          // To scale from center, we need to adjust the draw position
          const dx = layer.offsetX + (layer.part.width - scaledWidth) / 2;
          const dy = layer.offsetY + (layer.part.height - scaledHeight) / 2;

          if (layer.flipped) {
              ctx.scale(-1, 1);
              ctx.drawImage(img, -(dx + scaledWidth), dy, scaledWidth, scaledHeight);
          } else {
              ctx.drawImage(img, dx, dy, scaledWidth, scaledHeight);
          }
          ctx.restore();
          resolve();
        };
        img.onerror = () => {
            console.warn(`Não foi possível carregar a imagem para exportação: ${layer.part.name} de ${layer.part.imageUrl}`);
            resolve(); 
        };
        img.src = layer.part.imageUrl;
      });
    });

    Promise.all(imageLoadPromises)
      .then(() => {
        const dataUrl = canvas.toDataURL('image/png');
        const charName = savedCharacters.find(c => c.id === currentLoadedCharacterId)?.name || 'personagem';
        const link = document.createElement('a');
        link.download = `${charName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_worldweaver.png`;
        link.href = dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      })
      .catch(error => {
        console.error('Erro ao carregar imagens para exportação:', error);
        showAppNotification({type: 'error', text: translations['characterStudio.error.exportFailed'] || 'Falha ao carregar imagens para exportação.'});
      });
  };
  
  const trashCanClasses = `absolute bottom-4 right-4 z-50 p-4 rounded-full transition-all duration-300
                            ${isOverTrash ? 'bg-red-500/90 scale-110' : 'bg-gray-800/70'}
                            ${dragInfo ? 'opacity-100' : 'opacity-0 pointer-events-none'}`;
  
  const charAppClasses = `flex flex-col h-full w-full overflow-hidden ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''}`;
  const charAppStyle = !currentThemeStyles.text.startsWith('text-') ? {color: currentThemeStyles.text} : {};

  return (
    <div className={charAppClasses} style={charAppStyle}>
      <div className={`${currentThemeStyles.cardTitleBarClasses} flex-shrink-0`}>
          <WindowControls />
          <h2 className="font-bold text-sm">{translations['characterStudio.title'] || "Estúdio de Personagem"}</h2>
          <button onClick={onGoBack} className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>
            {translations['general.goBack'] || "Voltar"}
          </button>
      </div>
      <div className="flex-grow flex flex-col md:flex-row overflow-hidden" style={{backgroundColor: currentThemeStyles.bodyBg}}>
        <div className="flex-grow flex items-center justify-center p-2 md:p-4 relative overflow-auto custom-scrollbar">
          <CharacterPreview 
            layers={layers} 
            selectedLayerInstanceId={selectedLayerInstanceId}
            onSelectLayer={setSelectedLayerInstanceId}
            onUpdateLayer={handleUpdateLayer}
            onDragInitiated={handleDragInitiated}
          />
           <div ref={trashCanRef} className={trashCanClasses}>
                <TrashIcon isHovered={isOverTrash} />
            </div>
        </div>
        <aside className="w-full md:w-80 lg:w-96 flex-shrink-0 flex flex-col p-2 md:p-3 overflow-y-auto custom-scrollbar" style={{backgroundColor: currentThemeStyles.bodyBg}}>
          <Toolbar
            onNew={handleNewCharacter}
            onSave={handleSaveCharacter}
            onLoad={() => setIsGalleryOpen(true)}
            onImport={() => setIsImporterOpen(true)}
            onExport={handleExportCharacter}
            canSave={layers.length > 0}
            themeStyles={currentThemeStyles}
            translations={translations}
          />
          <div className="flex-grow min-h-0">
             <PartSelector
                availableParts={availableParts}
                onAddPart={handleAddPart}
                onDeleteCustomPart={requestDeleteCustomPart}
                onReplaceImage={handleReplacePartImage}
                themeStyles={currentThemeStyles}
                translations={translations}
                showNotification={showAppNotification}
             />
          </div>
          <div className="flex-shrink-0 mt-3 relative">
             <LayersPanel
                layers={layers}
                selectedLayerInstanceId={selectedLayerInstanceId}
                onSelectLayer={setSelectedLayerInstanceId}
                onDeleteLayer={handleDeleteLayer}
                onReorderLayer={handleReorderLayer}
                onUpdateLayer={handleUpdateLayer}
                themeStyles={currentThemeStyles}
                translations={translations}
                isMinimized={isLayersPanelMinimized}
                setIsMinimized={setIsLayersPanelMinimized}
             />
          </div>
        </aside>
      </div>

       {isImporterOpen && (
          <PartImporter 
            onImport={handleImportPart} 
            onClose={() => setIsImporterOpen(false)} 
            themeStyles={currentThemeStyles}
            translations={translations}
          />
       )}
      
       {isGalleryOpen && (
          <Modal isOpen={isGalleryOpen} onClose={() => setIsGalleryOpen(false)} title={translations['characterStudio.gallery.title'] || "Galeria de Personagens"} themeStyles={currentThemeStyles} translations={translations} size="xl">
             <div className="max-h-[70vh] overflow-y-auto custom-scrollbar -m-2 p-2">
                 {isLoading ? (
                     <p>{translations['characterStudio.gallery.loading'] || "Carregando personagens..."}</p>
                 ) : savedCharacters.length > 0 ? (
                      <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mt-2">
                           {savedCharacters.map(char => (
                               <li key={char.id} className="group relative">
                                   <button onClick={() => loadCharacter(char)} className={`block w-full text-center p-2 rounded-lg transition-all duration-150 ${currentThemeStyles.secondaryButtonClasses} hover:scale-105 active:scale-100`}>
                                     {char.thumbnail ? (
                                        <img src={char.thumbnail} alt={char.name} className="w-full h-48 object-contain rounded-md mb-2 bg-black/10"/>
                                     ) : (
                                        <div className="w-full h-48 flex items-center justify-center bg-gray-700/50 rounded-md mb-2 text-gray-500">
                                            ?
                                        </div>
                                     )}
                                       <p className="font-semibold text-sm truncate">{char.name}</p>
                                   </button>
                                   <button 
                                      onClick={() => requestDeleteSavedCharacter(char)} 
                                      className="absolute top-0 right-0 m-1 w-6 h-6 bg-red-600 text-white rounded-full flex items-center justify-center text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity z-10"
                                      aria-label={(translations['characterStudio.gallery.deleteAriaLabel'] || "Excluir {name}").replace('{name}', char.name)}
                                   >
                                      &times;
                                   </button>
                               </li>
                           ))}
                        </ul>
                 ) : (
                     <p className="text-center opacity-70 p-4">{translations['characterStudio.gallery.noCharacters'] || "Nenhum personagem salvo encontrado."}</p>
                 )}
            </div>
          </Modal>
       )}

      {isSaveModalOpen && (
         <Modal isOpen={isSaveModalOpen} onClose={() => setIsSaveModalOpen(false)} title={translations['characterStudio.saveModal.title'] || "Salvar Personagem"} themeStyles={currentThemeStyles} translations={translations}>
            <Input themeStyles={currentThemeStyles} label={translations['characterStudio.saveModal.nameLabel'] || "Nome do Personagem"} value={characterNameToSave} onChange={(e) => setCharacterNameToSave(e.target.value)} error={saveModalError || ''}/>
            <div className="flex justify-end space-x-2 mt-4">
                <Button themeStyles={currentThemeStyles} variant="secondary" onClick={() => setIsSaveModalOpen(false)}>{translations['general.cancel'] || "Cancelar"}</Button>
                <Button themeStyles={currentThemeStyles} onClick={performSaveCharacter} isLoading={isSaving}>{translations['general.save'] || "Salvar"}</Button>
            </div>
         </Modal>
      )}

      {notification && (
        <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-[9999] p-3 rounded-lg shadow-2xl flex items-center text-sm
          ${notification.type === 'success' ? 'bg-green-600 text-white' : (notification.type === 'error' ? 'bg-red-600 text-white' : 'bg-blue-600 text-white')}
          animate-toast-in`}
          role="status" aria-live="polite">
          {notification.type === 'success' && <MaterialCheckCircleIcon className="w-5 h-5 mr-2 flex-shrink-0" />}
          {notification.type !== 'success' && <MaterialInfoIcon className="w-5 h-5 mr-2 flex-shrink-0" />}
          <p>{notification.text}</p>
          <button onClick={() => setNotification(null)} className="ml-4 p-1 rounded-full hover:bg-black/10">
            <MaterialCloseIcon className="w-4 h-4"/>
          </button>
        </div>
      )}

      {partToDelete && (
        <ConfirmationModal
            isOpen={!!partToDelete}
            title={translations['characterStudio.deletePartConfirm.title'] || "Excluir Parte Personalizada"}
            message={(translations['characterStudio.deletePartConfirm.message'] || 'Tem certeza que deseja excluir permanentemente a parte "{partName}"? Isso removerá a parte de todos os personagens salvos que a utilizam.').replace('{partName}', partToDelete?.name || '')}
            confirmButtonText={translations['general.delete'] || "Excluir"}
            cancelButtonText={translations['general.cancel'] || "Cancelar"}
            onConfirm={performDeleteCustomPart}
            onCancel={() => setPartToDelete(null)}
            themeStyles={currentThemeStyles}
            translations={translations}
            isDestructiveAction
        />
      )}

      <ConfirmationModal
        isOpen={showNewCharacterConfirmModal}
        title={translations['characterStudio.newCharacterConfirm.title'] || "Criar Novo Personagem?"}
        message={translations['characterStudio.newCharacterConfirm.message'] || "Isso limpará a tela atual. Deseja salvar seu trabalho antes de continuar?"}
        confirmButtonText={translations['characterStudio.newCharacterConfirm.discardAndContinue'] || "Descartar e Continuar"}
        cancelButtonText={translations['general.cancel'] || "Cancelar"}
        onConfirm={performNewCharacter}
        onCancel={() => setShowNewCharacterConfirmModal(false)}
        themeStyles={currentThemeStyles}
        translations={translations}
        isDestructiveAction
      />
      
      {characterToDelete && (
        <ConfirmationModal
            isOpen={!!characterToDelete}
            title={translations['characterStudio.deleteSavedCharacterConfirm.title'] || "Excluir Personagem Salvo?"}
            message={(translations['characterStudio.deleteSavedCharacterConfirm.message'] || 'Tem certeza que deseja excluir permanentemente "{charName}" da sua galeria?').replace('{charName}', characterToDelete.name)}
            confirmButtonText={translations['general.delete'] || "Excluir"}
            cancelButtonText={translations['general.cancel'] || "Cancelar"}
            onConfirm={performDeleteSavedCharacter}
            onCancel={() => setCharacterToDelete(null)}
            themeStyles={currentThemeStyles}
            translations={translations}
            isDestructiveAction
        />
      )}

    </div>
  );
};