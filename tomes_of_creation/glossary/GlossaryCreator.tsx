// tomes_of_creation/glossary/GlossaryCreator.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { ThemeModeStyles } from '../../themes/defaultTheme';
import { World, GlossaryEntry, Translations } from '../../types';
import { addItem, updateItem, getItemById, getAllItems, STORE_NAMES } from '../../utils/db';
import { WindowControls } from '../../components/shared/CommonControls';
import { MaterialMenuBookIcon, MaterialInfoIcon } from '../../components/shared/MaterialIcons';
import ConfirmationModal from '../../components/shared/ConfirmationModal';

interface GlossaryCreatorProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: (message?: string) => void;
  activeUserId: number | null;
  editingEntryId?: number | null;
}

const initialFormState: Partial<GlossaryEntry> = {
  name: '', // Will hold the 'word'
  meaning: '',
  description: '',
  glossaryName: '',
  worldId: undefined,
};

const GlossaryCreator: React.FC<GlossaryCreatorProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
  activeUserId,
  editingEntryId,
}) => {
  const [formData, setFormData] = useState<Partial<GlossaryEntry>>(initialFormState);
  const [worlds, setWorlds] = useState<World[]>([]);
  const [glossaryNames, setGlossaryNames] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCancelConfirmModal, setShowCancelConfirmModal] = useState(false);
  const [initialFormStateForEdit, setInitialFormStateForEdit] = useState<Partial<GlossaryEntry> | null>(null);

  useEffect(() => {
    // Fetch worlds and glossary names for dropdowns/datalists
    if (activeUserId) {
      getAllItems<World>(STORE_NAMES.WORLDS, activeUserId).then(setWorlds);
      getAllItems<GlossaryEntry>(STORE_NAMES.GLOSSARY_ENTRIES, activeUserId).then(entries => {
        const uniqueNames = [...new Set(entries.map(e => e.glossaryName))];
        setGlossaryNames(uniqueNames);
      });
    }

    // Load existing entry if editing
    if (editingEntryId && activeUserId) {
      setIsLoading(true);
      getItemById<GlossaryEntry>(STORE_NAMES.GLOSSARY_ENTRIES, editingEntryId)
        .then(entry => {
          if (entry && entry.userId === activeUserId) {
            setFormData(entry);
            setInitialFormStateForEdit(entry);
          } else {
            setError(translations['glossaryCreator.error.entryNotFound'] || "Entrada do glossário não encontrada ou acesso negado.");
            setFormData(initialFormState);
            setInitialFormStateForEdit(initialFormState);
          }
        })
        .catch(err => setError(`${translations['glossaryCreator.error.loadFailed'] || "Erro ao carregar entrada:"} ${(err as Error).message}`))
        .finally(() => setIsLoading(false));
    } else {
      setFormData(initialFormState);
      setInitialFormStateForEdit(initialFormState);
    }
  }, [editingEntryId, activeUserId, translations]);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const processedValue = name === 'worldId' ? (value ? parseInt(value, 10) : undefined) : value;
    setFormData(prev => ({ ...prev, [name]: processedValue }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUserId) {
      setError(translations['general.noActiveProfileToSaveError'] || "Nenhum perfil ativo para salvar esta entrada.");
      return;
    }
    if (!formData.name?.trim()) {
      setError(translations['glossaryCreator.error.wordRequired'] || "O campo 'Palavra' é obrigatório.");
      return;
    }
     if (!formData.glossaryName?.trim()) {
      setError(translations['glossaryCreator.error.glossaryNameRequired'] || "O campo 'Nome do Glossário' é obrigatório.");
      return;
    }
    setError(null);
    setIsLoading(true);

    const payload: Omit<GlossaryEntry, 'id' | 'createdAt' | 'updatedAt' | 'userId'> = {
        name: formData.name.trim(),
        meaning: formData.meaning || '',
        description: formData.description || '',
        glossaryName: formData.glossaryName.trim(),
        worldId: formData.worldId
    };

    try {
      if (editingEntryId && formData.id) {
        const entryToUpdate: GlossaryEntry = { ...(formData as GlossaryEntry), ...payload };
        await updateItem<GlossaryEntry>(STORE_NAMES.GLOSSARY_ENTRIES, entryToUpdate, activeUserId);
        onGoBack(translations['glossaryCreator.success.updated'] || "Entrada atualizada com sucesso!");
      } else {
        await addItem<GlossaryEntry>(STORE_NAMES.GLOSSARY_ENTRIES, payload, activeUserId);
        onGoBack(translations['glossaryCreator.success.created'] || "Palavra adicionada ao glossário!");
      }
    } catch (err) {
      setError(`${translations['glossaryCreator.error.saveFailed'] || "Falha ao salvar entrada:"} ${(err as Error).message}`);
    } finally {
      setIsLoading(false);
    }
  };
  
  const attemptGoBack = () => {
    const hasChanges = JSON.stringify(formData) !== JSON.stringify(initialFormStateForEdit);
    if (hasChanges) {
      setShowCancelConfirmModal(true);
    } else {
      onGoBack();
    }
  };

  const inputBaseClasses = `${currentThemeStyles.searchInputClasses} !py-2 !pl-3`;
  const labelBaseClasses = `block text-sm font-medium mb-1 ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''}`;
  const labelColorStyle = !currentThemeStyles.text.startsWith('text-') ? { color: currentThemeStyles.text } : {};

  return (
    <div className={currentThemeStyles.cardClasses}>
      <div className={currentThemeStyles.cardTitleBarClasses}>
        <WindowControls />
        <h2 className="font-bold text-sm flex items-center">
            <MaterialMenuBookIcon className="w-4 h-4 mr-2"/>
            {editingEntryId ? (translations['glossaryCreator.title.edit'] || "Editar Palavra") : (translations['glossaryCreator.title.create'] || "Adicionar Palavra")}
        </h2>
        <button onClick={attemptGoBack} className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>
          {translations['general.cancel'] || "Cancelar"}
        </button>
      </div>
      <form onSubmit={handleSubmit} className={`p-5 sm:p-6 ${currentThemeStyles.text} space-y-4 overflow-y-auto max-h-[calc(100vh-150px)] custom-scrollbar`}>
        {error && <p className="text-red-700 dark:text-red-200 text-sm mb-4 p-2 rounded-md bg-red-100 dark:bg-red-900/60 border border-red-400 dark:border-red-600">{error}</p>}
        
        {!activeUserId && !isLoading ? (
            <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60 !border-blue-300 dark:!border-blue-600/80 text-blue-700 dark:text-blue-200`} role="alert">
                <MaterialInfoIcon className="w-8 h-8 mb-3" />
                <p>{translations['general.selectProfileToContinue'] || "Por favor, crie ou selecione um perfil de usuário para gerenciar o glossário."}</p>
            </div>
        ) : (
            <>
              <div>
                <label htmlFor="word" className={labelBaseClasses} style={labelColorStyle}>{translations['glossaryCreator.word.label'] || "Palavra"} <span className="text-red-500">*</span></label>
                <input type="text" name="name" id="word" value={formData.name || ''} onChange={handleInputChange} className={inputBaseClasses} required />
              </div>
              <div>
                <label htmlFor="meaning" className={labelBaseClasses} style={labelColorStyle}>{translations['glossaryCreator.meaning.label'] || "Significado"}</label>
                <input type="text" name="meaning" id="meaning" value={formData.meaning || ''} onChange={handleInputChange} className={inputBaseClasses} />
              </div>
              <div>
                <label htmlFor="description" className={labelBaseClasses} style={labelColorStyle}>{translations['glossaryCreator.description.label'] || "Descrição"}</label>
                <textarea name="description" id="description" value={formData.description || ''} onChange={handleInputChange} rows={5} className={inputBaseClasses} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="glossaryName" className={labelBaseClasses} style={labelColorStyle}>{translations['glossaryCreator.glossaryName.label'] || "Nome do Glossário"} <span className="text-red-500">*</span></label>
                  <input type="text" name="glossaryName" id="glossaryName" value={formData.glossaryName || ''} onChange={handleInputChange} className={inputBaseClasses} required list="glossary-names-list" placeholder={translations['glossaryCreator.glossaryName.placeholder'] || "Ex: Élfico Antigo, Gírias de Rua..."}/>
                  <datalist id="glossary-names-list">
                    {glossaryNames.map(name => <option key={name} value={name} />)}
                  </datalist>
                </div>
                <div>
                  <label htmlFor="worldId" className={labelBaseClasses} style={labelColorStyle}>{translations['glossaryCreator.associatedWorld.label'] || "Mundo Associado"}</label>
                  <select name="worldId" id="worldId" value={formData.worldId || ''} onChange={handleInputChange} className={inputBaseClasses}>
                    <option value="">{translations['glossaryCreator.associatedWorld.selectPlaceholder'] || "Nenhum"}</option>
                    {worlds.map(world => <option key={world.id} value={world.id}>{world.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex justify-end space-x-3 pt-4 border-t" style={{borderColor: 'currentColor'}}>
                <button type="button" onClick={attemptGoBack} className={currentThemeStyles.secondaryButtonClasses}>
                  {translations['general.cancel'] || "Cancelar"}
                </button>
                <button type="submit" className={currentThemeStyles.primaryButtonClasses} disabled={isLoading}>
                  {isLoading ? (translations['general.saving'] || 'Salvando...') : (editingEntryId ? (translations['glossaryCreator.updateButton'] || 'Atualizar Palavra') : (translations['glossaryCreator.saveButton'] || 'Salvar Palavra'))}
                </button>
              </div>
            </>
        )}
        <ConfirmationModal
            isOpen={showCancelConfirmModal}
            title={translations['confirmationModal.unsavedChanges.title'] || "Alterações Não Salvas"}
            message={translations['confirmationModal.unsavedChanges.message'] || "Você tem alterações não salvas. Deseja descartá-las e voltar?"}
            confirmButtonText={translations['confirmationModal.unsavedChanges.confirm'] || "Descartar e Voltar"}
            cancelButtonText={translations['confirmationModal.unsavedChanges.cancel'] || "Continuar Editando"}
            onConfirm={() => { setShowCancelConfirmModal(false); onGoBack(); }}
            onCancel={() => setShowCancelConfirmModal(false)}
            themeStyles={currentThemeStyles}
            translations={translations}
            isDestructiveAction={true}
            titleIcon="warning"
        />
      </form>
    </div>
  );
};

export default GlossaryCreator;
