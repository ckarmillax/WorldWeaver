// tomes_of_creation/glossary/GlossaryViewer.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { World, GlossaryEntry, Translations } from '@/core/types';
import { getAllItems, deleteItem, STORE_NAMES } from '@/core/utils/db';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialPublicIcon, MaterialEditIcon, MaterialDeleteIcon, MaterialInfoIcon, MaterialMenuBookIcon } from '@/shared/components/MaterialIcons';
import ConfirmationModal from '@/shared/components/ConfirmationModal';
import { useActiveWorld } from "@/core/world/activeWorld";

interface GlossaryViewerProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void;
  onEditEntry: (entryId: number) => void;
  activeUserId: number | null;
}

const GlossaryViewer: React.FC<GlossaryViewerProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
  onEditEntry,
  activeUserId,
}) => {
  const [worlds, setWorlds] = useState<World[]>([]);
  const [glossaryEntries, setGlossaryEntries] = useState<GlossaryEntry[]>([]);
  const [selectedWorldId, setSelectedWorldId] = useState<'all' | number | 'none'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeWorldId] = useActiveWorld(activeUserId);

  const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState(false);
  const [entryToDelete, setEntryToDelete] = useState<GlossaryEntry | null>(null);
  
  const fetchData = useCallback(async () => {
    if (activeUserId === null) {
      setWorlds([]);
      setGlossaryEntries([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const [worldItems, entryItems] = await Promise.all([
        getAllItems<World>(STORE_NAMES.WORLDS, activeUserId),
        getAllItems<GlossaryEntry>(STORE_NAMES.GLOSSARY_ENTRIES, activeUserId)
      ]);
      setWorlds(worldItems);
      setGlossaryEntries(entryItems);
    } catch (err) {
      setError(`${translations['glossaryViewer.error.fetchFailed'] || "Falha ao buscar dados:"} ${(err as Error).message}`);
    } finally {
      setIsLoading(false);
    }
  }, [activeUserId, translations]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openDeleteConfirmation = (entry: GlossaryEntry) => {
    setEntryToDelete(entry);
    setShowDeleteConfirmModal(true);
  };

  const confirmDeletion = async () => {
    if (!entryToDelete || entryToDelete.id === undefined) return;
    setShowDeleteConfirmModal(false);
    setError(null);
    try {
      await deleteItem(STORE_NAMES.GLOSSARY_ENTRIES, entryToDelete.id);
      fetchData();
    } catch (err) {
      setError(`${translations['glossaryViewer.error.deleteFailed'] || "Falha ao excluir entrada:"} ${(err as Error).message}`);
    } finally {
      setEntryToDelete(null);
    }
  };

  const effWorld: 'all' | number | 'none' = activeWorldId != null ? activeWorldId : selectedWorldId;

  const filteredAndGroupedEntries = React.useMemo(() => {
    if (effWorld === 'all') return {};

    const filtered = glossaryEntries.filter(entry => {
      if (effWorld === 'none') return entry.worldId === undefined || entry.worldId === null;
      return entry.worldId === effWorld;
    });

    return filtered.reduce((acc, entry) => {
      const groupName = entry.glossaryName;
      if (!acc[groupName]) {
        acc[groupName] = [];
      }
      acc[groupName].push(entry);
      // Sort words within each glossary alphabetically
      acc[groupName].sort((a, b) => a.name.localeCompare(b.name));
      return acc;
    }, {} as Record<string, GlossaryEntry[]>);
  }, [glossaryEntries, effWorld]);

  return (
    <>
      <div className={currentThemeStyles.cardClasses}>
        <div className={currentThemeStyles.cardTitleBarClasses}>
          <WindowControls />
          <h2 className="font-bold text-sm flex items-center">
            <MaterialMenuBookIcon className="w-4 h-4 mr-2" />
            {translations['glossaryViewer.title'] || "Acessar Glossário"}
          </h2>
          <button onClick={onGoBack} className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>
            {translations['general.goBack'] || "Voltar"}
          </button>
        </div>
        <div className={`p-5 sm:p-6 ${currentThemeStyles.text} space-y-4 overflow-y-auto max-h-[calc(100vh-150px)] custom-scrollbar`}>
          {error && <p className="text-red-700 dark:text-red-200 text-sm mb-4 p-2 rounded-md bg-red-100 dark:bg-red-900/60 border border-red-400 dark:border-red-600">{error}</p>}
          
          <div className={`${currentThemeStyles.dashboardSectionClasses} !p-3`}>
            <label htmlFor="worldSelector" className="block text-sm font-medium mb-1">{translations['glossaryViewer.selectWorldPrompt'] || "Selecione um Mundo para ver seus glossários:"}</label>
            <select
              id="worldSelector"
              value={selectedWorldId}
              onChange={(e) => setSelectedWorldId(e.target.value === 'none' ? 'none' : parseInt(e.target.value, 10) || 'all')}
              className={`${currentThemeStyles.searchInputClasses} w-full`}
              disabled={isLoading || !activeUserId}
            >
              <option value="all">{translations['glossaryViewer.selectWorldPrompt'] || "Selecione um Mundo..."}</option>
              <option value="none">{translations['glossaryViewer.noWorldAssociatedOption'] || "Sem Mundo Associado"}</option>
              {worlds.map(world => (
                <option key={world.id} value={world.id}>{world.name}</option>
              ))}
            </select>
          </div>

          {!activeUserId && !isLoading ? (
            <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60 !border-blue-300 dark:!border-blue-600/80 text-blue-700 dark:text-blue-200`} role="alert">
                <MaterialInfoIcon className="w-8 h-8 mb-3" />
                <p>{translations['general.selectProfileToContinue'] || "Por favor, crie ou selecione um perfil de usuário para ver os glossários."}</p>
            </div>
          ) : isLoading ? (
            <p>{translations['general.loadingData'] || "Carregando dados..."}</p>
          ) : selectedWorldId !== 'all' && Object.keys(filteredAndGroupedEntries).length === 0 ? (
            <p className="text-center opacity-70 py-8">{translations['glossaryViewer.noEntriesForWorld'] || "Nenhum glossário encontrado para esta seleção."}</p>
          ) : selectedWorldId !== 'all' ? (
            <div className="space-y-3">
              {Object.entries(filteredAndGroupedEntries).sort(([nameA], [nameB]) => nameA.localeCompare(nameB)).map(([glossaryName, entries]) => (
                <details key={glossaryName} open className={`${currentThemeStyles.dashboardSectionClasses} !p-0 overflow-hidden`}>
                  <summary className={`px-4 py-2 cursor-pointer font-semibold flex justify-between items-center ${currentThemeStyles.cardTitleBarClasses.includes('border-black') ? 'bg-black/5 dark:bg-white/5' : 'bg-gray-200 dark:bg-gray-700'}`}>
                    {glossaryName} <span className="text-xs opacity-70 ml-2">({entries.length})</span>
                  </summary>
                  <ul className="p-3 space-y-2">
                    {entries.map(entry => (
                      <li key={entry.id} className="border-b border-current/10 pb-2 last:border-b-0">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-bold">{entry.name}</p>
                            <p className="text-sm italic opacity-80">{entry.meaning}</p>
                          </div>
                          <div className="flex-shrink-0 flex space-x-1 ml-2">
                            <button onClick={() => onEditEntry(entry.id!)} className={`${currentThemeStyles.secondaryButtonClasses} !p-1.5 !text-xs`} title={translations['glossaryViewer.editEntry'] || "Editar"}><MaterialEditIcon className="w-3.5 h-3.5" /></button>
                            <button onClick={() => openDeleteConfirmation(entry)} className={`${currentThemeStyles.secondaryButtonClasses} !bg-red-500 hover:!bg-red-600 !text-white !p-1.5 !text-xs`} title={translations['glossaryViewer.deleteEntry'] || "Excluir"}><MaterialDeleteIcon className="w-3.5 h-3.5" /></button>
                          </div>
                        </div>
                        <p className="text-xs mt-1">{entry.description}</p>
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>
          ) : null}
        </div>
      </div>
      
      <ConfirmationModal
        isOpen={showDeleteConfirmModal}
        title={translations['glossaryViewer.deleteConfirm.title'] || "Confirmar Exclusão"}
        message={(translations['glossaryViewer.deleteConfirm.message'] || "Tem certeza que deseja excluir a palavra '{word}'?").replace('{word}', entryToDelete?.name || '')}
        confirmButtonText={translations['general.confirmDeletion'] || "Confirmar Exclusão"}
        cancelButtonText={translations['general.cancel'] || "Cancelar"}
        onConfirm={confirmDeletion}
        onCancel={() => setEntryToDelete(null)}
        themeStyles={currentThemeStyles}
        translations={translations}
        isDestructiveAction={true}
        titleIcon="warning"
      />
    </>
  );
};

export default GlossaryViewer;