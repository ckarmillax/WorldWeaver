

import React, { useState, useEffect, useCallback, ChangeEvent, useRef } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { WindowControls } from '@/shared/components/CommonControls';
import { STORE_NAMES, getAllItems, addItem, initDB } from '@/core/utils/db';
import { Translations } from '@/core/types'; // Added Translations
import { 
  MaterialDownloadIcon,
  MaterialFileUploadIcon, 
  MaterialInfoIcon,
  MaterialCategoryIcon,
  MaterialListAltIcon,
  MaterialFormatShapesIcon,
} from '@/shared/components/MaterialIcons';
import { UserProfile, Character, Tome, RPGSheet, FormFile, BaseItem } from '@/core/types';

interface DataSheetMenuProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations; // Added
  onGoBack: () => void;
}

type ExportableEntityType = 
  typeof STORE_NAMES.USER_PROFILES | 
  typeof STORE_NAMES.CHARACTERS | 
  typeof STORE_NAMES.TOMES |
  typeof STORE_NAMES.RPGSHEETS |
  typeof STORE_NAMES.FORMS;

const ENTITY_TYPE_OPTIONS: { value: ExportableEntityType | ''; labelKey: string, defaultLabel: string }[] = [
  { value: '', labelKey: 'dataSheet.entityType.select', defaultLabel: 'Selecione o Tipo...' },
  { value: STORE_NAMES.USER_PROFILES, labelKey: 'dataSheet.entityType.userProfiles', defaultLabel: 'Perfis de Usuário' },
  { value: STORE_NAMES.CHARACTERS, labelKey: 'dataSheet.entityType.characters', defaultLabel: 'Personagens (Fichas Base)' },
  { value: STORE_NAMES.TOMES, labelKey: 'dataSheet.entityType.tomes', defaultLabel: 'Tomos' },
  { value: STORE_NAMES.RPGSHEETS, labelKey: 'dataSheet.entityType.rpgSheets', defaultLabel: 'Fichas de RPG (Completas)' },
  { value: STORE_NAMES.FORMS, labelKey: 'dataSheet.entityType.forms', defaultLabel: 'Formulários (Estruturas)' },
];

type ExportFormat = 'TXT' | 'JSON' | 'PDF' | 'DOCX';
const EXPORT_FORMAT_OPTIONS: { value: ExportFormat; labelKey: string, defaultLabel: string }[] = [
    { value: 'TXT', labelKey: 'dataSheet.exportFormat.txt', defaultLabel: 'TXT (Texto Simples)' },
    { value: 'JSON', labelKey: 'dataSheet.exportFormat.json', defaultLabel: 'JSON (Dados Estruturados)' },
    { value: 'PDF', labelKey: 'dataSheet.exportFormat.pdf', defaultLabel: 'PDF (Texto Formatado - Básico)' },
    { value: 'DOCX', labelKey: 'dataSheet.exportFormat.docx', defaultLabel: 'DOCX (Texto Formatado - Básico)' },
];

