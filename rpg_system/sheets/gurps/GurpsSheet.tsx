// rpg_system/sheets/gurps/GurpsSheet.tsx
import React from 'react';
import { ThemeModeStyles } from '../../../themes/defaultTheme';
import { Translations } from '../../../types';
import { MaterialArrowBackIcon } from '../../../components/shared/MaterialIcons';

interface GurpsSheetProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  activeUserId: number | null;
  onGoBack: () => void;
}

const LabeledInput: React.FC<{ name: string; label: string; className?: string; type?: string, size?: string }> = ({ name, label, className = '', type = "text", size}) => (
    <div className={`flex items-baseline space-x-2 ${className}`}>
        <label className="text-xs font-bold whitespace-nowrap">{label}</label>
        <input name={name} type={type} className={`w-full bg-transparent border-b border-current/30 text-sm focus:outline-none focus:border-current/80 ${size}`} />
    </div>
);

const AttrBox: React.FC<{ attr: string; secondary: string }> = ({ attr, secondary }) => (
    <div className="grid grid-cols-[auto,1fr,auto,1fr] items-center border border-current">
        <div className="p-2 font-bold text-lg">{attr}</div>
        <input className="w-full h-full bg-black/5 dark:bg-white/5 text-center text-lg font-bold" />
        <div className="p-2 font-bold text-lg border-l border-current">{secondary}</div>
        <input className="w-full h-full bg-black/5 dark:bg-white/5 text-center text-lg font-bold border-l border-current" />
    </div>
);

const Section: React.FC<{ title: string; children: React.ReactNode; className?: string, currentThemeStyles: ThemeModeStyles }> = ({ title, children, className = '', currentThemeStyles }) => (
    <div className={`border-2 p-1 ${currentThemeStyles.dashboardSectionClasses} !bg-opacity-20 ${className}`}>
        <h3 className={`text-center font-bold text-sm uppercase bg-current text-white/90 p-1`}>{title}</h3>
        <div className="p-1">{children}</div>
    </div>
);


const GurpsSheet: React.FC<GurpsSheetProps> = ({ currentThemeStyles, translations, onGoBack }) => {
    
    return (
        <div className="p-2 sm:p-4 max-w-5xl mx-auto font-sans text-xs">
            <header className="flex justify-between items-center mb-2">
                <h1 className="text-2xl font-bold">GURPS</h1>
                <button onClick={onGoBack} className={`${currentThemeStyles.secondaryButtonClasses} flex items-center !text-xs !py-1`}>
                    <MaterialArrowBackIcon className="w-3 h-3 mr-1"/>
                    {translations['rpgSystem.backToSystemSelection'] || "Back to System Selection"}
                </button>
            </header>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                <LabeledInput name="nome" label="Nome" />
                <LabeledInput name="jogador" label="Jogador" />
                <LabeledInput name="altura" label="Altura" />
                <LabeledInput name="peso" label="Peso" />
                <LabeledInput name="aparencia" label="Aparência" className="md:col-span-2" />
                <LabeledInput name="total_pontos" label="Total de Pontos" />
                <LabeledInput name="pontos_gastar" label="Pontos p/ Gastar" />
                <LabeledInput name="mod_tamanho" label="Mod. de Tamanho" />
                <LabeledInput name="idade" label="Idade" />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-[1fr,2fr] gap-2 mt-2">
                {/* Left Column */}
                <div className="space-y-1">
                    <Section title="PLANILHA DE PERSONAGEM" currentThemeStyles={currentThemeStyles}>
                        <div className="space-y-px">
                            <AttrBox attr="ST" secondary="PV" />
                            <AttrBox attr="DX" secondary="Vont" />
                            <AttrBox attr="IQ" secondary="Per" />
                            <AttrBox attr="HT" secondary="PF" />
                        </div>
                    </Section>
                    <div className="grid grid-cols-2 gap-1 text-[10px]">
                        <LabeledInput name="base_carga" label="BASE DE CARGA" />
                        <LabeledInput name="dano" label="DANO" />
                        <LabeledInput name="vel_basica" label="VEL. BÁSICA" />
                        <LabeledInput name="desl_basico" label="DESL. BÁSICO" />
                    </div>
                    <Section title="BASE DE CARGA / DESLOCAMENTO / ESQUIVA" currentThemeStyles={currentThemeStyles}>
                        <table className="w-full text-[9px] text-center">
                            <thead><tr><th>CARGA</th><th>DESLOC.</th><th>ESQUIVA</th></tr></thead>
                            <tbody>
                                {['Nenhuma (0) = BC', 'Leve (1) = 2xBC', 'Média (2) = 3xBC', 'Pesada (3) = 6xBC', 'Mto Pesada (4) = 10xBC'].map((carga, i) => (
                                    <tr key={i}><td>{carga}</td><td>DB x {['1', '0,8', '0,6', '0,4', '0,2'][i]}</td><td>Esquiva {i>0?`-${i}`:''}</td></tr>
                                ))}
                            </tbody>
                        </table>
                    </Section>
                </div>
                {/* Right Column */}
                <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                        <Section title="Línguas" currentThemeStyles={currentThemeStyles}>
                           <table className="w-full text-[10px] text-center">
                                <thead><tr><th>Língua</th><th>Falada</th><th>Escrita</th></tr></thead>
                                <tbody>
                                    {[...Array(4)].map((_, i) => <tr key={i}>{Array.from({length:3}).map((_,j) => <td><input className="w-full bg-transparent border-b border-current/20"/></td>)}</tr>)}
                                </tbody>
                           </table>
                        </Section>
                        <Section title="Familiaridades Culturais" currentThemeStyles={currentThemeStyles}>
                            <textarea className="w-full h-10 bg-transparent text-xs" />
                        </Section>
                        <Section title="Modificadores de Reação" currentThemeStyles={currentThemeStyles}>
                            <LabeledInput name="aparencia_reac" label="Aparência"/>
                            <LabeledInput name="status" label="Status"/>
                            <LabeledInput name="reputacao" label="Reputação"/>
                        </Section>
                    </div>
                    <div className="grid grid-rows-2 gap-1">
                        <Section title="APARAR" currentThemeStyles={currentThemeStyles}><input className="w-full h-full bg-transparent text-5xl text-center"/></Section>
                        <Section title="BLOQUEIO" currentThemeStyles={currentThemeStyles}><input className="w-full h-full bg-transparent text-5xl text-center"/></Section>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                <Section title="VANTAGENS E QUALIDADES" currentThemeStyles={currentThemeStyles}><textarea className="w-full h-48 bg-transparent"/></Section>
                <Section title="DESVANTAGENS E PECULIARIDADES" currentThemeStyles={currentThemeStyles}><textarea className="w-full h-48 bg-transparent"/></Section>
            </div>
            
            <Section title="PERÍCIAS" currentThemeStyles={currentThemeStyles}>
                <table className="w-full text-[10px] text-center">
                    <thead><tr><th>Nome</th><th>NH</th><th>NH Relativo</th></tr></thead>
                    <tbody>
                        {[...Array(25)].map((_, i) => (
                             <tr key={i}><td><input className="w-full bg-transparent border-b border-current/20"/></td>
                             <td><input className="w-full bg-transparent border-b border-current/20 text-center"/></td>
                             <td><input className="w-full bg-transparent border-b border-current/20 text-center"/></td>
                             </tr>
                        ))}
                    </tbody>
                </table>
            </Section>

        </div>
    );
};

export default GurpsSheet;