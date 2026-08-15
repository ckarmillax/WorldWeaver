// rpg_system/sheets/pathfinder2e/Pathfinder2eSheet.tsx
import React, { useState } from 'react';
import { ThemeModeStyles } from '../../../themes/defaultTheme';
import { Translations } from '../../../types';
import { MaterialArrowBackIcon } from '../../../components/shared/MaterialIcons';

interface Pathfinder2eSheetProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  activeUserId: number | null;
  onGoBack: () => void;
}

// Helper components with Standardized Styling
const Section: React.FC<{ titleKey: string; children: React.ReactNode; translations: Translations; className?: string; titleClassName?: string, currentThemeStyles: ThemeModeStyles }> = ({ titleKey, children, translations, className, titleClassName, currentThemeStyles }) => {
  const title = translations[titleKey] || titleKey.split('.').pop()?.replace(/([A-Z])/g, ' $1').trim();
  const sectionTitleClasses = `text-center font-bold text-sm uppercase mb-2 pb-1 border-b ${currentThemeStyles.cardTitleBarClasses.match(/border-(.+)/)?.[0] || 'border-gray-500'}`;
  return (
    <div className={`${currentThemeStyles.dashboardSectionClasses} !p-3 !bg-opacity-40 rounded-lg ${className}`}>
      <h3 className={`${sectionTitleClasses} ${titleClassName}`}>{title}</h3>
      <div className="space-y-1">{children}</div>
    </div>
  );
};

const LabeledInput: React.FC<{ name: string; labelKey: string; translations: Translations; className?: string; type?: string }> = ({ name, labelKey, translations, className, type = "text" }) => (
    <div className={`flex flex-col flex-grow ${className}`}>
        <label className="text-[10px] font-bold uppercase opacity-80">{translations[labelKey] || labelKey}</label>
        <input name={name} type={type} className="w-full bg-transparent border-b-2 border-current/30 p-0.5 text-sm focus:outline-none focus:border-current/80" />
    </div>
);

const AttrBox: React.FC<{ attr: string; translations: Translations }> = ({ attr, translations }) => (
  <div className="flex items-center space-x-2">
    <div className="w-16 h-16 border-2 border-current flex items-center justify-center text-3xl font-bold rounded-md">
      <input name={`${attr}Mod`} className="w-full h-full text-center bg-transparent focus:outline-none" />
    </div>
    <div className="flex flex-col">
      <label className="font-bold text-lg">{translations[`pf2e.attr.${attr}`] || attr.toUpperCase()}</label>
      <input name={`${attr}Value`} type="number" className="w-16 bg-transparent border-b-2 border-current/30 text-center text-lg" />
    </div>
  </div>
);

const SavingThrowRow: React.FC<{ save: string; attr: string; translations: Translations; }> = ({ save, attr, translations }) => (
    <div className="grid grid-cols-[1fr,auto,auto,auto,auto] gap-1 items-center">
        <label className="font-bold text-sm">{translations[`pf2e.save.${save}`] || save} <span className="text-xs opacity-70">({attr})</span></label>
        <input name={`${save}Total`} className="w-8 h-8 text-center text-lg font-bold border-2 border-current rounded-md bg-transparent" />
        <div className="text-center">=</div>
        <input name={`${save}Prof`} placeholder="P" className="w-6 h-6 text-center text-xs bg-black/5 dark:bg-white/5 rounded-sm" title={translations['pf2e.proficiency'] || 'Proficiência'} />
        <input name={`${save}Item`} placeholder="I" className="w-6 h-6 text-center text-xs bg-black/5 dark:bg-white/5 rounded-sm" title={translations['pf2e.item'] || 'Item'}/>
    </div>
);

const SkillRow: React.FC<{ skill: string; attr: string; translations: Translations; }> = ({ skill, attr, translations }) => (
    <div className="grid grid-cols-[1fr,auto,auto,auto,auto,auto] gap-1 items-center py-0.5 border-b border-current/10">
        <label className="text-sm">{translations[`pf2e.skill.${skill}`] || skill} <span className="text-xs opacity-70">({attr})</span></label>
        <input name={`${skill}Total`} className="w-7 h-7 text-center font-bold border-2 border-current rounded-md bg-transparent text-sm" />
        <div className="text-center">=</div>
        <input name={`${skill}Prof`} placeholder="P" className="w-6 h-6 text-center text-xs bg-black/5 dark:bg-white/5 rounded-sm" title={translations['pf2e.proficiency'] || 'Proficiência'} />
        <input name={`${skill}Item`} placeholder="I" className="w-6 h-6 text-center text-xs bg-black/5 dark:bg-white/5 rounded-sm" title={translations['pf2e.item'] || 'Item'}/>
        <input name={`${skill}Armor`} placeholder="A" className="w-6 h-6 text-center text-xs bg-black/5 dark:bg-white/5 rounded-sm" title={translations['pf2e.armorPenalty'] || 'Penalidade de Armadura'}/>
    </div>
);

