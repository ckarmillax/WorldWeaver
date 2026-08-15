// tomes_of_creation/calendario/TimeViewer.tsx
import React, { useState } from 'react';
import { ThemeModeStyles } from '../../themes/defaultTheme';
import { TimeSetting, Translations } from '../../types';
import { useGetAllItems, useDeleteItem } from '../../app_data/crudHooks';
import { STORE_NAMES } from '../../utils/db';
import { WindowControls } from '../../components/shared/CommonControls';
import { MaterialScheduleIcon, MaterialEditIcon, MaterialDeleteIcon, MaterialInfoIcon } from '../../components/shared/MaterialIcons';
import ConfirmationModal from '../../components/shared/ConfirmationModal';

interface TimeViewerProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: (message?: string) => void;
  onEdit: (id: number) => void;
  activeUserId: number | null;
}

const TimeViewer: React.FC<TimeViewerProps> = ({ currentThemeStyles, translations, onGoBack, onEdit, activeUserId }) => {
  const { data: settings, isLoading, refresh } = useGetAllItems<TimeSetting>(STORE_NAMES.TIME_SETTINGS, activeUserId);
  const { performDelete, isLoading: isDeleting } = useDeleteItem(STORE_NAMES.TIME_SETTINGS);
  const [settingToDelete, setSettingToDelete] = useState<TimeSetting | null>(null);

  const confirmDeletion = async () => {
    if (!settingToDelete?.id) return;
    await performDelete(settingToDelete.id);
    setSettingToDelete(null);
    refresh();
  };

  return (
    <>
      <div className={currentThemeStyles.cardClasses}>
        <div className={currentThemeStyles.cardTitleBarClasses}>
          <WindowControls />
          <h2 className="font-bold text-sm flex items-center"><MaterialScheduleIcon className="w-4 h-4 mr-2"/>{translations['timeSettings.viewer.title'] || "Configurações de Tempo Salvas"}</h2>
          <button onClick={() => onGoBack(undefined)} className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>{translations['general.goBack']}</button>
        </div>
        <div className={`p-5 sm:p-6 ${currentThemeStyles.text} space-y-4`}>
          {isDeleting && <p>{translations['general.deleting'] || "Excluindo..."}</p>}
          {!activeUserId ? (
            <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60`}><MaterialInfoIcon className="w-8 h-8 mb-3" /><p>{translations['general.selectProfileToContinue'] || "Por favor, crie ou selecione um perfil de usuário para continuar."}</p></div>
          ) : isLoading ? (
            <p>{translations['general.loadingData']}</p>
          ) : !settings || settings.length === 0 ? (
            <p className="text-center opacity-70 py-8">{translations['timeSettings.viewer.noSettings']}</p>
          ) : (
            <ul className="space-y-3">
              {settings.map(setting => (
                <li key={setting.id} className={`${currentThemeStyles.dashboardSectionClasses} !p-3 flex justify-between items-center`}>
                  <span className="font-medium">{setting.name}</span>
                  <div className="flex space-x-2">
                    <button onClick={() => onEdit(setting.id!)} className={`${currentThemeStyles.secondaryButtonClasses} !p-1.5 !text-xs`}><MaterialEditIcon className="w-4 h-4" /></button>
                    <button onClick={() => setSettingToDelete(setting)} className={`${currentThemeStyles.secondaryButtonClasses} !bg-red-500 hover:!bg-red-600 !text-white !p-1.5 !text-xs`}><MaterialDeleteIcon className="w-4 h-4" /></button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {settingToDelete && <ConfirmationModal isOpen={true} title={translations['timeSettings.deleteConfirm.title']} message={translations['timeSettings.deleteConfirm.message']?.replace('{name}', settingToDelete.name) || `Excluir "${settingToDelete.name}"?`} confirmButtonText={translations['general.delete']} cancelButtonText={translations['general.cancel']} onConfirm={confirmDeletion} onCancel={() => setSettingToDelete(null)} themeStyles={currentThemeStyles} translations={translations} isDestructiveAction />}
    </>
  );
};

export default TimeViewer;
