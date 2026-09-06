

import React, { useState, useEffect, useCallback } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { Character, Translations } from '@/core/types'; 
import { addItem, getAllItems, deleteItem, STORE_NAMES } from '@/core/utils/db';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialInfoIcon } from '@/shared/components/MaterialIcons'; // Added

interface CharacterCreatorProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations; 
  onGoBack: () => void;
  activeUserId: number | null; 
}

const CharacterCreator: React.FC<CharacterCreatorProps> = ({ currentThemeStyles, translations, onGoBack, activeUserId }) => {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [newItemName, setNewItemName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (activeUserId === null) {
        setCharacters([]);
        setIsLoading(false);
        // Error message handled by component if activeUserId is null
        return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const items = await getAllItems<Character>(STORE_NAMES.CHARACTERS, activeUserId);
      setCharacters(items.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(`${translations['characterCreator.error.fetchFailed'] || 'Failed to fetch characters:'} ${message}`);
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
      setError(translations['characterCreator.error.nameRequired'] || 'Character name cannot be empty.');
      return;
    }
    if (activeUserId === null) {
        setError(translations['general.noActiveProfileToSaveError'] || "Nenhum perfil ativo para salvar esta ficha.");
        return;
    }
    setError(null);
    setIsLoading(true); // Set loading true for this operation specifically
    try {
      await addItem<Character>(STORE_NAMES.CHARACTERS, { name: newItemName.trim() }, activeUserId);
      setNewItemName('');
      await fetchData();
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(`${translations['characterCreator.error.addFailed'] || 'Failed to add character:'} ${message}`);
    } finally {
      setIsLoading(false); // Reset loading for this operation
    }
  };

  const handleDeleteItem = async (id: number | undefined) => {
    if (id === undefined) return;
    setError(null);
    setIsLoading(true); // Set loading true for this operation specifically
    try {
      await deleteItem(STORE_NAMES.CHARACTERS, id);
      await fetchData();
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(`${translations['characterCreator.error.deleteFailed'] || 'Failed to delete character:'} ${message}`);
    } finally {
      setIsLoading(false); // Reset loading for this operation
    }
  };

  return (
    <div className={currentThemeStyles.cardClasses}>
      <div className={currentThemeStyles.cardTitleBarClasses}>
        <WindowControls />
        <h2 className="font-bold text-sm">{translations['characterCreator.title'] || "Fichas de Personagem"}</h2>
        <button
          onClick={() => onGoBack()}
          className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}
          aria-label={translations['characterCreator.goBackAriaLabel'] || "Voltar para Opções de Personagem"}
          title={translations['characterCreator.goBackTitle'] || "Voltar para Opções de Personagem"}
        >
          {translations['general.goBack'] || "Voltar"}
        </button>
      </div>
      <div className={`p-5 sm:p-6 ${currentThemeStyles.text}`}>
        {!activeUserId && !isLoading ? (
            <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60 !border-blue-300 dark:!border-blue-600/80 text-blue-700 dark:text-blue-200`} role="alert">
                <MaterialInfoIcon className="w-8 h-8 mb-3" />
                <p>{translations['general.selectProfileToContinue'] || "Por favor, crie ou selecione um perfil de usuário para gerenciar suas fichas de personagem."}</p>
            </div>
        ) : (
            <>
                <form onSubmit={handleAddItem} className="mb-6">
                <label htmlFor="newItemName" className="block text-sm font-medium mb-1">
                    {translations['characterCreator.newCharacterNameLabel'] || "Nome do Novo Personagem (para Ficha):"}
                </label>
                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                    <input
                    type="text"
                    id="newItemName"
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    placeholder={translations['characterCreator.newCharacterNamePlaceholder'] || "Ex: Elara Meadowlight"}
                    className={`${currentThemeStyles.searchInputClasses} flex-grow !pl-3`}
                    aria-label={translations['characterCreator.newCharacterNameAriaLabel'] || "Nome do novo personagem"}
                    required
                    />
                    <button
                    type="submit"
                    className={`${currentThemeStyles.primaryButtonClasses} h-auto w-full sm:w-auto`}
                    aria-label={translations['characterCreator.addCharacterAriaLabel'] || "Adicionar novo personagem à lista de fichas"}
                    disabled={isLoading}
                    >
                    {isLoading && newItemName ? (translations['characterCreator.adding'] || 'Adicionando...') :  (translations['characterCreator.addCharacterButton'] || 'Adicionar Personagem')}
                    </button>
                </div>
                </form>

                {error && (
                <p className="text-red-700 dark:text-red-200 text-sm mb-4 p-2 rounded-md bg-red-100 dark:bg-red-900/60 border border-red-400 dark:border-red-600" role="alert">
                    {translations['general.errorPrefix'] || "Erro:"} {error}
                </p>
                )}

                {isLoading && characters.length === 0 && activeUserId ? (
                <p>{translations['characterCreator.loadingCharacters'] || "Carregando personagens..."}</p>
                ) : !isLoading && characters.length === 0 && activeUserId && !error ? (
                <p>{translations['characterCreator.noCharactersYet'] || "Nenhum personagem criado ainda para este perfil. Adicione um acima para gerenciar suas fichas!"}</p>
                ) : characters.length > 0 ? (
                <div>
                    <h3 className="text-lg font-semibold mb-3">{translations['characterCreator.createdSheetsTitle'] || "Fichas de Personagem Criadas:"}</h3>
                    {isLoading && <p className="mb-2">{translations['characterCreator.updatingList'] || "Atualizando lista..."}</p>}
                    <ul className="space-y-2 max-h-80 sm:max-h-96 overflow-y-auto pr-1">
                    {characters.map((item) => (
                        <li
                        key={item.id}
                        className={`p-3 rounded-md flex justify-between items-center ${currentThemeStyles.dashboardSectionClasses} !bg-opacity-60 hover:!bg-opacity-80 transition-colors duration-150`}
                        >
                        <span className="font-medium break-all mr-2">{item.name}</span>
                        <button
                            onClick={() => handleDeleteItem(item.id)}
                            className={`${currentThemeStyles.secondaryButtonClasses} !bg-red-600 hover:!bg-red-700 !text-white !border-red-700 hover:!border-red-800 !px-2.5 !py-1 text-xs flex-shrink-0`}
                            aria-label={`${translations['characterCreator.deleteCharacterAriaLabelPrefix'] || 'Excluir personagem'} ${item.name}`}
                            disabled={isLoading}
                        >
                            {translations['general.delete'] || "Excluir"}
                        </button>
                        </li>
                    ))}
                    </ul>
                </div>
                ): null}
            </>
        )}
      </div>
    </div>
  );
};

export default CharacterCreator;