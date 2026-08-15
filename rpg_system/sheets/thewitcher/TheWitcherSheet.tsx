// rpg_system/sheets/thewitcher/TheWitcherSheet.tsx
import React from 'react';
import { ThemeModeStyles } from '../../../themes/defaultTheme';
import { Translations } from '../../../types';
import { MaterialArrowBackIcon } from '../../../components/shared/MaterialIcons';

interface TheWitcherSheetProps {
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
        <h3 className={sectionTitleClasses}>{translations[titleKey] || titleKey}</h3>
        {children}
      </div>
    );
};

const LabeledInput: React.FC<{ name: string; labelKey: string; translations: Translations; className?: string; type?: string }> = ({ name, labelKey, translations, className, type = "text" }) => (
  <div className={`flex flex-col flex-grow ${className}`}>
    <label className="text-[9px] uppercase font-semibold opacity-80">{translations[labelKey] || labelKey}</label>
    <input name={name} type={type} className="w-full bg-transparent border-b-2 border-current/30 p-0.5 text-sm focus:outline-none focus:border-current/80" />
  </div>
);

const StatInput: React.FC<{ name: string; label: string; className?: string; }> = ({ name, label, className = '' }) => (
    <div className={`flex items-center justify-between border-b border-current/30 py-0.5 ${className}`}>
        <label className="text-sm font-semibold">{label}</label>
        <input name={name} className="w-12 bg-transparent text-center font-bold text-lg focus:outline-none" />
    </div>
);

const SkillBlock: React.FC<{ titleKey: string; skills: string[]; translations: Translations }> = ({ titleKey, skills, translations }) => (
    <div className="mb-2">
        <h4 className="font-bold text-xs uppercase border-b border-current/50 mb-1">{translations[titleKey] || titleKey}</h4>
        <div className="space-y-0.5">
            {skills.map(skillKey => (
                <div key={skillKey} className="flex items-center justify-between">
                    <label className="text-xs">{translations[`witcher.skill.${skillKey}`] || skillKey}</label>
                    <input name={`skill_${skillKey}`} type="number" className="w-8 h-5 text-center bg-black/5 dark:bg-white/5 rounded-sm" />
                </div>
            ))}
        </div>
    </div>
);


