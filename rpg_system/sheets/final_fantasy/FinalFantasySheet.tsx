// rpg_system/sheets/final_fantasy/FinalFantasySheet.tsx
import React, { useState } from 'react';
import { ThemeModeStyles } from '../../../themes/defaultTheme';
import { Translations } from '../../../types';
import { MaterialArrowBackIcon } from '../../../components/shared/MaterialIcons';

interface FinalFantasySheetProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  activeUserId: number | null;
  onGoBack: () => void;
}

const LabeledInput: React.FC<{ name: string; labelKey: string; translations: Translations; className?: string; type?: string }> = ({ name, labelKey, translations, className, type = "text" }) => (
  <div className={`flex flex-col flex-grow ${className}`}>
    <label className="text-[10px] font-bold uppercase opacity-80">{translations[labelKey] || labelKey}</label>
    <input name={name} type={type} className="w-full bg-transparent border-b-2 border-current/30 p-1 text-sm focus:outline-none focus:border-current/80" />
  </div>
);

const Section: React.FC<{ titleKey: string; children: React.ReactNode; translations: Translations, className?: string; titleClassName?: string, currentThemeStyles: ThemeModeStyles }> = ({ titleKey, children, translations, className, titleClassName, currentThemeStyles }) => {
  const title = translations[titleKey] || titleKey.split('.').pop()?.replace(/([A-Z])/g, ' $1').trim();
  const sectionTitleClasses = `text-center font-bold text-sm uppercase mb-2 p-1 rounded-sm ${currentThemeStyles.cardTitleBarClasses.replace('justify-between', 'justify-center')}`;
  return (
    <div className={`${currentThemeStyles.dashboardSectionClasses} !p-3 !bg-opacity-40 rounded-lg ${className}`}>
      <h3 className={`${sectionTitleClasses} ${titleClassName}`}>{title}</h3>
      <div className="space-y-1">{children}</div>
    </div>
  );
};


const AttributeRow: React.FC<{ attrKey: string; translations: Translations; currentThemeStyles: ThemeModeStyles }> = ({ attrKey, translations, currentThemeStyles }) => (
  <div className={`grid grid-cols-[80px,1fr,1fr,1fr] items-center gap-2 p-1 rounded-md ${currentThemeStyles.dashboardSectionClasses} !bg-opacity-20`}>
    <h4 className={`p-2 text-center font-serif text-lg ${currentThemeStyles.secondaryButtonClasses}`}>{translations[attrKey] || attrKey}</h4>
    <LabeledInput name={`${attrKey}Level`} labelKey="ff4e.level" translations={translations} />
    <LabeledInput name={`${attrKey}Points`} labelKey="ff4e.points" translations={translations} />
    <LabeledInput name={`${attrKey}Xp`} labelKey="ff4e.xp" translations={translations} />
  </div>
);

const SkillInput: React.FC<{ skillKey: string, translations: Translations }> = ({ skillKey, translations }) => (
    <div className="flex items-center justify-between p-1 border-b border-current/20">
        <label className="text-sm font-serif">{translations[skillKey] || skillKey}</label>
        <input name={skillKey} className="w-16 bg-transparent text-center focus:outline-none" />
    </div>
);

const EquipmentSlot: React.FC<{ typeKey: string, translations: Translations }> = ({ typeKey, translations }) => (
    <div className="space-y-1 p-2 bg-black/5 dark:bg-white/5 rounded-md">
        <input name={`${typeKey}Name`} placeholder={translations[typeKey] || typeKey} className="w-full bg-transparent border-b border-current/50 p-0.5 font-bold" />
        <input name={`${typeKey}Effect`} placeholder={translations['ff4e.effect'] || 'Efeito'} className="w-full bg-transparent border-b border-current/50 p-0.5 text-xs" />
    </div>
);


