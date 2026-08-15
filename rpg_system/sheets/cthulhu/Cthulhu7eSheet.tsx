// rpg_system/sheets/cthulhu/Cthulhu7eSheet.tsx
import React, { useState } from 'react';
import { ThemeModeStyles } from '../../../themes/defaultTheme';
import { Translations } from '../../../types';
import { MaterialArrowBackIcon } from '../../../components/shared/MaterialIcons';

interface Cthulhu7eSheetProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  activeUserId: number | null;
  onGoBack: () => void;
}

// Helper Components with Standardized Styling
const LabeledInput: React.FC<{ name: string; labelKey: string; translations: Translations; className?: string; type?: string; }> = ({ name, labelKey, translations, className, type = "text" }) => (
    <div className={`flex flex-col flex-grow ${className}`}>
        <label className="text-[10px] font-bold uppercase opacity-80">{translations[labelKey] || labelKey}</label>
        <input name={name} type={type} className="w-full bg-transparent border-b-2 border-current/30 p-1 text-sm focus:outline-none focus:border-current/80" />
    </div>
);

const Section: React.FC<{ titleKey: string; children: React.ReactNode; translations: Translations; className?: string; currentThemeStyles: ThemeModeStyles }> = ({ titleKey, children, translations, className = '', currentThemeStyles }) => (
  <div className={`${currentThemeStyles.dashboardSectionClasses} !p-2 !bg-opacity-40 rounded-lg ${className}`}>
    <h3 className={`text-center font-bold text-sm uppercase mb-1 tracking-wider p-1 rounded-sm ${currentThemeStyles.cardTitleBarClasses}`}>{translations[titleKey] || titleKey}</h3>
    <div className="p-1">{children}</div>
  </div>
);

const SkillRow: React.FC<{ skillKey: string; baseValue: string; translations: Translations }> = ({ skillKey, baseValue, translations }) => (
  <div className="flex items-center space-x-1 py-0.5 border-b border-current/10">
    <input type="checkbox" className="form-checkbox h-3.5 w-3.5 rounded-none border-2 border-current" />
    <label className="text-xs flex-grow">{translations[`cthulhu7e.skills.${skillKey}`] || skillKey} <span className="opacity-70">({baseValue})</span></label>
    <input name={`${skillKey}_val`} className="w-10 bg-black/5 dark:bg-white/5 text-center text-xs p-0.5 border-b border-current/50" />
  </div>
);