const StrikeBlock: React.FC<{ type: 'melee' | 'ranged'; index: number; translations: Translations, currentThemeStyles: ThemeModeStyles }> = ({ type, index, translations, currentThemeStyles }) => (
    <Section titleKey={type === 'melee' ? 'pf2e.meleeStrikes' : 'pf2e.rangedStrikes'} translations={translations} className="space-y-1" currentThemeStyles={currentThemeStyles}>
        <input name={`${type}Weapon${index}`} placeholder={translations['pf2e.weapon'] || 'Arma'} className="w-full bg-transparent border-b-2 border-current/30 p-0.5 text-sm" />
        <div className="grid grid-cols-[auto,auto,auto,auto] gap-2 items-center">
             <input name={`${type}Atk${index}`} className="w-10 h-10 text-center text-xl font-bold border-2 border-current rounded-md bg-transparent" />
             <label className="text-xs">{translations[`pf2e.attr.${type === 'melee' ? 'str' : 'dex'}`] || (type === 'melee' ? 'FOR' : 'DES')}</label>
             <input name={`${type}Prof${index}`} placeholder="P" className="w-7 h-7 text-center text-xs bg-black/5 dark:bg-white/5 rounded-sm" title={translations['pf2e.proficiency'] || 'Proficiência'} />
             <input name={`${type}Item${index}`} placeholder="I" className="w-7 h-7 text-center text-xs bg-black/5 dark:bg-white/5 rounded-sm" title={translations['pf2e.item'] || 'Item'}/>
        </div>
        <div className="grid grid-cols-2 gap-2">
            <input name={`${type}DmgDice${index}`} placeholder={translations['pf2e.dmgDice'] || 'Dados de Dano'} className="bg-transparent border-b border-current/20 text-xs p-1" />
            <input name={`${type}DmgType${index}`} placeholder={translations['pf2e.dmgType'] || 'Tipo'} className="bg-transparent border-b border-current/20 text-xs p-1" />
        </div>
        <textarea name={`${type}Traits${index}`} placeholder={translations['pf2e.traits'] || 'Traços'} rows={1} className="w-full bg-transparent border-b border-current/20 text-xs p-1 mt-1"></textarea>
    </Section>
);


