// rpg_system/sheets/vampire/VampireTheMasqueradeSheet.tsx
import React, { useState } from 'react';
import { ThemeModeStyles } from '../../../themes/defaultTheme';
import { Translations } from '../../../types';
import { MaterialArrowBackIcon } from '../../../components/shared/MaterialIcons';

interface VampireSheetProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  activeUserId: number | null;
  onGoBack: () => void;
}

// Helper Components with standardized styling
const LabeledInput: React.FC<{ name: string; labelKey: string; translations: Translations; className?: string; type?: string }> = ({ name, labelKey, translations, className, type = "text" }) => (
    <div className={`flex flex-col flex-grow ${className}`}>
        <label className="text-[10px] font-bold uppercase opacity-80">{translations[labelKey] || labelKey}</label>
        <input name={name} type={type} className="w-full bg-transparent border-b-2 border-current/30 p-1 text-sm focus:outline-none focus:border-current/80" />
    </div>
);

const DotRating: React.FC<{ name: string; max?: number; type?: 'square' | 'circle' }> = ({ name, max = 5, type = 'circle' }) => (
    <div className="flex space-x-1.5">
        {[...Array(max)].map((_, i) => (
            <input key={i} type="radio" name={name} value={i + 1} className={`w-3.5 h-3.5 appearance-none border-2 border-current ${type === 'circle' ? 'rounded-full' : ''} checked:bg-current transition-colors duration-150 cursor-pointer`} />
        ))}
    </div>
);

const DotRatingRow: React.FC<{ name: string; labelKey: string; translations: Translations; }> = ({ name, labelKey, translations }) => (
    <div className="flex justify-between items-center text-sm py-0.5">
        <label>{translations[labelKey] || labelKey.split('.').pop()}</label>
        <DotRating name={name} />
    </div>
);