const FinalFantasySheet: React.FC<FinalFantasySheetProps> = ({ currentThemeStyles, translations, onGoBack }) => {
  const skills = {
    terra: ['forca', 'escalada', 'natacao', 'intimidacao', 'tolerancia', 'salto'],
    fogo: ['infiltracao', 'percepcao', 'medicina', 'sobrevivencia', 'tecnologia', 'sabedoria'],
    ar: ['corrida', 'furtividade', 'pilotagem', 'cavalgar', 'ladinagem', 'acrobacia'],
    agua: ['determinacao', 'blefe', 'adAnimais', 'carisma', 'perfomance', 'magia']
  };

  return (
    <div className="p-2 sm:p-4 max-w-7xl mx-auto font-sans text-sm">
      <header className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-serif font-bold">Final Fantasy RPG 4e</h1>
        <button onClick={onGoBack} className={`${currentThemeStyles.secondaryButtonClasses} flex items-center`}>
          <MaterialArrowBackIcon className="w-4 h-4 mr-1"/>
          {translations['rpgSystem.backToSystemSelection'] || "Back to System Selection"}
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left Column */}
        <div className="lg:col-span-1 space-y-4">
          <div className="grid grid-cols-2 gap-x-4">
            <LabeledInput name="playerName" labelKey="ff4e.playerName" translations={translations} />
            <LabeledInput name="characterName" labelKey="ff4e.characterName" translations={translations} />
            <LabeledInput name="mainJob" labelKey="ff4e.mainJob" translations={translations} />
            <LabeledInput name="secondaryJob" labelKey="ff4e.secondaryJob" translations={translations} />
            <LabeledInput name="level" labelKey="ff4e.level" translations={translations} />
            <LabeledInput name="xp" labelKey="ff4e.xp" translations={translations} />
          </div>
          
          <Section titleKey="ff4e.attribute" translations={translations} className="border-none !p-0" currentThemeStyles={currentThemeStyles}>
            <div className="space-y-2">
              <AttributeRow attrKey="ff4e.attributes.terra" translations={translations} currentThemeStyles={currentThemeStyles} />
              <AttributeRow attrKey="ff4e.attributes.ar" translations={translations} currentThemeStyles={currentThemeStyles} />
              <AttributeRow attrKey="ff4e.attributes.fogo" translations={translations} currentThemeStyles={currentThemeStyles} />
              <AttributeRow attrKey="ff4e.attributes.agua" translations={translations} currentThemeStyles={currentThemeStyles} />
            </div>
          </Section>

          <div className="grid grid-cols-2 gap-4">
            <div className={`${currentThemeStyles.dashboardSectionClasses} !bg-opacity-40 p-2 text-center`}>
                <label className="font-bold text-lg">{translations['ff4e.hp'] || 'HP'}</label>
                <input name="hp" className="w-full text-3xl font-bold bg-transparent text-center" />
                <span className="text-xs">{translations['ff4e.max'] || 'Máx.'}</span>
            </div>
             <div className={`${currentThemeStyles.dashboardSectionClasses} !bg-opacity-40 p-2 text-center`}>
                <label className="font-bold text-lg">{translations['ff4e.mp'] || 'MP'}</label>
                <input name="mp" className="w-full text-3xl font-bold bg-transparent text-center" />
                <span className="text-xs">{translations['ff4e.max'] || 'Máx.'}</span>
            </div>
          </div>
        </div>

        {/* Middle Column */}
        <div className="lg:col-span-1 space-y-4">
            <Section titleKey="ff4e.skills" translations={translations} currentThemeStyles={currentThemeStyles}>
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <h4 className={`font-bold font-serif text-center p-1 rounded-sm ${currentThemeStyles.secondaryButtonClasses}`}>{translations['ff4e.attributes.terra'] || 'Terra'}</h4>
                        {skills.terra.map(key => <SkillInput key={key} skillKey={`ff4e.skill.${key}`} translations={translations} />)}
                        <h4 className={`font-bold font-serif text-center p-1 mt-2 rounded-sm ${currentThemeStyles.secondaryButtonClasses}`}>{translations['ff4e.attributes.fogo'] || 'Fogo'}</h4>
                        {skills.fogo.map(key => <SkillInput key={key} skillKey={`ff4e.skill.${key}`} translations={translations} />)}
                    </div>
                     <div className="space-y-2">
                        <h4 className={`font-bold font-serif text-center p-1 rounded-sm ${currentThemeStyles.secondaryButtonClasses}`}>{translations['ff4e.attributes.ar'] || 'Ar'}</h4>
                        {skills.ar.map(key => <SkillInput key={key} skillKey={`ff4e.skill.${key}`} translations={translations} />)}
                        <h4 className={`font-bold font-serif text-center p-1 mt-2 rounded-sm ${currentThemeStyles.secondaryButtonClasses}`}>{translations['ff4e.attributes.agua'] || 'Água'}</h4>
                        {skills.agua.map(key => <SkillInput key={key} skillKey={`ff4e.skill.${key}`} translations={translations} />)}
                    </div>
                </div>
            </Section>
             <Section titleKey="ff4e.peculiarities" translations={translations} currentThemeStyles={currentThemeStyles}>
                <textarea name="peculiarities" rows={4} className="w-full bg-transparent p-1 text-sm border-current/30 border rounded-md focus:outline-none"></textarea>
            </Section>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-1 space-y-4">
          <Section titleKey="ff4e.equipment" translations={translations} className="space-y-3" currentThemeStyles={currentThemeStyles}>
            <EquipmentSlot typeKey="ff4e.weapon" translations={translations} />
            <EquipmentSlot typeKey="ff4e.armor" translations={translations} />
            <EquipmentSlot typeKey="ff4e.accessory" translations={translations} />
            <EquipmentSlot typeKey="ff4e.accessory" translations={translations} />
          </Section>
          <Section titleKey="ff4e.abilities" translations={translations} currentThemeStyles={currentThemeStyles}>
            <textarea name="abilities" rows={8} className="w-full bg-transparent p-1 text-sm border-current/30 border rounded-md focus:outline-none"></textarea>
          </Section>
          <Section titleKey="ff4e.notes" translations={translations} currentThemeStyles={currentThemeStyles}>
            <textarea name="notes" rows={8} className="w-full bg-transparent p-1 text-sm border-current/30 border rounded-md focus:outline-none"></textarea>
          </Section>
        </div>
      </div>
    </div>
  );
};

export default FinalFantasySheet;