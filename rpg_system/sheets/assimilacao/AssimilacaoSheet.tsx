// rpg_system/sheets/assimilacao/AssimilacaoSheet.tsx
import React from 'react';
import { ThemeModeStyles } from '../../../themes/defaultTheme';
import { Translations } from '../../../types';
import { MaterialArrowBackIcon } from '../../../components/shared/MaterialIcons';

interface AssimilacaoSheetProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  activeUserId: number | null;
  onGoBack: () => void;
}

// Helper Components
const Section: React.FC<{ titleKey: string; children: React.ReactNode; translations: Translations; className?: string, currentThemeStyles: ThemeModeStyles }> = ({ titleKey, children, translations, className = '', currentThemeStyles }) => {
    const sectionTitleClasses = `text-center font-bold text-lg uppercase mb-2 p-1 tracking-widest ${currentThemeStyles.dashboardSectionHeaderTextClasses}`;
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
        <input name={name} type={type} className="w-full bg-transparent border-b-2 border-current/50 p-1 text-sm focus:outline-none focus:border-current/80" />
    </div>
);

const BlockInput: React.FC<{ name: string; labelKey: string; translations: Translations; className?: string }> = ({ name, labelKey, translations, className = '' }) => (
    <div className={`border-2 border-current p-2 text-center ${className}`}>
        <label className="text-sm font-bold">{translations[labelKey] || labelKey}</label>
        <input name={name} className="w-full bg-transparent text-center mt-1" />
    </div>
);

const HealthBox: React.FC<{ level: number; labelKey: string; subLabelKey?: string; translations: Translations; currentThemeStyles: ThemeModeStyles }> = ({ level, labelKey, subLabelKey, translations, currentThemeStyles }) => (
    <div className={`flex items-center space-x-2`}>
        <div className={`w-8 h-8 flex items-center justify-center font-bold text-xl border-2 rounded-md ${currentThemeStyles.secondaryButtonClasses}`}>
            {level}
        </div>
        <div className={`flex-grow p-2 border-2 rounded-md text-center ${currentThemeStyles.dashboardSectionClasses} !bg-opacity-20`}>
            <span className="font-semibold">{translations[labelKey] || labelKey}</span>
            {subLabelKey && <span className="text-xs opacity-80 block">{translations[subLabelKey] || subLabelKey}</span>}
            <input type="checkbox" className="absolute top-1 right-1" />
        </div>
    </div>
);

