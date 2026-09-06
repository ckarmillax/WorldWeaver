// components/FormLibraryViewer.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { FormFile, Translations } from '@/core/types'; 
import { getAllItems, deleteItem, STORE_NAMES } from '@/core/utils/db';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialFolderSpecialIcon, MaterialDeleteIcon, MaterialEditIcon, MaterialOpenInFullIcon, MaterialInfoIcon } from '@/shared/components/MaterialIcons'; 
import ConfirmationModal from '@/shared/components/ConfirmationModal';
import ViewFormModal from '@/shared/components/ViewFormModal'; 

interface FormLibraryViewerProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations; 
  onGoBack: (message?: string) => void;
  onEditForm: (formId: number) => void; 
  activeUserId: number | null; 
}

const FormLibraryViewer: React.FC<FormLibraryViewerProps> = ({ currentThemeStyles, translations, onGoBack, onEditForm, activeUserId }) => {
  const [formFiles, setFormFiles] = useState<FormFile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState(false);
  const [formFileToDelete, setFormFileToDelete] = useState<FormFile | null>(null);
  const [isViewFormModalOpen, setIsViewFormModalOpen] = useState(false);
  const [selectedFormForView, setSelectedFormForView] = useState<FormFile | null>(null);

  const fetchData = useCallback(async () => {
    if (activeUserId === null) {
        setFormFiles([]);
        setIsLoading(false);
        return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const items = await getAllItems<FormFile>(STORE_NAMES.FORMS, activeUserId);
      setFormFiles(items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(`${translations['formLibrary.error.fetch'] || 'Falha ao buscar arquivos de formulário:'} ${message}`);
    } finally {
      setIsLoading(false);
    }
  }, [activeUserId, translations]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const requestDeleteForm = (file: FormFile) => {
    setFormFileToDelete(file);
    setShowDeleteConfirmModal(true);
  };

  const confirmFormDeletion = async () => {
    if (!formFileToDelete || formFileToDelete.id === undefined) return;
    
    const idToDelete = formFileToDelete.id;
    setShowDeleteConfirmModal(false);
    setError(null);
    setIsLoading(true);
    try {
      await deleteItem(STORE_NAMES.FORMS, idToDelete);
      await fetchData(); 
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(`${translations['formLibrary.error.delete'] || 'Falha ao excluir arquivo de formulário:'} ${message}`);
    } finally {
      setIsLoading(false);
      setFormFileToDelete(null);
    }
  };

  const handleViewForm = (file: FormFile) => {
    setSelectedFormForView(file);
    setIsViewFormModalOpen(true);
  };

  return (
    <>
      <div className={currentThemeStyles.cardClasses}>
        <div className={currentThemeStyles.cardTitleBarClasses}>
          <WindowControls />
          <h2 className="font-bold text-sm">{translations['formLibrary.title'] || "Biblioteca de Arquivos de Formulário"}</h2>
          <button
            onClick={() => onGoBack()}
            className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}
            aria-label={translations['formsSubMenu.title'] || "Voltar para Formulários Mágicos"}
            title={translations['formsSubMenu.title'] || "Voltar para Formulários Mágicos"}
          >
            {translations['general.goBack'] || "Voltar"}
          </button>
        </div>
        <div className={`p-5 sm:p-6 ${currentThemeStyles.text} overflow-y-auto max-h-[calc(100vh-150px)]`}>
          {error && (
            <p className="text-red-700 dark:text-red-200 text-sm mb-4 p-2 rounded-md bg-red-100 dark:bg-red-900/60 border border-red-400 dark:border-red-600" role="alert">
              {translations['general.errorPrefix'] || "Erro:"} {error}
            </p>
          )}
          
          {!activeUserId && !isLoading && !error &&(
              <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60 !border-blue-300 dark:!border-blue-600/80 text-blue-700 dark:text-blue-200`} role="alert">
                <MaterialInfoIcon className="w-8 h-8 mb-3" />
                <p>{translations['general.selectProfileToContinue'] || "Por favor, crie ou selecione um perfil de usuário para gerenciar seus formulários."}</p>
            </div>
          )}

          {isLoading && activeUserId ? (
            <p>{translations['formLibrary.loading'] || "Carregando arquivos de formulário..."}</p>
          ) : activeUserId && formFiles.length === 0 && !error ? (
            <p className="text-center opacity-75 py-8">{translations['formLibrary.noFiles'] || "Nenhum arquivo de formulário encontrado para este perfil. Crie um novo!"}</p>
          ) : activeUserId && formFiles.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {formFiles.map((file) => (
                <div
                  key={file.id}
                  className={`${currentThemeStyles.dashboardSectionClasses} !p-3 flex flex-col items-center justify-between text-center`}
                >
                  <MaterialFolderSpecialIcon className={`w-16 h-16 mb-2 ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''} opacity-70`} style={!currentThemeStyles.text.startsWith('text-') ? { color: currentThemeStyles.text } : {}}/>
                  <p className="font-semibold text-sm break-all w-full px-1 truncate" title={file.name}>{file.name}</p>
                  <p className="text-xs opacity-60 mt-0.5">
                    {translations['formLibrary.createdOn'] || "Criado:"} {new Date(file.createdAt).toLocaleDateString()}
                  </p>
                  <div className="mt-2 w-full flex flex-col space-y-1.5 sm:space-y-0 sm:flex-row sm:space-x-1.5 justify-center">
                    <button
                      onClick={(e) => { e.stopPropagation(); handleViewForm(file); }}
                      className={`${currentThemeStyles.secondaryButtonClasses} !py-1 !px-2 text-xs flex-1 min-w-0 flex items-center justify-center`}
                      title={translations['formLibrary.viewButton.title']?.replace('{name}', file.name) || `Visualizar formulário ${file.name}`}
                      aria-label={translations['formLibrary.viewButton.label']?.replace('{name}', file.name) || `Visualizar formulário ${file.name}`}
                    >
                      <MaterialOpenInFullIcon className="w-3.5 h-3.5 mr-1"/>
                      {translations['formLibrary.viewButton.text'] || "Ver"}
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); if (file.id !== undefined) onEditForm(file.id); }}
                      className={`${currentThemeStyles.secondaryButtonClasses} !py-1 !px-2 text-xs flex-1 min-w-0 flex items-center justify-center`}
                      title={translations['formLibrary.editButton.title']?.replace('{name}', file.name) || `Editar formulário ${file.name}`}
                      aria-label={translations['formLibrary.editButton.label']?.replace('{name}', file.name) || `Editar formulário ${file.name}`}
                      disabled={isLoading}
                    >
                      <MaterialEditIcon className="w-3.5 h-3.5 mr-1"/>
                      {translations['general.edit'] || "Editar"}
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); requestDeleteForm(file); }}
                      className={`${currentThemeStyles.secondaryButtonClasses.split(' ').filter(c => !c.startsWith('bg-') && !c.startsWith('hover:bg-') && !c.startsWith('active:bg-') && !c.startsWith('border-')).join(' ')} !bg-red-600 hover:!bg-red-700 !text-white !border-red-700 hover:!border-red-800 !py-1 !px-2 text-xs flex-1 min-w-0 flex items-center justify-center`}
                      title={translations['formLibrary.deleteButton.label']?.replace('{name}', file.name) || `Excluir formulário ${file.name}`}
                      aria-label={translations['formLibrary.deleteButton.label']?.replace('{name}', file.name) || `Excluir formulário ${file.name}`}
                      disabled={isLoading}
                    >
                      <MaterialDeleteIcon className="w-3.5 h-3.5 mr-1 text-white" />
                      {translations['general.delete'] || "Excluir"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ): null}
           {isLoading && activeUserId && formFiles.length > 0 && <p className="mt-4">{translations['formLibrary.updatingList'] || "Atualizando lista..."}</p>}
        </div>
      </div>

      <ViewFormModal
        isOpen={isViewFormModalOpen}
        onClose={() => {
          setIsViewFormModalOpen(false); 
          setSelectedFormForView(null);
          fetchData(); // Refresh data when modal closes
        }}
        form={selectedFormForView}
        themeStyles={currentThemeStyles}
        translations={translations}
        activeUserId={activeUserId}
      />

      <ConfirmationModal
        isOpen={showDeleteConfirmModal}
        title={translations['formLibrary.confirmDeleteModal.title'] || "Confirmar Exclusão de Arquivo"}
        message={(translations['formLibrary.confirmDeleteModal.message'] || "Tem certeza que deseja excluir o arquivo de formulário '{formName}'? Esta ação não pode ser desfeita.").replace('{formName}', formFileToDelete?.name || '')}
        confirmButtonText={translations['general.confirmDeletion'] || "Confirmar Exclusão"}
        cancelButtonText={translations['general.cancel'] || "Cancelar"}
        onConfirm={confirmFormDeletion}
        onCancel={() => { setShowDeleteConfirmModal(false); setFormFileToDelete(null); }}
        themeStyles={currentThemeStyles}
        translations={translations}
        isDestructiveAction={true}
        titleIcon="warning"
      />
    </>
  );
};

export default FormLibraryViewer;