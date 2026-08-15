// rpg_system/sheets/mutantes_malfeitores/MutantesMalfeitoresSheet.tsx
import React from 'react';
import { ThemeModeStyles } from '../../../themes/defaultTheme';
import { Translations } from '../../../types';
import { MaterialArrowBackIcon } from '../../../components/shared/MaterialIcons';

interface MutantesMalfeitoresSheetProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  activeUserId: number | null;
  onGoBack: () => void;
}

const Section: React.FC<{ titleKey: string; children: React.ReactNode; translations: Translations; className?: string, currentThemeStyles: ThemeModeStyles }> = ({ titleKey, children, translations, className = '', currentThemeStyles }) => (
    <div className={`${currentThemeStyles.dashboardSectionClasses} !p-2 !bg-opacity-40 rounded-lg ${className}`}>
        {titleKey && <h3 className={`font-bold text-center text-sm uppercase p-1 rounded-sm bg-blue-500 text-white`}>{translations[titleKey] || titleKey}</h3>}
        <div className="p-1">{children}</div>
    </div>
);

const LabeledInput: React.FC<{ name: string; labelKey: string; translations: Translations; className?: string; }> = ({ name, labelKey, translations, className = '' }) => (
    <div className={`flex flex-col ${className}`}>
        <label className="text-[10px] font-bold uppercase opacity-80">{translations[labelKey] || labelKey}</label>
        <input name={name} className="w-full bg-transparent border-b-2 border-blue-400/50 p-0.5 text-sm" />
    </div>
);

const AbilityBox: React.FC<{ nameKey: string; translations: Translations }> = ({ nameKey, translations }) => (
    <div className="flex flex-col items-center">
        <label className="font-bold text-sm uppercase">{translations[nameKey] || nameKey}</label>
        <input name={nameKey} className="w-16 h-12 text-2xl font-bold bg-white/10 dark:bg-black/10 rounded-md text-center" />
    </div>
);

const DefenseBox: React.FC<{ nameKey: string; subTextKey: string; translations: Translations }> = ({ nameKey, subTextKey, translations }) => (
    <div className="flex items-center space-x-2">
        <input name={nameKey} className="w-10 h-10 text-xl font-bold bg-white/10 dark:bg-black/10 rounded-md text-center" />
        <div className="flex flex-col">
            <label className="font-bold uppercase">{translations[nameKey] || nameKey}</label>
            <span className="text-xs opacity-70">{translations[subTextKey] || subTextKey}</span>
        </div>
        <input name={`${nameKey}_max`} className="w-10 h-6 text-sm bg-transparent border-b border-current/50 text-center" title="Máx" />
    </div>
);

const SkillRow: React.FC<{ nameKey: string; attrKey: string; translations: Translations }> = ({ nameKey, attrKey, translations }) => (
    <div className="grid grid-cols-[1fr,auto,auto,auto,auto] gap-1 text-xs items-center py-0.5 border-b border-current/10">
        <label>{translations[nameKey] || nameKey}</label>
        <input name={`${nameKey}_total`} className="w-8 h-5 text-center font-bold border border-current rounded-sm" />
        <span className="text-center">=</span>
        <input name={`${nameKey}_mod`} placeholder={attrKey} className="w-8 h-5 text-center bg-black/5 dark:bg-white/5 rounded-sm" title={translations['mm.modHabilidade'] || 'Mod. Habilidade'} />
        <input name={`${nameKey}_grad`} className="w-8 h-5 text-center bg-black/5 dark:bg-white/5 rounded-sm" title={translations['mm.gradPericia'] || 'Grad. Perícia'} />
        <input name={`${nameKey}_outros`} className="w-8 h-5 text-center bg-black/5 dark:bg-white/5 rounded-sm" title={translations['mm.outros'] || 'Outros'} />
    </div>
);