const AssimilacaoSheet: React.FC<AssimilacaoSheetProps> = ({ currentThemeStyles, translations, onGoBack }) => {
    
    return (
        <div className="p-2 sm:p-4 max-w-4xl mx-auto font-sans">
             <header className="flex justify-between items-center mb-4">
                <h1 className="text-2xl font-bold">Assimilação RPG</h1>
                <button onClick={onGoBack} className={`${currentThemeStyles.secondaryButtonClasses} flex items-center`}>
                    <MaterialArrowBackIcon className="w-4 h-4 mr-2"/>
                    {translations['assimilacao.backToSystemSelection'] || "Back"}
                </button>
            </header>

            <div className={`${currentThemeStyles.dashboardSectionClasses} !p-4 !bg-opacity-40 rounded-lg`}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Left and Middle Columns */}
                    <div className="md:col-span-2 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <LabeledInput name="nome" labelKey="assimilacao.nome" translations={translations} />
                            <LabeledInput name="geracao" labelKey="assimilacao.geracao" translations={translations} />
                        </div>
                        <LabeledInput name="eventoMarcante" labelKey="assimilacao.eventoMarcante" translations={translations} />
                        <LabeledInput name="posicaoSocial" labelKey="assimilacao.posicaoSocial" translations={translations} />
                        
                        <Section titleKey="assimilacao.propositos" translations={translations} currentThemeStyles={currentThemeStyles}>
                            <LabeledInput name="propositosIndividuais" labelKey="assimilacao.individuais" translations={translations} />
                            <LabeledInput name="propositosRelacionais" labelKey="assimilacao.relacionais" translations={translations} />
                        </Section>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <Section titleKey="assimilacao.instintos" translations={translations} className="sm:col-span-2" currentThemeStyles={currentThemeStyles}>
                                <div className="grid grid-cols-3 gap-2">
                                    <BlockInput name="reacao" labelKey="assimilacao.reacao" translations={translations} />
                                    <BlockInput name="percepcao" labelKey="assimilacao.percepcao" translations={translations} />
                                    <BlockInput name="sagacidade" labelKey="assimilacao.sagacidade" translations={translations} />
                                </div>
                                 <div className="grid grid-cols-3 gap-2 mt-2">
                                    <BlockInput name="potencia" labelKey="assimilacao.potencia" translations={translations} />
                                    <BlockInput name="influencia" labelKey="assimilacao.influencia" translations={translations} />
                                    <BlockInput name="resolucao" labelKey="assimilacao.resolucao" translations={translations} />
                                </div>
                            </Section>
                            <div className="space-y-2">
                                <label className="font-bold text-sm text-center block">{translations['assimilacao.determinacao'] || 'Determinação'}</label>
                                <div className="grid grid-cols-5 gap-1">
                                    {[...Array(10)].map((_,i) => <input key={i} name={`det${i}`} className="w-full h-6 bg-transparent border-2 border-current" />)}
                                </div>
                                <label className="font-bold text-sm text-center block">{translations['assimilacao.assimilacao'] || 'Assimilação'}</label>
                                <div className="flex justify-center space-x-2">
                                   <input type="checkbox" className="w-8 h-8 appearance-none border-2 rounded-full border-current checked:bg-current"/>
                                   <input type="checkbox" className="w-8 h-8 appearance-none border-2 rounded-full border-current checked:bg-current"/>
                                </div>
                            </div>
                        </div>

                         <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                             <Section titleKey="assimilacao.conhecimentos" translations={translations} className="sm:col-span-2" currentThemeStyles={currentThemeStyles}>
                                <div className="grid grid-cols-3 gap-2">
                                    <BlockInput name="agrario" labelKey="assimilacao.agrario" translations={translations} />
                                    <BlockInput name="biologico" labelKey="assimilacao.biologico" translations={translations} />
                                    <BlockInput name="exato" labelKey="assimilacao.exato" translations={translations} />
                                </div>
                                 <div className="grid grid-cols-3 gap-2 mt-2">
                                    <BlockInput name="medicina" labelKey="assimilacao.medicina" translations={translations} />
                                    <BlockInput name="social" labelKey="assimilacao.social" translations={translations} />
                                    <BlockInput name="artistico" labelKey="assimilacao.artistico" translations={translations} />
                                </div>
                            </Section>
                             <Section titleKey="assimilacao.praticas" translations={translations} currentThemeStyles={currentThemeStyles}>
                                 <div className="grid grid-cols-3 gap-2 mt-2">
                                    <BlockInput name="esportivas" labelKey="assimilacao.esportivas" translations={translations} />
                                    <BlockInput name="ferramentas" labelKey="assimilacao.ferramentas" translations={translations} />
                                    <BlockInput name="oficios" labelKey="assimilacao.oficios" translations={translations} />
                                </div>
                                 <div className="grid grid-cols-3 gap-2 mt-2">
                                    <BlockInput name="armas" labelKey="assimilacao.armas" translations={translations} />
                                    <BlockInput name="veiculos" labelKey="assimilacao.veiculos" translations={translations} />
                                    <BlockInput name="infiltracao" labelKey="assimilacao.infiltracao" translations={translations} />
                                </div>
                            </Section>
                         </div>
                    </div>
                     {/* Right Column */}
                    <div className="space-y-4">
                        <Section titleKey="assimilacao.saude" translations={translations} currentThemeStyles={currentThemeStyles}>
                            <div className="space-y-3">
                                <HealthBox level={5} labelKey="assimilacao.saudavel" translations={translations} currentThemeStyles={currentThemeStyles}/>
                                <HealthBox level={4} labelKey="assimilacao.ferido" translations={translations} currentThemeStyles={currentThemeStyles}/>
                                <HealthBox level={3} labelKey="assimilacao.infectado1" subLabelKey="assimilacao.ou" translations={translations} currentThemeStyles={currentThemeStyles}/>
                                <HealthBox level={2} labelKey="assimilacao.infectado2" translations={translations} currentThemeStyles={currentThemeStyles}/>
                                <HealthBox level={1} labelKey="assimilacao.infectado3" translations={translations} currentThemeStyles={currentThemeStyles}/>
                                <HealthBox level={0} labelKey="assimilacao.morto" translations={translations} currentThemeStyles={currentThemeStyles}/>
                            </div>
                        </Section>
                        <Section titleKey="assimilacao.caracteristicasEquipamentos" translations={translations} currentThemeStyles={currentThemeStyles}>
                            <textarea name="caracteristicas" rows={20} className="w-full bg-transparent p-1 text-sm"></textarea>
                        </Section>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AssimilacaoSheet;
