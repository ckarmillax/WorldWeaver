
import React, { useState, ChangeEvent, FormEvent } from 'react';
import { PartCategory } from '@/features/character/char_app/char_types';
import { PART_CATEGORIES_ORDER } from '@/features/character/char_app/char_constants';
import { ThemeModeStyles } from '@/themes/defaultTheme'; // Adjusted path
import { Translations } from '@/core/types'; // Adjusted path
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialCloseIcon } from '@/shared/components/MaterialIcons';

interface PartImporterProps {
  onImport: (name: string, category: PartCategory, imageData: string, width: number, height: number) => Promise<void>;
  onClose: () => void;
  themeStyles: ThemeModeStyles;
  translations: Translations;
}

const PartImporter: React.FC<PartImporterProps> = ({ onImport, onClose, themeStyles, translations }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<PartCategory>(PART_CATEGORIES_ORDER[0]);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (!['image/jpeg', 'image/png', 'image/gif', 'image/svg+xml'].includes(selectedFile.type)) {
        setError(translations['characterStudio.importer.error.invalidFileType'] || 'Tipo de arquivo inválido. Selecione JPG, PNG, GIF ou SVG.');
        setFile(null);
        setPreview(null);
        return;
      }
      if (selectedFile.size > 5 * 1024 * 1024) { // 5MB Limit
        setError(translations['characterStudio.importer.error.fileTooLarge'] || 'Arquivo muito grande. Máximo 5MB.');
        setFile(null);
        setPreview(null);
        return;
      }
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!file || !name || !category) {
      setError(translations['characterStudio.importer.error.allFieldsRequired'] || 'Preencha todos os campos e selecione um arquivo.');
      return;
    }
    setError(null);
    setIsLoading(true);

    const reader = new FileReader();
    reader.onloadend = async () => {
      const imageData = reader.result as string;
      const img = new Image();
      img.onload = async () => {
        try {
          await onImport(name, category, imageData, img.naturalWidth, img.naturalHeight);
          onClose(); 
        } catch (err) {
          setError(err instanceof Error ? err.message : (translations['characterStudio.importer.error.importFailedGeneric'] || 'Falha ao importar parte.'));
        } finally {
          setIsLoading(false);
        }
      };
      img.onerror = () => {
        setError(translations['characterStudio.importer.error.imageLoadDimensionsFailed'] || 'Não foi possível carregar as dimensões da imagem.');
        setIsLoading(false);
      };
      img.src = imageData;
    };
    reader.onerror = () => {
      setError(translations['characterStudio.importer.error.fileReadFailed'] || 'Falha ao ler o arquivo.');
      setIsLoading(false);
    };
    reader.readAsDataURL(file);
  };
  
  const modalBg = themeStyles.cardClasses.match(/bg-\[?(#[0-9a-fA-F]{3,6})\]?/)?.[1] || 
                  themeStyles.cardClasses.match(/bg-([a-zA-Z]+-\d{2,3})/)?.[0] || 
                  themeStyles.bodyBg;
  const isTailwindBg = modalBg.startsWith('bg-') && !modalBg.startsWith('bg-[');
  const inlineBgStyle: React.CSSProperties = {};
  if (!isTailwindBg && (modalBg.startsWith('#') || modalBg.startsWith('rgb'))) {
    inlineBgStyle.backgroundColor = modalBg;
  }
  const textColorClass = themeStyles.text.startsWith('text-') ? themeStyles.text : '';
  const inlineTextStyle: React.CSSProperties = !themeStyles.text.startsWith('text-') ? { color: themeStyles.text } : {};


  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-[100]" onClick={onClose}>
      <div 
        className={`w-full max-w-md flex flex-col shadow-2xl rounded-lg overflow-hidden ${isTailwindBg ? modalBg : ''} ${textColorClass}`}
        style={inlineBgStyle}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`${themeStyles.cardTitleBarClasses} flex-shrink-0`}>
            <WindowControls />
            <h2 className="font-bold text-sm truncate px-2 flex-grow text-center">{translations['characterStudio.importer.title'] || "Importar Parte Personalizada"}</h2>
            <button onClick={onClose} className={`${themeStyles.secondaryButtonClasses} !p-1 !px-1.5 text-xs !border-none !shadow-none hover:!bg-black/10 active:!bg-black/20`}>
                <MaterialCloseIcon className="w-4 h-4"/>
            </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4 p-6" style={inlineTextStyle}>
          {error && <p className="text-red-500 dark:text-red-400 text-sm mb-3 p-2 bg-red-100 dark:bg-red-900/60 border border-red-300 dark:border-red-600 rounded-md">{error}</p>}
          <div>
            <label htmlFor="partName" className="block text-sm font-medium" style={inlineTextStyle}>{translations['characterStudio.importer.partNameLabel'] || "Nome da Parte"}</label>
            <input
              type="text"
              id="partName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`${themeStyles.searchInputClasses} mt-1`}
              required
            />
          </div>
          <div>
            <label htmlFor="partCategory" className="block text-sm font-medium" style={inlineTextStyle}>{translations['characterStudio.importer.categoryLabel'] || "Categoria"}</label>
            <select
              id="partCategory"
              value={category}
              onChange={(e) => setCategory(e.target.value as PartCategory)}
              className={`${themeStyles.searchInputClasses} mt-1`}
              required
            >
              {PART_CATEGORIES_ORDER.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="partFile" className="block text-sm font-medium" style={inlineTextStyle}>{translations['characterStudio.importer.imageFileLabel'] || "Arquivo de Imagem (JPG, PNG, GIF, SVG)"}</label>
            <input
              type="file"
              id="partFile"
              accept="image/jpeg,image/png,image/gif,image/svg+xml"
              onChange={handleFileChange}
              className={`mt-1 block w-full text-sm file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-semibold 
                         ${themeStyles.secondaryButtonClasses.replace(/px-\d+/g, '').replace(/py-\d+/g, '')} 
                         ${themeStyles.text.startsWith('text-') ? themeStyles.text.replace('text-', 'file:text-') : ''}
                         ${themeStyles.text.startsWith('text-') ? themeStyles.text : 'text-gray-500'}`}
              style={!themeStyles.text.startsWith('text-') ? {'--file-text-color': themeStyles.text} as any : {}}
              required
            />
          </div>
          {preview && (
            <div className={`mt-2 p-2 border rounded-md flex justify-center ${themeStyles.dashboardSectionClasses} !bg-opacity-30`} style={{borderColor: 'currentColor'}}>
              <img src={preview} alt={translations['characterStudio.importer.previewAlt'] || "Pré-visualização"} className="max-h-32 object-contain" />
            </div>
          )}
          <div className="flex justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className={`${themeStyles.secondaryButtonClasses} disabled:opacity-50`}
            >
              {translations['general.cancel'] || "Cancelar"}
            </button>
            <button
              type="submit"
              disabled={isLoading || !file}
              className={`${themeStyles.primaryButtonClasses} disabled:opacity-50`}
            >
              {isLoading ? (translations['characterStudio.importer.importingButton'] || 'Importando...') : (translations['characterStudio.importer.importButton'] || 'Importar Parte')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PartImporter;
