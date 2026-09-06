

// app_data/DataManagementSubMenu.tsx
import React, { useState, useCallback, ChangeEvent, useRef } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { WindowControls } from '@/shared/components/CommonControls';
import { STORE_NAMES as WORLDWEAVER_STORE_NAMES, initDB } from '@/core/utils/db'; 
import { clearAllTCGData, STORES as TCG_STORE_NAMES_CONST, openDB as tcgOpenDB } from '@/features/tcg/tcg_services/indexedDBService'; 
import { Translations } from '@/core/types'; 
import ConfirmationModal from '@/shared/components/ConfirmationModal';
import { defaultLanguage } from '@/locales/config';
import { 
  MaterialDownloadIcon,
  MaterialFileUploadIcon, 
  MaterialArchiveIcon,      
  MaterialSystemUpdateAltIcon, 
  MaterialInfoIcon,
  MaterialDeleteSweepIcon,
} from '@/shared/components/MaterialIcons';

interface DataManagementSubMenuProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void;
  onAppResetToInitialIntro: () => void; // New prop
}

type WorldWeaverStoreName = typeof WORLDWEAVER_STORE_NAMES[keyof typeof WORLDWEAVER_STORE_NAMES];
type TCGStoreName = typeof TCG_STORE_NAMES_CONST[keyof typeof TCG_STORE_NAMES_CONST];


