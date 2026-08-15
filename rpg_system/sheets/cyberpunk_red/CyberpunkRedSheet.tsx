// rpg_system/sheets/cyberpunk_red/CyberpunkRedSheet.tsx
import React from 'react';
import { ThemeModeStyles } from '../../../themes/defaultTheme';
import { Translations } from '../../../types';
import { MaterialArrowBackIcon } from '../../../components/shared/MaterialIcons';

interface CyberpunkRedSheetProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  activeUserId: number | null;
  onGoBack: () => void;
}

// Helper Components
const Section: React.FC<{ title: string; children: React.ReactNode; className?: string, currentThemeStyles: ThemeModeStyles }> = ({ title, children, className = '', currentThemeStyles }) => (
    <div className={`border-2 p-1 ${currentThemeStyles.dashboardSectionClasses} !bg-opacity-20 ${className}`}>
        <h3 className={`text-xs font-bold uppercase tracking-wider text-center p-1 rounded-sm ${currentThemeStyles.cardTitleBarClasses}`}>{title}</h3>
        <div className="p-1">{children}</div>
    </div>
);

const SkillRow: React.FC<{ name: string; base: string }> = ({ name, base }) => (
    <div className="grid grid-cols-[1fr,20px,20px,20px] gap-1 items-center border-b border-current/10 py-0.5">
        <label className="text-xs">{name}</label>
        <input name={`${name}_mod`} className="w-full h-5 text-xs text-center bg-black/5 dark:bg-white/5" />
        <input name={`${name}_lvl`} className="w-full h-5 text-xs text-center bg-black/5 dark:bg-white/5" />
        <input name={`${name}_base`} className="w-full h-5 text-xs text-center bg-black/5 dark:bg-white/5 font-bold" value={base} readOnly />
    </div>
);