const DataSheetMenu: React.FC<DataSheetMenuProps> = ({ currentThemeStyles, translations, onGoBack }) => {
  const [selectedEntityType, setSelectedEntityType] = useState<ExportableEntityType | ''>('');
  const [availableEntities, setAvailableEntities] = useState<{ id: number; name: string }[]>([]);
  const [selectedEntityId, setSelectedEntityId] = useState<string>('');
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('JSON');
  
  const [isLoadingExport, setIsLoadingExport] = useState(false);
  const [isLoadingImport, setIsLoadingImport] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const importFileInputRef = useRef<HTMLInputElement>(null);

  const showMessage = (type: 'success' | 'error' | 'info', text: string, duration: number = 7000) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), duration);
  };

  useEffect(() => {
    if (selectedEntityType) {
      const fetchEntities = async () => {
        try {
          const items = await getAllItems<BaseItem>(selectedEntityType);
          setAvailableEntities(items.map(item => ({ id: item.id!, name: item.name })));
          setSelectedEntityId(''); 
        } catch (err) {
          const errorMsg = err instanceof Error ? err.message : String(err);
          showMessage('error', `${translations['dataSheet.error.fetchEntitiesFailed'] || 'Erro ao buscar entidades de'} "${selectedEntityType}": ${errorMsg}`);
          setAvailableEntities([]);
        }
      };
      fetchEntities();
    } else {
      setAvailableEntities([]);
      setSelectedEntityId('');
    }
  }, [selectedEntityType, translations]);

  const handleExportSelectedSheet = useCallback(async () => {
    if (!selectedEntityType || !selectedEntityId) {
      showMessage('error', translations['dataSheet.error.selectEntityTypeAndEntity'] || 'Por favor, selecione o tipo de entidade e uma entidade específica.');
      return;
    }
    setIsLoadingExport(true);
    showMessage('info', translations['dataSheet.export.starting'] || 'Iniciando exportação...');
    try {
      const entityIdNum = parseInt(selectedEntityId, 10);
      const db = await initDB();
      const transaction = db.transaction(selectedEntityType, 'readonly');
      const store = transaction.objectStore(selectedEntityType);
      const request = store.get(entityIdNum);

      request.onsuccess = () => {
        const entityData = request.result;
        if (!entityData) {
          showMessage('error', translations['dataSheet.error.entityNotFound'] || 'Entidade não encontrada.');
          setIsLoadingExport(false);
          return;
        }

        let dataToExport: string;
        let fileName = `${entityData.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_${selectedEntityType}`;
        let mimeType = 'application/json';

        if (selectedFormat === 'JSON') {
          dataToExport = JSON.stringify(entityData, null, 2);
          fileName += '.json';
        } else if (selectedFormat === 'TXT') {
          dataToExport = Object.entries(entityData)
            .map(([key, value]) => `${key}: ${JSON.stringify(value, null, 2)}`)
            .join('\n\n');
          mimeType = 'text/plain';
          fileName += '.txt';
        } else if (selectedFormat === 'PDF' || selectedFormat === 'DOCX') {
          dataToExport = JSON.stringify(entityData, null, 2);
          fileName += `.${selectedFormat.toLowerCase()}.json`; 
          showMessage('info', translations['dataSheet.export.formatNotFullySupported']?.replace('{format}', selectedFormat) || `Exportando como JSON. Formatação completa para ${selectedFormat} ainda não suportada.`, 10000);
        } else {
            console.error("Formato de exportação não suportado:", selectedFormat);
            showMessage('error', `${translations['dataSheet.error.unsupportedFormat'] || 'Formato de exportação não suportado:'} ${selectedFormat}`);
            setIsLoadingExport(false);
            return;
        }

        const blob = new Blob([dataToExport], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showMessage('success', translations['dataSheet.export.success'] || 'Ficha exportada com sucesso!');
        setIsLoadingExport(false);
      };
      request.onerror = () => {
        showMessage('error', translations['dataSheet.error.fetchEntityDataFailed'] || 'Erro ao buscar dados da entidade para exportação.');
        setIsLoadingExport(false);
      };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      showMessage('error', `${translations['dataSheet.export.generalFail'] || 'Falha ao exportar ficha:'} ${errorMsg}`);
      setIsLoadingExport(false);
    }
  }, [selectedEntityType, selectedEntityId, selectedFormat, translations]);

  const handleImportFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      showMessage('error', translations['dataSheet.import.noFileSelected'] || 'Nenhum arquivo selecionado.');
      return;
    }
    
    const validJson = file.type === 'application/json';
    const validTxt = file.name.endsWith('.txt');

    if (!validJson && !validTxt) {
        showMessage('error', translations['dataSheet.import.invalidFileType'] || 'Tipo de arquivo inválido. Selecione um arquivo .json ou .txt.');
        if (importFileInputRef.current) importFileInputRef.current.value = "";
        return;
    }
    
    if (!window.confirm(translations['dataSheet.import.confirmOverwrite'] || "Atenção: A importação pode adicionar novos dados. Itens com IDs existentes NÃO serão sobrescritos (novos IDs serão gerados). Deseja continuar?")) {
        if (importFileInputRef.current) importFileInputRef.current.value = "";
        return;
    }

    setIsLoadingImport(true);
    showMessage('info', translations['dataSheet.import.starting'] || 'Iniciando importação de dados estruturados...');
    const reader = new FileReader();
    reader.onload = async (e) => {
        try {
            const content = e.target?.result as string;
            if (!content) throw new Error(translations['dataSheet.import.emptyFileContent'] || "Conteúdo do arquivo vazio ou inválido.");

            let dataToImport: Record<string, any[]> = {};

            if (validJson) {
                const parsedJson = JSON.parse(content);
                if (typeof parsedJson !== 'object' || parsedJson === null) {
                    throw new Error(translations['dataSheet.import.invalidJsonFile'] || "Arquivo JSON inválido. Deve ser um objeto com chaves de tipo de entidade.");
                }
                Object.keys(parsedJson).forEach(key => {
                    if (Array.isArray(parsedJson[key])) {
                        dataToImport[key] = parsedJson[key];
                    } else {
                        console.warn(`Chave "${key}" no JSON não é um array, será ignorada.`);
                    }
                });
            } else if (validTxt) { 
                const entityTypes = Object.values(STORE_NAMES);
                for (const entityType of entityTypes) {
                    const regex = new RegExp(`<${entityType}>([\\s\\S]*?)<\\/${entityType}>`, 'g');
                    let match;
                    while ((match = regex.exec(content)) !== null) {
                        try {
                            const itemsArray = JSON.parse(match[1].trim());
                            if (Array.isArray(itemsArray)) {
                                dataToImport[entityType] = (dataToImport[entityType] || []).concat(itemsArray);
                            } else {
                                throw new Error(translations['dataSheet.import.invalidTxtTagContent']?.replace('{tag}', entityType) || `Conteúdo dentro da tag <${entityType}> não é um array JSON válido.`);
                            }
                        } catch (parseError) {
                            throw new Error(translations['dataSheet.import.txtParseError']?.replace('{tag}', entityType).replace('{error}', (parseError as Error).message) || `Erro ao parsear JSON da tag <${entityType}>: ${(parseError as Error).message}`);
                        }
                    }
                }
            }
            
            if (Object.keys(dataToImport).length === 0) {
                throw new Error(translations['dataSheet.import.noValidDataFound'] || "Nenhum dado válido encontrado no arquivo para importar.");
            }

            let importedCount = 0;
            let errorCount = 0;

            for (const storeKey in dataToImport) {
                if (Object.values(STORE_NAMES).includes(storeKey as any)) {
                    const items = dataToImport[storeKey];
                    for (const item of items) {
                        try {
                            const { id, createdAt, updatedAt, ...itemWithoutMetadata } = item;
                            await addItem(storeKey as any, itemWithoutMetadata);
                            importedCount++;
                        } catch (itemError) {
                            console.error(`Erro ao importar item para ${storeKey}: `, item, itemError);
                            errorCount++;
                        }
                    }
                }
            }
            
            if (importedCount > 0 && errorCount === 0) {
                showMessage('success', translations['dataSheet.import.successMultiple']?.replace('{count}', String(importedCount)) || `${importedCount} entidades importadas com sucesso!`);
            } else if (importedCount > 0 && errorCount > 0) {
                showMessage('info', translations['dataSheet.import.partialSuccess']?.replace('{importedCount}', String(importedCount)).replace('{errorCount}', String(errorCount)) || `${importedCount} entidades importadas. ${errorCount} itens falharam. Verifique o console para detalhes.`);
            } else if (errorCount > 0) {
                showMessage('error', translations['dataSheet.import.allFailed']?.replace('{errorCount}', String(errorCount)) || `Falha ao importar todas as ${errorCount} entidades. Verifique o console.`);
            } else {
                 showMessage('info', translations['dataSheet.import.noNewEntities'] || "Nenhuma entidade nova foi importada. O arquivo pode estar vazio ou os dados já existem (IDs não são verificados para duplicidade aqui, novos IDs são gerados).");
            }

        } catch (err) {
            const errorMsg = err instanceof Error ? err.message : String(err);
            showMessage('error', `${translations['dataSheet.import.generalFail'] || 'Falha ao importar dados:'} ${errorMsg}`);
        } finally {
            setIsLoadingImport(false);
            if (importFileInputRef.current) importFileInputRef.current.value = "";
        }
    };
    reader.onerror = () => {
        showMessage('error', translations['dataSheet.import.fileReadError'] || 'Erro ao ler o arquivo para importação.');
        setIsLoadingImport(false);
        if (importFileInputRef.current) importFileInputRef.current.value = "";
    };
    reader.readAsText(file);
  };

  const sectionHeaderClasses = `text-lg font-semibold mb-2 flex items-center ${currentThemeStyles.dashboardSectionHeaderTextClasses}`;
  const sectionDescriptionClasses = `text-sm mb-3 opacity-80 ${currentThemeStyles.dashboardSectionParagraphClasses}`;
  const inputBaseClasses = `${currentThemeStyles.searchInputClasses} !py-2 !pl-3 w-full`;
  const labelBaseClasses = `block text-sm font-medium mb-1 ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''}`;
  const labelColorStyle = !currentThemeStyles.text.startsWith('text-') ? { color: currentThemeStyles.text } : {};
  
  return (
    <div className={currentThemeStyles.cardClasses}>
      <div className={currentThemeStyles.cardTitleBarClasses}>
        <WindowControls />
        <h2 className="font-bold text-sm">{translations['dataSheet.title'] || "Gerar Ficha / Dados Estruturados"}</h2>
        <button onClick={() => onGoBack()} className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>{translations['general.goBack'] || "Voltar"}</button>
      </div>

      <div className={`p-5 sm:p-6 ${currentThemeStyles.text} space-y-8 overflow-y-auto max-h-[calc(100vh-150px)]`}>
        {message && (
          <div className={`p-3 rounded-md text-sm mb-4 flex items-center
            ${message.type === 'success' ? `${currentThemeStyles.dashboardSectionClasses} !bg-green-100 dark:!bg-green-900/70 !border-green-300 dark:!border-green-600 text-green-700 dark:text-green-300` 
            : message.type === 'error' ? `${currentThemeStyles.dashboardSectionClasses} !bg-red-100 dark:!bg-red-900/70 !border-red-300 dark:!border-red-600 text-red-700 dark:text-red-300`
            : `${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-900/70 !border-blue-300 dark:!border-blue-600 text-blue-700 dark:text-blue-300`}`}
            role={message.type === 'error' ? "alert" : "status"}
          >
            <MaterialInfoIcon className="w-5 h-5 mr-2 flex-shrink-0" />
            {message.text}
          </div>
        )}

        <section aria-labelledby="export-single-entity-heading">
          <h3 id="export-single-entity-heading" className={sectionHeaderClasses}><MaterialDownloadIcon className="w-5 h-5 mr-2" />{translations['dataSheet.exportSingleEntityTitle'] || "Exportar Perfil de Entidade Única"}</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <label htmlFor="entityType" className={labelBaseClasses} style={labelColorStyle}><MaterialCategoryIcon className="w-4 h-4 mr-1 inline-block" />{translations['dataSheet.entityTypeLabel'] || "Tipo de Entidade"}</label>
              <select id="entityType" value={selectedEntityType} onChange={(e) => setSelectedEntityType(e.target.value as ExportableEntityType | '')} className={inputBaseClasses}>
                {ENTITY_TYPE_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{translations[opt.labelKey] || opt.defaultLabel}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="specificEntity" className={labelBaseClasses} style={labelColorStyle}><MaterialListAltIcon className="w-4 h-4 mr-1 inline-block" />{translations['dataSheet.specificEntityLabel'] || "Entidade Específica"}</label>
              <select id="specificEntity" value={selectedEntityId} onChange={(e) => setSelectedEntityId(e.target.value)} className={inputBaseClasses} disabled={!selectedEntityType || availableEntities.length === 0}>
                <option value="">{availableEntities.length > 0 ? (translations['dataSheet.selectEntityPlaceholder'] || "Selecione a Entidade...") : (selectedEntityType ? (translations['dataSheet.noEntityFound'] || "Nenhuma entidade encontrada") : (translations['dataSheet.selectTypeFirst'] || "Selecione um tipo primeiro"))}</option>
                {availableEntities.map(entity => <option key={entity.id} value={String(entity.id)}>{entity.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="exportFormat" className={labelBaseClasses} style={labelColorStyle}><MaterialFormatShapesIcon className="w-4 h-4 mr-1 inline-block" />{translations['dataSheet.formatLabel'] || "Formato"}</label>
              <select id="exportFormat" value={selectedFormat} onChange={(e) => setSelectedFormat(e.target.value as ExportFormat)} className={inputBaseClasses}>
                {EXPORT_FORMAT_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{translations[opt.labelKey] || opt.defaultLabel}</option>)}
              </select>
            </div>
          </div>
          <button 
            onClick={handleExportSelectedSheet} 
            className={`${currentThemeStyles.primaryButtonClasses} mt-4 w-full md:w-auto flex items-center justify-center`} 
            disabled={isLoadingExport || !selectedEntityId}
          >
            <MaterialDownloadIcon className="w-4 h-4 mr-2" />
            {isLoadingExport ? (translations['dataSheet.exportingButton'] || 'Exportando...') : (translations['dataSheet.exportSelectedButton'] || 'Exportar Ficha Selecionada')}
          </button>
        </section>

        <section aria-labelledby="import-structured-data-heading">
          <h3 id="import-structured-data-heading" className={sectionHeaderClasses}><MaterialFileUploadIcon className="w-5 h-5 mr-2" />{translations['dataSheet.importStructuredTitle'] || "Importar Dados Estruturados"}</h3>
          <p className={sectionDescriptionClasses} dangerouslySetInnerHTML={{ __html: translations['dataSheet.importDescription'] || 
            `Importe múltiplas entidades de um arquivo .json ou .txt. <br/>
            <strong class="font-semibold">Para .json:</strong> o arquivo deve ser um objeto com chaves como "characters", "tomes", etc., contendo arrays de entidades (sem o campo "id" para novos itens). <br/>
            <strong class="font-semibold">Para .txt:</strong> use tags como &lt;characters&gt;[ ... ]&lt;/characters&gt;, onde o conteúdo dentro da tag é um array JSON de entidades (sem o campo "id" para novos itens). <br/>
            <strong class="font-semibold">Nota:</strong> Importação de DOCX, PDF diretamente não é suportada. Converta para JSON ou TXT com a estrutura descrita.`
          }} />
          <input type="file" accept=".json,.txt" onChange={handleImportFileSelect} ref={importFileInputRef} className="hidden" id="import-structured-file-input" />
          <label htmlFor="import-structured-file-input" className={`${currentThemeStyles.primaryButtonClasses} cursor-pointer inline-flex items-center justify-center`} aria-disabled={isLoadingImport}>
            <MaterialFileUploadIcon className="w-4 h-4 mr-2" />
            {isLoadingImport ? (translations['dataSheet.importingButton'] || 'Importando...') : (translations['dataSheet.chooseFileButton'] || 'Escolher Arquivo')}
          </label>
        </section>
      </div>
    </div>
  );
};

export default DataSheetMenu;
