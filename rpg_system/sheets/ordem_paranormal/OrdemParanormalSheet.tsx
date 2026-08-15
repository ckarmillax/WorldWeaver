// rpg_system/sheets/ordem_paranormal/OrdemParanormalSheet.tsx
import React from 'react';
import { ThemeModeStyles } from '../../../themes/defaultTheme';
import { Translations } from '../../../types';
import { MaterialArrowBackIcon } from '../../../components/shared/MaterialIcons';

interface OrdemParanormalSheetProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  activeUserId: number | null;
  onGoBack: () => void;
}

// Helper Components with D&D 5e styling
const Section: React.FC<{ titleKey: string; children: React.ReactNode; translations: Translations; className?: string, currentThemeStyles: ThemeModeStyles }> = ({ titleKey, children, translations, className = '', currentThemeStyles }) => {
    const title = translations[titleKey] || titleKey;
    const sectionTitleClasses = `text-center font-bold text-sm uppercase mb-2 pb-1 border-b ${currentThemeStyles.cardTitleBarClasses.match(/border-(.+)/)?.[0] || 'border-gray-500'}`;
    return (
        <div className={`${currentThemeStyles.dashboardSectionClasses} !p-3 !bg-opacity-40 rounded-lg ${className}`}>
            {title && <h3 className={sectionTitleClasses}>{title}</h3>}
            <div className="space-y-1">{children}</div>
        </div>
    );
};

const LabeledInput: React.FC<{ name: string; labelKey: string; translations: Translations; className?: string; type?: string }> = ({ name, labelKey, translations, className, type = "text" }) => {
    const labelClasses = "text-xs font-bold uppercase tracking-wider opacity-80";
    const inputClasses = `w-full bg-transparent border-b-2 border-current/30 focus:outline-none focus:border-current/80 p-1 text-sm`;
    return (
        <div className={`flex flex-col flex-grow ${className}`}>
            <label className={labelClasses}>{translations[labelKey] || labelKey}</label>
            <input name={name} type={type} className={inputClasses} />
        </div>
    );
};


const AttributeBox: React.FC<{ name: string; label: string; currentThemeStyles: ThemeModeStyles }> = ({ name, label, currentThemeStyles }) => {
    const statBoxClasses = `${currentThemeStyles.dashboardSectionClasses} !p-3 !bg-opacity-20 flex flex-col items-center w-full sm:w-24 h-28 justify-between rounded-lg`;
    const smallInputClasses = "w-16 text-center text-3xl font-bold bg-transparent focus:outline-none p-1";
    const labelClasses = "text-xs font-bold uppercase tracking-wider opacity-80";

    return (
        <div className={statBoxClasses}>
            <label className={labelClasses}>{label}</label>
            <input name={name} defaultValue="0" type="number" className={smallInputClasses} />
            <div className="h-10"></div> {/* Spacer to mimic D&D sheet structure */}
        </div>
    );
};

const VitalBox: React.FC<{ name: string; labelKey: string; translations: Translations; className?: string; }> = ({ name, labelKey, translations, className }) => (
    <div className={`flex flex-col items-center p-2 text-center h-full ${className}`}>
        <input name={name} className="w-full text-4xl text-center font-bold bg-transparent p-1"/>
        <label className="text-xs font-bold uppercase opacity-80 mt-1">{translations[labelKey] || labelKey}</label>
    </div>
);


const SkillRow: React.FC<{ name: string; labelKey: string; attr: string; translations: Translations; }> = ({ name, labelKey, attr, translations }) => (
    <div className="grid grid-cols-[1fr,auto,auto,auto,auto] gap-2 items-center py-1 border-b border-current/10">
        <label className="text-sm text-left truncate">{translations[labelKey] || name} <span className="text-xs opacity-60">({attr})</span></label>
        <input name={`${name}_bonus`} placeholder="+0" className="w-8 h-8 text-center bg-transparent border-2 rounded-md font-bold"/>
        <span className="text-center">=</span>
        <input name={`${name}_treino`} type="checkbox" className="form-checkbox h-4 w-4 rounded-full border-2 border-current text-current place-self-center focus:ring-current/50" title={translations['ordem.treino'] || 'Treino'}/>
        <input name={`${name}_outros`} placeholder="0" className="w-8 h-6 text-center bg-black/5 dark:bg-white/5 rounded-sm" title={translations['ordem.outros'] || 'Outros'}/>
    </div>
);

