// tomes_of_creation/herbario/HerbariumDetailViewer.tsx
import React, { useMemo, useState } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { Plant, Herbarium, Translations } from '@/core/types';
import { useGetAllItems, useGetItemById, useDeleteItem } from '@/features/app-data/crudHooks';
import { useWorldScopedItems } from '@/features/tomes/shared/useWorldScopedItems';
import { STORE_NAMES } from '@/core/utils/db';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialGrassIcon, MaterialSpaIcon, MaterialEditIcon, MaterialDeleteIcon, MaterialInfoIcon } from '@/shared/components/MaterialIcons';
import ConfirmationModal from '@/shared/components/ConfirmationModal';

interface HerbariumDetailViewerProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void;
  onEditPlant: (plantId: number) => void;
  activeUserId: number | null;
  herbariumId: number | null;
}

const HerbariumDetailViewer: React.FC<HerbariumDetailViewerProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
  onEditPlant,
  activeUserId,
  herbariumId,
}) => {
  const [plantToDelete, setPlantToDelete] = useState<Plant | null>(null);
  const { data: herbarium, isLoading: isLoadingHerbarium } = useGetItemById<Herbarium>(STORE_NAMES.HERBARIA, herbariumId);
  const { data: allPlants, isLoading: isLoadingPlants, refresh: refreshAllPlants } = useWorldScopedItems<Plant>(STORE_NAMES.PLANTS, activeUserId);
  const { performDelete: deletePlant } = useDeleteItem(STORE_NAMES.PLANTS);
  
  const plantsInHerbarium = useMemo(() => {
    if (!allPlants || !herbariumId) return [];
    return allPlants.filter(p => p.herbariumId === herbariumId);
  }, [allPlants, herbariumId]);

  const handleDeletePlant = async () => {
    if (!plantToDelete || !plantToDelete.id) return;
    try {
        await deletePlant(plantToDelete.id);
        await refreshAllPlants();
    } catch(e) {
        console.error("Error deleting plant", e);
        // Optionally show a notification to the user
    } finally {
        setPlantToDelete(null);
    }
  };

  const isLoading = isLoadingHerbarium || isLoadingPlants;

  return (
    <>
      <div className={currentThemeStyles.cardClasses}>
        <div className={currentThemeStyles.cardTitleBarClasses}>
          <WindowControls />
          <h2 className="font-bold text-sm flex items-center truncate">
            <MaterialGrassIcon className="w-4 h-4 mr-2" />
            <span className="truncate" title={herbarium?.name || ''}>
              {herbarium?.name || (translations['herbario.herbariumDetailViewer.title'] || 'Ver Herbário')}
            </span>
          </h2>
          <button onClick={onGoBack} className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>
            {translations['general.goBack'] || "Voltar"}
          </button>
        </div>
        <div className={`p-5 sm:p-6 ${currentThemeStyles.text} space-y-4`}>
          {!activeUserId ? (
              <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60`} role="alert">
                  <MaterialInfoIcon className="w-8 h-8 mb-3" />
                  <p>{translations['general.selectProfileToContinue'] || "Por favor, crie ou selecione um perfil de usuário para continuar."}</p>
              </div>
          ) : isLoading ? (<p>{translations['general.loadingData']}</p>) : 
          !herbarium ? (<p>{translations['herbario.herbariumCreator.error.notFound']}</p>) :
          (
            <>
              <div className={`${currentThemeStyles.dashboardSectionClasses} !p-4`}>
                  <h3 className="font-semibold text-lg">{herbarium.name}</h3>
                  <p className="text-sm opacity-80 mt-1">{herbarium.description}</p>
              </div>
              <h4 className="font-semibold text-base pt-2 border-t" style={{borderColor: 'currentColor'}}>
                  {translations['herbario.herbariumDetailViewer.plantsInCollection'] || 'Plantas na Coleção'}
              </h4>
              {plantsInHerbarium.length > 0 ? (
                  <ul className="space-y-3">
                      {plantsInHerbarium.map(plant => (
                          <li key={plant.id} className={`${currentThemeStyles.dashboardSectionClasses} !p-3 flex justify-between items-center !bg-opacity-50`}>
                              <div className="flex items-center">
                                  {plant.photo ? <img src={plant.photo} alt={plant.name} className="w-10 h-10 rounded-md object-cover mr-3"/> : <MaterialSpaIcon className="w-10 h-10 mr-3 opacity-50"/>}
                                  <div className="flex flex-col">
                                      <span>{plant.name}</span>
                                      {(plant.poisonLink?.nome || plant.potionLink?.nome) && (
                                          <span className="text-[11px] opacity-75">
                                              {plant.poisonLink?.nome ? `☠ ${plant.poisonLink.nome} ` : ''}{plant.potionLink?.nome ? `🧪 ${plant.potionLink.nome}` : ''}
                                          </span>
                                      )}
                                  </div>
                              </div>
                              <div className="flex space-x-1">
                                  <button onClick={() => onEditPlant(plant.id!)} className={`${currentThemeStyles.secondaryButtonClasses} !p-1.5 !text-xs`}><MaterialEditIcon className="w-4 h-4"/></button>
                                  <button onClick={() => setPlantToDelete(plant)} className={`${currentThemeStyles.secondaryButtonClasses} !bg-red-500 hover:!bg-red-600 !text-white !p-1.5 !text-xs`}><MaterialDeleteIcon className="w-4 h-4"/></button>
                              </div>
                          </li>
                      ))}
                  </ul>
              ) : (
                  <p className="text-center opacity-70 py-6">{translations['herbario.herbariumDetailViewer.noPlants']}</p>
              )}
            </>
          )}
        </div>
      </div>

       <ConfirmationModal
        isOpen={!!plantToDelete}
        title="Excluir Planta/Fungo"
        message={`Tem certeza de que deseja excluir permanentemente "${plantToDelete?.name}"? Esta ação não pode ser desfeita.`}
        confirmButtonText="Excluir"
        cancelButtonText="Cancelar"
        onConfirm={handleDeletePlant}
        onCancel={() => setPlantToDelete(null)}
        themeStyles={currentThemeStyles}
        translations={translations}
        isDestructiveAction
        titleIcon="warning"
      />
    </>
  );
};

export default HerbariumDetailViewer;
