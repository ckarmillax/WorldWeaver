// rpg_system/sheets/dnd5e/Dnd5eSheet.tsx
import React, { useState } from 'react';
import { ThemeModeStyles } from '../../../themes/defaultTheme';
import { Translations } from '../../../types';
import { MaterialArrowBackIcon } from '../../../components/shared/MaterialIcons';

interface Dnd5eSheetProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  activeUserId: number | null;
  onGoBack: () => void;
}

const Dnd5eSheet: React.FC<Dnd5eSheetProps> = ({ currentThemeStyles, translations, activeUserId, onGoBack }) => {
  const [sheetData, setSheetData] = useState<Record<string, any>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const { checked } = e.target as HTMLInputElement;
    setSheetData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Standardized styles from theme
  const sectionClasses = `${currentThemeStyles.dashboardSectionClasses} !p-3 !bg-opacity-40 rounded-lg`;
  const sectionTitleClasses = `text-center font-bold text-sm uppercase mb-2 pb-1 border-b ${currentThemeStyles.cardTitleBarClasses.match(/border-(.+)/)?.[0] || 'border-gray-500'}`;
  const headerInputClasses = `w-full bg-transparent border-b-2 ${currentThemeStyles.dashboardSectionHeaderTextClasses.split(' ').find(c => c.startsWith('border-')) || 'border-current/30'} focus:outline-none focus:border-current/80 p-1 text-sm`;
  const labelClasses = "text-xs font-bold uppercase tracking-wider opacity-80";
  const statBoxClasses = `${sectionClasses} flex flex-col items-center w-full sm:w-24 h-28 justify-between`;
  const smallInputClasses = "w-16 text-center text-3xl font-bold bg-transparent focus:outline-none p-1";
  const modifierInputClasses = "w-10 h-10 text-center text-lg font-bold bg-black/10 dark:bg-white/10 rounded-full mt-1 p-1 focus:outline-none focus:ring-1 focus:ring-current";
  const decoratedTextareaClasses = `w-full h-full bg-black/5 dark:bg-white/5 rounded-md p-2 focus:outline-none focus:ring-2 ${currentThemeStyles.primaryButtonClasses.match(/focus:ring-(.+?)(?:\s|$|\[)/)?.[0] || 'focus:ring-indigo-500'} text-sm`;
  const skillRowClasses = `flex items-center space-x-2 p-1 rounded transition-colors duration-150`;

  const skillList = [
    { name: 'acrobatics', attr: 'des' }, { name: 'animalHandling', attr: 'sab' }, { name: 'arcana', attr: 'int' },
    { name: 'athletics', attr: 'for' }, { name: 'deception', attr: 'car' }, { name: 'history', attr: 'int' },
    { name: 'insight', attr: 'sab' }, { name: 'intimidation', attr: 'car' }, { name: 'investigation', attr: 'int' },
    { name: 'medicine', attr: 'sab' }, { name: 'nature', attr: 'int' }, { name: 'perception', attr: 'sab' },
    { name: 'performance', attr: 'car' }, { name: 'persuasion', attr: 'car' }, { name: 'religion', attr: 'int' },
    { name: 'sleightOfHand', attr: 'des' }, { name: 'stealth', attr: 'des' }, { name: 'survival', attr: 'sab' }
  ];

  return (
    <div className="p-2 sm:p-4 lg:p-6 max-w-7xl mx-auto font-sans text-sm">
      {/* Sheet Header */}
      <header className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Dungeons & Dragons 5e</h1>
        <button
          onClick={onGoBack}
          className={`${currentThemeStyles.secondaryButtonClasses} flex items-center`}
        >
          <MaterialArrowBackIcon className="w-4 h-4 mr-2"/>
          {translations['rpgSystem.backToSystemSelection'] || "Back to System Selection"}
        </button>
      </header>

      {/* Top Info Section */}
      <section className={`${sectionClasses} !p-3 mb-4`}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-3">
            <div className="md:col-span-1">
                <label className={labelClasses}>{translations['dnd5e.characterName'] || "Nome do Personagem"}</label>
                <input name="characterName" onChange={handleChange} className={headerInputClasses} />
            </div>
            <div className="md:col-span-2 grid grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-2">
                <div><label className={labelClasses}>{translations['dnd5e.classLevel'] || "Classe & Nível"}</label><input name="classLevel" onChange={handleChange} className={headerInputClasses}/></div>
                <div><label className={labelClasses}>{translations['dnd5e.background'] || "Antecedente"}</label><input name="background" onChange={handleChange} className={headerInputClasses}/></div>
                <div><label className={labelClasses}>{translations['dnd5e.playerName'] || "Nome do Jogador"}</label><input name="playerName" onChange={handleChange} className={headerInputClasses}/></div>
                <div><label className={labelClasses}>{translations['dnd5e.race'] || "Raça"}</label><input name="race" onChange={handleChange} className={headerInputClasses}/></div>
                <div><label className={labelClasses}>{translations['dnd5e.alignment'] || "Tendência"}</label><input name="alignment" onChange={handleChange} className={headerInputClasses}/></div>
                <div><label className={labelClasses}>{translations['dnd5e.experiencePoints'] || "Pontos de Experiência"}</label><input name="experiencePoints" type="number" onChange={handleChange} className={headerInputClasses}/></div>
            </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Left Column */}
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-1 gap-4">
            {['força', 'destreza', 'constituição', 'inteligência', 'sabedoria', 'carisma'].map(stat => (
              <div key={stat} className={statBoxClasses}>
                <label className={labelClasses}>{translations[`dnd5e.${stat}`] || stat.toUpperCase()}</label>
                <input name={stat} type="number" onChange={handleChange} className={smallInputClasses} />
                <input name={`${stat}Mod`} placeholder='+0' onChange={handleChange} className={modifierInputClasses} />
              </div>
            ))}
          </div>
        </div>

        {/* Middle Column */}
        <div className="space-y-4">
          <div className={`${sectionClasses}`}>
              <div className="grid grid-cols-3 gap-3">
                  <div className={`${sectionClasses} items-center !p-1`}><label className={labelClasses}>{translations['dnd5e.armorClass'] || "Classe Armd."}</label><input name="armorClass" type="number" onChange={handleChange} className="w-full h-20 text-4xl text-center bg-transparent"/></div>
                  <div className={`${sectionClasses} items-center !p-1`}><label className={labelClasses}>{translations['dnd5e.initiative'] || "Iniciativa"}</label><input name="initiative" type="number" onChange={handleChange} className="w-full h-20 text-4xl text-center bg-transparent"/></div>
                  <div className={`${sectionClasses} items-center !p-1`}><label className={labelClasses}>{translations['dnd5e.speed'] || "Desloc."}</label><input name="speed" onChange={handleChange} className="w-full h-20 text-4xl text-center bg-transparent"/></div>
              </div>
          </div>
          <div className={`${sectionClasses} flex-grow`}>
              <label className={`${labelClasses} text-center`}>{translations['dnd5e.currentHp'] || "Pontos de Vida Atuais"}</label>
              <input name="currentHp" type="number" onChange={handleChange} className="w-full text-4xl text-center p-2 bg-transparent" placeholder="0" />
              <div className="text-center text-xs border-t border-current/30 pt-1">{translations['dnd5e.maxHp'] || "PV Totais"}</div>
          </div>
          <div className={`${sectionClasses} flex-grow`}>
              <label className={`${labelClasses} text-center`}>{translations['dnd5e.tempHp'] || "Pontos de Vida Temporários"}</label>
              <input name="tempHp" type="number" onChange={handleChange} className="w-full text-2xl text-center p-2 bg-transparent" />
          </div>
          <div className="grid grid-cols-2 gap-3">
                <div className={`${sectionClasses}`}>
                  <label className={labelClasses}>{translations['dnd5e.hitDice'] || "Dados de Vida"}</label>
                  <input name="hitDice" onChange={handleChange} className="w-full text-center p-1 bg-transparent"/>
              </div>
                <div className={`${sectionClasses}`}>
                  <label className={labelClasses}>{translations['dnd5e.deathSaves'] || "Testes Contra a Morte"}</label>
                  <div className="flex items-center justify-around mt-1">
                      <div><label className="text-xs">{translations['dnd5e.successes'] || "Sucessos"}</label> <input type="checkbox"/> <input type="checkbox"/> <input type="checkbox"/></div>
                      <div><label className="text-xs">{translations['dnd5e.failures'] || "Fracassos"}</label> <input type="checkbox"/> <input type="checkbox"/> <input type="checkbox"/></div>
                  </div>
              </div>
          </div>
           <div className={sectionClasses}>
                <h4 className="text-center font-bold mb-2">{translations['dnd5e.attacksSpellcasting'] || "Ataques e Magias"}</h4>
                <div className="space-y-2">
                    {[1,2,3].map(i => (
                        <div key={i} className={`grid grid-cols-3 gap-2 p-1 rounded-md ${currentThemeStyles.dashboardSectionClasses} !bg-opacity-20`}>
                            <input name={`attackName${i}`} placeholder={translations['dnd5e.name'] || "Nome"} className="bg-transparent text-xs p-1"/>
                            <input name={`attackBonus${i}`} placeholder={translations['dnd5e.bonus'] || "Bônus"} className="bg-transparent text-xs text-center p-1"/>
                            <input name={`attackDmg${i}`} placeholder={translations['dnd5e.damageType'] || "Dano/Tipo"} className="bg-transparent text-xs p-1"/>
                        </div>
                    ))}
                </div>
                <textarea name="attacksAndSpellsText" onChange={handleChange} className={decoratedTextareaClasses + ' mt-2 min-h-[100px]'} placeholder={translations['dnd5e.attacksAndSpellsTextPlaceholder'] || "Descrição adicional..."}></textarea>
            </div>
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          <div className={`${sectionClasses} flex-grow h-40`}><label className={labelClasses}>{translations['dnd5e.personalityTraits'] || "Traços de Personalidade"}</label><textarea name="personalityTraits" onChange={handleChange} className={decoratedTextareaClasses}/></div>
          <div className={`${sectionClasses} flex-grow h-40`}><label className={labelClasses}>{translations['dnd5e.ideals'] || "Ideais"}</label><textarea name="ideals" onChange={handleChange} className={decoratedTextareaClasses}/></div>
          <div className={`${sectionClasses} flex-grow h-40`}><label className={labelClasses}>{translations['dnd5e.bonds'] || "Ligações"}</label><textarea name="bonds" onChange={handleChange} className={decoratedTextareaClasses}/></div>
          <div className={`${sectionClasses} flex-grow h-40`}><label className={labelClasses}>{translations['dnd5e.flaws'] || "Defeitos"}</label><textarea name="flaws" onChange={handleChange} className={decoratedTextareaClasses}/></div>
        </div>
      </div>

       <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
        {/* New bottom row Skills & others */}
        <div className={`${sectionClasses}`}>
          <div className="flex items-center space-x-2 mb-2">
              <input name="inspiration" type="number" onChange={handleChange} className="w-10 h-10 text-center font-bold bg-transparent border-2 rounded-lg p-1"/>
              <label className={labelClasses}>{translations['dnd5e.inspiration'] || "Inspiração"}</label>
          </div>
          <div className="flex items-center space-x-2 mb-4">
              <input name="proficiencyBonus" onChange={handleChange} className="w-10 h-10 text-center font-bold bg-transparent border-2 rounded-lg p-1"/>
              <label className={labelClasses}>{translations['dnd5e.proficiencyBonus'] || "Bônus de Proficiência"}</label>
          </div>
          <div className="space-y-2 p-2 bg-black/5 dark:bg-white/5 rounded-md mb-4">
            <h4 className={sectionTitleClasses}>{translations['dnd5e.savingThrows'] || "Testes de Resistência"}</h4>
            {['força', 'destreza', 'constituição', 'inteligência', 'sabedoria', 'carisma'].map(stat => (
              <div key={`saving-${stat}`} className="flex items-center space-x-2 text-sm">
                <input type="checkbox" name={`savingThrowProf${stat}`} onChange={handleChange} className="form-checkbox h-4 w-4 rounded-full"/>
                <input name={`savingThrow${stat}`} placeholder="+0" onChange={handleChange} className="w-10 text-center bg-transparent border-b"/>
                <label>{translations[`dnd5e.${stat}`] || stat}</label>
              </div>
            ))}
          </div>
           <div className={`${sectionClasses} flex items-center space-x-2`}>
              <input name="passivePerception" onChange={handleChange} className="w-10 h-10 text-center font-bold bg-transparent border-2 rounded-lg p-1"/>
              <label className={labelClasses}>{translations['dnd5e.passivePerception'] || "Sabedoria Passiva (Percepção)"}</label>
          </div>
        </div>
        <div className={`${sectionClasses}`}>
            <h4 className={sectionTitleClasses}>{translations['dnd5e.skills'] || "Perícias"}</h4>
            <div className="space-y-1">
              {skillList.map((skill, index) => (
                <div key={skill.name} className={`${skillRowClasses} ${index % 2 === 0 ? 'bg-black/5 dark:bg-white/5' : ''}`}>
                    <input type="checkbox" name={`skillProf${skill.name}`} onChange={handleChange} className="form-checkbox h-4 w-4 rounded-full"/>
                    <input name={`skill${skill.name}`} placeholder="+0" onChange={handleChange} className="w-10 text-center bg-transparent border-b"/>
                    <label className="text-sm">{translations[`dnd5e.skill.${skill.name}`] || skill.name} <span className="text-xs opacity-60">({skill.attr.toUpperCase()})</span></label>
                </div>
              ))}
            </div>
        </div>
        <div className="space-y-4">
             <div className={`${sectionClasses} flex-grow min-h-[200px]`}>
                <h4 className={sectionTitleClasses}>{translations['dnd5e.proficienciesLanguages'] || "Idiomas e Outras Proficiências"}</h4>
                <textarea name="proficienciesLanguages" onChange={handleChange} className={decoratedTextareaClasses}></textarea>
            </div>
            <div className={`${sectionClasses} flex-grow min-h-[200px]`}>
                <h4 className={sectionTitleClasses}>{translations['dnd5e.equipment'] || "Equipamento"}</h4>
                <textarea name="equipment" onChange={handleChange} className={decoratedTextareaClasses}></textarea>
            </div>
             <div className={`${sectionClasses} flex-grow min-h-[200px]`}>
                <h4 className={sectionTitleClasses}>{translations['dnd5e.featuresTraits'] || "Características e Habilidades"}</h4>
                <textarea name="featuresTraits" onChange={handleChange} className={decoratedTextareaClasses}></textarea>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Dnd5eSheet;