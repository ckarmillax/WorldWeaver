// tomes_of_creation/herbario/HerbariumViewer.tsx
import React, { useState, useMemo } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { Herbarium, World, Translations } from '@/core/types';
import { useGetAllItems, useDeleteItem } from '@/features/app-data/crudHooks';
import { useWorldScopedItems } from '@/features/tomes/shared/useWorldScopedItems';
import { STORE_NAMES } from '@/core/utils/db';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialGrassIcon, MaterialEditIcon, MaterialDeleteIcon, MaterialInfoIcon, MaterialViewListIcon } from '@/shared/components/MaterialIcons';
import ConfirmationModal from '@/shared/components/ConfirmationModal';

interface HerbariumViewerProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void;
  onEditHerbarium: (herbariumId: number) => void;
  onViewHerbarium: (herbariumId: number) => void;
  activeUserId: number | null;
}

const HerbariumViewer: React.FC<HerbariumViewerProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
  onEditHerbarium,
  onViewHerbarium,
  activeUserId,
}) => {
  const { data: herbaria, isLoading, refresh } = useWorldScopedItems<Herbarium>(STORE_NAMES.HERBARIA, activeUserId);
  const { data: worlds } = useGetAllItems<World>(STORE_NAMES.WORLDS, activeUserId);
  const { performDelete, isLoading: isDeleting } = useDeleteItem(STORE_NAMES.HERBARIA);
  
  const [selectedWorldId, setSelectedWorldId] = useState<'all' | number | 'none'>('all');
  const [herbariumToDelete, setHerbariumToDelete] = useState<Herbarium | null>(null);
  
  const confirmDeletion = async () => {
    if (!herbariumToDelete || herbariumToDelete.id === undefined) return;
    await performDelete(herbariumToDelete.id);
    setHerbariumToDelete(null);
    refresh();
  };

  const filteredHerbaria = useMemo(() => {
    if (!herbaria) return [];
    if (selectedWorldId === 'all') return herbaria;
    if (selectedWorldId === 'none') return herbaria.filter(h => h.worldId === undefined || h.worldId === null);
    return herbaria.filter(h => h.worldId === selectedWorldId);
  }, [herbaria, selectedWorldId]);

  return (
    <>
      <div className={currentThemeStyles.cardClasses}>
        <div className={currentThemeStyles.cardTitleBarClasses}>
          <WindowControls />
          <h2 className="font-bold text-sm flex items-center">
            <MaterialGrassIcon className="w-4 h-4 mr-2" />
            {translations['herbario.herbariumViewer.title'] || "Visualizar Herbários"}
          </h2>
          <button onClick={() => onGoBack()} className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>
            {translations['general.goBack'] || "Voltar"}
          </button>
        </div>
        <div className={`p-5 sm:p-6 ${currentThemeStyles.text} space-y-4`}>
          <div className={`${currentThemeStyles.dashboardSectionClasses} !p-3`}>
            <label htmlFor="worldFilter" className="block text-sm font-medium mb-1">{translations['cultureViewer.selectWorldPrompt']}</label>
            <select id="worldFilter" value={selectedWorldId} onChange={(e) => setSelectedWorldId(e.target.value === 'all' ? 'all' : (e.target.value === 'none' ? 'none' : parseInt(e.target.value)))} className={`${currentThemeStyles.searchInputClasses} w-full`} disabled={isLoading}>
              <option value="all">{translations['cultureViewer.allWorldsOption']}</option>
              <option value="none">{translations['glossaryViewer.noWorldAssociatedOption']}</option>
              {worlds?.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>
          
          {!activeUserId ? (<div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60`}><MaterialInfoIcon className="w-8 h-8 mb-3" /><p>{translations['general.selectProfileToContinue']}</p></div>) : 
           isLoading ? (<p>{translations['general.loadingData']}</p>) : 
           !filteredHerbaria || filteredHerbaria.length === 0 ? (<p className="text-center opacity-70 py-8">{translations['herbario.herbariumViewer.noHerbaria']}</p>) : 
          (
            <ul className="space-y-3">
              {filteredHerbaria.map(herbarium => (
                <li key={herbarium.id} className={`${currentThemeStyles.dashboardSectionClasses} !p-3 flex justify-between items-center`}>
                  <span className="font-medium truncate" title={herbarium.name}>{herbarium.name}</span>
                  <div className="flex space-x-1">
                    <button onClick={() => onViewHerbarium(herbarium.id!)} className={`${currentThemeStyles.secondaryButtonClasses} !p-1.5 !text-xs`}><MaterialViewListIcon className="w-4 h-4" /></button>
                    <button onClick={() => onEditHerbarium(herbarium.id!)} className={`${currentThemeStyles.secondaryButtonClasses} !p-1.5 !text-xs`}><MaterialEditIcon className="w-4 h-4" /></button>
                    <button onClick={() => setHerbariumToDelete(herbarium)} className={`${currentThemeStyles.secondaryButtonClasses} !bg-red-500 hover:!bg-red-600 !text-white !p-1.5 !text-xs`}><MaterialDeleteIcon className="w-4 h-4" /></button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {herbariumToDelete && <ConfirmationModal isOpen={!!herbariumToDelete} title={translations['herbario.herbariumViewer.deleteTitle'] || "Excluir Herbário"} message={(translations['herbario.herbariumViewer.deleteMessage'] || "Tem certeza que deseja excluir o herbário '{name}'?").replace('{name}', herbariumToDelete.name)} confirmButtonText={translations['general.delete']} cancelButtonText={translations['general.cancel']} onConfirm={confirmDeletion} onCancel={() => setHerbariumToDelete(null)} themeStyles={currentThemeStyles} translations={translations} isDestructiveAction />}
    </>
  );
};

export default HerbariumViewer;