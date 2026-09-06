// tomes_of_creation/monetario/CurrencyViewer.tsx
import React, { useState, useMemo } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { Currency, World, Translations } from '@/core/types';
import { useGetAllItems, useDeleteItem } from '@/features/app-data/crudHooks';
import { useWorldScopedItems } from '@/features/tomes/shared/useWorldScopedItems';
import { STORE_NAMES } from '@/core/utils/db';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialCoinsIcon, MaterialEditIcon, MaterialDeleteIcon, MaterialInfoIcon } from '@/shared/components/MaterialIcons';
import ConfirmationModal from '@/shared/components/ConfirmationModal';


interface CurrencyViewerProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onGoBack: () => void;
  onEditCurrency: (currencyId: number) => void;
  activeUserId: number | null;
}

const CurrencyViewer: React.FC<CurrencyViewerProps> = ({
  currentThemeStyles,
  translations,
  onGoBack,
  onEditCurrency,
  activeUserId,
}) => {
    const { data: currencies, isLoading, refresh } = useWorldScopedItems<Currency>(STORE_NAMES.CURRENCIES, activeUserId);
    const { data: worlds } = useGetAllItems<World>(STORE_NAMES.WORLDS, activeUserId);
    const { performDelete } = useDeleteItem(STORE_NAMES.CURRENCIES);

    const [selectedWorldId, setSelectedWorldId] = useState<'all' | number | 'none'>('all');
    const [currencyToDelete, setCurrencyToDelete] = useState<Currency | null>(null);

    const confirmDeletion = async () => {
        if (currencyToDelete?.id) {
            await performDelete(currencyToDelete.id);
            setCurrencyToDelete(null);
            refresh();
        }
    };

    const filteredCurrencies = useMemo(() => {
        if (!currencies) return [];
        if (selectedWorldId === 'all') return currencies;
        if (selectedWorldId === 'none') return currencies.filter(c => !c.worldId);
        return currencies.filter(c => c.worldId === selectedWorldId);
    }, [currencies, selectedWorldId]);

  return (
    <>
      <div className={currentThemeStyles.cardClasses}>
        <div className={currentThemeStyles.cardTitleBarClasses}>
          <WindowControls />
          <h2 className="font-bold text-sm flex items-center">
            <MaterialCoinsIcon className="w-4 h-4 mr-2" />
            {translations['currencyViewer.title'] || "Visualizar Moedas"}
          </h2>
          <button onClick={onGoBack} className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>
            {translations['general.goBack']}
          </button>
        </div>
        <div className={`p-5 sm:p-6 ${currentThemeStyles.text} space-y-4`}>
            <div className={`${currentThemeStyles.dashboardSectionClasses} !p-3`}>
                <label htmlFor="worldFilter" className="block text-sm font-medium mb-1">{translations['cultureViewer.selectWorldPrompt']}</label>
                <select id="worldFilter" value={selectedWorldId} onChange={e => setSelectedWorldId(e.target.value === 'all' ? 'all' : (e.target.value === 'none' ? 'none' : parseInt(e.target.value)))} className={`${currentThemeStyles.searchInputClasses} w-full`}>
                    <option value="all">{translations['cultureViewer.allWorldsOption']}</option>
                    <option value="none">{translations['glossaryViewer.noWorldAssociatedOption']}</option>
                    {worlds?.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
            </div>

            {!activeUserId ? ( <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60`}><MaterialInfoIcon className="w-8 h-8 mb-3" /><p>{translations['general.selectProfileToContinue']}</p></div>) : 
             isLoading ? <p>{translations['general.loadingData']}</p> : 
             !filteredCurrencies || filteredCurrencies.length === 0 ? <p className="text-center opacity-70 py-8">{translations['currencyViewer.noCurrencies']}</p> : 
            (
                <ul className="space-y-3 max-h-[calc(100vh-250px)] overflow-y-auto pr-2 custom-scrollbar">
                {filteredCurrencies.map(currency => (
                    <li key={currency.id} className={`${currentThemeStyles.dashboardSectionClasses} !p-3 flex items-center justify-between !bg-opacity-50`}>
                        <div className="flex items-center space-x-3">
                            {currency.symbolImage ? <img src={currency.symbolImage} alt={currency.name} className="w-10 h-10 rounded-full object-contain bg-white/10 p-1"/> : <MaterialCoinsIcon className="w-10 h-10 opacity-30"/>}
                            <div>
                                <p className="font-semibold">{currency.name}</p>
                                <p className="text-xs opacity-70">{[currency.isCoin && 'Moeda', currency.isBanknote && 'Cédula'].filter(Boolean).join(', ')}</p>
                            </div>
                        </div>
                        <div className="flex space-x-1">
                            <button onClick={() => onEditCurrency(currency.id!)} className={`${currentThemeStyles.secondaryButtonClasses} !p-1.5 !text-xs`}><MaterialEditIcon className="w-4 h-4"/></button>
                            <button onClick={() => setCurrencyToDelete(currency)} className={`${currentThemeStyles.secondaryButtonClasses} !bg-red-500 hover:!bg-red-600 !text-white !p-1.5 !text-xs`}><MaterialDeleteIcon className="w-4 h-4"/></button>
                        </div>
                    </li>
                ))}
                </ul>
            )}
        </div>
      </div>
       {currencyToDelete && (
        <ConfirmationModal
          isOpen={!!currencyToDelete}
          title={translations['currencyViewer.deleteConfirm.title'] || 'Excluir Moeda'}
          message={(translations['currencyViewer.deleteConfirm.message'] || "Tem certeza que deseja excluir a moeda '{name}'?").replace('{name}', currencyToDelete.name)}
          confirmButtonText={translations['general.delete']}
          cancelButtonText={translations['general.cancel']}
          onConfirm={confirmDeletion}
          onCancel={() => setCurrencyToDelete(null)}
          themeStyles={currentThemeStyles}
          translations={translations}
          isDestructiveAction
          titleIcon="warning"
        />
      )}
    </>
  );
};

export default CurrencyViewer;