const TheWitcherSheet: React.FC<TheWitcherSheetProps> = ({ translations, onGoBack, currentThemeStyles }) => {

    const mainStats = ['int', 'ref', 'dex', 'body', 'spd', 'emp', 'cra', 'will', 'luck'];
    const derivedStats = ['stun', 'run', 'leap', 'hp', 'sta', 'enc', 'rec', 'punch', 'kick'];
    const skillGroups = {
        intelligence: ['awareness', 'business', 'deduction', 'education', 'commonSpeech', 'elderSpeech', 'dwarven', 'monsterLore', 'socialEtiquette', 'streetwise', 'tactics', 'teaching', 'wildernessSurvival'],
        reflex: ['brawling', 'dodgeEscape', 'melee', 'riding', 'sailing', 'smallBlades', 'staffSpear', 'swordsmanship'],
        dexterity: ['archery', 'athletics', 'crossbow', 'sleightOfHand', 'stealth'],
        body: ['physique', 'endurance'],
        empathy: ['charisma', 'deceit', 'fineArts', 'gambling', 'groomingAndStyle', 'humanPerception', 'leadership', 'performance', 'persuasion', 'seduction'],
        craft: ['alchemy', 'crafting', 'disguise', 'firstAid', 'forgery', 'pickLock', 'trapCrafting'],
        will: ['courage', 'hexWeaving', 'intimidation', 'spellCasting', 'resistMagic', 'resistCoercion', 'ritualCrafting'],
    };

    return (
        <div className="p-2 sm:p-4 max-w-7xl mx-auto font-sans text-sm">
             <header className="flex justify-between items-center mb-4">
                <h1 className="text-2xl font-bold">The Witcher RPG</h1>
                <button onClick={onGoBack} className={`${currentThemeStyles.secondaryButtonClasses} flex items-center`}>
                    <MaterialArrowBackIcon className="w-4 h-4 mr-2"/>
                    {translations['rpgSystem.backToSystemSelection'] || "Back to System Selection"}
                </button>
            </header>
            
            {/* Page 1 Layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Left Column */}
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <LabeledInput name="name" labelKey="witcher.name" translations={translations} />
                        <LabeledInput name="race" labelKey="witcher.race" translations={translations} />
                        <LabeledInput name="gender" labelKey="witcher.gender" translations={translations} />
                        <LabeledInput name="age" labelKey="witcher.age" translations={translations} />
                    </div>
                    <Section titleKey="witcher.definingSkill" translations={translations} className="!p-1" currentThemeStyles={currentThemeStyles}>
                        <input name="definingSkill" className="w-full bg-transparent text-center" />
                    </Section>
                    <Section titleKey="witcher.profession" translations={translations} className="!p-1" currentThemeStyles={currentThemeStyles}>
                        <input name="profession" className="w-full bg-transparent text-center" />
                    </Section>
                    <div className="grid grid-cols-2 gap-4">
                        <Section titleKey="witcher.socialStanding" translations={translations} className="!p-1" currentThemeStyles={currentThemeStyles}>
                            <input name="socialStanding" className="w-full bg-transparent" />
                        </Section>
                        <Section titleKey="witcher.perks" translations={translations} className="!p-1" currentThemeStyles={currentThemeStyles}>
                            <textarea name="perks" rows={2} className="w-full bg-transparent text-xs"></textarea>
                        </Section>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>{mainStats.map(stat => <StatInput key={stat} name={stat} label={translations[`witcher.${stat}`] || stat.toUpperCase()} />)}</div>
                        <div>{derivedStats.map(stat => <StatInput key={stat} name={stat} label={translations[`witcher.${stat}`] || stat.toUpperCase()} />)}</div>
                    </div>
                </div>

                {/* Middle Column */}
                <div className="space-y-4">
                    <Section titleKey="witcher.professionAbilities" translations={translations} currentThemeStyles={currentThemeStyles}>
                        <textarea name="professionAbilities" rows={5} className="w-full bg-transparent text-xs"></textarea>
                    </Section>
                    <div className="grid grid-cols-2 gap-4">
                        <SkillBlock titleKey="witcher.intelligenceSkills" skills={skillGroups.intelligence} translations={translations} />
                        <SkillBlock titleKey="witcher.reflexSkills" skills={skillGroups.reflex} translations={translations} />
                    </div>
                    <SkillBlock titleKey="witcher.bodySkills" skills={skillGroups.body} translations={translations} />
                    <SkillBlock titleKey="witcher.dexteritySkills" skills={skillGroups.dexterity} translations={translations} />
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                     <Section titleKey="witcher.armor" translations={translations} className="!p-1" currentThemeStyles={currentThemeStyles}>
                        <table className="w-full text-xs text-center">
                            <thead><tr><th>{translations['witcher.armor.location'] || 'Location'}</th><th>SP</th><th>{translations['witcher.armor.damage'] || 'Damage'}</th></tr></thead>
                            <tbody>
                                {['head', 'torso', 'rArm', 'lArm', 'rLeg', 'lLeg'].map(loc => (
                                    <tr key={loc}><td className="font-semibold">{translations[`witcher.armor.${loc}`] || loc}</td>
                                        <td><input name={`armor_${loc}_sp`} className="w-full bg-transparent text-center"/></td>
                                        <td><input name={`armor_${loc}_dmg`} className="w-full bg-transparent text-center"/></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </Section>
                    <SkillBlock titleKey="witcher.empathySkills" skills={skillGroups.empathy} translations={translations} />
                    <SkillBlock titleKey="witcher.craftSkills" skills={skillGroups.craft} translations={translations} />
                    <SkillBlock titleKey="witcher.willSkills" skills={skillGroups.will} translations={translations} />
                </div>
            </div>

            {/* Page 2 Layout */}
            <div className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
                 <div className="lg:col-span-2">
                    <Section titleKey="witcher.backupWeapons" translations={translations} currentThemeStyles={currentThemeStyles}>
                        <table className="w-full text-xs">
                            <thead><tr className="text-left"><th>{translations['witcher.name']||'Name'}</th><th>WA</th><th>DMG</th><th>REL.</th><th>Hands</th><th>RNG</th><th>Effect</th><th>Conc.</th><th>EN</th><th>Weight</th></tr></thead>
                            <tbody>
                                {[...Array(3)].map((_, i) => (<tr key={i}>{Array.from({length:10}).map((_,j) => <td><input name={`bkup_${i}_${j}`} className="w-full bg-transparent border-b border-current/20"/></td>)}</tr>))}
                            </tbody>
                        </table>
                    </Section>
                    <Section titleKey="witcher.gear" translations={translations} className="mt-4" currentThemeStyles={currentThemeStyles}>
                        <textarea name="gear" rows={8} className="w-full bg-transparent text-xs"></textarea>
                    </Section>
                 </div>
                 <div className="space-y-4">
                    <Section titleKey="witcher.shield" translations={translations} currentThemeStyles={currentThemeStyles}>
                        <div className="grid grid-cols-2 gap-2">
                            <LabeledInput name="shield_location" labelKey="witcher.shield.location" translations={translations}/>
                            <LabeledInput name="shield_held" labelKey="witcher.shield.held" translations={translations}/>
                            <LabeledInput name="shield_sp" labelKey="witcher.shield.sp" translations={translations}/>
                            <LabeledInput name="shield_dmg" labelKey="witcher.shield.dmg" translations={translations}/>
                        </div>
                        <textarea name="shield_notes" placeholder={translations['witcher.notes'] || 'Notes'} rows={1} className="w-full bg-transparent text-xs mt-1 border-t border-current/30 pt-1"></textarea>
                    </Section>
                    <Section titleKey="witcher.encumbrance" translations={translations} currentThemeStyles={currentThemeStyles}><textarea name="encumbrance_penalties" rows={2} className="w-full bg-transparent text-xs"/></Section>
                    <Section titleKey="witcher.money" translations={translations} currentThemeStyles={currentThemeStyles}>
                         <LabeledInput name="money_crowns" labelKey="witcher.money.crowns" translations={translations}/>
                         <textarea name="money_valuables" placeholder={translations['witcher.money.valuables'] || 'Valuables'} rows={2} className="w-full bg-transparent text-xs mt-1"></textarea>
                    </Section>
                     <Section titleKey="witcher.components" translations={translations} currentThemeStyles={currentThemeStyles}><textarea name="components" rows={5} className="w-full bg-transparent text-xs"/></Section>
                 </div>
            </div>

            {/* Page 3 Layout */}
             <div className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
                 <div className="lg:col-span-2">
                    <Section titleKey="witcher.spells" translations={translations} currentThemeStyles={currentThemeStyles}>
                         <table className="w-full text-xs">
                            <thead><tr className="text-left"><th>{translations['witcher.name']||'Name'}</th><th>Cost</th><th>Effect</th><th>RNG</th><th>Duration</th></tr></thead>
                            <tbody>{[...Array(8)].map((_, i) => (<tr key={i}>{Array.from({length:5}).map((_,j) => <td><input name={`spell_${i}_${j}`} className="w-full bg-transparent border-b border-current/20"/></td>)}</tr>))}</tbody>
                        </table>
                    </Section>
                    <Section titleKey="witcher.rituals" translations={translations} className="mt-4" currentThemeStyles={currentThemeStyles}>
                         <table className="w-full text-xs">
                            <thead><tr className="text-left"><th>{translations['witcher.name']||'Name'}</th><th>Cost</th><th>Effect</th><th>Time</th><th>DC</th><th>Duration</th><th>{translations['witcher.components']||'Components'}</th></tr></thead>
                            <tbody>{[...Array(4)].map((_, i) => (<tr key={i}>{Array.from({length:7}).map((_,j) => <td><input name={`ritual_${i}_${j}`} className="w-full bg-transparent border-b border-current/20"/></td>)}</tr>))}</tbody>
                        </table>
                    </Section>
                 </div>
                 <div className="space-y-4">
                    <Section titleKey="witcher.vigor" translations={translations} currentThemeStyles={currentThemeStyles}><input name="vigor" type="number" className="w-full bg-transparent text-center text-lg"/></Section>
                    <Section titleKey="witcher.stamina" translations={translations} currentThemeStyles={currentThemeStyles}><input name="stamina" type="number" className="w-full bg-transparent text-center text-lg"/></Section>
                    <Section titleKey="witcher.focus" translations={translations} currentThemeStyles={currentThemeStyles}><input name="focus" type="number" className="w-full bg-transparent text-center text-lg"/></Section>
                    <Section titleKey="witcher.hexes" translations={translations} currentThemeStyles={currentThemeStyles}><textarea name="hexes" rows={5} className="w-full bg-transparent text-xs"/></Section>
                 </div>
            </div>
             
             {/* Page 4 Layout */}
             <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                    <Section titleKey="witcher.appearance" translations={translations} currentThemeStyles={currentThemeStyles}>
                        <LabeledInput name="appearance_clothing" labelKey="witcher.appearance.clothing" translations={translations}/>
                        <LabeledInput name="appearance_personality" labelKey="witcher.appearance.personality" translations={translations}/>
                        <LabeledInput name="appearance_hairstyle" labelKey="witcher.appearance.hairstyle" translations={translations}/>
                        <LabeledInput name="appearance_affectations" labelKey="witcher.appearance.affectations" translations={translations}/>
                        <LabeledInput name="appearance_valued_person" labelKey="witcher.appearance.valuedPerson" translations={translations}/>
                        <LabeledInput name="appearance_value" labelKey="witcher.appearance.value" translations={translations}/>
                        <LabeledInput name="appearance_feelings" labelKey="witcher.appearance.feelingsOnPeople" translations={translations}/>
                    </Section>
                    <Section titleKey="witcher.campaignNotes" translations={translations} className="mt-4" currentThemeStyles={currentThemeStyles}>
                        <textarea name="campaignNotes" rows={10} className="w-full bg-transparent text-xs"></textarea>
                    </Section>
                </div>
                 <div>
                    <Section titleKey="witcher.earlyLife" translations={translations} currentThemeStyles={currentThemeStyles}>
                        <textarea name="earlyLife" rows={5} className="w-full bg-transparent text-xs"></textarea>
                    </Section>
                    <Section titleKey="witcher.lifeEvents" translations={translations} className="mt-4" currentThemeStyles={currentThemeStyles}>
                        <textarea name="lifeEvents" rows={12} className="w-full bg-transparent text-xs"></textarea>
                    </Section>
                 </div>
             </div>
        </div>
    );
};

export default TheWitcherSheet;