const Pathfinder2eSheet: React.FC<Pathfinder2eSheetProps> = ({ currentThemeStyles, translations, activeUserId, onGoBack }) => {
    
    return (
        <div className="p-2 sm:p-4 max-w-7xl mx-auto font-sans text-sm">
             <header className="flex justify-between items-center mb-4">
                <h1 className="text-2xl font-bold">Pathfinder 2e</h1>
                <button onClick={onGoBack} className={`${currentThemeStyles.secondaryButtonClasses} flex items-center`}>
                    <MaterialArrowBackIcon className="w-4 h-4 mr-2"/>
                    {translations['rpgSystem.backToSystemSelection'] || "Back to System Selection"}
                </button>
            </header>
            
            {/* Top Info Block */}
            <section className={`${currentThemeStyles.dashboardSectionClasses} !p-3 !bg-opacity-40 rounded-lg grid grid-cols-1 md:grid-cols-3 gap-2 mb-4`}>
                <LabeledInput name="characterName" labelKey="pf2e.characterName" translations={translations} className="!font-bold !text-lg"/>
                <LabeledInput name="ancestryHeritage" labelKey="pf2e.ancestryHeritage" translations={translations} />
                <LabeledInput name="background" labelKey="pf2e.background" translations={translations} />
                <LabeledInput name="class" labelKey="pf2e.class" translations={translations} />
                <LabeledInput name="playerName" labelKey="pf2e.playerName" translations={translations} />
                <LabeledInput name="size" labelKey="pf2e.size" translations={translations} />
                <LabeledInput name="alignment" labelKey="pf2e.alignment" translations={translations} />
                <LabeledInput name="traits" labelKey="pf2e.traits" translations={translations} />
                <LabeledInput name="deity" labelKey="pf2e.deity" translations={translations} />
                <div className="flex space-x-2">
                    <LabeledInput name="level" labelKey="pf2e.level" translations={translations} type="number" />
                    <LabeledInput name="heroPoints" labelKey="pf2e.heroPoints" translations={translations} type="number" />
                    <LabeledInput name="experience" labelKey="pf2e.experience" translations={translations} type="number" />
                </div>
            </section>
            
            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

                {/* Left Column */}
                <div className="space-y-4">
                    <Section titleKey="pf2e.attributes" translations={translations} className="space-y-4" currentThemeStyles={currentThemeStyles}>
                        {['str', 'dex', 'con', 'int', 'wis', 'cha'].map(attr => <AttrBox key={attr} attr={attr} translations={translations} />)}
                    </Section>
                    <Section titleKey="pf2e.savingThrows" translations={translations} currentThemeStyles={currentThemeStyles}>
                        <SavingThrowRow save="fortitude" attr="CON" translations={translations} />
                        <SavingThrowRow save="reflex" attr="DEX" translations={translations} />
                        <SavingThrowRow save="will" attr="WIS" translations={translations} />
                    </Section>
                </div>

                {/* Middle Column */}
                <div className="space-y-4">
                    <Section titleKey="pf2e.hitPoints" translations={translations} className="text-center" currentThemeStyles={currentThemeStyles}>
                        <input name="hpMax" placeholder={translations['pf2e.maxHp'] || 'Max HP'} className="w-3/4 text-5xl font-bold bg-transparent border-b-2 border-current/30 text-center mx-auto block" />
                        <input name="hpCurrent" placeholder={translations['pf2e.currentHp'] || 'Current HP'} className="w-1/2 text-2xl bg-transparent border-b border-current/20 text-center mx-auto block mt-2" />
                        <input name="hpTemp" placeholder={translations['pf2e.tempHp'] || 'Temp HP'} className="w-1/2 text-lg bg-transparent border-b border-current/20 text-center mx-auto block mt-1" />
                        <div className="grid grid-cols-2 gap-2 mt-2 text-xs">
                             <input name="dying" placeholder={translations['pf2e.dying'] || 'Morrendo'} className="bg-transparent border-b border-current/20 p-1 text-center" />
                             <input name="wounded" placeholder={translations['pf2e.wounded'] || 'Ferido'} className="bg-transparent border-b border-current/20 p-1 text-center" />
                        </div>
                    </Section>
                    <Section titleKey="pf2e.resistancesImmunities" translations={translations} currentThemeStyles={currentThemeStyles}>
                         <textarea name="resistancesImmunities" rows={2} className="w-full bg-transparent p-1 text-sm"></textarea>
                    </Section>
                     <Section titleKey="pf2e.armorClass" translations={translations} className="text-center" currentThemeStyles={currentThemeStyles}>
                        <input name="acTotal" placeholder="AC" className="w-24 h-24 text-6xl font-bold border-2 border-current rounded-full mx-auto flex items-center justify-center text-center bg-transparent" />
                        <textarea name="acNotes" placeholder={translations['pf2e.acNotes'] || 'Anotações de CA'} rows={2} className="w-full bg-transparent p-1 text-xs mt-2"></textarea>
                    </Section>
                    <StrikeBlock type="melee" index={1} translations={translations} currentThemeStyles={currentThemeStyles} />
                    <StrikeBlock type="melee" index={2} translations={translations} currentThemeStyles={currentThemeStyles} />
                    <StrikeBlock type="ranged" index={1} translations={translations} currentThemeStyles={currentThemeStyles} />
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                    <Section titleKey="pf2e.perception" translations={translations} currentThemeStyles={currentThemeStyles}>
                        <SavingThrowRow save="perception" attr="WIS" translations={translations} />
                        <input name="senses" placeholder={translations['pf2e.senses'] || 'Sentidos'} className="w-full bg-transparent border-b border-current/20 text-xs p-1 mt-1"/>
                    </Section>
                     <Section titleKey="pf2e.classDc" translations={translations} currentThemeStyles={currentThemeStyles}>
                        <SavingThrowRow save="classDc" attr={translations['pf2e.keyAb'] || 'ATB'} translations={translations} />
                    </Section>
                    <Section titleKey="pf2e.skills" translations={translations} className="text-xs" currentThemeStyles={currentThemeStyles}>
                        {['acrobatics', 'arcana', 'athletics', 'crafting', 'deception', 'diplomacy', 'intimidation', 'medicine', 'nature', 'occultism', 'performance', 'religion', 'society', 'stealth', 'survival', 'thievery'].map(skill => (
                            <SkillRow key={skill} skill={skill} attr={translations[`pf2e.skillAttr.${skill}`] || '??'} translations={translations} />
                        ))}
                    </Section>
                     <Section titleKey="pf2e.languages" translations={translations} currentThemeStyles={currentThemeStyles}>
                        <textarea name="languages" rows={2} className="w-full bg-transparent p-1 text-sm"></textarea>
                    </Section>
                </div>
            </div>
        </div>
    );
};

export default Pathfinder2eSheet;