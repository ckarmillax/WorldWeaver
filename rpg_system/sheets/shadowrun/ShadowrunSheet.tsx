// rpg_system/sheets/shadowrun/ShadowrunSheet.tsx
import React from 'react';
import { ThemeModeStyles } from '../../../themes/defaultTheme';
import { Translations } from '../../../types';
import { MaterialArrowBackIcon } from '../../../components/shared/MaterialIcons';

interface ShadowrunSheetProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  activeUserId: number | null;
  onGoBack: () => void;
}

// Helper Components
const LabeledInput: React.FC<{ name: string; label: string; className?: string; type?: string }> = ({ name, label, className, type = "text" }) => (
    <div className={`flex items-baseline space-x-1 ${className}`}>
        <label className="text-[10px] font-bold uppercase opacity-80 whitespace-nowrap">{label}</label>
        <input name={name} type={type} className="w-full bg-transparent border-b border-current/30 text-sm focus:outline-none focus:border-current/80" />
    </div>
);

const AttrBlock: React.FC<{ name: string; className?: string }> = ({ name, className }) => (
    <div className={`border-2 border-current text-center p-1 ${className}`}>
        <label className="text-xs font-bold uppercase">{name}</label>
        <input name={`attr_${name}`} className="w-full bg-transparent text-center text-lg font-bold" />
    </div>
);

const Section: React.FC<{ titleKey: string; children: React.ReactNode; translations: Translations; className?: string, currentThemeStyles: ThemeModeStyles }> = ({ titleKey, children, translations, className = '', currentThemeStyles }) => {
    const title = translations[titleKey] || titleKey;
    const sectionTitleClasses = `font-bold text-sm uppercase text-center p-1 rounded-sm ${currentThemeStyles.cardTitleBarClasses.replace('justify-between', 'justify-center')}`;
    return (
      <div className={`${currentThemeStyles.dashboardSectionClasses} !p-2 !bg-opacity-30 rounded-lg ${className}`}>
        <h3 className={`${sectionTitleClasses}`}>{title}</h3>
        <div className="p-1">{children}</div>
      </div>
    );
};

