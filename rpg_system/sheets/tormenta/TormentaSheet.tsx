// rpg_system/sheets/tormenta/TormentaSheet.tsx
import React from 'react';
import { ThemeModeStyles } from '../../../themes/defaultTheme';
import { Translations } from '../../../types';
import { MaterialArrowBackIcon } from '../../../components/shared/MaterialIcons';

interface TormentaSheetProps {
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
        {titleKey && <h3 className={`${sectionTitleClasses}`}>{translations[titleKey] || titleKey}</h3>}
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

const AttrBox: React.FC<{ attrKey: string, translations: Translations }> = ({ attrKey, translations }) => (
    <div className="flex flex-col items-center p-1 border-2 border-current/50 rounded-md">
        <label className="font-bold text-lg">{translations[`tormenta.attr.${attrKey}`] || attrKey}</label>
        <input name={`${attrKey}Value`} className="w-16 h-10 text-center text-3xl bg-transparent font-bold"/>
        <input name={`${attrKey}Mod`} className="w-10 h-6 text-center text-sm bg-black/10 dark:bg-white/10 rounded-full mt-1"/>
    </div>
);

const SkillRow: React.FC<{ skillKey: string; attr: string; translations: Translations; }> = ({ skillKey, attr, translations }) => (
    <div className="grid grid-cols-[1fr,auto,auto,auto,auto,auto] gap-1 items-center py-0.5 border-b border-current/10">
        <label className="text-sm text-left">{translations[`tormenta.skill.${skillKey}`] || skillKey}</label>
        <input name={`${skillKey}Total`} className="w-7 h-7 text-center font-bold border-2 border-current rounded-sm bg-transparent text-sm" />
        <div className="text-center">=</div>
        <input name={`${skillKey}Nivel`} placeholder="1/2" className="w-6 h-6 text-center text-xs bg-black/5 dark:bg-white/5 rounded-sm" title={translations['tormenta.meioNivel'] || '1/2 do Nível'} />
        <input name={`${skillKey}Attr`} placeholder={attr} className="w-6 h-6 text-center text-xs bg-black/5 dark:bg-white/5 rounded-sm" title={translations['tormenta.modAtributo'] || 'Mod. Atributo'}/>
        <input name={`${skillKey}Treino`} placeholder="T" className="w-6 h-6 text-center text-xs bg-black/5 dark:bg-white/5 rounded-sm" title={translations['tormenta.treino'] || 'Treino'}/>
        <input name={`${skillKey}Outros`} placeholder="O" className="w-6 h-6 text-center text-xs bg-black/5 dark:bg-white/5 rounded-sm" title={translations['tormenta.outros'] || 'Outros'}/>
    </div>
);


const TormentaSheet: React.FC<TormentaSheetProps> = ({ currentThemeStyles, translations, onGoBack }) => {

    const skills = [
        { key: 'acrobacia', attr: 'DES' }, { key: 'adestramento', attr: 'CAR' }, { key: 'atletismo', attr: 'FOR' },
        { key: 'atuacao', attr: 'CAR' }, { key: 'cavalgar', attr: 'DES' }, { key: 'conhecimento', attr: 'INT' },
        { key: 'cura', attr: 'SAB' }, { key: 'diplomacia', attr: 'CAR' }, { key: 'enganacao', attr: 'CAR' },
        { key: 'fortitude', attr: 'CON' }, { key: 'furtividade', attr: 'DES' }, { key: 'guerra', attr: 'INT' },
        { key: 'iniciativa', attr: 'DES' }, { key: 'intimidacao', attr: 'CAR' }, { key: 'intuicao', attr: 'SAB' },
        { key: 'investigacao', attr: 'INT' }, { key: 'jogatina', attr: 'CAR' }, { key: 'ladinagem', attr: 'DES' },
        { key: 'luta', attr: 'FOR' }, { key: 'misticismo', attr: 'INT' }, { key: 'nobreza', attr: 'INT' },
        { key: 'oficio1', attr: 'INT' }, { key: 'oficio2', attr: 'INT' }, { key: 'percepcao', attr: 'SAB' },
        { key: 'pilotagem', attr: 'DES' }, { key: 'pontaria', attr: 'DES' }, { key: 'reflexos', attr: 'DES' },
        { key: 'religiao', attr: 'SAB' }, { key: 'sobrevivencia', attr: 'SAB' }, { key: 'vontade', attr: 'SAB' },
    ];
    
    return (
        <div className="p-2 sm:p-4 max-w-7xl mx-auto font-sans text-sm">
            <header className="flex justify-between items-center mb-4">
                <h1 className="text-2xl font-bold">Tormenta RPG</h1>
                <button onClick={onGoBack} className={`${currentThemeStyles.secondaryButtonClasses} flex items-center`}>
                    <MaterialArrowBackIcon className="w-4 h-4 mr-2"/>
                    {translations['tormenta.backToSystemSelection'] || "Back"}
                </button>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-2">
                {/* Left Column */}
                <div className="lg:col-span-2 space-y-2">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        <LabeledInput name="personagem" labelKey="tormenta.personagem" translations={translations} className="col-span-2 md:col-span-4" />
                        <LabeledInput name="jogador" labelKey="tormenta.jogador" translations={translations} className="col-span-2 md:col-span-4" />
                        <LabeledInput name="raca" labelKey="tormenta.raca" translations={translations} />
                        <LabeledInput name="origem" labelKey="tormenta.origem" translations={translations} />
                        <LabeledInput name="classeNivel" labelKey="tormenta.classeNivel" translations={translations} className="col-span-2" />
                        <LabeledInput name="divindade" labelKey="tormenta.divindade" translations={translations} className="col-span-2" />
                    </div>
                    <div className="grid grid-cols-3 md:grid-cols-6 gap-2 my-2">
                        {['for','des','con','int','sab','car'].map(attr => <AttrBox key={attr} attrKey={attr} translations={translations} />)}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                         <Section titleKey="tormenta.pontosDeVida" translations={translations} currentThemeStyles={currentThemeStyles}><input name="pv" className="w-full text-center bg-transparent text-2xl font-bold"/></Section>
                         <Section titleKey="tormenta.pontosDeMana" translations={translations} currentThemeStyles={currentThemeStyles}><input name="pm" className="w-full text-center bg-transparent text-2xl font-bold"/></Section>
                    </div>
                    <Section titleKey="tormenta.ataques" translations={translations} currentThemeStyles={currentThemeStyles}>
                        <table className="w-full text-xs text-center">
                            <thead><tr><th>{translations['tormenta.ataque.ataque']}</th><th>{translations['tormenta.ataque.teste']}</th><th>{translations['tormenta.ataque.dano']}</th><th>{translations['tormenta.ataque.critico']}</th><th>{translations['tormenta.ataque.tipo']}</th><th>{translations['tormenta.ataque.alcance']}</th></tr></thead>
                            <tbody>{[...Array(5)].map((_, i) => (<tr key={i}>{Array.from({length:6}).map((_,j) => <td><input name={`atk_${i}_${j}`} className="w-full bg-transparent border-b border-current/20 p-0.5 text-xs"/></td>)}</tr>))}</tbody>
                        </table>
                    </Section>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <Section titleKey="tormenta.defesa" translations={translations} className="flex justify-center items-center space-x-2" currentThemeStyles={currentThemeStyles}>
                            <input name="defesa" className="w-20 h-20 text-5xl font-bold border-2 border-current rounded-md text-center bg-transparent"/>
                            <div className="text-xs space-y-1">
                                <div>10 + <input name="def_des" className="w-6 bg-transparent border-b" title="Mod. Des"/> + <input name="def_armadura" className="w-6 bg-transparent border-b" title="Armadura"/> + <input name="def_escudo" className="w-6 bg-transparent border-b" title="Escudo"/> + <input name="def_outros" className="w-6 bg-transparent border-b" title="Outros"/></div>
                                <div className="text-right">{translations['tormenta.penalidadeArmadura']||'Penalidade de Armadura'}: <input name="penalidade" className="w-8 bg-transparent border-b text-center"/></div>
                            </div>
                        </Section>
                        <Section titleKey="tormenta.armaduraEscudo" translations={translations} currentThemeStyles={currentThemeStyles}>
                             <div className="text-center grid grid-cols-2 gap-2">
                                <div><label className="text-xs">{translations['tormenta.defesa']||'Defesa'}</label><input name="arm_def" className="w-full text-center text-xl bg-transparent font-bold"/></div>
                                <div><label className="text-xs">{translations['tormenta.penalidade']||'Penalidade'}</label><input name="arm_pen" className="w-full text-center text-xl bg-transparent font-bold"/></div>
                             </div>
                        </Section>
                    </div>
                </div>
                {/* Right Column */}
                <div className="lg:col-span-1">
                    <Section titleKey="tormenta.pericias" translations={translations} className="text-xs" currentThemeStyles={currentThemeStyles}>
                        {skills.map(skill => <SkillRow key={skill.key} skillKey={skill.key} attr={skill.attr} translations={translations}/>)}
                    </Section>
                </div>
            </div>
            
        </div>
    );
};

export default TormentaSheet;
