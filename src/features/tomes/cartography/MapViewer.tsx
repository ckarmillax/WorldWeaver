// tomes_of_creation/cartography/MapViewer.tsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { MapItem, World, Translations } from '@/core/types'; 
import { getAllItems, deleteItem, STORE_NAMES } from '@/core/utils/db';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialMapIcon, MaterialEditIcon, MaterialDeleteIcon, MaterialInfoIcon, MaterialOpenInFullIcon } from '@/shared/components/MaterialIcons'; 
import ConfirmationModal from '@/shared/components/ConfirmationModal';
import MapViewModal from '@/features/tomes/cartography/MapViewModal';

interface MapViewerProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations; 
  onGoBack: (message?: string) => void;
  onEditMap: (mapId: number) => void; 
  activeUserId: number | null; 
}

const MapViewer: React.FC<MapViewerProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
  onEditMap,
  activeUserId,
}) => {
  const [maps, setMaps] = useState<MapItem[]>([]);
  const [worlds, setWorlds] = useState<World[]>([]);
  const [selectedWorldId, setSelectedWorldId] = useState<'all' | number | 'none'>('all'); // Filter state
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mapToDelete, setMapToDelete] = useState<MapItem | null>(null);
  const [mapToView, setMapToView] = useState<MapItem | null>(null); // For the modal

  const fetchData = useCallback(async () => {
    if (activeUserId === null) {
        setMaps([]);
        setWorlds([]);
        setIsLoading(false);
        return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const [mapItems, worldItems] = await Promise.all([
        getAllItems<MapItem>(STORE_NAMES.MAPS, activeUserId),
        getAllItems<World>(STORE_NAMES.WORLDS, activeUserId)
      ]);
      setMaps(mapItems.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      setWorlds(worldItems);
    } catch (err) {
      setError(`${translations['mapViewer.error.fetch'] || "Falha ao buscar mapas:"} ${(err as Error).message}`);
    } finally {
      setIsLoading(false);
    }
  }, [activeUserId, translations]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openDeleteConfirmation = (file: MapItem) => setMapToDelete(file);

  const confirmDeletion = async () => {
    if (!mapToDelete || mapToDelete.id === undefined) return;
    setError(null);
    try {
      await deleteItem(STORE_NAMES.MAPS, mapToDelete.id);
      fetchData(); // Refresh the list
    } catch (err) {
      setError(`${translations['mapViewer.error.delete'] || "Falha ao excluir mapa:"} ${(err as Error).message}`);
    } finally {
      setMapToDelete(null);
    }
  };

  const filteredMaps = useMemo(() => {
    if (selectedWorldId === 'all') return maps;
    if (selectedWorldId === 'none') return maps.filter(m => m.worldId === undefined || m.worldId === null);
    return maps.filter(m => m.worldId === selectedWorldId);
  }, [maps, selectedWorldId]);

  return (
    <>
      <div className={currentThemeStyles.cardClasses}>
        <div className={currentThemeStyles.cardTitleBarClasses}>
          <WindowControls />
          <h2 className="font-bold text-sm">{translations['mapViewer.title'] || "Visualizador de Mapas"}</h2>
          <button
            onClick={() => onGoBack()}
            className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}
            aria-label={translations['tomesSubMenu.cartografario.title'] || "Voltar para Cartografário"}
            title={translations['tomesSubMenu.cartografario.title'] || "Voltar para Cartografário"}
          >
            {translations['general.goBack'] || "Voltar"}
          </button>
        </div>
        <div className={`p-5 sm:p-6 ${currentThemeStyles.text} overflow-y-auto max-h-[calc(100vh-150px)]`}>
          {error && <p className="text-red-700 dark:text-red-200 text-sm mb-4 p-2 rounded-md bg-red-100 dark:bg-red-900/60 border border-red-400 dark:border-red-600" role="alert">
              {translations['general.errorPrefix'] || "Erro:"} {error}
            </p>}
          
          <div className={`${currentThemeStyles.dashboardSectionClasses} !p-3 mb-4`}>
            <label htmlFor="worldFilter" className="block text-sm font-medium mb-1">{translations['mapViewer.filterByWorld'] || "Filtrar por Mundo:"}</label>
            <select
                id="worldFilter"
                value={selectedWorldId}
                onChange={(e) => setSelectedWorldId(e.target.value === 'all' ? 'all' : (e.target.value === 'none' ? 'none' : parseInt(e.target.value, 10)))}
                className={`${currentThemeStyles.searchInputClasses} w-full`}
                disabled={isLoading || !activeUserId}
            >
                <option value="all">{translations['mapViewer.allWorlds'] || "Todos os Mundos"}</option>
                <option value="none">{translations['glossaryViewer.noWorldAssociatedOption'] || "Sem Mundo Associado"}</option>
                {worlds.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>

          {!activeUserId && !isLoading ? (
              <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60 !border-blue-300 dark:!border-blue-600/80 text-blue-700 dark:text-blue-200`} role="alert">
                <MaterialInfoIcon className="w-8 h-8 mb-3" />
                <p>{translations['general.selectProfileToContinue'] || "Por favor, crie ou selecione um perfil de usuário para gerenciar mapas."}</p>
            </div>
          ) : isLoading ? (
            <p>{translations['mapViewer.loading'] || "Carregando mapas..."}</p>
          ) : filteredMaps.length === 0 ? (
            <p className="text-center opacity-75 py-8">{translations['mapViewer.noMaps'] || "Nenhum mapa encontrado para esta seleção."}</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredMaps.map((file) => (
                <div
                  key={file.id}
                  className={`${currentThemeStyles.dashboardSectionClasses} !p-3 flex flex-col items-center justify-between text-center`}
                >
                  <MaterialMapIcon className={`w-16 h-16 mb-2 ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''} opacity-70`} style={!currentThemeStyles.text.startsWith('text-') ? { color: currentThemeStyles.text } : {}}/>
                  <p className="font-semibold text-sm break-all w-full px-1 truncate" title={file.name}>{file.name}</p>
                  <p className="text-xs opacity-60 mt-0.5">
                    {translations['mapViewer.createdOn'] || "Criado:"} {new Date(file.createdAt).toLocaleDateString()}
                  </p>
                  <div className="mt-2 w-full flex flex-col space-y-1.5 sm:space-y-0 sm:flex-row sm:space-x-1.5 justify-center">
                    <button
                      onClick={(e) => { e.stopPropagation(); setMapToView(file); }}
                      className={`${currentThemeStyles.secondaryButtonClasses} !py-1 !px-2 text-xs flex-1 min-w-0 flex items-center justify-center`}
                      title={translations['mapViewer.viewButton.title']?.replace('{name}', file.name) || `Visualizar mapa ${file.name}`}
                      aria-label={translations['mapViewer.viewButton.label']?.replace('{name}', file.name) || `Visualizar mapa ${file.name}`}
                    >
                      <MaterialOpenInFullIcon className="w-3.5 h-3.5 mr-1"/>
                      {translations['mapViewer.viewButton.text'] || "Ver"}
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); if (file.id !== undefined) onEditMap(file.id); }}
                      className={`${currentThemeStyles.secondaryButtonClasses} !py-1 !px-2 text-xs flex-1 min-w-0 flex items-center justify-center`}
                      title={translations['mapViewer.editButton.title']?.replace('{name}', file.name) || `Editar mapa ${file.name}`}
                      aria-label={translations['mapViewer.editButton.label']?.replace('{name}', file.name) || `Editar mapa ${file.name}`}
                      disabled={isLoading}
                    >
                      <MaterialEditIcon className="w-3.5 h-3.5 mr-1"/>
                      {translations['general.edit'] || "Editar"}
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); openDeleteConfirmation(file); }}
                      className={`${currentThemeStyles.secondaryButtonClasses.split(' ').filter(c => !c.startsWith('bg-') && !c.startsWith('hover:bg-') && !c.startsWith('active:bg-') && !c.startsWith('border-')).join(' ')} !bg-red-600 hover:!bg-red-700 !text-white !border-red-700 hover:!border-red-800 !py-1 !px-2 text-xs flex-1 min-w-0 flex items-center justify-center`}
                      title={translations['mapViewer.deleteButton.label']?.replace('{name}', file.name) || `Excluir mapa ${file.name}`}
                      aria-label={translations['mapViewer.deleteButton.label']?.replace('{name}', file.name) || `Excluir mapa ${file.name}`}
                      disabled={isLoading}
                    >
                      <MaterialDeleteIcon className="w-3.5 h-3.5 mr-1 text-white" />
                      {translations['general.delete'] || "Excluir"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <MapViewModal
        isOpen={!!mapToView}
        onClose={() => setMapToView(null)}
        map={mapToView}
        themeStyles={currentThemeStyles}
        translations={translations}
      />
      <ConfirmationModal
        isOpen={!!mapToDelete}
        title={translations['mapViewer.deleteConfirm.title'] || "Excluir Mapa"}
        message={(translations['mapViewer.deleteConfirm.message'] || "Tem certeza que deseja excluir o mapa '{mapName}'?").replace('{mapName}', mapToDelete?.name || '')}
        confirmButtonText={translations['general.confirmDeletion'] || "Confirmar Exclusão"}
        cancelButtonText={translations['general.cancel'] || "Cancelar"}
        onConfirm={confirmDeletion}
        onCancel={() => setMapToDelete(null)}
        themeStyles={currentThemeStyles}
        translations={translations}
        isDestructiveAction={true}
        titleIcon="warning"
      />
    </>
  );
};

export default MapViewer;
