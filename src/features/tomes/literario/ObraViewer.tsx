// tomes_of_creation/literario/ObraViewer.tsx
import React, { useState, useMemo } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { Obra, World, Translations } from '@/core/types';
import { useGetAllItems, useDeleteItem } from '@/features/app-data/crudHooks';
import { STORE_NAMES } from '@/core/utils/db';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialHistoryEduIcon, MaterialEditIcon, MaterialDeleteIcon, MaterialInfoIcon, MaterialOpenInFullIcon } from '@/shared/components/MaterialIcons';
import ConfirmationModal from '@/shared/components/ConfirmationModal';
import ObraViewModal from '@/features/tomes/literario/ObraViewModal';

interface ObraViewerProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void;
  onEditObra: (obraId: number) => void;
  activeUserId: number | null;
}

const ObraViewer: React.FC<ObraViewerProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
  onEditObra,
  activeUserId,
}) => {
  const { data: obras, isLoading, refresh } = useGetAllItems<Obra>(STORE_NAMES.LITERARY_WORKS, activeUserId);
  const { data: worlds } = useGetAllItems<World>(STORE_NAMES.WORLDS, activeUserId);
  const { performDelete } = useDeleteItem(STORE_NAMES.LITERARY_WORKS);

  const [selectedWorldId, setSelectedWorldId] = useState<'all' | number | 'none'>('all');
  const [obraToDelete, setObraToDelete] = useState<Obra | null>(null);
  const [obraToView, setObraToView] = useState<Obra | null>(null);

  const confirmDeletion = async () => {
    if (obraToDelete?.id) {
      await performDelete(obraToDelete.id);
      setObraToDelete(null);
      refresh();
    }
  };

  const filteredObras = useMemo(() => {
    if (!obras) return [];
    if (selectedWorldId === 'all') return obras;
    if (selectedWorldId === 'none') return obras.filter(o => !o.worldId);
    return obras.filter(o => o.worldId === selectedWorldId);
  }, [obras, selectedWorldId]);

  return (
    <>
      <div className={currentThemeStyles.cardClasses}>
        <div className={currentThemeStyles.cardTitleBarClasses}>
          <WindowControls />
          <h2 className="font-bold text-sm flex items-center"><MaterialHistoryEduIcon className="w-4 h-4 mr-2" />{translations['obraViewer.title']}</h2>
          <button onClick={onGoBack} className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>{translations['general.goBack']}</button>
        </div>
        <div className={`p-5 sm:p-6 ${currentThemeStyles.text} space-y-4`}>
          <div className={`${currentThemeStyles.dashboardSectionClasses} !p-3`}>
            <label htmlFor="worldFilter" className="block text-sm font-medium mb-1">{translations['cultureViewer.selectWorldPrompt']}</label>
            <select id="worldFilter" value={selectedWorldId} onChange={e => setSelectedWorldId(e.target.value === 'all' ? 'all' : (e.target.value === 'none' ? 'none' : parseInt(e.target.value)))} className={`${currentThemeStyles.searchInputClasses} w-full`}>
                <option value="all">{translations['cultureViewer.allWorldsOption']}</option>
                <option value="none">{translations['glossaryViewer.noWorldAssociatedOption']}</option>
                {worlds?.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>
          {!activeUserId ? ( <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60`}><MaterialInfoIcon className="w-8 h-8 mb-3" /><p>{translations['general.selectProfileToContinue']}</p></div>) : 
           isLoading ? <p>{translations['general.loadingData']}</p> : 
           !filteredObras || filteredObras.length === 0 ? <p className="text-center opacity-70 py-8">{translations['obraViewer.noObras']}</p> : 
          (
            <ul className="space-y-3 max-h-[calc(100vh-250px)] overflow-y-auto pr-2 custom-scrollbar">
              {filteredObras.map(obra => (
                <li key={obra.id} className={`${currentThemeStyles.dashboardSectionClasses} !p-3 flex items-start justify-between`}>
                  <div className="flex-grow min-w-0">
                    <p className="font-semibold truncate">{obra.name}</p>
                    <p className="text-xs opacity-80">{obra.type} - {obra.genre}</p>
                    <p className="text-xs mt-1 truncate">{obra.description}</p>
                  </div>
                  <div className="flex-shrink-0 flex space-x-1 ml-2">
                    <button onClick={() => setObraToView(obra)} className={`${currentThemeStyles.secondaryButtonClasses} !p-1.5 !text-xs`} title={translations['obraViewer.viewButton.title']}><MaterialOpenInFullIcon className="w-4 h-4" /></button>
                    <button onClick={() => onEditObra(obra.id!)} className={`${currentThemeStyles.secondaryButtonClasses} !p-1.5 !text-xs`} title={translations['obraViewer.editButton.title']}><MaterialEditIcon className="w-4 h-4" /></button>
                    <button onClick={() => setObraToDelete(obra)} className={`${currentThemeStyles.secondaryButtonClasses} !bg-red-500 hover:!bg-red-600 !text-white !p-1.5 !text-xs`} title={translations['general.delete']}><MaterialDeleteIcon className="w-4 h-4" /></button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <ObraViewModal isOpen={!!obraToView} onClose={() => setObraToView(null)} obra={obraToView} themeStyles={currentThemeStyles} translations={translations} />
      {obraToDelete && <ConfirmationModal isOpen={true} title={translations['obraViewer.deleteConfirm.title']} message={translations['obraViewer.deleteConfirm.message']?.replace('{name}', obraToDelete.name) || ''} confirmButtonText={translations['general.confirmDeletion']} cancelButtonText={translations['general.cancel']} onConfirm={confirmDeletion} onCancel={() => setObraToDelete(null)} themeStyles={currentThemeStyles} translations={translations} isDestructiveAction titleIcon="warning"/>}
    </>
  );
};

export default ObraViewer;