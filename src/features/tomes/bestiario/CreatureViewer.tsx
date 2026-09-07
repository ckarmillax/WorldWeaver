// tomes_of_creation/bestiario/CreatureViewer.tsx
import React, { useState, useMemo } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { Creature, World, Translations } from '@/core/types';
import { useGetAllItems, useDeleteItem } from '@/features/app-data/crudHooks';
import { useWorldScopedItems } from '@/features/tomes/shared/useWorldScopedItems';
import { STORE_NAMES } from '@/core/utils/db';
import { WindowControls } from '@/shared/components/CommonControls';
import { MaterialPetsIcon, MaterialPestControlRodentIcon, MaterialEditIcon, MaterialDeleteIcon, MaterialInfoIcon, MaterialOpenInFullIcon } from '@/shared/components/MaterialIcons';
import ConfirmationModal from '@/shared/components/ConfirmationModal';
import CreatureViewModal from '@/features/tomes/bestiario/CreatureViewModal';

interface CreatureViewerProps {
    currentThemeStyles: ThemeModeStyles;
    translations: Translations;
    onGoBack: () => void;
    onEditCreature: (creatureId: number) => void;
    activeUserId: number | null;
    isFossilViewer: boolean;
}

const CreatureViewer: React.FC<CreatureViewerProps> = ({
    currentThemeStyles,
    translations,
    onGoBack,
    onEditCreature,
    activeUserId,
    isFossilViewer,
}) => {
    const { data: creatures, isLoading, refresh } = useWorldScopedItems<Creature>(STORE_NAMES.CREATURES, activeUserId);
    const { data: worlds } = useGetAllItems<World>(STORE_NAMES.WORLDS, activeUserId);
    const { performDelete } = useDeleteItem(STORE_NAMES.CREATURES);

    const [selectedWorldId, setSelectedWorldId] = useState<'all' | number | 'none'>('all');
    const [creatureToDelete, setCreatureToDelete] = useState<Creature | null>(null);
    const [creatureToView, setCreatureToView] = useState<Creature | null>(null);

    const confirmDeletion = async () => {
        if (creatureToDelete?.id) {
            await performDelete(creatureToDelete.id);
            setCreatureToDelete(null);
            refresh();
        }
    };
    
    const filteredCreatures = useMemo(() => {
        if (!creatures) return [];
        let filtered = creatures.filter(c => c.isFossil === isFossilViewer);
        if (selectedWorldId === 'all') return filtered;
        if (selectedWorldId === 'none') return filtered.filter(c => !c.worldId);
        return filtered.filter(c => c.worldId === selectedWorldId);
    }, [creatures, selectedWorldId, isFossilViewer]);

    const title = isFossilViewer ? translations['creatureViewer.title.fossil'] : translations['creatureViewer.title.extant'];
    const Icon = isFossilViewer ? MaterialPestControlRodentIcon : MaterialPetsIcon;

    return (
        <>
            <div className={currentThemeStyles.cardClasses}>
                <div className={currentThemeStyles.cardTitleBarClasses}>
                    <WindowControls />
                    <h2 className="font-bold text-sm flex items-center"><Icon className="w-4 h-4 mr-2"/>{title}</h2>
                    <button onClick={() => onGoBack()} className={`${currentThemeStyles.secondaryButtonClasses} !px-2 !py-0.5 !text-xs`}>{translations['general.goBack']}</button>
                </div>
                <div className={`p-5 sm:p-6 ${currentThemeStyles.text} space-y-4`}>
                    <div className={`${currentThemeStyles.dashboardSectionClasses} !p-3`}>
                        <label htmlFor="worldFilter" className="block text-sm font-medium mb-1">{translations['creatureViewer.filterByWorld']}</label>
                        <select id="worldFilter" value={selectedWorldId} onChange={e => setSelectedWorldId(e.target.value as any)} className={`${currentThemeStyles.searchInputClasses} w-full`}>
                            <option value="all">{translations['cultureViewer.allWorldsOption']}</option>
                            <option value="none">{translations['glossaryViewer.noWorldAssociatedOption']}</option>
                            {worlds?.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                        </select>
                    </div>

                    {!activeUserId ? (<div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60`}><MaterialInfoIcon className="w-8 h-8 mb-3" /><p>{translations['general.selectProfileToContinue']}</p></div>) : 
                     isLoading ? <p>{translations['general.loadingData']}</p> :
                     !filteredCreatures || filteredCreatures.length === 0 ? <p className="text-center opacity-70 py-8">{translations['creatureViewer.noCreatures']}</p> :
                    (
                        <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                            {filteredCreatures.map(creature => (
                                <li key={creature.id} className={`${currentThemeStyles.dashboardSectionClasses} !p-3 flex flex-col text-center`}>
                                    <div className="w-full h-32 bg-black/10 dark:bg-white/10 flex items-center justify-center mb-2 rounded-md">
                                        <img src={creature.photo || undefined} alt={creature.name} className="w-full h-full object-cover rounded-md"/>
                                    </div>
                                    <p className="font-semibold text-sm truncate">{creature.name}</p>
                                    <p className="text-xs opacity-70">{creature.type}</p>
                                    {(creature.associatedPoison?.nome || creature.associatedPotion?.nome || creature.associatedElement?.nome) && (
                                        <div className="text-[11px] opacity-80 mt-0.5 flex flex-wrap justify-center gap-x-2">
                                            {creature.associatedPoison?.nome && <span>☠ {creature.associatedPoison.nome}</span>}
                                            {creature.associatedPotion?.nome && <span>🧪 {creature.associatedPotion.nome}</span>}
                                            {creature.associatedElement?.nome && <span>◈ {creature.associatedElement.nome}</span>}
                                        </div>
                                    )}
                                    <div className="mt-auto pt-2 w-full flex space-x-1.5 justify-center">
                                        <button onClick={() => setCreatureToView(creature)} className={`${currentThemeStyles.secondaryButtonClasses} !py-1 !px-2 text-xs flex-1`}><MaterialOpenInFullIcon className="w-3.5 h-3.5 mr-1"/>{translations['creatureViewer.viewButton']}</button>
                                        <button onClick={() => onEditCreature(creature.id!)} className={`${currentThemeStyles.secondaryButtonClasses} !py-1 !px-2 text-xs flex-1`}><MaterialEditIcon className="w-3.5 h-3.5 mr-1"/>{translations['general.edit']}</button>
                                        <button onClick={() => setCreatureToDelete(creature)} className={`${currentThemeStyles.secondaryButtonClasses} !bg-red-500 hover:!bg-red-600 !text-white !py-1 !px-2 text-xs`}><MaterialDeleteIcon className="w-3.5 h-3.5"/></button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
            {creatureToView && <CreatureViewModal isOpen={!!creatureToView} onClose={() => setCreatureToView(null)} creature={creatureToView} themeStyles={currentThemeStyles} translations={translations}/>}
            {creatureToDelete && <ConfirmationModal isOpen={!!creatureToDelete} title={translations['creatureViewer.deleteConfirm.title']} message={(translations['creatureViewer.deleteConfirm.message'] || '').replace('{name}', creatureToDelete.name)} confirmButtonText={translations['general.delete']} cancelButtonText={translations['general.cancel']} onConfirm={confirmDeletion} onCancel={() => setCreatureToDelete(null)} themeStyles={currentThemeStyles} translations={translations} isDestructiveAction titleIcon="warning"/>}
        </>
    );
};

export default CreatureViewer;