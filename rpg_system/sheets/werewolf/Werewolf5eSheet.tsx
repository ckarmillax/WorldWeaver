// rpg_system/sheets/werewolf/Werewolf5eSheet.tsx
import React, { useState } from 'react';
import { ThemeModeStyles } from '../../../themes/defaultTheme';
import { Translations } from '../../../types';
import { MaterialArrowBackIcon } from '../../../components/shared/MaterialIcons';

interface Werewolf5eSheetProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  activeUserId: number | null;
  onGoBack: () => void;
}

// Helper Components
const LabeledInput: React.FC<{ name: string; labelKey: string; translations: Translations; className?: string }> = ({ name, labelKey, translations, className = '' }) => (
    <div className={`flex flex-col flex-grow ${className}`}>
        <label className="text-[10px] font-bold uppercase opacity-80">{translations[labelKey] || labelKey}</label>
        <input name={name} className="w-full bg-transparent border-b-2 border-current/30 p-0.5 text-sm focus:outline-none focus:border-current/80" />
    </div>
);

const DotRating: React.FC<{ name: string; max?: number; type?: 'square' | 'circle' }> = ({ name, max = 5, type = 'circle' }) => (
    <div className="flex space-x-1.5">
        {[...Array(max)].map((_, i) => (
            <input key={i} type="radio" name={name} value={i + 1} className={`w-3.5 h-3.5 appearance-none border-2 border-current ${type === 'circle' ? 'rounded-full' : ''} checked:bg-current transition-colors duration-150 cursor-pointer`} />
        ))}
    </div>
);

const CheckboxTrack: React.FC<{ name: string; max: number; }> = ({ name, max }) => (
    <div className={`grid grid-cols-10 gap-1`}>
        {[...Array(max)].map((_, i) => (
            <input key={i} type="checkbox" name={`${name}-${i}`} className="w-full h-4 appearance-none border border-current transition-colors duration-150 cursor-pointer checked:bg-current" />
        ))}
    </div>
);

const AttributeGroup: React.FC<{ titleKey: string; items: string[]; translations: Translations }> = ({ titleKey, items, translations }) => (
    <div className="space-y-1">
        <h4 className="font-bold text-center text-xs uppercase opacity-90">{translations[titleKey] || titleKey}</h4>
        {items.map(itemKey => (
            <div key={itemKey} className="flex justify-between items-center text-sm">
                <label>{translations[`w5e.attributes.${itemKey}`] || itemKey}</label>
                <DotRating name={itemKey} />
            </div>
        ))}
    </div>
);

const SkillGroup: React.FC<{ items: string[]; translations: Translations }> = ({ items, translations }) => (
    <div className="space-y-1">
        {items.map(itemKey => (
            <div key={itemKey} className="flex justify-between items-center text-sm">
                <label>{translations[`w5e.skills.${itemKey}`] || itemKey}</label>
                <DotRating name={itemKey} />
            </div>
        ))}
    </div>
);

const Section: React.FC<{ titleKey: string; children: React.ReactNode; translations: Translations; className?: string, currentThemeStyles: ThemeModeStyles }> = ({ titleKey, children, translations, className = '', currentThemeStyles }) => {
    const sectionTitleClasses = `text-center font-bold text-sm uppercase mb-2 pb-1 border-b ${currentThemeStyles.cardTitleBarClasses.match(/border-(.+)/)?.[0] || 'border-gray-500'}`;
    return (
      <div className={`${currentThemeStyles.dashboardSectionClasses} !p-3 !bg-opacity-40 rounded-lg ${className}`}>
        <h3 className={sectionTitleClasses}>{translations[titleKey] || titleKey}</h3>
        {children}
      </div>
    );
};


