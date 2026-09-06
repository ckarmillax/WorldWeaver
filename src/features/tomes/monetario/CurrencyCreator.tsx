// tomes_of_creation/monetario/CurrencyCreator.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { Currency, World, Culture, Translations, CurrencyValue } from '@/core/types';
import { useGetAllItems, useAddItem, useUpdateItem } from '@/features/app-data/crudHooks';
import { STORE_NAMES, getItemById } from '@/core/utils/db';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialCoinsIcon, MaterialFileUploadIcon, MaterialInfoIcon, MaterialAddIcon, MaterialDeleteIcon } from '@/shared/components/MaterialIcons';
import ConfirmationModal from '@/shared/components/ConfirmationModal';
import { generateCoinRunes, renderCoinGlyphDataUrl } from '@/shared/lib/coinGlyph';

interface CurrencyCreatorProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: (message?: string) => void;
  activeUserId: number | null;
  editingCurrencyId?: number | null;
}

const initialFormState: Partial<Currency> = {
  name: '',
  description: '',
  isCoin: true,
  isBanknote: false,
  values: [{ id: `val-${Date.now()}`, value: 1 }],
  symbolImage: undefined,
  rarity: '',
  worldId: undefined,
  cultureId: undefined,
};

const CurrencyCreator: React.FC<CurrencyCreatorProps> = ({
  currentThemeStyles, translations, onGoBack, activeUserId, editingCurrencyId
}) => {
  const [formData, setFormData] = useState<Partial<Currency>>(initialFormState);
  const [symbolPreview, setSymbolPreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCancelConfirmModal, setShowCancelConfirmModal] = useState(false);
  const [initialFormStateForEdit, setInitialFormStateForEdit] = useState<Partial<Currency> | null>(null);

  const { data: worlds, isLoading: isLoadingWorlds } = useGetAllItems<World>(STORE_NAMES.WORLDS, activeUserId);
  const { data: cultures, isLoading: isLoadingCultures } = useGetAllItems<Culture>(STORE_NAMES.CULTURES, activeUserId);
  const [addCurrency, { isLoading: isAdding }] = useAddItem<Currency>(STORE_NAMES.CURRENCIES);
  const [updateCurrency, { isLoading: isUpdating }] = useUpdateItem<Currency>(STORE_NAMES.CURRENCIES);

  useEffect(() => {
    if (editingCurrencyId && activeUserId) {
      setIsLoading(true);
      getItemById<Currency>(STORE_NAMES.CURRENCIES, editingCurrencyId)
        .then(data => {
          if (data && data.userId === activeUserId) {
            setFormData(data);
            setInitialFormStateForEdit(data);
            if (data.symbolImage) setSymbolPreview(data.symbolImage);
          } else {
            setError(translations['currencyCreator.error.notFound'] || 'Moeda não encontrada ou acesso negado.');
            setFormData(initialFormState);
          }
        })
        .catch(err => setError((err as Error).message))
        .finally(() => setIsLoading(false));
    } else {
      setFormData(initialFormState);
      setInitialFormStateForEdit(initialFormState);
      setSymbolPreview(null);
    }
  }, [editingCurrencyId, activeUserId, translations]);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const { checked } = e.target as HTMLInputElement;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      const processedValue = (name === 'worldId' || name === 'cultureId') ? (value ? parseInt(value) : undefined) : value;
      setFormData(prev => ({ ...prev, [name]: processedValue }));
    }
  };

  const handleSymbolChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!['image/jpeg', 'image/png', 'image/svg+xml'].includes(file.type)) {
        setError(translations['currencyCreator.symbol.hint'] || "Tipo de arquivo inválido. Use JPG, PNG ou SVG.");
        return;
      }
      if (file.size > 1 * 1024 * 1024) { // 1MB limit
        setError("Arquivo de imagem muito grande. Máximo 1MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, symbolImage: reader.result as string }));
        setSymbolPreview(reader.result as string);
        setError(null);
      };
      reader.onerror = () => setError("Erro ao ler arquivo de imagem.");
      reader.readAsDataURL(file);
    }
  };

  const handleAddValue = () => {
    const newId = `val-${Date.now()}`;
    setFormData(prev => ({ ...prev, values: [...(prev.values || []), { id: newId, value: 0 }] }));
  };
  
  const handleValueChange = (id: string, newValue: string) => {
    const numericValue = parseFloat(newValue.replace(',', '.')) || 0;
    setFormData(prev => ({ ...prev, values: (prev.values || []).map(v => v.id === id ? { ...v, value: numericValue } : v) }));
  };
  
  const handleRemoveValue = (id: string) => {
    setFormData(prev => ({ ...prev, values: (prev.values || []).filter(v => v.id !== id) }));
  };

  const handleGenerateSymbol = () => {
    const runes = generateCoinRunes(2);
    const svg = renderCoinGlyphDataUrl(runes);
    setFormData(prev => ({ ...prev, symbolImage: svg }));
    setSymbolPreview(svg);
    setError(null);
  };

  const filteredCultures = useMemo(() => {
    if (!cultures) return [];
    if (!formData.worldId) return cultures.filter(c => !c.worldId);
    return cultures.filter(c => c.worldId === formData.worldId);
  }, [cultures, formData.worldId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUserId) { setError(translations['general.noActiveProfileToSaveError']); return; }
    if (!formData.name?.trim()) { setError(translations['currencyCreator.error.nameRequired']); return; }
    if (!formData.values || formData.values.length === 0) { setError(translations['currencyCreator.error.noValues']); return; }
    setError(null);

    const payload = {
        name: formData.name.trim(),
        description: formData.description || '',
        isCoin: formData.isCoin || false,
        isBanknote: formData.isBanknote || false,
        values: formData.values.map(v => ({...v, value: Number(v.value) || 0 })),
        symbolImage: formData.symbolImage,
        rarity: formData.rarity || '',
        worldId: formData.worldId,
        cultureId: formData.cultureId,
    };
    
    try {
      if (editingCurrencyId && formData.id) {
        await updateCurrency({ item: { ...(formData as Currency), ...payload }, activeUserId });
        onGoBack(translations['currencyCreator.success.updated']);
      } else {
        await addCurrency({ data: payload, activeUserId });
        onGoBack(translations['currencyCreator.success.created']);
      }
    } catch (err) {
      setError(`${translations['currencyCreator.error.saveFailed']} ${(err as Error).message}`);
    }
  };

  const attemptGoBack = () => {
    if (JSON.stringify(formData) !== JSON.stringify(initialFormStateForEdit)) {
      setShowCancelConfirmModal(true);
    } else {
      onGoBack();
    }
  };

  const inputBaseClasses = `${currentThemeStyles.searchInputClasses} !py-2 !pl-3`;
  const labelBaseClasses = `block text-sm font-medium mb-1 ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''}`;
  const labelColorStyle = !currentThemeStyles.text.startsWith('text-') ? { color: currentThemeStyles.text } : {};

  return (
    <>
      <div className={currentThemeStyles.cardClasses}>
        <div className={currentThemeStyles.cardTitleBarClasses}>
          <WindowControls />
          <h2 className="font-bold text-sm flex items-center"><MaterialCoinsIcon className="w-4 h-4 mr-2"/>{editingCurrencyId ? translations['currencyCreator.editTitle'] : translations['currencyCreator.createTitle']}</h2>
          <button onClick={attemptGoBack} className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>{translations['general.cancel']}</button>
        </div>
        <form onSubmit={handleSubmit} className={`p-5 sm:p-6 ${currentThemeStyles.text} space-y-4 overflow-y-auto max-h-[calc(100vh-150px)]`}>
          {error && <p className="text-red-700 dark:text-red-200 p-2 rounded bg-red-100 dark:bg-red-900/60">{error}</p>}
          {!activeUserId ? (<div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60`}><MaterialInfoIcon className="w-8 h-8 mb-3" /><p>{translations['general.selectProfileToContinue']}</p></div>) : (
            <>
              <div><label htmlFor="name" className={labelBaseClasses} style={labelColorStyle}>{translations['currencyCreator.name.label']}<span className="text-red-500">*</span></label><input type="text" name="name" id="name" value={formData.name || ''} onChange={handleInputChange} className={inputBaseClasses} required /></div>
              <div><label htmlFor="description" className={labelBaseClasses} style={labelColorStyle}>{translations['currencyCreator.description.label']}</label><textarea name="description" id="description" value={formData.description || ''} onChange={handleInputChange} rows={3} className={inputBaseClasses} /></div>
              <div><label htmlFor="rarity" className={labelBaseClasses} style={labelColorStyle}>{translations['currencyCreator.rarity.label'] || "Raridade"}</label><input type="text" name="rarity" id="rarity" value={formData.rarity || ''} onChange={handleInputChange} className={inputBaseClasses} placeholder={translations['currencyCreator.rarity.placeholder'] || "comum / rara / lendária..."} /></div>
              
              <div>
                <span className={labelBaseClasses} style={labelColorStyle}>{translations['currencyCreator.type.label']}</span>
                <div className="flex space-x-4 mt-1">
                  <label className="flex items-center space-x-2"><input type="checkbox" name="isCoin" checked={!!formData.isCoin} onChange={handleInputChange} className="form-checkbox" /><span>{translations['currencyCreator.type.coin']}</span></label>
                  <label className="flex items-center space-x-2"><input type="checkbox" name="isBanknote" checked={!!formData.isBanknote} onChange={handleInputChange} className="form-checkbox" /><span>{translations['currencyCreator.type.banknote']}</span></label>
                </div>
              </div>
              
              <fieldset className="space-y-2"><legend className={labelBaseClasses} style={labelColorStyle}>{translations['currencyCreator.values.title']}</legend>
                {(formData.values || []).map((v, i) => (
                  <div key={v.id} className="flex items-center space-x-2">
                    <input type="text" value={String(v.value)} onChange={e => handleValueChange(v.id, e.target.value)} className={inputBaseClasses} placeholder={translations['currencyCreator.values.placeholder']} />
                    <button type="button" onClick={() => handleRemoveValue(v.id)} className={`${currentThemeStyles.secondaryButtonClasses} !p-2 !bg-red-500 hover:!bg-red-600`}><MaterialDeleteIcon className="w-4 h-4 text-white"/></button>
                  </div>
                ))}
                <button type="button" onClick={handleAddValue} className={`${currentThemeStyles.secondaryButtonClasses} w-full text-sm`}><MaterialAddIcon className="w-4 h-4 mr-1"/>{translations['currencyCreator.values.add']}</button>
              </fieldset>

              <div><label className={labelBaseClasses} style={labelColorStyle}>{translations['currencyCreator.symbol.label']}</label>
                <div className="flex items-center space-x-4">
                  {symbolPreview && <img src={symbolPreview} alt={translations['currencyCreator.symbol.previewAlt']} className="w-16 h-16 rounded-full object-contain border p-1" />}
                  <label htmlFor="symbol-upload" className={`${currentThemeStyles.secondaryButtonClasses} cursor-pointer`}><MaterialFileUploadIcon className="w-4 h-4 mr-2" />{translations['currencyCreator.symbol.chooseFile']}</label>
                  <input type="file" id="symbol-upload" name="symbolImage" onChange={handleSymbolChange} className="hidden" accept=".png,.jpg,.jpeg,.svg" />
                  <button type="button" onClick={handleGenerateSymbol} className={`${currentThemeStyles.secondaryButtonClasses}`}><MaterialCoinsIcon className="w-4 h-4 mr-1" />{translations['currencyCreator.symbol.generate'] || "Gerar símbolo (glifos)"}</button>
                </div>
                 <p className="text-xs opacity-70 mt-1">{translations['currencyCreator.symbol.hint']}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label htmlFor="worldId" className={labelBaseClasses} style={labelColorStyle}>{translations['currencyCreator.world.label']}</label><select name="worldId" id="worldId" value={formData.worldId || ''} onChange={handleInputChange} className={inputBaseClasses} disabled={isLoadingWorlds}><option value="">{translations['currencyCreator.world.noWorld']}</option>{worlds?.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}</select></div>
                <div><label htmlFor="cultureId" className={labelBaseClasses} style={labelColorStyle}>{translations['currencyCreator.culture.label']}</label><select name="cultureId" id="cultureId" value={formData.cultureId || ''} onChange={handleInputChange} className={inputBaseClasses} disabled={isLoadingCultures}><option value="">{translations['currencyCreator.culture.noCulture']}</option>{filteredCultures.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
              </div>
              
              <div><label htmlFor="factionId" className={labelBaseClasses} style={labelColorStyle}>{translations['currencyCreator.faction.label']}</label><input type="text" name="factionId" id="factionId" className={`${inputBaseClasses} opacity-50 cursor-not-allowed`} disabled placeholder={translations['currencyCreator.faction.placeholder']} /></div>

              <div className="flex justify-end space-x-3 pt-4 border-t" style={{borderColor: 'currentColor'}}><button type="button" onClick={attemptGoBack} className={currentThemeStyles.secondaryButtonClasses}>{translations['general.cancel']}</button><button type="submit" className={currentThemeStyles.primaryButtonClasses} disabled={isAdding || isUpdating}>{isLoading ? translations['general.saving'] : (editingCurrencyId ? translations['currencyCreator.updateButton'] : translations['currencyCreator.saveButton'])}</button></div>
            </>
          )}
        </form>
      </div>
      <ConfirmationModal isOpen={showCancelConfirmModal} title={translations['confirmationModal.unsavedChanges.title']} message={translations['confirmationModal.unsavedChanges.message']} confirmButtonText={translations['confirmationModal.unsavedChanges.confirm']} cancelButtonText={translations['confirmationModal.unsavedChanges.cancel']} onConfirm={() => { setShowCancelConfirmModal(false); onGoBack(); }} onCancel={() => setShowCancelConfirmModal(false)} themeStyles={currentThemeStyles} translations={translations} isDestructiveAction titleIcon="warning"/>
    </>
  );
};

export default CurrencyCreator;
