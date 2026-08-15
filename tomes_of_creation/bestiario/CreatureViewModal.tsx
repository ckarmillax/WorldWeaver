// tomes_of_creation/bestiario/CreatureViewModal.tsx
import React from 'react';
import { Creature, CreatureViewModalProps } from '../../types';
import { WindowControls } from '../../components/shared/CommonControls';
import { MaterialCloseIcon, MaterialPetsIcon } from '../../components/shared/MaterialIcons';

const CreatureViewModal: React.FC<CreatureViewModalProps> = ({ isOpen, onClose, creature, themeStyles, translations }) => {
    if (!isOpen || !creature) return null;

    const modalBg = themeStyles.cardClasses.includes('bg-opacity') 
        ? themeStyles.cardClasses.replace(/bg-opacity-\d+/, 'bg-opacity-100') 
        : themeStyles.cardClasses;
        
    const StatDisplay: React.FC<{labelKey: string; value: string | number}> = ({ labelKey, value }) => (
        <div className="text-center p-1 bg-black/5 dark:bg-white/5 rounded">
            <div className="text-xs opacity-80">{translations[labelKey] || labelKey.split('.').pop()}</div>
            <div className="font-bold text-lg">{value}</div>
        </div>
    );

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[150] p-4 animate-backdrop-open" onClick={onClose}>
            <div className={`${modalBg} animate-modal-open w-full max-w-3xl flex flex-col max-h-[90vh] shadow-2xl`} onClick={e => e.stopPropagation()}>
                <div className={`${themeStyles.cardTitleBarClasses} flex-shrink-0`}>
                    <WindowControls />
                    <h3 className="font-bold text-sm flex items-center truncate"><MaterialPetsIcon className="w-4 h-4 mr-2"/>{creature.name}</h3>
                    <button onClick={onClose} className={`${themeStyles.secondaryButtonClasses} !p-1 !px-1.5 text-xs !border-none !shadow-none hover:!bg-black/10 active:!bg-black/20`}><MaterialCloseIcon className="w-4 h-4" /></button>
                </div>
                <div className={`p-5 sm:p-6 overflow-y-auto custom-scrollbar ${themeStyles.text.startsWith('text-') ? themeStyles.text : ''}`} style={!themeStyles.text.startsWith('text-') ? { color: themeStyles.text } : {}}>
                    <div className="grid grid-cols-1 md:grid-cols-[1fr,2fr] gap-6">
                        <div>
                            {creature.photo && <img src={creature.photo} alt={creature.name} className="w-full rounded-lg shadow-md mb-4"/>}
                            {creature.isFossil && creature.fossilPhoto && <img src={creature.fossilPhoto} alt={`Fóssil de ${creature.name}`} className="w-full rounded-lg shadow-md"/>}
                        </div>
                        <div>
                            <p className="text-sm">{creature.description}</p>
                            <div className="grid grid-cols-2 gap-2 mt-4 text-xs">
                                <p><strong>{translations['creatureCreator.type.label']}:</strong> {creature.type}</p>
                                <p><strong>{translations['creatureCreator.class.label']}:</strong> {creature.class?.join(', ')}</p>
                                <p><strong>{translations['creatureCreator.longevity.label']}:</strong> {creature.longevity}</p>
                                <p><strong>{translations['creatureCreator.size.label']}:</strong> {creature.size}m</p>
                                <p><strong>{translations['creatureCreator.displacement.label']}:</strong> {creature.displacement}m</p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-4 border-t pt-4" style={{borderColor: 'currentColor', opacity: 0.2}}>
                        <h4 className="font-semibold mb-2">{translations['creatureCreator.attributes.title']}</h4>
                        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                            {Object.entries(creature.attributes).map(([key, value]) => <StatDisplay key={key} labelKey={`creatureCreator.attributes.${key}`} value={value}/>)}
                        </div>
                    </div>
                     {creature.resistances && creature.resistances.length > 0 && (
                         <div className="mt-4 border-t pt-4" style={{borderColor: 'currentColor', opacity: 0.2}}>
                            <h4 className="font-semibold mb-2">{translations['creatureCreator.resistances.title']}</h4>
                             <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm">
                                {creature.resistances.map(res => <div key={res.id} className="p-1.5 bg-black/5 dark:bg-white/5 rounded"><strong>{res.name}:</strong> {res.value}</div>)}
                             </div>
                        </div>
                     )}
                </div>
            </div>
        </div>
    );
};

export default CreatureViewModal;