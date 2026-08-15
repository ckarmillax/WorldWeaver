// rpg_system/sheets/3dt_victory/ThreeDetVictorySheet.tsx
import React from 'react';
import { ThemeModeStyles } from '../../../themes/defaultTheme';
import { Translations } from '../../../types';
import { MaterialArrowBackIcon } from '../../../components/shared/MaterialIcons';

interface ThreeDetVictorySheetProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  activeUserId: number | null;
  onGoBack: () => void;
}

// Helper Components
const Section: React.FC<{ titleKey: string; children: React.ReactNode; translations: Translations; className?: string, currentThemeStyles: ThemeModeStyles }> = ({ titleKey, children, translations, className = '', currentThemeStyles }) => {
    const sectionTitleClasses = `font-bold text-lg mb-2 pb-1 border-b-2 ${currentThemeStyles.cardTitleBarClasses.match(/border-(.+)/)?.[0] || 'border-gray-500'}`;
    return (
      <div className={`p-3 ${className}`}>
        <h3 className={`${sectionTitleClasses}`}>{translations[titleKey] || titleKey}</h3>
        {children}
      </div>
    );
};

const LabeledInput: React.FC<{ name: string; labelKey: string; translations: Translations; className?: string; type?: string }> = ({ name, labelKey, translations, className, type = "text" }) => (
    <div className={`flex flex-col flex-grow ${className}`}>
        <label className="text-xs font-bold uppercase opacity-80">{translations[labelKey] || labelKey}</label>
        <input name={name} type={type} className="w-full bg-transparent border-b-2 border-current/30 p-1 text-sm focus:outline-none focus:border-current/80" />
    </div>
);

const AttrBox: React.FC<{ attr: string, currentThemeStyles: ThemeModeStyles }> = ({ attr, currentThemeStyles }) => (
    <div className="flex items-center space-x-2">
        <div className={`w-12 h-12 flex items-center justify-center font-bold text-3xl ${currentThemeStyles.secondaryButtonClasses}`}>
            {attr}
        </div>
        <div className={`w-20 h-12 border-2 ${currentThemeStyles.dashboardSectionClasses} !bg-opacity-20`}>
             <input name={`${attr}_value`} className="w-full h-full bg-transparent text-center text-xl" />
        </div>
    </div>
);

const PointBox: React.FC<{ attr: string, currentThemeStyles: ThemeModeStyles }> = ({ attr, currentThemeStyles }) => (
    <div className="flex items-center space-x-2">
        <div className={`w-12 h-12 flex items-center justify-center font-bold text-xl ${currentThemeStyles.secondaryButtonClasses}`}>
            {attr}
        </div>
        <div className="flex-grow h-12 flex space-x-1">
            <div className={`flex-1 border-2 ${currentThemeStyles.dashboardSectionClasses} !bg-opacity-20`}><input name={`${attr}_max`} className="w-full h-full bg-transparent text-center text-lg"/></div>
            <div className={`flex-1 border-2 ${currentThemeStyles.dashboardSectionClasses} !bg-opacity-20`}><input name={`${attr}_current`} className="w-full h-full bg-transparent text-center text-lg"/></div>
        </div>
    </div>
);

const SkillCheckbox: React.FC<{ skillKey: string, translations: Translations }> = ({ skillKey, translations }) => (
  <label className="flex items-center space-x-2 text-sm">
    <input type="radio" name="pericias" value={skillKey} className="form-radio h-4 w-4 text-current" />
    <span>{translations[`3dt.skill.${skillKey}`] || skillKey}</span>
  </label>
);


const ThreeDetVictorySheet: React.FC<ThreeDetVictorySheetProps> = ({ currentThemeStyles, translations, onGoBack }) => {

    const skills_col1 = ['animais', 'arte', 'esporte', 'influencia', 'luta', 'manha'];
    const skills_col2 = ['maquinas', 'medicina', 'mistica', 'percepcao', 'saber', 'sobrevivencia'];

    return (
        <div className="p-2 sm:p-4 max-w-4xl mx-auto font-sans">
             <header className="flex justify-between items-center mb-4">
                <h1 className="text-2xl font-bold">3D&T Victory</h1>
                <button onClick={onGoBack} className={`${currentThemeStyles.secondaryButtonClasses} flex items-center`}>
                    <MaterialArrowBackIcon className="w-4 h-4 mr-2"/>
                    {translations['3dt.backToSystemSelection'] || "Back"}
                </button>
            </header>

            <div className={`${currentThemeStyles.dashboardSectionClasses} !p-4 !bg-opacity-40 rounded-lg`}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Left Side */}
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <LabeledInput name="nome" labelKey="3dt.nome" translations={translations} />
                            <LabeledInput name="arquetipo" labelKey="3dt.arquetipo" translations={translations} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-3">
                                <AttrBox attr="P" currentThemeStyles={currentThemeStyles} />
                                <AttrBox attr="H" currentThemeStyles={currentThemeStyles} />
                                <AttrBox attr="R" currentThemeStyles={currentThemeStyles} />
                            </div>
                            <div className="space-y-3">
                                <PointBox attr="PA" currentThemeStyles={currentThemeStyles} />
                                <PointBox attr="PM" currentThemeStyles={currentThemeStyles} />
                                <PointBox attr="PV" currentThemeStyles={currentThemeStyles} />
                            </div>
                        </div>
                        <Section titleKey="3dt.vantagens" translations={translations} currentThemeStyles={currentThemeStyles}>
                            <textarea name="vantagens" rows={8} className="w-full bg-transparent p-1 text-sm"></textarea>
                        </Section>
                         <Section titleKey="3dt.desvantagens" translations={translations} currentThemeStyles={currentThemeStyles}>
                            <textarea name="desvantagens" rows={8} className="w-full bg-transparent p-1 text-sm"></textarea>
                        </Section>
                    </div>

                    {/* Right Side */}
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                             <LabeledInput name="pontos" labelKey="3dt.pontos" translations={translations} />
                             <LabeledInput name="xp" labelKey="3dt.xp" translations={translations} />
                             <LabeledInput name="conceito" labelKey="3dt.conceito" translations={translations} />
                             <LabeledInput name="escala" labelKey="3dt.escala" translations={translations} />
                        </div>
                        <Section titleKey="3dt.pericias" translations={translations} currentThemeStyles={currentThemeStyles}>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-2">{skills_col1.map(s => <SkillCheckbox key={s} skillKey={s} translations={translations} />)}</div>
                                <div className="space-y-2">{skills_col2.map(s => <SkillCheckbox key={s} skillKey={s} translations={translations} />)}</div>
                            </div>
                        </Section>
                         <Section titleKey="3dt.tecnicas" translations={translations} currentThemeStyles={currentThemeStyles}>
                            <textarea name="tecnicas" rows={10} className="w-full bg-transparent p-1 text-sm"></textarea>
                        </Section>
                        <Section titleKey="3dt.inventario" translations={translations} currentThemeStyles={currentThemeStyles}>
                            <textarea name="inventario" rows={10} className="w-full bg-transparent p-1 text-sm"></textarea>
                        </Section>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ThreeDetVictorySheet;
