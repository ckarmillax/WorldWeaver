

import React, { useRef, ChangeEvent } from 'react';
import { CharacterPart } from '@/features/character/char_app/char_types';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { Translations }  from '@/core/types';

// Icons for the buttons
const DeletePartIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;
const ReplacePartIcon: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m-15.357-2a8.001 8.001 0 0115.357-2m0 0H15" /></svg>;


interface PartItemProps {
  part: CharacterPart; 
  onAdd: (part: CharacterPart) => void;
  onDeleteCustom?: (part: CharacterPart) => void; 
  onReplaceImage?: (partId: string, imageData: string, width: number, height: number) => Promise<void>;
  themeStyles: ThemeModeStyles;
  translations: Translations;
  showNotification: (args: { type: 'success' | 'error' | 'info'; text: string }) => void;
}

const PartItem: React.FC<PartItemProps> = ({ part, onAdd, onDeleteCustom, onReplaceImage, themeStyles, translations, showNotification }) => {
  const replaceFileInputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    onAdd(part);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation(); 
    if (part && !part.isDefault && onDeleteCustom) {
      onDeleteCustom(part);
    }
  };

  const handleReplaceClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    replaceFileInputRef.current?.click();
  };
  
  const handleFileSelected = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onReplaceImage) {
        if (!['image/jpeg', 'image/png', 'image/gif', 'image/svg+xml'].includes(file.type)) {
            showNotification({type: 'error', text: translations['characterStudio.importer.error.invalidFileType'] || 'Tipo de arquivo inválido. Selecione JPG, PNG, GIF ou SVG.'});
            return;
        }
        if (file.size > 5 * 1024 * 1024) { // 5MB Limit
            showNotification({type: 'error', text: translations['characterStudio.importer.error.fileTooLarge'] || 'Arquivo muito grande. Máximo 5MB.'});
            return;
        }
        const reader = new FileReader();
        reader.onloadend = () => {
            const imageData = reader.result as string;
            const img = new Image();
            img.onload = () => {
                onReplaceImage(part.id, imageData, img.naturalWidth, img.naturalHeight);
            };
            img.src = imageData;
        };
        reader.readAsDataURL(file);
    }
    // Reset file input value to allow re-selecting the same file
    if(e.target) e.target.value = '';
  };


  const ringColor = themeStyles.primaryButtonClasses.match(/focus:ring-\[?(#[0-9a-fA-F]{3,6})\]?/)?.[0] || 
                    themeStyles.primaryButtonClasses.match(/focus:ring-([a-zA-Z]+-\d{2,3})/)?.[0] || 
                    'focus:ring-blue-500';

  return (
    <div className="relative w-full min-w-[5rem] group">
      <button
        onClick={handleClick}
        className={`w-full h-32 m-0.5 border-2 rounded-md flex flex-col items-center justify-start text-center p-1 overflow-hidden transition-all
                    ${themeStyles.cardClasses.split(' ').find(c => c.startsWith('border-')) || 'border-gray-300'} hover:shadow-lg
                    focus:outline-none focus:ring-2 ${ringColor} ${themeStyles.cardClasses.split(' ').find(c => c.startsWith('bg-')) || 'bg-white'}`}
        title={part.name}
      >
        <img
          src={part.imageUrl}
          alt={part.name}
          className="w-full h-20 object-contain mb-1"
          loading="lazy"
        />
        <span className={`text-[10px] sm:text-xs truncate w-full ${themeStyles.text.startsWith('text-') ? themeStyles.text : ''}`} style={!themeStyles.text.startsWith('text-') ? { color: themeStyles.text, opacity: 0.9 } : {}}>{part.name}</span>
      </button>
      {!part.isDefault && (
         <div className="absolute top-0 right-0 m-0.5 flex flex-col space-y-0.5 opacity-0 group-hover:opacity-90 transition-opacity duration-150">
            {onReplaceImage && (
              <>
                <button
                  onClick={handleReplaceClick}
                  className={`${themeStyles.secondaryButtonClasses} !p-1 !rounded-bl-none !rounded-tr-md !rounded-tl-none !rounded-br-none !border-none !shadow-none`}
                  title={translations['characterStudio.partItem.replaceCustomPartTitle'] || "Substituir imagem da parte"}
                >
                  <ReplacePartIcon />
                </button>
                <input
                  type="file"
                  ref={replaceFileInputRef}
                  onChange={handleFileSelected}
                  className="hidden"
                  accept="image/jpeg,image/png,image/gif,image/svg+xml"
                />
              </>
            )}
            {onDeleteCustom && (
              <button
                onClick={handleDelete}
                className={`${themeStyles.secondaryButtonClasses} !p-1 !rounded-tl-none !rounded-tr-none !rounded-br-md !rounded-bl-none !bg-red-500 hover:!bg-red-700 !text-white !border-none !shadow-none`}
                title={translations['characterStudio.partItem.deleteCustomPartTitle'] || "Excluir parte personalizada"}
              >
                <DeletePartIcon />
              </button>
            )}
         </div>
      )}
    </div>
  );
};

export default PartItem;