const Werewolf5eSheet: React.FC<Werewolf5eSheetProps> = ({ currentThemeStyles, translations, onGoBack }) => {
    
    const attributeSkills = {
        physical: ['athletics', 'brawl', 'craft', 'drive', 'firearms', 'larceny', 'melee', 'stealth', 'survival'],
        social: ['animalKen', 'etiquette', 'insight', 'intimidation', 'leadership', 'performance', 'persuasion', 'streetwise', 'subterfuge'],
        mental: ['academics', 'awareness', 'finance', 'investigation', 'medicine', 'occult', 'politics', 'science', 'technology']
    };

    return (
        <div className="p-2 sm:p-4 max-w-7xl mx-auto font-sans text-sm">
             <header className="flex justify-between items-center mb-4">
                <h1 className="text-2xl font-bold uppercase tracking-wider">{translations['w5e.title'] || 'Lobisomem: O Apocalipse'}</h1>
                <button onClick={onGoBack} className={`${currentThemeStyles.secondaryButtonClasses} flex items-center`}>
                     <MaterialArrowBackIcon className="w-4 h-4 mr-2"/>
                    {translations['w5e.backToSystemSelection'] || "Voltar"}
                </button>
            </header>

            <div className="space-y-3">
                {/* Top Info */}
                <div className={`${currentThemeStyles.dashboardSectionClasses} !p-3 !bg-opacity-40 rounded-lg grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-2`}>
                    <LabeledInput name="name" labelKey="w5e.name" translations={translations} className="!font-bold md:col-span-1" />
                    <LabeledInput name="chronicle" labelKey="w5e.chronicle" translations={translations} />
                    <LabeledInput name="concept" labelKey="w5e.concept" translations={translations} />
                    <LabeledInput name="auspice" labelKey="w5e.auspice" translations={translations} />
                    <LabeledInput name="patron" labelKey="w5e.patron" translations={translations} />
                    <LabeledInput name="tribe" labelKey="w5e.tribe" translations={translations} />
                </div>
                
                {/* Attributes & Skills */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Section titleKey="w5e.attributes.title" translations={translations} currentThemeStyles={currentThemeStyles}>
                        <div className="grid grid-cols-3 gap-x-3 mt-2">
                           <AttributeGroup titleKey="w5e.attributes.physical" items={['strength', 'dexterity', 'stamina']} translations={translations} />
                           <AttributeGroup titleKey="w5e.attributes.social" items={['charisma', 'manipulation', 'composure']} translations={translations} />
                           <AttributeGroup titleKey="w5e.attributes.mental" items={['intelligence', 'wits', 'resolve']} translations={translations} />
                        </div>
                    </Section>
                    <Section titleKey="w5e.skills.title" translations={translations} currentThemeStyles={currentThemeStyles}>
                        <div className="grid grid-cols-3 gap-x-3 mt-2">
                            <SkillGroup items={attributeSkills.physical} translations={translations} />
                            <SkillGroup items={attributeSkills.social} translations={translations} />
                            <SkillGroup items={attributeSkills.mental} translations={translations} />
                        </div>
                    </Section>
                </div>

                 {/* Vitals, Rage, Renown */}
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-3">
                        <Section titleKey="w5e.health.title" translations={translations} currentThemeStyles={currentThemeStyles}><CheckboxTrack name="health" max={10} /></Section>
                        <Section titleKey="w5e.willpower.title" translations={translations} currentThemeStyles={currentThemeStyles}><CheckboxTrack name="willpower" max={10} /></Section>
                         <div className="flex gap-3">
                            <div style={{flexGrow: 1}}><Section titleKey="w5e.rage.title" translations={translations} currentThemeStyles={currentThemeStyles}><CheckboxTrack name="rage" max={5} /></Section></div>
                            <div style={{flexGrow: 1}}><Section titleKey="w5e.haranoHauglosk.title" translations={translations} currentThemeStyles={currentThemeStyles}><CheckboxTrack name="harano" max={5} /></Section></div>
                         </div>
                    </div>
                    <Section titleKey="w5e.renown.title" translations={translations} currentThemeStyles={currentThemeStyles}>
                         <div className="mt-2 space-y-3">
                            <div className="flex justify-between items-center text-lg"><label>{translations['w5e.renown.glory'] || 'Glória'}</label><DotRating name="glory" /></div>
                            <div className="flex justify-between items-center text-lg"><label>{translations['w5e.renown.honor'] || 'Honra'}</label><DotRating name="honor" /></div>
                            <div className="flex justify-between items-center text-lg"><label>{translations['w5e.renown.wisdom'] || 'Sabedoria'}</label><DotRating name="wisdom" /></div>
                         </div>
                    </Section>
                 </div>

                 {/* Gifts & Rites */}
                 <Section titleKey="w5e.giftsAndRites.title" translations={translations} currentThemeStyles={currentThemeStyles}>
                    <textarea name="giftsAndRites" rows={6} className="w-full bg-black/5 dark:bg-white/5 rounded-md p-2 mt-1 text-sm focus:outline-none"></textarea>
                 </Section>
                 
                 {/* Advantages & Flaws */}
                <Section titleKey="w5e.advantagesAndFlaws.title" translations={translations} currentThemeStyles={currentThemeStyles}>
                    <textarea name="advantagesAndFlaws" rows={4} className="w-full bg-black/5 dark:bg-white/5 rounded-md p-2 mt-1 text-sm focus:outline-none"></textarea>
                </Section>

                 {/* Forms of the Garou */}
                 <Section titleKey="w5e.forms.title" translations={translations} currentThemeStyles={currentThemeStyles}>
                     <p className="text-xs text-center opacity-80">{translations['w5e.forms.description'] || 'Não se aplica a Intimidação ou não-humanos. ** Não se aplica a testes de Furtividade.'}</p>
                     <div className="space-y-2 mt-2">
                        <textarea name="garouForms" rows={15} className="w-full bg-black/5 dark:bg-white/5 rounded-md p-2 mt-1 text-sm focus:outline-none" placeholder={translations['w5e.forms.placeholder'] || "Hominídeo: Custo Nenhum, Imunidade à Prata\nGlabro: Custo 1 Fúria, Bônus Físico +2 dados, Penalidade Social -2 dados...\n..."}></textarea>
                     </div>
                 </Section>
            </div>
        </div>
    );
};

export default Werewolf5eSheet;
