

import React, { useState, useEffect, useCallback } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { RPGSheet, Translations } from '@/core/types'; 
import { addItem, getAllItems, deleteItem, STORE_NAMES } from '@/core/utils/db';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialInfoIcon } from '@/shared/components/MaterialIcons';

/**
 * RPGSheetsMenu — menu/CRUD leve de Registros de Personas.
 * NÃO confundir com o módulo `rpg_system/` (fichas completas por sistema).
 */
interface RPGSheetsProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations; 
  onGoBack: () => void;
  activeUserId: number | null; 
}

const RPGSheets: React.FC<RPGSheetsProps> = ({ currentThemeStyles, translations, onGoBack, activeUserId }) => {
  const [sheets, setSheets] = useState<RPGSheet[]>([]);
  const [newItemName, setNewItemName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
     if (activeUserId === null) {
        setSheets([]);
        setIsLoading(false);
        // Error message handled by component if activeUserId is null
        return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const items = await getAllItems<RPGSheet>(STORE_NAMES.RPGSHEETS, activeUserId);
      setSheets(items.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(`${translations['rpgSheets.error.fetchFailed'] || 'Failed to fetch RPG Sheets:'} ${message}`);
    } finally {
      setIsLoading(false);
    }
  }, [activeUserId, translations]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) {
      setError(translations['rpgSheets.error.nameRequired'] || 'Sheet name cannot be empty.');
      return;
    }
    if (activeUserId === null) {
        setError(translations['general.noActiveProfileToSaveError'] || "Nenhum perfil ativo para salvar este registro.");
        return;
    }
    setError(null);
    setIsLoading(true); // Set loading true for this operation specifically
    try {
      await addItem<RPGSheet>(STORE_NAMES.RPGSHEETS, { name: newItemName.trim() }, activeUserId);
      setNewItemName('');
      await fetchData();
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(`${translations['rpgSheets.error.addFailed'] || 'Failed to add RPG Sheet:'} ${message}`);
    } finally {
      setIsLoading(false); // Reset loading for this operation
    }
  };

  const handleDeleteItem = async (id: number | undefined) => {
    if (id === undefined) return;
    setError(null);
    setIsLoading(true); // Set loading true for this operation specifically
    try {
      await deleteItem(STORE_NAMES.RPGSHEETS, id);
      await fetchData();
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(`${translations['rpgSheets.error.deleteFailed'] || 'Failed to delete RPG Sheet:'} ${message}`);
    } finally {
      setIsLoading(false); // Reset loading for this operation
    }
  };

  return (
    <div className={currentThemeStyles.cardClasses}>
      <div className={currentThemeStyles.cardTitleBarClasses}>
        <WindowControls />
        <h2 className="font-bold text-sm">{translations['rpgSheets.title'] || "Registros de Personas"}</h2>
        <button
          onClick={() => onGoBack()}
          className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}
          aria-label={translations['rpgSheetsSubMenu.title'] || "Voltar para Registros de Personas"}
          title={translations['rpgSheetsSubMenu.title'] || "Voltar para Registros de Personas"}
        >
          {translations['general.goBack'] || "Voltar"}
        </button>
      </div>
      <div className={`p-5 sm:p-6 ${currentThemeStyles.text}`}>
        {!activeUserId && !isLoading ? (
           <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60 !border-blue-300 dark:!border-blue-600/80 text-blue-700 dark:text-blue-200`} role="alert">
                <MaterialInfoIcon className="w-8 h-8 mb-3" />
                <p>{translations['general.selectProfileToContinue'] || "Por favor, crie ou selecione um perfil de usuário para continuar."}</p>
            </div>
        ) : (
            <>
                <form onSubmit={handleAddItem} className="mb-6">
                <label htmlFor="newItemName" className="block text-sm font-medium mb-1">
                    {translations['rpgSheets.newSheetNameLabel'] || "Nome do Novo Registro:"}
                </label>
                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                    <input
                    type="text"
                    id="newItemName"
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    placeholder={translations['rpgSheets.newSheetNamePlaceholder'] || "Ex: Registro de Kael, Guerreiro"}
                    className={`${currentThemeStyles.searchInputClasses} flex-grow !pl-3`}
                    aria-label={translations['rpgSheets.newSheetNameAriaLabel'] || "Nome do novo registro de persona"}
                    required
                    />
                    <button
                    type="submit"
                    className={`${currentThemeStyles.primaryButtonClasses} h-auto w-full sm:w-auto`}
                    aria-label={translations['rpgSheets.addSheetAriaLabel'] || "Adicionar novo registro"}
                    disabled={isLoading}
                    >
                    {isLoading && newItemName ? (translations['rpgSheets.adding'] || 'Adicionando...') : (translations['rpgSheets.addSheetButton'] || 'Adicionar Registro')}
                    </button>
                </div>
                </form>

                {error && (
                <p className="text-red-700 dark:text-red-200 text-sm mb-4 p-2 rounded-md bg-red-100 dark:bg-red-900/60 border border-red-400 dark:border-red-600" role="alert">
                    {translations['general.errorPrefix'] || "Erro:"} {error}
                </p>
                )}

                {isLoading && sheets.length === 0 && activeUserId ? (
                <p>{translations['rpgSheets.loadingSheets'] || "Carregando registros..."}</p>
                ) : !isLoading && sheets.length === 0 && activeUserId && !error ? (
                <p>{translations['rpgSheets.noSheetsYet'] || "Nenhum registro criado ainda para este perfil. Adicione um acima!"}</p>
                ) : sheets.length > 0 ? (
                <div>
                    <h3 className="text-lg font-semibold mb-3">{translations['rpgSheets.mySheetsTitle'] || "Meus Registros:"}</h3>
                    {isLoading && <p className="mb-2">{translations['rpgSheets.updatingList'] || "Atualizando lista..."}</p>}
                    <ul className="space-y-2 max-h-80 sm:max-h-96 overflow-y-auto pr-1">
                    {sheets.map((item) => (
                        <li
                        key={item.id}
                        className={`p-3 rounded-md flex justify-between items-center ${currentThemeStyles.dashboardSectionClasses} !bg-opacity-60 hover:!bg-opacity-80 transition-colors duration-150`}
                        >
                        <span className="font-medium break-all mr-2">{item.name}</span>
                        <button
                            onClick={() => handleDeleteItem(item.id)}
                            className={`${currentThemeStyles.secondaryButtonClasses} !bg-red-600 hover:!bg-red-700 !text-white !border-red-700 hover:!border-red-800 !px-2.5 !py-1 text-xs flex-shrink-0`}
                            aria-label={`${translations['rpgSheets.deleteSheetAriaLabelPrefix'] || 'Excluir registro'} ${item.name}`}
                            disabled={isLoading}
                        >
                            {translations['general.delete'] || "Excluir"}
                        </button>
                        </li>
                    ))}
                    </ul>
                </div>
                ) : null}
            </>
        )}
      </div>
    </div>
  );
};

export default RPGSheets;