const CheckboxTrack: React.FC<{ name: string; max: number; }> = ({ name, max }) => (
    <div className={`grid grid-cols-10 gap-1 p-1 rounded-sm bg-black/5 dark:bg-white/5 border border-current/20`}>
        {[...Array(max)].map((_, i) => (
            <input key={i} type="checkbox" name={`${name}-${i}`} className="w-full h-4 appearance-none border border-current transition-colors duration-150 cursor-pointer checked:bg-current" />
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


const VampireTheMasqueradeSheet: React.FC<VampireSheetProps> = ({ currentThemeStyles, translations, onGoBack }) => {
    
    const attributeSkills = {
        physical: ['athletics', 'brawl', 'craft', 'drive', 'firearms', 'larceny', 'melee', 'stealth', 'survival'],
        social: ['animalKen', 'etiquette', 'insight', 'intimidation', 'leadership', 'performance', 'persuasion', 'streetwise', 'subterfuge'],
        mental: ['academics', 'awareness', 'finance', 'investigation', 'medicine', 'occult', 'politics', 'science', 'technology']
    };

    return (
        <div className="p-2 sm:p-4 max-w-7xl mx-auto font-sans text-sm">
             <header className="flex justify-between items-center mb-4">
                <h1 className="text-2xl font-bold uppercase tracking-wider">{translations['v5.title'] || 'Vampiro: A Máscara'}</h1>
                <button onClick={onGoBack} className={`${currentThemeStyles.secondaryButtonClasses} flex items-center`}>
                     <MaterialArrowBackIcon className="w-4 h-4 mr-2"/>
                    {translations['rpgSystem.backToSystemSelection'] || "Back to System Selection"}
                </button>
            </header>

            <div className="space-y-3">
                {/* Top Info */}
                <div className={`${currentThemeStyles.dashboardSectionClasses} !p-3 !bg-opacity-40 rounded-lg grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-2 mb-4`}>
                    <LabeledInput name="name" labelKey="v5.name" translations={translations} className="!font-bold md:col-span-1" />
                    <LabeledInput name="concept" labelKey="v5.concept" translations={translations} />
                    <LabeledInput name="predator" labelKey="v5.predator" translations={translations} />
                    <LabeledInput name="chronicle" labelKey="v5.chronicle" translations={translations} />
                    <LabeledInput name="ambition" labelKey="v5.ambition" translations={translations} />
                    <LabeledInput name="clan" labelKey="v5.clan" translations={translations} />
                    <LabeledInput name="sire" labelKey="v5.sire" translations={translations} />
                    <LabeledInput name="desire" labelKey="v5.desire" translations={translations} />
                    <LabeledInput name="generation" labelKey="v5.generation" translations={translations} />
                </div>
                
                {/* Main content columns */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {/* Left Column: Attributes */}
                    <div className="space-y-4">
                        <Section titleKey="v5.attributes" translations={translations} currentThemeStyles={currentThemeStyles}>
                            <h4 className="font-bold text-center text-xs uppercase opacity-80">{translations['v5.physical'] || 'Físicos'}</h4>
                            <DotRatingRow name="strength" labelKey="v5.attr.strength" translations={translations} />
                            <DotRatingRow name="dexterity" labelKey="v5.attr.dexterity" translations={translations} />
                            <DotRatingRow name="stamina" labelKey="v5.attr.stamina" translations={translations} />
                            <hr className="border-current/30 my-2" />
                            <h4 className="font-bold text-center text-xs uppercase opacity-80">{translations['v5.social'] || 'Sociais'}</h4>
                            <DotRatingRow name="charisma" labelKey="v5.attr.charisma" translations={translations} />
                            <DotRatingRow name="manipulation" labelKey="v5.attr.manipulation" translations={translations} />
                            <DotRatingRow name="composure" labelKey="v5.attr.composure" translations={translations} />
                            <hr className="border-current/30 my-2" />
                            <h4 className="font-bold text-center text-xs uppercase opacity-80">{translations['v5.mental'] || 'Mentais'}</h4>
                            <DotRatingRow name="intelligence" labelKey="v5.attr.intelligence" translations={translations} />
                            <DotRatingRow name="wits" labelKey="v5.attr.wits" translations={translations} />
                            <DotRatingRow name="resolve" labelKey="v5.attr.resolve" translations={translations} />
                        </Section>
                        <Section titleKey="v5.disciplines" translations={translations} currentThemeStyles={currentThemeStyles}>
                           {[...Array(6)].map((_, i) => (
                             <div key={i} className="flex items-center space-x-2">
                                <input name={`disciplineName${i}`} className="flex-grow bg-transparent border-b border-current/20 p-1 text-sm focus:outline-none" />
                                <div className="flex space-x-1.5">
                                    {[...Array(5)].map((_, j) => (
                                        <input key={j} type="radio" name={`disciplineRating${i}`} value={j+1} className="w-3.5 h-3.5 appearance-none rounded-full border-2 border-current checked:bg-current cursor-pointer" />
                                    ))}
                                </div>
                             </div>  
                           ))}
                        </Section>
                    </div>

                    {/* Middle Column: Skills & Vitals */}
                    <div className="space-y-4">
                        <Section titleKey="v5.skills" translations={translations} currentThemeStyles={currentThemeStyles}>
                             <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4">
                                 <div>
                                    <h4 className="font-bold text-center text-xs uppercase opacity-80">{translations['v5.physical'] || 'Físicos'}</h4>
                                    {attributeSkills.physical.map(key => <DotRatingRow key={key} name={key} labelKey={`v5.skills.${key}`} translations={translations} />)}
                                 </div>
                                 <div>
                                    <h4 className="font-bold text-center text-xs uppercase opacity-80">{translations['v5.social'] || 'Sociais'}</h4>
                                    {attributeSkills.social.map(key => <DotRatingRow key={key} name={key} labelKey={`v5.skills.${key}`} translations={translations} />)}
                                 </div>
                                 <div>
                                    <h4 className="font-bold text-center text-xs uppercase opacity-80">{translations['v5.mental'] || 'Mentais'}</h4>
                                    {attributeSkills.mental.map(key => <DotRatingRow key={key} name={key} labelKey={`v5.skills.${key}`} translations={translations} />)}
                                </div>
                             </div>
                        </Section>
                        <Section titleKey="v5.advantages" translations={translations} currentThemeStyles={currentThemeStyles}>
                             {[...Array(5)].map((_, i) => (
                             <div key={i} className="flex items-center space-x-2">
                                <input name={`advantageName${i}`} className="flex-grow bg-transparent border-b border-current/20 p-1 text-sm focus:outline-none" />
                                <div className="flex space-x-1.5">
                                    {[...Array(5)].map((_, j) => (
                                        <input key={j} type="radio" name={`advantageRating${i}`} value={j+1} className="w-3.5 h-3.5 appearance-none rounded-full border-2 border-current checked:bg-current cursor-pointer" />
                                    ))}
                                </div>
                             </div>  
                           ))}
                        </Section>
                    </div>

                    {/* Right Column: Vitals & Character Details */}
                    <div className="space-y-4">
                        <Section titleKey="v5.health.title" translations={translations} currentThemeStyles={currentThemeStyles}><CheckboxTrack name="health" max={10} /></Section>
                        <Section titleKey="v5.willpower.title" translations={translations} currentThemeStyles={currentThemeStyles}><CheckboxTrack name="willpower" max={10} /></Section>
                        <Section titleKey="" translations={translations} className="border-none !p-0" currentThemeStyles={currentThemeStyles}>
                          <div className="flex justify-between items-center text-sm font-bold">
                            <label>{translations['v5.resonance'] || 'Ressonância'}</label> <input name="resonance" className="w-1/2 bg-transparent border-b border-current/20 text-center" />
                          </div>
                          <div className="flex justify-between items-center text-sm font-bold mt-2">
                            <label>{translations['v5.humanity'] || 'Humanidade'}</label>
                            <div className="flex space-x-1">
                              {[...Array(10)].map((_, i) => <input key={i} type="checkbox" className="w-3 h-3 appearance-none border border-current checked:bg-current cursor-pointer" />)}
                            </div>
                          </div>
                           <div className="flex justify-between items-center text-sm font-bold mt-2">
                            <label>{translations['v5.hunger'] || 'Fome'}</label>
                            <div className="flex space-x-1">
                              {[...Array(5)].map((_, i) => <input key={i} type="checkbox" className="w-3 h-3 appearance-none border border-current checked:bg-current cursor-pointer" />)}
                            </div>
                          </div>
                        </Section>
                         <Section titleKey="v5.bloodPotency" translations={translations} currentThemeStyles={currentThemeStyles}>
                            <div className="flex space-x-1 justify-center">
                                {[...Array(10)].map((_, i) => <input key={i} type="radio" name="bloodPotency" value={i+1} className="w-3.5 h-3.5 appearance-none rounded-full border-2 border-current checked:bg-current cursor-pointer" />)}
                            </div>
                            <div className="grid grid-cols-2 gap-x-2 text-xs mt-2">
                                <LabeledInput name="bloodSurg" labelKey="v5.bloodSurg" translations={translations} />
                                <LabeledInput name="mendAmount" labelKey="v5.mendAmount" translations={translations} />
                                <LabeledInput name="powerBonus" labelKey="v5.powerBonus" translations={translations} />
                                <LabeledInput name="rouseReroll" labelKey="v5.rouseReroll" translations={translations} />
                                <LabeledInput name="feedingPenalty" labelKey="v5.feedingPenalty" translations={translations} />
                                <LabeledInput name="baneSeverity" labelKey="v5.baneSeverity" translations={translations} />
                            </div>
                        </Section>
                        <Section titleKey="v5.experience" translations={translations} currentThemeStyles={currentThemeStyles}>
                          <div className="grid grid-cols-2 gap-2">
                            <LabeledInput name="expTotal" labelKey="v5.expTotal" translations={translations} />
                            <LabeledInput name="expSpent" labelKey="v5.expSpent" translations={translations} />
                          </div>
                        </Section>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VampireTheMasqueradeSheet;