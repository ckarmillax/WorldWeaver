// rpg_system/sheets/wfrp/WfrpSheet.tsx
import React from 'react';
import { ThemeModeStyles } from '../../../themes/defaultTheme';
import { Translations } from '../../../types';
import { MaterialArrowBackIcon } from '../../../components/shared/MaterialIcons';

interface WfrpSheetProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  activeUserId: number | null;
  onGoBack: () => void;
}

// Helper Components
const Section: React.FC<{ titleKey: string; children: React.ReactNode; translations: Translations; className?: string, currentThemeStyles: ThemeModeStyles }> = ({ titleKey, children, translations, className = '', currentThemeStyles }) => {
    const sectionTitleClasses = `text-center font-bold text-sm uppercase mb-2 pb-1 border-b ${currentThemeStyles.cardTitleBarClasses.match(/border-(.+)/)?.[0] || 'border-gray-500'}`;
    return (
      <div className={`${currentThemeStyles.dashboardSectionClasses} !p-3 !bg-opacity-40 rounded-lg ${className}`}>
        <h3 className={`${sectionTitleClasses}`}>{translations[titleKey] || titleKey}</h3>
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

const AttrRow: React.FC<{ attrs: string[]; translations: Translations; }> = ({ attrs, translations }) => (
    <div className="grid grid-cols-10 text-center text-xs font-bold border-y-2 border-current/50 py-1">
        {attrs.map(attr => <span key={attr}>{translations[`wfrp.attr.${attr.toLowerCase()}`] || attr}</span>)}
    </div>
);

const SkillRow: React.FC<{ nameKey: string; attrKey: string; translations: Translations; }> = ({ nameKey, attrKey, translations }) => (
    <div className="grid grid-cols-[1fr,auto,auto,auto] gap-1 items-center py-0.5 border-b border-current/10">
        <label className="text-xs">{translations[nameKey] || nameKey} ({translations[attrKey] || attrKey})</label>
        <input name={`${nameKey}_avan`} className="w-6 h-5 text-center bg-black/5 dark:bg-white/5 text-xs" />
        <input name={`${nameKey}_hab`} className="w-6 h-5 text-center bg-black/5 dark:bg-white/5 text-xs" />
        <input name={`${nameKey}_total`} className="w-8 h-5 text-center bg-black/5 dark:bg-white/5 font-bold text-xs" />
    </div>
);


const WfrpSheet: React.FC<WfrpSheetProps> = ({ currentThemeStyles, translations, onGoBack }) => {

    const basicSkills = ['aguante', 'arte', 'atletismo', 'carismaAnimal', 'consumirAlcohol', 'cotilleo', 'encanto', 'escalar', 'esquivar', 'evaluar', 'frialdad', 'intimidar', 'intuicion', 'jugar', 'liderazgo', 'mandar', 'negociar', 'orientacion', 'percepcion', 'regatear', 'remar', 'sobornar', 'supervivencia'];
    const groupSkills = ['nombreDelGrupo', 'cortoPlazo', 'largoPlazo', 'miembros'];

    return (
        <div className="p-2 sm:p-4 max-w-5xl mx-auto font-serif">
             <header className="flex justify-between items-center mb-4">
                <h1 className="text-2xl font-bold">Warhammer Fantasy Roleplay</h1>
                <button onClick={onGoBack} className={`${currentThemeStyles.secondaryButtonClasses} flex items-center`}>
                    <MaterialArrowBackIcon className="w-4 h-4 mr-2"/>
                    {translations['wfrp.backToSystemSelection'] || "Back"}
                </button>
            </header>
            <div className="space-y-2">
                <div className={`${currentThemeStyles.dashboardSectionClasses} !p-2 !bg-opacity-40 rounded-lg grid grid-cols-2 md:grid-cols-4 gap-2 text-xs`}>
                    <LabeledInput name="nombre" labelKey="wfrp.nombre" translations={translations} />
                    <LabeledInput name="especie" labelKey="wfrp.especie" translations={translations} />
                    <LabeledInput name="clase" labelKey="wfrp.clase" translations={translations} />
                    <LabeledInput name="estatus" labelKey="wfrp.estatus" translations={translations} />
                    <LabeledInput name="carrera" labelKey="wfrp.itinerarioDeCarrera" translations={translations} />
                    <LabeledInput name="nivelCarrera" labelKey="wfrp.nivelDeCarrera" translations={translations} />
                    <LabeledInput name="ojos" labelKey="wfrp.ojos" translations={translations} />
                    <LabeledInput name="cabello" labelKey="wfrp.cabello" translations={translations} />
                    <LabeledInput name="edad" labelKey="wfrp.edad" translations={translations} />
                    <LabeledInput name="altura" labelKey="wfrp.altura" translations={translations} />
                </div>

                <div className={`${currentThemeStyles.dashboardSectionClasses} !p-2 !bg-opacity-40 rounded-lg`}>
                    <h3 className="text-center font-bold text-sm uppercase">{translations['wfrp.caracteristicas'] || 'Características'}</h3>
                    <AttrRow attrs={['HA', 'HP', 'F', 'R', 'I', 'Ag', 'Des', 'Int', 'V', 'Em']} translations={translations} />
                    <div className="grid grid-cols-10 text-center"><input className="h-6 bg-transparent border-x border-current/20"/><input className="h-6 bg-transparent border-r border-current/20"/><input className="h-6 bg-transparent border-r border-current/20"/><input className="h-6 bg-transparent border-r border-current/20"/><input className="h-6 bg-transparent border-r border-current/20"/><input className="h-6 bg-transparent border-r border-current/20"/><input className="h-6 bg-transparent border-r border-current/20"/><input className="h-6 bg-transparent border-r border-current/20"/><input className="h-6 bg-transparent border-r border-current/20"/><input className="h-6 bg-transparent border-r border-current/20"/></div>
                    <AttrRow attrs={['HA', 'HP', 'F', 'R', 'I', 'Ag', 'Des', 'Int', 'V', 'Em']} translations={translations} />
                    <div className="grid grid-cols-10 text-center"><input className="h-6 bg-transparent border-x border-current/20"/><input className="h-6 bg-transparent border-r border-current/20"/><input className="h-6 bg-transparent border-r border-current/20"/><input className="h-6 bg-transparent border-r border-current/20"/><input className="h-6 bg-transparent border-r border-current/20"/><input className="h-6 bg-transparent border-r border-current/20"/><input className="h-6 bg-transparent border-r border-current/20"/><input className="h-6 bg-transparent border-r border-current/20"/><input className="h-6 bg-transparent border-r border-current/20"/><input className="h-6 bg-transparent border-r border-current/20"/></div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                    <Section titleKey="wfrp.habilidadesBasicas" translations={translations} currentThemeStyles={currentThemeStyles}>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                            <div>{basicSkills.slice(0, 12).map(key => <SkillRow key={key} nameKey={`wfrp.skill.${key}`} attrKey="-" translations={translations}/>)}</div>
                            <div>{basicSkills.slice(12).map(key => <SkillRow key={key} nameKey={`wfrp.skill.${key}`} attrKey="-" translations={translations}/>)}</div>
                        </div>
                    </Section>

                     <div className="space-y-2">
                        <Section titleKey="wfrp.habilidadesAvanzadas" translations={translations} currentThemeStyles={currentThemeStyles}>
                            {[...Array(8)].map((_, i) => <SkillRow key={i} nameKey=" " attrKey="-" translations={translations} />)}
                        </Section>
                        <Section titleKey="wfrp.resiliencia" translations={translations} currentThemeStyles={currentThemeStyles}>
                           {['destino','resiliencia','resolucion','motivacion'].map(key => <LabeledInput key={key} name={key} labelKey={`wfrp.${key}`} translations={translations} />)}
                        </Section>
                         <Section titleKey="wfrp.experiencia" translations={translations} currentThemeStyles={currentThemeStyles}>
                           {['actual','gastada','total'].map(key => <LabeledInput key={key} name={key} labelKey={`wfrp.${key}`} translations={translations} />)}
                        </Section>
                     </div>

                     <div className="space-y-2">
                        <Section titleKey="wfrp.talentos" translations={translations} currentThemeStyles={currentThemeStyles}>
                            <textarea className="w-full h-24 bg-transparent text-xs p-1"></textarea>
                        </Section>
                         <Section titleKey="wfrp.ambiciones" translations={translations} currentThemeStyles={currentThemeStyles}>
                            <textarea className="w-full h-16 bg-transparent text-xs p-1"></textarea>
                        </Section>
                         <Section titleKey="wfrp.grupo" translations={translations} currentThemeStyles={currentThemeStyles}>
                             {groupSkills.map(key => <LabeledInput key={key} name={key} labelKey={`wfrp.grupo.${key}`} translations={translations} />)}
                        </Section>
                     </div>
                </div>
            </div>
        </div>
    );
};

export default WfrpSheet;