const ShadowrunSheet: React.FC<ShadowrunSheetProps> = ({ currentThemeStyles, translations, onGoBack }) => {

    const physicalTrack = Array.from({length: 12});
    const stunTrack = Array.from({length: 12});

    return (
        <div className="p-2 sm:p-4 max-w-7xl mx-auto font-sans text-xs">
             <header className="flex justify-between items-center mb-2">
                <h1 className="text-2xl font-bold">Shadowrun</h1>
                <button onClick={onGoBack} className={`${currentThemeStyles.secondaryButtonClasses} flex items-center !text-xs !py-1`}>
                    <MaterialArrowBackIcon className="w-3 h-3 mr-1"/>
                    Back
                </button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <Section titleKey="shadowrun.infoPessoais" translations={translations} currentThemeStyles={currentThemeStyles}>
                    <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                        <LabeledInput name="nome" label="Nome/Pseudônimo" />
                        <LabeledInput name="metatipo" label="Metatipo" />
                        <LabeledInput name="etnia" label="Etnia" />
                        <LabeledInput name="idade" label="Idade" />
                        <LabeledInput name="sexo" label="Sexo" />
                        <LabeledInput name="peso" label="Peso" />
                        <LabeledInput name="credito" label="Crédito das Ruas" />
                        <LabeledInput name="notoriedade" label="Notoriedade" />
                        <LabeledInput name="consciencia" label="Consciência Pública" />
                        <LabeledInput name="carma" label="Carma" />
                        <LabeledInput name="carma_total" label="Carma Total" />
                        <LabeledInput name="diversos" label="Diversos" />
                    </div>
                </Section>
                <Section titleKey="shadowrun.atributos" translations={translations} currentThemeStyles={currentThemeStyles}>
                     <div className="grid grid-cols-4 gap-1">
                        {['corpo', 'agilidade', 'reação', 'força', 'vontade', 'lógica', 'intuição', 'carisma'].map(attr => <AttrBlock key={attr} name={attr} />)}
                     </div>
                     <div className="grid grid-cols-2 gap-1 mt-2">
                        <AttrBlock name="essencia" />
                        <AttrBlock name="iniciativa" />
                        <AttrBlock name="iniciativa na matriz" />
                        <AttrBlock name="iniciativa astral" />
                        <AttrBlock name="compostura" />
                        <AttrBlock name="julgamento" />
                        <AttrBlock name="memoria" />
                        <AttrBlock name="erguido/carregado" />
                        <AttrBlock name="movimento" />
                        <AttrBlock name="limite fisico" />
                        <AttrBlock name="limite mental" />
                        <AttrBlock name="limite social" />
                     </div>
                </Section>
                <Section titleKey="shadowrun.combate" translations={translations} currentThemeStyles={currentThemeStyles}>
                     <table className="w-full text-center">
                        <thead><tr className="border-b border-current"><th>Arma</th><th>PA</th><th>Modo</th><th>CR</th><th>Munição</th></tr></thead>
                        <tbody>{[...Array(3)].map((_,i) => <tr key={i}>{[...Array(5)].map((_,j) => <td><input className="w-full bg-transparent text-xs p-1 border-b border-current/20"/></td>)}</tr>)}</tbody>
                     </table>
                     <table className="w-full text-center mt-2">
                        <thead><tr className="border-b border-current"><th>Arma</th><th>Alcance</th><th>PA</th></tr></thead>
                        <tbody>{[...Array(3)].map((_,i) => <tr key={i}>{[...Array(3)].map((_,j) => <td><input className="w-full bg-transparent text-xs p-1 border-b border-current/20"/></td>)}</tr>)}</tbody>
                     </table>
                </Section>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mt-2">
                <Section titleKey="shadowrun.pericias" translations={translations} className="md:col-span-1" currentThemeStyles={currentThemeStyles}>
                    <table className="w-full">
                        <thead><tr><th>Perícia</th><th>NVL</th><th>Tipo</th></tr></thead>
                        <tbody>{[...Array(20)].map((_,i) => <tr key={i}>{['','',''].map((h,j) => <td key={j}><input className="w-full bg-transparent border-b border-current/20 text-xs p-0.5"/></td>)}</tr>)}</tbody>
                    </table>
                </Section>
                <Section titleKey="shadowrun.monitor" translations={translations} className="md:col-span-2" currentThemeStyles={currentThemeStyles}>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <h4 className="font-bold text-center">Faixa de Dano Físico</h4>
                            <div className="grid grid-cols-3 gap-1 mt-1">
                                {physicalTrack.map((_, i) => <input key={i} type="checkbox" className="w-full h-4 appearance-none border border-current checked:bg-current"/>)}
                            </div>
                        </div>
                        <div>
                            <h4 className="font-bold text-center">Faixa de Dano de Atordoamento</h4>
                            <div className="grid grid-cols-3 gap-1 mt-1">
                                {stunTrack.map((_, i) => <input key={i} type="checkbox" className="w-full h-4 appearance-none border border-current checked:bg-current"/>)}
                            </div>
                        </div>
                    </div>
                </Section>
            </div>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mt-2">
                <Section titleKey="shadowrun.qualidades" translations={translations} currentThemeStyles={currentThemeStyles}><textarea className="w-full h-24 bg-transparent text-xs p-1"/></Section>
                <Section titleKey="shadowrun.estiloVida" translations={translations} currentThemeStyles={currentThemeStyles}>
                    <LabeledInput name="neciens" label="Neciens"/>
                    <LabeledInput name="licencas" label="Licenças"/>
                    <LabeledInput name="ids" label="IDs Falsas / Estilos de Vida Relacionados / Fundos / Licenças"/>
                </Section>
                <Section titleKey="shadowrun.contatos" translations={translations} currentThemeStyles={currentThemeStyles}>
                    <table className="w-full text-center">
                        <thead><tr className="border-b border-current"><th>Nome</th><th>Lealdade</th><th>Conexão</th><th>Favor</th></tr></thead>
                        <tbody>{[...Array(3)].map((_,i) => <tr key={i}>{Array.from({length:4}).map((_,j) => <td><input className="w-full bg-transparent text-xs p-1 border-b border-current/20"/></td>)}</tr>)}</tbody>
                     </table>
                </Section>
             </div>
        </div>
    );
};

export default ShadowrunSheet;