const MutantesMalfeitoresSheet: React.FC<MutantesMalfeitoresSheetProps> = ({ currentThemeStyles, translations, onGoBack }) => {

    const skills = [
        { key: 'acrobacia', attr: 'AGI' }, { key: 'atletismo', attr: 'FOR' },
        { key: 'combateCorpo', attr: 'FOR' }, { key: 'combateDist', attr: 'DES' },
        { key: 'enganacao', attr: 'PRE' }, { key: 'especialidade', attr: 'INT' },
        { key: 'furtividade', attr: 'AGI' }, { key: 'intimidacao', attr: 'PRE' },
        { key: 'intuicao', attr: 'PRE' }, { key: 'investigacao', attr: 'INT' },
        { key: 'percepcao', attr: 'PRE' }, { key: 'persuasao', attr: 'PRE' },
        { key: 'prestidigitacao', attr: 'DES' }, { key: 'tecnologia', attr: 'INT' },
        { key: 'tratamento', attr: 'INT' }, { key: 'veiculos', attr: 'DES' },
    ];

    return (
        <div className="p-2 sm:p-4 max-w-7xl mx-auto font-sans text-sm bg-blue-100 dark:bg-blue-900/50 text-blue-900 dark:text-blue-100 rounded-lg">
             <header className="flex justify-between items-center mb-4">
                <h1 className="text-2xl font-bold">Mutantes & Malfeitores</h1>
                <button onClick={onGoBack} className={`${currentThemeStyles.secondaryButtonClasses} flex items-center`}>
                    <MaterialArrowBackIcon className="w-4 h-4 mr-2"/>
                    {translations['rpgSystem.backToSystemSelection'] || "Back to System Selection"}
                </button>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-[1fr,2fr] gap-2">
                {/* Left Skinny Column */}
                <div className="space-y-2">
                    <Section titleKey="mm.habilidades" translations={translations} currentThemeStyles={currentThemeStyles}>
                        <div className="grid grid-cols-2 gap-2">
                            {['forca', 'agilidade', 'vigor', 'destreza', 'intelecto', 'prontidao', 'luta', 'presenca'].map(key => <AbilityBox key={key} nameKey={`mm.habilidade.${key}`} translations={translations} />)}
                        </div>
                    </Section>
                    <Section titleKey="mm.defesas" translations={translations} currentThemeStyles={currentThemeStyles}>
                        <div className="space-y-2">
                           <DefenseBox nameKey="mm.defesa.esquiva" subTextKey="mm.sub.esquiva" translations={translations}/>
                           <DefenseBox nameKey="mm.defesa.aparar" subTextKey="mm.sub.aparar" translations={translations}/>
                           <DefenseBox nameKey="mm.defesa.fortitude" subTextKey="mm.sub.fortitude" translations={translations}/>
                           <DefenseBox nameKey="mm.defesa.resistencia" subTextKey="mm.sub.resistencia" translations={translations}/>
                           <DefenseBox nameKey="mm.defesa.vontade" subTextKey="mm.sub.vontade" translations={translations}/>
                        </div>
                    </Section>
                     <Section titleKey="mm.ataque" translations={translations} currentThemeStyles={currentThemeStyles}>
                        <textarea name="ataques" rows={5} className="w-full bg-transparent p-1"></textarea>
                    </Section>
                    <Section titleKey="mm.iniciativa" translations={translations} currentThemeStyles={currentThemeStyles}>
                        <input name="iniciativa" className="w-full text-center text-2xl font-bold bg-transparent"/>
                    </Section>
                     <Section titleKey="mm.vantagens" translations={translations} currentThemeStyles={currentThemeStyles}>
                        <textarea name="vantagens" rows={10} className="w-full bg-transparent p-1 text-xs"></textarea>
                    </Section>
                </div>

                {/* Right Main Column */}
                <div className="space-y-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <LabeledInput name="nome" labelKey="mm.heroi" translations={translations} />
                        <LabeledInput name="jogador" labelKey="mm.jogador" translations={translations} />
                         <LabeledInput name="identidade" labelKey="mm.identidade" translations={translations} />
                        <div className="flex items-center space-x-2"><LabeledInput name="genero" labelKey="mm.genero" translations={translations} /><LabeledInput name="idade" labelKey="mm.idade" translations={translations} /></div>
                        <div className="flex items-center space-x-2"><LabeledInput name="altura" labelKey="mm.altura" translations={translations} /><LabeledInput name="peso" labelKey="mm.peso" translations={translations} /></div>
                        <div className="flex items-center space-x-2"><LabeledInput name="olhos" labelKey="mm.olhos" translations={translations} /><LabeledInput name="cabelos" labelKey="mm.cabelos" translations={translations} /></div>
                        <LabeledInput name="grupoAfiliado" labelKey="mm.grupoAfiliado" translations={translations} />
                        <LabeledInput name="baseOperacoes" labelKey="mm.baseOperacoes" translations={translations} />
                    </div>
                     <Section titleKey="mm.poderesDispositivos" translations={translations} className="flex-grow" currentThemeStyles={currentThemeStyles}>
                        <textarea name="poderes" rows={20} className="w-full bg-transparent p-1 text-xs"></textarea>
                    </Section>
                    <Section titleKey="mm.complicacoes" translations={translations} currentThemeStyles={currentThemeStyles}>
                        <textarea name="complicacoes" rows={8} className="w-full bg-transparent p-1 text-xs"></textarea>
                    </Section>
                     <Section titleKey="mm.informacoes" translations={translations} className="mt-auto" currentThemeStyles={currentThemeStyles}>
                        <textarea name="informacoes" rows={3} className="w-full bg-transparent p-1 text-xs"></textarea>
                    </Section>
                </div>
            </div>
        </div>
    );
};

export default MutantesMalfeitoresSheet;