const OrdemParanormalSheet: React.FC<OrdemParanormalSheetProps> = ({ currentThemeStyles, translations, onGoBack }) => {

    const skills = [
        { key: 'acrobacia', attr: 'AGI' }, { key: 'adestramento', attr: 'PRE' }, { key: 'artes', attr: 'PRE' },
        { key: 'atletismo', attr: 'FOR' }, { key: 'atualidades', attr: 'INT' }, { key: 'ciencias', attr: 'INT' },
        { key: 'crime', attr: 'AGI' }, { key: 'diplomacia', attr: 'PRE' }, { key: 'enganacao', attr: 'PRE' },
        { key: 'fortitude', attr: 'VIG' }, { key: 'furtividade', attr: 'AGI' }, { key: 'iniciativa', attr: 'AGI' },
        { key: 'intimidacao', attr: 'PRE' }, { key: 'intuicao', attr: 'PRE' }, { key: 'investigacao', attr: 'INT' },
        { key: 'luta', attr: 'FOR' }, { key: 'medicina', attr: 'INT' }, { key: 'ocultismo', attr: 'INT' },
        { key: 'percepcao', attr: 'PRE' }, { key: 'pilotagem', attr: 'AGI' }, { key: 'pontaria', attr: 'AGI' },
        { key: 'profissao', attr: 'INT' }, { key: 'reflexos', attr: 'AGI' }, { key: 'religiao', attr: 'PRE' },
        { key: 'sobrevivencia', attr: 'INT' }, { key: 'tatica', attr: 'INT' }, { key: 'tecnologia', attr: 'INT' },
        { key: 'vontade', attr: 'PRE' }
    ];

    const decoratedTextareaClasses = `w-full h-full bg-black/5 dark:bg-white/5 rounded-md p-2 focus:outline-none focus:ring-2 ${currentThemeStyles.primaryButtonClasses.match(/focus:ring-(.+?)(?:\s|$|\[)/)?.[0] || 'focus:ring-indigo-500'} text-sm`;

    return (
        <div className="p-2 sm:p-4 max-w-7xl mx-auto font-sans">
             <header className="flex justify-between items-center mb-4">
                <h1 className="text-2xl font-bold">{translations['rpgSystem.ordemParanormal'] || 'Ordem Paranormal'}</h1>
                <button onClick={onGoBack} className={`${currentThemeStyles.secondaryButtonClasses} flex items-center`}>
                    <MaterialArrowBackIcon className="w-4 h-4 mr-2"/>
                    {translations['rpgSystem.backToSystemSelection'] || "Back to System Selection"}
                </button>
            </header>

            <div className={`${currentThemeStyles.dashboardSectionClasses} !p-3 !bg-opacity-40 rounded-lg mb-4`}>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-3">
                    <LabeledInput name="personagem" labelKey="ordem.personagem" translations={translations} className="font-bold text-lg"/>
                    <div className="md:col-span-2 grid grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-2">
                        <LabeledInput name="jogador" labelKey="ordem.jogador" translations={translations}/>
                        <LabeledInput name="origem" labelKey="ordem.origem" translations={translations}/>
                        <LabeledInput name="classeTrilha" labelKey="ordem.classeTrilha" translations={translations}/>
                        <LabeledInput name="idade" labelKey="ordem.idade" translations={translations}/>
                        <LabeledInput name="nexLimite" labelKey="ordem.nexLimite" translations={translations}/>
                        <LabeledInput name="deslocamento" labelKey="ordem.deslocamento" translations={translations}/>
                         <LabeledInput name="afinidade" labelKey="ordem.afinidade" translations={translations} className="col-span-2 lg:col-span-3"/>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Left Column */}
                <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-2">
                        {['for', 'agi', 'vig', 'int', 'pre'].map(attr => (
                            <AttributeBox key={attr} name={attr} label={translations[`ordem.${attr}`] || attr.toUpperCase()} currentThemeStyles={currentThemeStyles} />
                        ))}
                    </div>
                    <Section titleKey="ordem.pericias" translations={translations} currentThemeStyles={currentThemeStyles}>
                        <div className="grid grid-cols-[auto,1fr,auto,auto,auto,auto] gap-2 items-center font-bold text-[10px] mb-1">
                            <span></span>
                            <span className="text-left">{translations['ordem.pericia'] || 'Perícia'}</span>
                            <span>{translations['ordem.bonus'] || 'Bônus'}</span>
                            <span className="text-center">=</span>
                            <span className="text-center" title={translations['ordem.treino'] || 'Treino'}>T</span>
                            <span className="text-center" title={translations['ordem.outros'] || 'Outros'}>O</span>
                        </div>
                         <div className="space-y-1">
                            {skills.map(skill => <SkillRow key={skill.key} name={skill.key} labelKey={`ordem.${skill.key}`} attr={skill.attr} translations={translations} />)}
                         </div>
                    </Section>
                </div>
                {/* Middle Column */}
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                         <Section titleKey="" translations={translations} className="flex justify-center items-center" currentThemeStyles={currentThemeStyles}>
                             <VitalBox name="defesa" labelKey="ordem.defesa" translations={translations} />
                        </Section>
                         <Section titleKey="" translations={translations} className="flex justify-center items-center" currentThemeStyles={currentThemeStyles}>
                              <VitalBox name="pv" labelKey="ordem.pontosDeVida" translations={translations} />
                        </Section>
                    </div>
                     <div className="grid grid-cols-2 gap-4">
                         <Section titleKey="" translations={translations} className="flex justify-center items-center" currentThemeStyles={currentThemeStyles}>
                             <VitalBox name="pe" labelKey="ordem.pontosDeEsforco" translations={translations} />
                        </Section>
                         <Section titleKey="" translations={translations} className="flex justify-center items-center" currentThemeStyles={currentThemeStyles}>
                             <VitalBox name="san" labelKey="ordem.pontosDeSanidade" translations={translations} />
                        </Section>
                    </div>
                    <Section titleKey="ordem.ataques" translations={translations} currentThemeStyles={currentThemeStyles}>
                        <table className="w-full text-xs text-center">
                            <thead><tr className="border-b-2 border-current/30"><th className="p-1">{translations['ordem.ataque.ataque']}</th><th className="p-1">{translations['ordem.ataque.teste']}</th><th className="p-1">{translations['ordem.ataque.dano']}</th><th className="p-1">{translations['ordem.ataque.critico']}</th><th className="p-1">{translations['ordem.ataque.tipo']}</th><th className="p-1">{translations['ordem.ataque.alcance']}</th></tr></thead>
                            <tbody>{[...Array(5)].map((_, i) => (<tr key={i}>{Array.from({length:6}).map((_,j) => <td className="p-0.5"><input className="w-full bg-transparent border-b border-current/20 text-center"/></td>)}</tr>))}</tbody>
                        </table>
                    </Section>
                     <Section titleKey="ordem.proficiencias" translations={translations} className="flex-grow min-h-[150px]" currentThemeStyles={currentThemeStyles}>
                        <textarea name="proficiencias" className={decoratedTextareaClasses} />
                    </Section>
                </div>
                {/* Right Column */}
                <div className="space-y-4">
                     <Section titleKey="ordem.habilidadesPoderes" translations={translations} className="flex-grow h-64" currentThemeStyles={currentThemeStyles}>
                        <textarea name="habilidades" className={decoratedTextareaClasses} />
                    </Section>
                     <Section titleKey="ordem.inventario" translations={translations} className="flex-grow h-64" currentThemeStyles={currentThemeStyles}>
                        <div className="grid grid-cols-3 gap-2 mb-2 text-xs">
                             <LabeledInput name="patente" labelKey="ordem.patente" translations={translations} />
                             <LabeledInput name="limiteItens" labelKey="ordem.limiteItens" translations={translations} />
                             <LabeledInput name="cargaMax" labelKey="ordem.cargaMax" translations={translations} />
                        </div>
                        <textarea name="inventario" className={decoratedTextareaClasses + " h-48"} />
                    </Section>
                     <Section titleKey="ordem.anotacoes" translations={translations} className="flex-grow h-40" currentThemeStyles={currentThemeStyles}>
                        <textarea name="anotacoes" className={decoratedTextareaClasses} />
                    </Section>
                </div>
            </div>
        </div>
    );
};

export default OrdemParanormalSheet;