const DataManagementSubMenu: React.FC<DataManagementSubMenuProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
  onAppResetToInitialIntro, // Destructure new prop
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [showClearDataConfirmModal, setShowClearDataConfirmModal] = useState(false);


  const showMessage = (type: 'success' | 'error' | 'info', text: string, duration: number = 7000) => {
    setMessage({ type, text });
    // Message display will be handled by App.tsx now for clear data, so no special condition here.
    setTimeout(() => setMessage(null), duration);
  };

  const handleExportData = useCallback(async () => {
    setIsLoading(true);
    showMessage('info', translations['dataManagement.export.starting'] || 'Iniciando exportação de dados...');
    try {
      const worldWeaverData: Record<string, any> = {};
      const wwDB = await initDB();
      const wwStoreKeys = Object.values(WORLDWEAVER_STORE_NAMES);

      for (const storeName of wwStoreKeys) {
        if (wwDB.objectStoreNames.contains(storeName)) {
            worldWeaverData[storeName] = await new Promise((resolve, reject) => {
            const transaction = wwDB.transaction(storeName, 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
          });
        }
      }
      
      const tcgStudioData: Record<string, any> = {};
      try {
        const tcgDB = await tcgOpenDB();
        const tcgStoreKeys = Object.values(TCG_STORE_NAMES_CONST);
        for (const storeName of tcgStoreKeys) {
           if (tcgDB.objectStoreNames.contains(storeName)) {
             tcgStudioData[storeName] = await new Promise((resolve, reject) => {
                const transaction = tcgDB.transaction(storeName, 'readonly');
                const store = transaction.objectStore(storeName);
                const request = store.getAll();
                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error);
            });
           }
        }
      } catch (tcgDbError) {
        console.warn("Could not access TCG Database for export:", tcgDbError);
        showMessage('info', translations['dataManagement.export.tcgDbAccessFailed'] || 'Aviso: Não foi possível acessar o banco de dados do TCG Studio para exportação. O backup incluirá apenas os dados principais do WorldWeaver.');
      }


      const backupData = {
        version: "1.0.0", 
        timestamp: new Date().toISOString(),
        appName: "WorldWeaver",
        data: worldWeaverData,
        tcgStudioData: tcgStudioData,
      };

      const jsonString = JSON.stringify(backupData, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      a.href = url;
      a.download = `worldweaver_full_backup_${timestamp}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showMessage('success', translations['dataManagement.export.success'] || 'Dados exportados com sucesso!');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      console.error("Erro ao exportar dados:", errorMsg);
      showMessage('error', `${translations['dataManagement.export.failed'] || 'Falha ao exportar dados:'} ${errorMsg}`);
    } finally {
      setIsLoading(false);
    }
  }, [translations]);


  const processItemsForImport = async (
    transaction: IDBTransaction, 
    storeName: string, 
    itemsToImport: any[], 
    translations: Translations
  ) => {
    if (!itemsToImport || !transaction.objectStoreNames.contains(storeName)) return 0;
    const store = transaction.objectStore(storeName);
    
    await new Promise<void>((resolveClear, rejectClear) => {
        const clearRequest = store.clear();
        clearRequest.onsuccess = () => resolveClear();
        clearRequest.onerror = (errEvent) => rejectClear(new Error(`${translations['dataManagement.import.clearStoreFailed']?.replace('{storeName}',storeName) || `Failed to clear ${storeName}.`} Error: ${(errEvent.target as IDBRequest).error?.message}`));
    });

    if (itemsToImport.length === 0) return 0;

    let itemsAddedToStore = 0;
    for (const item of itemsToImport) {
        const itemToPut = { ...item }; 
        try {
            await new Promise<void>((resolvePut, rejectPut) => {
                const putRequest = store.put(itemToPut);
                putRequest.onsuccess = () => { itemsAddedToStore++; resolvePut(); };
                putRequest.onerror = (errEvent) => {
                    console.error(`Error importing item into ${storeName}:`, (errEvent.target as IDBRequest).error, "Item:", itemToPut);
                    rejectPut(new Error(`Error importing item into ${storeName}: ${(errEvent.target as IDBRequest).error?.message}`));
                };
            });
        } catch (putError) {
            console.error(putError); 
        }
    }
    return itemsAddedToStore;
  };


  const handleImportFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      showMessage('error', translations['dataManagement.import.noFileSelected'] || 'Nenhum arquivo selecionado.');
      return;
    }
    if (file.type !== 'application/json') {
      showMessage('error', translations['dataManagement.import.invalidFileType'] || 'Tipo de arquivo inválido. Por favor, selecione um arquivo .json.');
      if (fileInputRef.current) fileInputRef.current.value = ""; 
      return;
    }

    if (!window.confirm(translations['dataManagement.import.confirmReplace'] || "Atenção: A importação substituirá todos os dados atuais do aplicativo. Deseja continuar?")) {
      if (fileInputRef.current) fileInputRef.current.value = ""; 
      return;
    }

    setIsLoading(true);
    showMessage('info', translations['dataManagement.import.starting'] || 'Iniciando importação de dados...');
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const content = e.target?.result;
        if (typeof content !== 'string') {
          throw new Error(translations['dataManagement.import.invalidFileContent'] || "Conteúdo do arquivo inválido.");
        }
        const importedBackup = JSON.parse(content);

        if (importedBackup.appName !== "WorldWeaver" || typeof importedBackup.data !== 'object' ) {
           throw new Error(translations['dataManagement.import.invalidBackupFile'] || "Arquivo de backup inválido ou não é do WorldWeaver.");
        }

        let totalItemsImported = 0;
        
        // Process WorldWeaver Data
        if (importedBackup.data && typeof importedBackup.data === 'object') {
            const worldWeaverDB = await initDB();
            const wwStoreKeysFromBackup = Object.keys(importedBackup.data) as WorldWeaverStoreName[];
            const wwStoreNamesToProcess = wwStoreKeysFromBackup.filter(storeName => 
                Object.values(WORLDWEAVER_STORE_NAMES).includes(storeName) && worldWeaverDB.objectStoreNames.contains(storeName)
            );

            if (wwStoreNamesToProcess.length > 0) {
                const wwTransaction = worldWeaverDB.transaction(wwStoreNamesToProcess, 'readwrite');
                wwTransaction.onerror = (txEvent) => { 
                    throw new Error(`${translations['dataManagement.import.transactionError'] || 'Erro na transação de importação (WorldWeaver):'} ${(txEvent.target as IDBTransaction).error}`); 
                };
                for (const storeName of wwStoreNamesToProcess) {
                    if (Array.isArray(importedBackup.data[storeName])) {
                         totalItemsImported += await processItemsForImport(wwTransaction, storeName, importedBackup.data[storeName], translations);
                    }
                }
                await new Promise<void>((resolveTx, rejectTx) => { 
                    wwTransaction.oncomplete = () => resolveTx();
                    // onerror is handled above
                });
            }
        }

        // Process TCG Data
        if (importedBackup.tcgStudioData && typeof importedBackup.tcgStudioData === 'object') {
            try {
                const tcgDB = await tcgOpenDB();
                const tcgStoreKeysFromBackup = Object.keys(importedBackup.tcgStudioData) as TCGStoreName[];
                const tcgStoreNamesToProcess = tcgStoreKeysFromBackup.filter(storeName => 
                    Object.values(TCG_STORE_NAMES_CONST).includes(storeName) && tcgDB.objectStoreNames.contains(storeName)
                );
                
                if (tcgStoreNamesToProcess.length > 0) {
                    const tcgTransaction = tcgDB.transaction(tcgStoreNamesToProcess, 'readwrite');
                    tcgTransaction.onerror = (txEvent) => { 
                        throw new Error(`${translations['dataManagement.import.transactionError'] || 'Erro na transação de importação (TCG Studio):'} ${(txEvent.target as IDBTransaction).error}`); 
                    };
                    for (const storeName of tcgStoreNamesToProcess) {
                         if (Array.isArray(importedBackup.tcgStudioData[storeName])) {
                             totalItemsImported += await processItemsForImport(tcgTransaction, storeName, importedBackup.tcgStudioData[storeName], translations);
                         }
                    }
                    await new Promise<void>((resolveTx, rejectTx) => { 
                        tcgTransaction.oncomplete = () => resolveTx();
                        // onerror is handled above
                    });
                }
            } catch (tcgDbError) {
                console.warn("Could not access TCG Database for import:", tcgDbError);
                showMessage('info', translations['dataManagement.import.tcgDbAccessFailed'] || 'Aviso: Não foi possível acessar o banco de dados do TCG Studio para importação. Dados do TCG Studio não foram importados.');
            }
        }
        
        showMessage('success', (translations['dataManagement.import.successWithCount'] || 'Dados importados com sucesso ({count} itens)! Recarregue o aplicativo para ver as alterações.').replace('{count}', String(totalItemsImported)));
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        console.error("Erro ao importar dados:", errorMsg);
        showMessage('error', `${translations['dataManagement.import.failed'] || 'Falha ao importar dados:'} ${errorMsg}`);
      } finally {
        setIsLoading(false);
        if (fileInputRef.current) fileInputRef.current.value = ""; 
      }
    };
    reader.readAsText(file);
  };
  
  const handleClearAllData = async () => {
    setShowClearDataConfirmModal(false);
    setIsLoading(true); // This will now be managed by App.tsx for the messages
    // showMessage('info', translations['dataManagement.clearData.clearing'] || 'Limpando todos os dados do aplicativo...'); // App.tsx will handle this
    try {
      // Clear WorldWeaver DB Stores
      const worldWeaverDB = await initDB();
      const wwStoreNames = Array.from(worldWeaverDB.objectStoreNames) as WorldWeaverStoreName[];
      if (wwStoreNames.length > 0) {
          const wwTransaction = worldWeaverDB.transaction(wwStoreNames, 'readwrite');
          wwStoreNames.forEach(storeName => wwTransaction.objectStore(storeName).clear());
          await new Promise<void>((resolve, reject) => {
              wwTransaction.oncomplete = () => resolve();
              wwTransaction.onerror = (event) => reject((event.target as IDBTransaction).error);
          });
      }
      
      // Clear TCG DB Stores using its dedicated function
      try {
        await clearAllTCGData();
      } catch (tcgClearError) {
        console.error("Error clearing TCG data:", tcgClearError);
        // Do not show local message here; App.tsx will handle overall feedback.
      }
      
      localStorage.removeItem('worldweaver-activeUserProfileId');
      localStorage.setItem('worldweaver-theme-name', 'oldScroll'); 
      localStorage.setItem('worldweaver-theme-mode', 'light');    
      localStorage.setItem('worldweaver-devmode-active', 'false'); 
      localStorage.setItem('worldweaver-tutorial-prompt-shown', 'false');
      localStorage.setItem('worldweaver-language', defaultLanguage); 
      localStorage.setItem('worldweaver-devbutton-visibility', 'default');
      localStorage.removeItem('worldweaver-first-language-selected');

      // App.tsx will display messages. This component only triggers the reset.
      onAppResetToInitialIntro();

    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      console.error("Erro ao limpar dados:", errorMsg);
      showMessage('error', `${translations['dataManagement.clearData.failed'] || 'Falha ao limpar dados:'} ${errorMsg}`);
      setIsLoading(false); // Only set isLoading to false if there was an error *before* App.tsx takes over
    }
  };


  const sectionHeaderClasses = `text-lg font-semibold mb-2 flex items-center ${currentThemeStyles.dashboardSectionHeaderTextClasses}`;
  const sectionDescriptionClasses = `text-sm mb-3 opacity-80 ${currentThemeStyles.dashboardSectionParagraphClasses}`;

  return (
    <div className={currentThemeStyles.cardClasses}>
      <div className={currentThemeStyles.cardTitleBarClasses}>
        <WindowControls />
        <h2 className="font-bold text-sm">{translations['dataManagement.title'] || "Gerenciamento de Dados"}</h2>
        <button
          onClick={() => onGoBack()}
          className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}
          aria-label={translations['dataManagement.goBackToSettings'] || "Voltar para Configurações"}
          title={translations['dataManagement.goBackToSettings'] || "Voltar para Configurações"}
        >
          {translations['general.goBack'] || "Voltar"}
        </button>
      </div>
      <div className={`p-5 sm:p-6 ${currentThemeStyles.text} space-y-8 overflow-y-auto max-h-[calc(100vh-150px)]`}>
        {message && (
          <div
            className={`p-3 rounded-md text-sm mb-4 flex items-center
              ${message.type === 'success' ? `${currentThemeStyles.dashboardSectionClasses} !bg-green-100 dark:!bg-green-900/70 !border-green-300 dark:!border-green-600 text-green-700 dark:text-green-300` 
                                          : message.type === 'error' ? `${currentThemeStyles.dashboardSectionClasses} !bg-red-100 dark:!bg-red-900/70 !border-red-300 dark:!border-red-600 text-red-700 dark:text-red-300`
                                          : `${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-900/70 !border-blue-300 dark:!border-blue-600 text-blue-700 dark:text-blue-300`}`}
            role={message.type === 'error' ? "alert" : "status"}
          >
            <MaterialInfoIcon className="w-5 h-5 mr-2 flex-shrink-0" />
            {message.text}
          </div>
        )}

        <section aria-labelledby="export-data-heading">
          <h3 id="export-data-heading" className={sectionHeaderClasses}>
            <MaterialArchiveIcon className="w-5 h-5 mr-2" />
            {translations['dataManagement.export.title'] || "Exportar Dados"}
          </h3>
          <p className={sectionDescriptionClasses}>
            {translations['dataManagement.export.descriptionFull'] || "Crie um backup de todos os seus dados do WorldWeaver (Perfis, Tomos, Personagens, etc.) e do TCG Studio (Cartas, Decks, etc.). O arquivo será salvo em formato JSON no seu computador."}
          </p>
          <button
            onClick={handleExportData}
            className={`${currentThemeStyles.primaryButtonClasses} flex items-center`}
            disabled={isLoading}
            aria-label={translations['dataManagement.export.buttonAriaLabel'] || "Exportar todos os dados do aplicativo"}
          >
            <MaterialDownloadIcon className="w-4 h-4 mr-2" />
            {isLoading && message?.text.includes(translations['dataManagement.export.starting'] || 'Iniciando exportação') ? (translations['dataManagement.export.buttonLoading'] || 'Exportando...') : (translations['dataManagement.export.button'] || 'Exportar Todos os Dados')}
          </button>
        </section>

        <section aria-labelledby="import-data-heading">
          <h3 id="import-data-heading" className={sectionHeaderClasses}>
            <MaterialSystemUpdateAltIcon className="w-5 h-5 mr-2" />
            {translations['dataManagement.import.title'] || "Importar Dados"}
          </h3>
          <p className={sectionDescriptionClasses}>
            {translations['dataManagement.import.descriptionPrefixFull'] || "Importe dados de um arquivo de backup (.json) previamente exportado do WorldWeaver. Isso pode incluir dados do WorldWeaver e do TCG Studio."}
            <strong className="block mt-1">{translations['dataManagement.import.warning'] || "Atenção: A importação substituirá todos os dados atuais do aplicativo."}</strong>
          </p>
          <input type="file" accept=".json" onChange={handleImportFileSelect} ref={fileInputRef} className="hidden" id="import-file-input" />
          <label htmlFor="import-file-input" className={`${currentThemeStyles.primaryButtonClasses} cursor-pointer inline-flex items-center`} aria-disabled={isLoading}>
            <MaterialFileUploadIcon className="w-4 h-4 mr-2" />
            {isLoading && message?.text.includes(translations['dataManagement.import.starting'] || 'Iniciando importação') ? (translations['dataManagement.import.buttonLoading'] || 'Importando...') : (translations['dataManagement.import.button'] || 'Selecionar Arquivo para Importar')}
          </label>
        </section>

        <section aria-labelledby="clear-data-heading">
          <h3 id="clear-data-heading" className={sectionHeaderClasses}>
            <MaterialDeleteSweepIcon className="w-5 h-5 mr-2" />
            {translations['dataManagement.clearData.title'] || "Limpar Dados do App"}
          </h3>
          <p className={sectionDescriptionClasses}>
            <strong className="block mt-1 text-red-500 dark:text-red-400">{translations['dataManagement.clearData.warning'] || "Atenção: Esta ação removerá permanentemente todos os dados do aplicativo (Tomos, Personagens, Perfis de Usuário, Fichas, Cartas, etc.), restaurando-o ao seu estado inicial. Esta ação não pode ser desfeita."}</strong>
          </p>
          <button
            onClick={() => setShowClearDataConfirmModal(true)}
            className={`${currentThemeStyles.secondaryButtonClasses.split(' ').filter(c => !c.startsWith('bg-') && !c.startsWith('hover:bg-') && !c.startsWith('active:bg-')).join(' ')} !bg-red-600 hover:!bg-red-700 active:!bg-red-800 !text-white !border-red-700 hover:!border-red-800 focus:!ring-red-500 flex items-center`}
            disabled={isLoading}
            aria-label={translations['dataManagement.clearData.buttonAriaLabel'] || "Limpar todos os dados do aplicativo"}
          >
            <MaterialDeleteSweepIcon className="w-4 h-4 mr-2" />
            {isLoading && message?.text.includes(translations['dataManagement.clearData.clearing'] || 'Limpando') ? (translations['dataManagement.clearData.buttonLoading'] || 'Limpando...') : (translations['dataManagement.clearData.button'] || 'Limpar Todos os Dados do App')}
          </button>
        </section>
      </div>
      <ConfirmationModal
        isOpen={showClearDataConfirmModal}
        title={translations['dataManagement.clearData.confirmTitle'] || "Confirmar Limpeza Total de Dados"}
        message={translations['dataManagement.clearData.confirmMessage'] || "TEM CERTEZA ABSOLUTA? Todos os seus dados de usuário, incluindo todas as suas criações (Tomos, Personagens, Cartas, etc.), serão PERMANENTEMENTE APAGADOS. Esta ação NÃO PODE ser desfeita e o aplicativo será restaurado ao estado de primeiro uso. Deseja continuar?"}
        confirmButtonText={translations['dataManagement.clearData.confirmButton'] || "Sim, Apagar Tudo"}
        cancelButtonText={translations['general.cancel'] || "Cancelar"}
        onConfirm={handleClearAllData}
        onCancel={() => setShowClearDataConfirmModal(false)}
        themeStyles={currentThemeStyles}
        translations={translations}
        isDestructiveAction={true}
        titleIcon="warning"
      />
    </div>
  );
};

export default DataManagementSubMenu;