const CyberpunkRedSheet: React.FC<CyberpunkRedSheetProps> = ({ currentThemeStyles, translations, onGoBack }) => {

    const skills = {
        awareness: { name: 'Awareness', base: 'INT' },
        concentration: { name: 'Concentration', base: 'WILL' },
        conceal: { name: 'Conceal/Reveal Object', base: 'INT' },
        lipReading: { name: 'Lip Reading', base: 'INT' },
        perception: { name: 'Perception', base: 'INT' },
        tracking: { name: 'Tracking', base: 'INT' },
        athletics: { name: 'Athletics', base: 'DEX' },
        contortionist: { name: 'Contortionist', base: 'DEX' },
        dance: { name: 'Dance', base: 'DEX' },
        endurance: { name: 'Endurance', base: 'WILL' },
        resistTorture: { name: 'Resist Torture/Drugs', base: 'WILL' },
        stealth: { name: 'Stealth', base: 'DEX' },
        control: { name: 'Control', base: 'REF' },
        driveLand: { name: 'Drive Land Vehicle', base: 'REF' },
        pilotAir: { name: 'Pilot Air Vehicle x2', base: 'REF' },
        pilotSea: { name: 'Pilot Sea Vehicle', base: 'REF' },
        riding: { name: 'Riding', base: 'REF' },
        education: { name: 'Education', base: 'INT' },
        accounting: { name: 'Accounting', base: 'INT' },
        animalHandling: { name: 'Animal Handling', base: 'INT' },
        bureaucracy: { name: 'Bureaucracy', base: 'INT' },
        business: { name: 'Business', base: 'INT' },
        composition: { name: 'Composition', base: 'INT' },
        criminology: { name: 'Criminology', base: 'INT' },
        cryptography: { name: 'Cryptography', base: 'INT' },
        deduction: { name: 'Deduction', base: 'INT' },
        gamble: { name: 'Gamble', base: 'INT' },
        language: { name: 'Language', base: 'INT' },
        streetslang: { name: 'Streetslang', base: 'INT' },
        librarySearch: { name: 'Library Search', base: 'INT' },
        localExpert: { name: 'Local Expert', base: 'INT' },
        yourHome: { name: 'Your Home', base: 'INT' },
        science: { name: 'Science', base: 'INT' },
        tactics: { name: 'Tactics', base: 'INT' },
        wildernessSurvival: { name: 'Wilderness Survival', base: 'INT' },
        brawling: { name: 'Brawling', base: 'DEX' },
        evasion: { name: 'Evasion', base: 'DEX' },
        martialArts: { name: 'Martial Arts x2', base: 'DEX' },
        meleeWeapon: { name: 'Melee Weapon', base: 'DEX' },
        acting: { name: 'Acting', base: 'COOL' },
        playInstrument: { name: 'Play Instrument', base: 'TECH' },
        archery: { name: 'Archery', base: 'REF' },
        autofire: { name: 'Autofire x2', base: 'REF' },
        handgun: { name: 'Handgun', base: 'REF' },
        heavyWeapons: { name: 'Heavy Weapons x2', base: 'REF' },
        shoulderArms: { name: 'Shoulder Arms', base: 'REF' },
        bribery: { name: 'Bribery', base: 'COOL' },
        conversation: { name: 'Conversation', base: 'EMP' },
        humanPerception: { name: 'Human Perception', base: 'EMP' },
        interrogation: { name: 'Interrogation', base: 'COOL' },
        persuasion: { name: 'Persuasion', base: 'COOL' },
        personalGrooming: { name: 'Personal Grooming', base: 'COOL' },
        streetwise: { name: 'Streetwise', base: 'COOL' },
        trading: { name: 'Trading', base: 'COOL' },
        wardrobeStyle: { name: 'Wardrobe & Style', base: 'COOL' },
        airVehicleTech: { name: 'Air Vehicle Tech', base: 'TECH' },
        basicTech: { name: 'Basic Tech', base: 'TECH' },
        cybertech: { name: 'Cybertech', base: 'TECH' },
        demolitions: { name: 'Demolitions x2', base: 'TECH' },
        electronicsSecurity: { name: 'Electr./Security Tech x2', base: 'TECH' },
        firstAid: { name: 'First Aid', base: 'TECH' },
        forgery: { name: 'Forgery', base: 'TECH' },
        landVehicleTech: { name: 'Land Vehicle Tech', base: 'TECH' },
        paintDrawSculpt: { name: 'Paint/Draw/Sculpt', base: 'TECH' },
        paramedic: { name: 'Paramedic x2', base: 'TECH' },
        photographyFilm: { name: 'Photography/Film', base: 'TECH' },
        pickLock: { name: 'Pick Lock', base: 'TECH' },
        pickPocket: { name: 'Pick Pocket', base: 'TECH' },
        seaVehicleTech: { name: 'Sea Vehicle Tech', base: 'TECH' },
        weaponstech: { name: 'Weaponstech', base: 'TECH' },
    };

    return (
        <div className="p-2 sm:p-4 max-w-7xl mx-auto font-sans text-[10px]">
            <header className="flex justify-between items-center mb-2">
                <h1 className="text-xl font-bold uppercase">Cyberpunk RED</h1>
                <button onClick={onGoBack} className={`${currentThemeStyles.secondaryButtonClasses} flex items-center !text-xs !py-1`}>
                    <MaterialArrowBackIcon className="w-3 h-3 mr-1"/>
                    {translations['rpgSystem.backToSystemSelection'] || "Back to System Selection"}
                </button>
            </header>
            
            <div className="grid grid-cols-10 gap-1 text-center font-bold uppercase">
                {['INT','REF','DEX','TECH','COOL','WILL','LUCK','MOVE','BODY','EMP'].map(s => <div key={s} className="border-2 border-current p-1">{s}</div>)}
                {[...Array(10)].map((_, i) => <div key={i} className="border-2 border-current p-1 h-8"></div>)}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-1 mt-1">
                <div className="space-y-1">
                    <Section title="Awareness" currentThemeStyles={currentThemeStyles}>{Object.values(skills).slice(0, 6).map(s => <SkillRow key={s.name} {...s}/>)}</Section>
                    <Section title="Body" currentThemeStyles={currentThemeStyles}>{Object.values(skills).slice(6, 11).map(s => <SkillRow key={s.name} {...s}/>)}</Section>
                    <Section title="Control" currentThemeStyles={currentThemeStyles}>{Object.values(skills).slice(11, 16).map(s => <SkillRow key={s.name} {...s}/>)}</Section>
                    <Section title="Education" currentThemeStyles={currentThemeStyles}>{Object.values(skills).slice(16, 28).map(s => <SkillRow key={s.name} {...s}/>)}</Section>
                </div>
                 <div className="space-y-1">
                    <Section title="Education (Cont.)" currentThemeStyles={currentThemeStyles}>{Object.values(skills).slice(28, 32).map(s => <SkillRow key={s.name} {...s}/>)}</Section>
                    <Section title="Fighting" currentThemeStyles={currentThemeStyles}>{Object.values(skills).slice(32, 36).map(s => <SkillRow key={s.name} {...s}/>)}</Section>
                    <Section title="Performance" currentThemeStyles={currentThemeStyles}>{Object.values(skills).slice(36, 38).map(s => <SkillRow key={s.name} {...s}/>)}</Section>
                    <Section title="Ranged Weapons" currentThemeStyles={currentThemeStyles}>{Object.values(skills).slice(38, 43).map(s => <SkillRow key={s.name} {...s}/>)}</Section>
                    <Section title="Social" currentThemeStyles={currentThemeStyles}>{Object.values(skills).slice(43, 47).map(s => <SkillRow key={s.name} {...s}/>)}</Section>
                 </div>
                 <div className="space-y-1">
                    <Section title="Social (Cont.)" currentThemeStyles={currentThemeStyles}>{Object.values(skills).slice(47, 51).map(s => <SkillRow key={s.name} {...s}/>)}</Section>
                    <Section title="Technique" currentThemeStyles={currentThemeStyles}>{Object.values(skills).slice(51, 64).map(s => <SkillRow key={s.name} {...s}/>)}</Section>
                    <Section title="Custom Skills" currentThemeStyles={currentThemeStyles}>{Object.values(skills).slice(64).map(s => <SkillRow key={s.name} {...s}/>)}</Section>
                 </div>
            </div>

             <div className="grid grid-cols-2 gap-1 mt-1">
                <Section title="Weapons" currentThemeStyles={currentThemeStyles}>
                    <table className="w-full">
                        <thead><tr className="text-left"><th>DMG</th><th>Ammo</th><th>ROF</th><th>Notes</th></tr></thead>
                        <tbody>{[...Array(4)].map((_,i) => <tr key={i}>{[...Array(4)].map((_,j) => <td className="p-0.5"><input className="w-full bg-transparent border-b border-current/20"/></td>)}</tr>)}</tbody>
                    </table>
                </Section>
                <div className="space-y-1">
                    <div className="grid grid-cols-[auto,1fr,auto] items-center gap-1">
                        <label className="font-bold">HIT POINTS</label>
                        <input className="w-full bg-black/5 dark:bg-white/5 border border-current/20 h-6"/>
                        <div>Max <span className="font-bold">Now</span></div>
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                        <Section title="Seriously Wounded" currentThemeStyles={currentThemeStyles}><input className="w-full bg-transparent text-center"/></Section>
                        <Section title="Death Save" currentThemeStyles={currentThemeStyles}><input className="w-full bg-transparent text-center"/></Section>
                        <Section title="Critical Wounds" currentThemeStyles={currentThemeStyles}><input className="w-full bg-transparent text-center"/></Section>
                    </div>
                    <Section title="Addictions" currentThemeStyles={currentThemeStyles}><textarea rows={1} className="w-full bg-transparent text-xs"></textarea></Section>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-1 mt-1">
                <Section title="Armor" currentThemeStyles={currentThemeStyles}>
                    <table className="w-full">
                        <thead><tr className="text-left"><th>Head</th><th>SP</th><th>Penalty</th></tr></thead>
                        <tbody><tr>{[...Array(3)].map((_,j) => <td className="p-0.5"><input className="w-full bg-transparent border-b border-current/20"/></td>)}</tr></tbody>
                        <thead><tr className="text-left"><th>Body</th><th>SP</th><th>Penalty</th></tr></thead>
                        <tbody><tr>{[...Array(3)].map((_,j) => <td className="p-0.5"><input className="w-full bg-transparent border-b border-current/20"/></td>)}</tr></tbody>
                        <thead><tr className="text-left"><th>Shield</th><th>SP</th><th>Penalty</th></tr></thead>
                        <tbody><tr>{[...Array(3)].map((_,j) => <td className="p-0.5"><input className="w-full bg-transparent border-b border-current/20"/></td>)}</tr></tbody>
                    </table>
                </Section>
                 <Section title="Lifepath" currentThemeStyles={currentThemeStyles}><textarea rows={5} className="w-full bg-transparent text-xs"></textarea></Section>
                 <Section title="My Stuff" currentThemeStyles={currentThemeStyles}><textarea rows={5} className="w-full bg-transparent text-xs"></textarea></Section>
            </div>


        </div>
    );
};

export default CyberpunkRedSheet;