const Cthulhu7eSheet: React.FC<Cthulhu7eSheetProps> = ({ currentThemeStyles, translations, onGoBack }) => {
  
  const skill_col1 = ['anthropology', 'archaeology', 'throwing', 'art', 'martialArts', 'astronomy', 'bargain', 'biology', 'ride', 'locksmith', 'accounting', 'creditRating', 'law', 'driveAuto', 'disguise', 'climb', 'spotHidden', 'listen', 'dodge', 'pharmacy', 'physics', 'photography', 'stealth', 'geology', 'history'];
  const skill_col2 = ['naturalHistory', 'fastTalk', 'nativeTongue', 'find', 'medicine', 'cthulhuMythos', 'swim', 'navigate', 'conceal', 'occultism', 'craft', 'heavyMachinery', 'otherLanguage', 'persuade', 'libraryUse', 'pilot', 'firstAid', 'psychoanalysis', 'psychology'];
  const skill_col3 = ['jump', 'chemistry', 'track', 'electricalRepair', 'mechanicalRepair'];
  const firearms = ['shotgun', 'machineGun', 'handgun', 'rifle', 'submachineGun'];
  const sectionClasses = `${currentThemeStyles.dashboardSectionClasses} !p-3 !bg-opacity-40 rounded-lg`;

  return (
    <div className="p-2 sm:p-4 max-w-7xl mx-auto font-serif">
      <header className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Call of Cthulhu 7e</h1>
        <button onClick={onGoBack} className={`${currentThemeStyles.secondaryButtonClasses} flex items-center`}>
          <MaterialArrowBackIcon className="w-4 h-4 mr-2"/>
          {translations['rpgSystem.backToSystemSelection'] || "Back to System Selection"}
        </button>
      </header>

      {/* Sheet Body */}
      <div className="space-y-2">
        {/* Top Section: Info & Characteristics */}
        <div className="grid grid-cols-1 md:grid-cols-[1fr,2fr] gap-2">
          {/* Left Block: Basic Info */}
          <div className={`${sectionClasses} space-y-1`}>
            <LabeledInput name="investigatorName" labelKey="cthulhu7e.investigatorName" translations={translations} />
            <LabeledInput name="occupation" labelKey="cthulhu7e.occupation" translations={translations} />
            <LabeledInput name="academicBackground" labelKey="cthulhu7e.academicBackground" translations={translations} />
            <LabeledInput name="birthplace" labelKey="cthulhu7e.birthplace" translations={translations} />
            <LabeledInput name="mentalDisorders" labelKey="cthulhu7e.mentalDisorders" translations={translations} />
            <div className="flex gap-2">
              <LabeledInput name="sex" labelKey="cthulhu7e.sex" translations={translations} />
              <LabeledInput name="age" labelKey="cthulhu7e.age" translations={translations} />
            </div>
          </div>
          {/* Right Block: Characteristics & Points */}
          <div className="space-y-2">
            <Section titleKey="cthulhu7e.characteristicsAndRolls" translations={translations} className="!p-1" currentThemeStyles={currentThemeStyles}>
                <div className="grid grid-cols-4 gap-x-2 gap-y-1 text-xs">
                    {['FOR','DES','INT','Idea','CON','APA','POD','Luck','SIZ','SAN','EDU','Know'].map(stat => (
                        <div key={stat} className="flex items-center space-x-1 border border-current/50 p-0.5 rounded-sm">
                            <label className="font-bold w-8">{stat}</label>
                            <input className="w-full bg-black/5 dark:bg-white/5 text-center rounded-sm"/>
                        </div>
                    ))}
                </div>
                 <div className="grid grid-cols-2 gap-x-2 text-xs mt-1">
                    <div className="flex items-center space-x-1 border border-current/50 p-0.5 rounded-sm"><label className="font-bold">{translations['cthulhu7e.mythos'] || '99-Mitos de Cthulhu'}</label><input className="w-full bg-black/5 dark:bg-white/5 text-center rounded-sm"/></div>
                    <div className="flex items-center space-x-1 border border-current/50 p-0.5 rounded-sm"><label className="font-bold">{translations['cthulhu7e.damageBonus'] || 'Bônus no dano'}</label><input className="w-full bg-black/5 dark:bg-white/5 text-center rounded-sm"/></div>
                 </div>
            </Section>
            <div className="grid grid-cols-3 gap-2">
              <Section titleKey="cthulhu7e.sanityPoints" translations={translations} className="!p-1" currentThemeStyles={currentThemeStyles}><textarea className="w-full h-20 text-xs bg-black/5 dark:bg-white/5 rounded-sm"/></Section>
              <Section titleKey="cthulhu7e.magicPoints" translations={translations} className="!p-1" currentThemeStyles={currentThemeStyles}><textarea className="w-full h-20 text-xs bg-black/5 dark:bg-white/5 rounded-sm"/></Section>
              <Section titleKey="cthulhu7e.hitPoints" translations={translations} className="!p-1" currentThemeStyles={currentThemeStyles}><textarea className="w-full h-20 text-xs bg-black/5 dark:bg-white/5 rounded-sm"/></Section>
            </div>
          </div>
        </div>

        {/* Skills Section */}
        <Section titleKey="cthulhu7e.investigatorSkills" translations={translations} currentThemeStyles={currentThemeStyles}>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4">
                <div className="space-y-1">{skill_col1.map(key => <SkillRow key={key} skillKey={key} baseValue={translations[`cthulhu7e.skills.${key}.base`]} translations={translations}/>)}</div>
                <div className="space-y-1">{skill_col2.map(key => <SkillRow key={key} skillKey={key} baseValue={translations[`cthulhu7e.skills.${key}.base`]} translations={translations}/>)}</div>
                <div className="space-y-1">
                    {skill_col3.map(key => <SkillRow key={key} skillKey={key} baseValue={translations[`cthulhu7e.skills.${key}.base`]} translations={translations}/>)}
                    <h4 className="font-bold text-xs mt-2">{translations['cthulhu7e.skills.firearms'] || 'Armas de Fogo'}</h4>
                    {firearms.map(key => <SkillRow key={key} skillKey={key} baseValue={translations[`cthulhu7e.skills.${key}.base`]} translations={translations}/>)}
                </div>
            </div>
        </Section>

        {/* Weapons Section */}
        <Section titleKey="cthulhu7e.weapons" translations={translations} currentThemeStyles={currentThemeStyles}>
             <table className="w-full text-xs text-center border-collapse">
                <thead>
                    <tr className="bg-black/10 dark:bg-white/5"><th className="border border-current/30 p-1">{translations['cthulhu7e.weapons.melee'] || 'golpe'}</th><th className="border border-current/30">%</th><th className="border border-current/30">{translations['cthulhu7e.weapons.damage'] || 'dano'}</th><th className="border border-current/30">{translations['cthulhu7e.weapons.hands'] || 'mãos'}</th><th className="border border-current/30">{translations['cthulhu7e.weapons.range'] || 'alcance'}</th><th>#</th></tr>
                </thead>
                <tbody>
                    {[...Array(5)].map((_, i) => (
                        <tr key={i}><td className="border border-current/30 p-0.5"><input className="w-full bg-transparent"/></td><td className="border border-current/30"><input className="w-full bg-transparent text-center"/></td><td className="border border-current/30"><input className="w-full bg-transparent text-center"/></td><td className="border border-current/30"><input className="w-full bg-transparent text-center"/></td><td className="border border-current/30"><input className="w-full bg-transparent text-center"/></td><td className="border border-current/30"><input className="w-full bg-transparent text-center"/></td></tr>
                    ))}
                </tbody>
             </table>
              <table className="w-full text-xs text-center border-collapse mt-2">
                <thead>
                    <tr className="bg-black/10 dark:bg-white/5"><th className="border border-current/30 p-1">{translations['cthulhu7e.weapons.firearm'] || 'arma de fogo'}</th><th className="border border-current/30">%</th><th className="border border-current/30">{translations['cthulhu7e.weapons.damage'] || 'dano'}</th><th className="border border-current/30">{translations['cthulhu7e.weapons.failure'] || 'falha'}</th><th className="border border-current/30">{translations['cthulhu7e.weapons.range'] || 'alc.'}</th><th className="border border-current/30">#</th><th className="border border-current/30">{translations['cthulhu7e.weapons.shots'] || 'tiros'}</th><th>{translations['cthulhu7e.weapons.hp'] || 'pv'}</th></tr>
                </thead>
                <tbody>
                    {[...Array(5)].map((_, i) => (
                        <tr key={i}><td className="border border-current/30 p-0.5"><input className="w-full bg-transparent"/></td><td className="border border-current/30"><input className="w-full bg-transparent text-center"/></td><td className="border border-current/30"><input className="w-full bg-transparent text-center"/></td><td className="border border-current/30"><input className="w-full bg-transparent text-center"/></td><td className="border border-current/30"><input className="w-full bg-transparent text-center"/></td><td className="border border-current/30"><input className="w-full bg-transparent text-center"/></td><td className="border border-current/30"><input className="w-full bg-transparent text-center"/></td><td className="border border-current/30"><input className="w-full bg-transparent text-center"/></td></tr>
                    ))}
                </tbody>
             </table>
        </Section>
        
        <h2 className="text-xl font-bold text-center my-4 uppercase tracking-widest">-- Histórico & Posses --</h2>

        <div className="space-y-2">
            <Section titleKey="cthulhu7e.personalDetails" translations={translations} currentThemeStyles={currentThemeStyles}>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div className="space-y-1"><LabeledInput name="p2_investigatorName" labelKey="cthulhu7e.investigatorName" translations={translations}/><LabeledInput name="residence" labelKey="cthulhu7e.residence" translations={translations}/><LabeledInput name="personalDescription" labelKey="cthulhu7e.personalDescription" translations={translations}/><LabeledInput name="familyAndFriends" labelKey="cthulhu7e.familyAndFriends" translations={translations}/></div>
                     <div className="space-y-1"><LabeledInput name="episodesOfInsanity" labelKey="cthulhu7e.episodesOfInsanity" translations={translations}/><LabeledInput name="injuries" labelKey="cthulhu7e.injuries" translations={translations}/><LabeledInput name="scarsAndMarks" labelKey="cthulhu7e.scarsAndMarks" translations={translations}/></div>
                 </div>
            </Section>
            <Section titleKey="cthulhu7e.characterHistory" translations={translations} currentThemeStyles={currentThemeStyles}><textarea className="w-full h-24 bg-black/5 dark:bg-white/5 p-1 text-sm rounded-sm"/></Section>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <Section titleKey="cthulhu7e.incomeAndFinances" translations={translations} className="space-y-1" currentThemeStyles={currentThemeStyles}><LabeledInput name="income" labelKey="cthulhu7e.income" translations={translations}/><LabeledInput name="cashOnHand" labelKey="cthulhu7e.cashOnHand" translations={translations}/><LabeledInput name="savings" labelKey="cthulhu7e.savings" translations={translations}/><LabeledInput name="possessions" labelKey="cthulhu7e.possessions" translations={translations}/><LabeledInput name="realEstate" labelKey="cthulhu7e.realEstate" translations={translations}/></Section>
                <Section titleKey="cthulhu7e.gearAndPossessions" translations={translations} currentThemeStyles={currentThemeStyles}><textarea className="w-full h-40 bg-black/5 dark:bg-white/5 p-1 text-sm rounded-sm"/></Section>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <Section titleKey="cthulhu7e.mythosTomesRead" translations={translations} currentThemeStyles={currentThemeStyles}><textarea className="w-full h-24 bg-black/5 dark:bg-white/5 p-1 text-sm rounded-sm"/></Section>
                <Section titleKey="cthulhu7e.artifactsAndSpells" translations={translations} currentThemeStyles={currentThemeStyles}><textarea className="w-full h-24 bg-black/5 dark:bg-white/5 p-1 text-sm rounded-sm"/></Section>
            </div>
        </div>


      </div>
    </div>
  );
};

export default Cthulhu7eSheet;