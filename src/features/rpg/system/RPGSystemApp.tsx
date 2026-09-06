// rpg_system/RPGSystemApp.tsx
import React, { useState } from 'react';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { Translations } from '@/core/types';
import { 
  MaterialCloseIcon, MaterialKeyboardArrowDownIcon, MaterialRPGSystemIcon, MaterialSkullIcon, MaterialPetsIcon,
  MaterialDeveloperBoardIcon, MaterialFlashOnIcon, MaterialStyleIcon, MaterialPublicIcon, MaterialQuestionMarkIcon,
  MaterialPsychologyIcon, MaterialDiamondIcon, MaterialSecurityIcon, MaterialSwordsIcon,
  MaterialSpellBookIcon, MaterialAnvilIcon, MaterialSpikedMaceIcon, MaterialInfoIcon,
} from '@/shared/components/MaterialIcons';
import { WindowControls } from '@/shared/components/CommonControls';
import Dnd5eSheet from '@/features/rpg/system/sheets/dnd5e/Dnd5eSheet';
import Pathfinder2eSheet from '@/features/rpg/system/sheets/pathfinder2e/Pathfinder2eSheet';
import VampireTheMasqueradeSheet from '@/features/rpg/system/sheets/vampire/VampireTheMasqueradeSheet';
import FinalFantasySheet from '@/features/rpg/system/sheets/final_fantasy/FinalFantasySheet';
import TheWitcherSheet from '@/features/rpg/system/sheets/thewitcher/TheWitcherSheet';
import Cthulhu7eSheet from '@/features/rpg/system/sheets/cthulhu/Cthulhu7eSheet';
import Werewolf5eSheet from '@/features/rpg/system/sheets/werewolf/Werewolf5eSheet';
import OrdemParanormalSheet from '@/features/rpg/system/sheets/ordem_paranormal/OrdemParanormalSheet';
import TormentaSheet from '@/features/rpg/system/sheets/tormenta/TormentaSheet';
import ThreeDetVictorySheet from '@/features/rpg/system/sheets/3dt_victory/ThreeDetVictorySheet';
import AssimilacaoSheet from '@/features/rpg/system/sheets/assimilacao/AssimilacaoSheet';
import CyberpunkRedSheet from '@/features/rpg/system/sheets/cyberpunk_red/CyberpunkRedSheet';
import GurpsSheet from '@/features/rpg/system/sheets/gurps/GurpsSheet';
import MutantesMalfeitoresSheet from '@/features/rpg/system/sheets/mutantes_malfeitores/MutantesMalfeitoresSheet';
import WfrpSheet from '@/features/rpg/system/sheets/wfrp/WfrpSheet';
import ShadowrunSheet from '@/features/rpg/system/sheets/shadowrun/ShadowrunSheet';


interface RPGSystemAppProps {
  currentThemeStyles: ThemeModeStyles;
  translations: Translations;
  onMinimize: () => void;
  onClose: () => void;
  activeUserId: number | null;
}

type RPGSystem = 'dnd5e' | 'pathfinder2e' | 'vampire' | 'finalfantasy4e' | 'thewitcher' | 'cthulhu7e' | 'werewolf5e' | 
                 'ordemparanormal' | 'tormenta' | '3dtvictory' | 'assimilacao' | 'cyberpunkred' | 'gurps' |
                 'mutantesemalfeitores' | 'wfrp' | 'shadowrun' | null;

interface SystemInfo {
  id: RPGSystem;
  nameKey: string;
  defaultName: string;
  genreKey: string;
  defaultGenre: string;
  icon: React.ReactNode;
}


export const RPGSystemApp: React.FC<RPGSystemAppProps> = ({
  currentThemeStyles,
  translations,
  onMinimize,
  onClose,
  activeUserId,
}) => {
  const [selectedSystem, setSelectedSystem] = useState<RPGSystem>(null);
  const [currentPage, setCurrentPage] = useState(1);
  
  const handleGoBack = () => {
    setSelectedSystem(null);
  };
  
  const systems: SystemInfo[] = [
    { id: 'dnd5e', nameKey: 'rpgSystem.dnd5e', defaultName: 'Dungeons & Dragons 5e', genreKey: 'rpgSystem.genre.highFantasy', defaultGenre: 'Alta Fantasia', icon: <MaterialPetsIcon className="w-8 h-8 mx-auto mb-2" /> },
    { id: 'pathfinder2e', nameKey: 'rpgSystem.pathfinder2e', defaultName: 'Pathfinder 2e', genreKey: 'rpgSystem.genre.highFantasy', defaultGenre: 'Alta Fantasia', icon: <MaterialSwordsIcon className="w-8 h-8 mx-auto mb-2" /> },
    { id: 'vampire', nameKey: 'rpgSystem.vampireTheMasquerade', defaultName: 'Vampiro: A Máscara 5e', genreKey: 'rpgSystem.genre.gothicHorror', defaultGenre: 'Horror Gótico', icon: <MaterialSkullIcon className="w-8 h-8 mx-auto mb-2" /> },
    { id: 'werewolf5e', nameKey: 'rpgSystem.werewolfTheApocalypse', defaultName: 'Lobisomem: O Apocalipse 5e', genreKey: 'rpgSystem.genre.gothicHorror', defaultGenre: 'Horror Gótico', icon: <MaterialPetsIcon className="w-8 h-8 mx-auto mb-2" /> },
    { id: 'ordemparanormal', nameKey: 'rpgSystem.ordemParanormal', defaultName: 'Ordem Paranormal', genreKey: 'rpgSystem.genre.investigativeHorror', defaultGenre: 'Horror Investigativo', icon: <MaterialQuestionMarkIcon className="w-8 h-8 mx-auto mb-2" /> },
    { id: 'cthulhu7e', nameKey: 'rpgSystem.callOfCthulhu7e', defaultName: 'O Chamado de Cthulhu 7e', genreKey: 'rpgSystem.genre.cosmicHorror', defaultGenre: 'Horror Cósmico', icon: <MaterialPsychologyIcon className="w-8 h-8 mx-auto mb-2" /> },
    { id: 'tormenta', nameKey: 'rpgSystem.tormenta', defaultName: 'Tormenta RPG', genreKey: 'rpgSystem.genre.fantasy', defaultGenre: 'Fantasia', icon: <MaterialSpellBookIcon className="w-8 h-8 mx-auto mb-2" /> },
    { id: 'cyberpunkred', nameKey: 'rpgSystem.cyberpunk', defaultName: 'Cyberpunk RED', genreKey: 'rpgSystem.genre.cyberpunk', defaultGenre: 'Cyberpunk', icon: <MaterialDeveloperBoardIcon className="w-8 h-8 mx-auto mb-2" /> },
    { id: 'shadowrun', nameKey: 'rpgSystem.shadowrun', defaultName: 'Shadowrun', genreKey: 'rpgSystem.genre.cyberFantasy', defaultGenre: 'Cyber-Fantasia', icon: <MaterialDeveloperBoardIcon className="w-8 h-8 mx-auto mb-2" /> },
    { id: 'mutantesemalfeitores', nameKey: 'rpgSystem.mutantesMalfeitores', defaultName: 'Mutantes & Malfeitores', genreKey: 'rpgSystem.genre.superhero', defaultGenre: 'Super-Heróis', icon: <MaterialFlashOnIcon className="w-8 h-8 mx-auto mb-2" /> },
    { id: '3dtvictory', nameKey: 'rpgSystem.threeDetVictory', defaultName: '3D&T Victory', genreKey: 'rpgSystem.genre.animeGeneric', defaultGenre: 'Anime/Genérico', icon: <MaterialStyleIcon className="w-8 h-8 mx-auto mb-2" /> },
    { id: 'gurps', nameKey: 'rpgSystem.gurps', defaultName: 'GURPS', genreKey: 'rpgSystem.genre.universal', defaultGenre: 'Universal', icon: <MaterialPublicIcon className="w-8 h-8 mx-auto mb-2" /> },
    { id: 'wfrp', nameKey: 'rpgSystem.wfrp', defaultName: 'Warhammer Fantasy', genreKey: 'rpgSystem.genre.darkFantasy', defaultGenre: 'Fantasia Sombria', icon: <MaterialAnvilIcon className="w-8 h-8 mx-auto mb-2" /> },
    { id: 'finalfantasy4e', nameKey: 'rpgSystem.finalFantasy', defaultName: 'Final Fantasy RPG 4e', genreKey: 'rpgSystem.genre.fantasy', defaultGenre: 'Fantasia', icon: <MaterialDiamondIcon className="w-8 h-8 mx-auto mb-2" /> },
    { id: 'thewitcher', nameKey: 'rpgSystem.theWitcher', defaultName: 'The Witcher RPG', genreKey: 'rpgSystem.genre.darkFantasy', defaultGenre: 'Fantasia Sombria', icon: <MaterialSpikedMaceIcon className="w-8 h-8 mx-auto mb-2" /> },
    { id: 'assimilacao', nameKey: 'rpgSystem.assimilacao', defaultName: 'Assimilação RPG', genreKey: 'rpgSystem.genre.sciFiHorror', defaultGenre: 'Horror Sci-Fi', icon: <MaterialSecurityIcon className="w-8 h-8 mx-auto mb-2" /> }
  ];

  // Pagination logic
  const SYSTEMS_PER_PAGE = 8;
  const totalPages = Math.ceil(systems.length / SYSTEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * SYSTEMS_PER_PAGE;
  const endIndex = startIndex + SYSTEMS_PER_PAGE;
  const currentSystems = systems.slice(startIndex, endIndex);

  const renderContent = () => {
    if (!activeUserId) {
      return (
        <div className="flex items-center justify-center h-full p-6">
          <div className={`p-4 rounded-md flex flex-col items-center text-sm text-center ${currentThemeStyles.dashboardSectionClasses} !bg-blue-100 dark:!bg-blue-800/60 !border-blue-300 dark:!border-blue-600/80 text-blue-700 dark:text-blue-200`} role="alert">
              <MaterialInfoIcon className="w-8 h-8 mb-3" />
              <p>{translations['general.selectProfileToContinue'] || "Por favor, crie ou selecione um perfil de usuário para continuar."}</p>
          </div>
        </div>
      );
    }

    switch (selectedSystem) {
      case 'dnd5e':
        return <Dnd5eSheet currentThemeStyles={currentThemeStyles} translations={translations} activeUserId={activeUserId} onGoBack={handleGoBack}/>;
      case 'pathfinder2e':
        return <Pathfinder2eSheet currentThemeStyles={currentThemeStyles} translations={translations} activeUserId={activeUserId} onGoBack={handleGoBack}/>;
      case 'vampire':
        return <VampireTheMasqueradeSheet currentThemeStyles={currentThemeStyles} translations={translations} activeUserId={activeUserId} onGoBack={handleGoBack}/>;
      case 'finalfantasy4e':
        return <FinalFantasySheet currentThemeStyles={currentThemeStyles} translations={translations} activeUserId={activeUserId} onGoBack={handleGoBack}/>;
      case 'thewitcher':
        return <TheWitcherSheet currentThemeStyles={currentThemeStyles} translations={translations} activeUserId={activeUserId} onGoBack={handleGoBack}/>;
      case 'cthulhu7e':
        return <Cthulhu7eSheet currentThemeStyles={currentThemeStyles} translations={translations} activeUserId={activeUserId} onGoBack={handleGoBack}/>;
      case 'werewolf5e':
        return <Werewolf5eSheet currentThemeStyles={currentThemeStyles} translations={translations} activeUserId={activeUserId} onGoBack={handleGoBack}/>;
      case 'ordemparanormal':
        return <OrdemParanormalSheet currentThemeStyles={currentThemeStyles} translations={translations} activeUserId={activeUserId} onGoBack={handleGoBack}/>;
      case 'tormenta':
        return <TormentaSheet currentThemeStyles={currentThemeStyles} translations={translations} activeUserId={activeUserId} onGoBack={handleGoBack}/>;
      case '3dtvictory':
        return <ThreeDetVictorySheet currentThemeStyles={currentThemeStyles} translations={translations} activeUserId={activeUserId} onGoBack={handleGoBack}/>;
      case 'assimilacao':
        return <AssimilacaoSheet currentThemeStyles={currentThemeStyles} translations={translations} activeUserId={activeUserId} onGoBack={handleGoBack}/>;
      case 'cyberpunkred':
        return <CyberpunkRedSheet currentThemeStyles={currentThemeStyles} translations={translations} activeUserId={activeUserId} onGoBack={handleGoBack}/>;
      case 'gurps':
        return <GurpsSheet currentThemeStyles={currentThemeStyles} translations={translations} activeUserId={activeUserId} onGoBack={handleGoBack}/>;
      case 'mutantesemalfeitores':
        return <MutantesMalfeitoresSheet currentThemeStyles={currentThemeStyles} translations={translations} activeUserId={activeUserId} onGoBack={handleGoBack}/>;
      case 'wfrp':
        return <WfrpSheet currentThemeStyles={currentThemeStyles} translations={translations} activeUserId={activeUserId} onGoBack={handleGoBack}/>;
      case 'shadowrun':
        return <ShadowrunSheet currentThemeStyles={currentThemeStyles} translations={translations} activeUserId={activeUserId} onGoBack={handleGoBack}/>;
      default:
        return (
           <div className="flex flex-col items-center justify-between h-full p-4">
             <div>
              <h2 className="text-xl font-semibold mb-2">
                {translations['rpgSystem.title'] || "Seleção de Sistema de RPG"}
              </h2>
              <p className="text-sm opacity-80 mb-6 text-center max-w-lg">
                {translations['rpgSystem.selectPrompt'] || "Escolha um sistema para visualizar ou preencher uma ficha de personagem."}
              </p>
            </div>

            <div className="w-full grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {currentSystems.map((system) => ( // Use currentSystems here
                <button
                  key={system.id}
                  onClick={() => setSelectedSystem(system.id)}
                  className={`${currentThemeStyles.secondaryButtonClasses} h-40 flex flex-col items-center justify-center text-center p-2 focus:scale-105 hover:scale-105 active:scale-100`}
                  aria-label={translations[system.nameKey] || system.defaultName}
                >
                  <div className={`${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''} opacity-90`} style={!currentThemeStyles.text.startsWith('text-') ? { color: currentThemeStyles.text } : {}}>
                    {system.icon}
                  </div>
                  <span className="font-semibold text-sm leading-tight mt-1">{translations[system.nameKey] || system.defaultName}</span>
                  <span className="text-xs opacity-70 mt-1">{translations[system.genreKey] || system.defaultGenre}</span>
                </button>
              ))}
            </div>
            
            {/* Pagination Controls */}
            <div className="flex items-center justify-center space-x-2 mt-6">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <button 
                      key={page}
                      onClick={() => setCurrentPage(page)} 
                      disabled={currentPage === page}
                      className={`w-4 h-4 rounded-full transition-colors ${currentPage === page ? currentThemeStyles.primaryButtonClasses : `${currentThemeStyles.secondaryButtonClasses} opacity-50 hover:opacity-100`}`}
                      aria-label={`Página ${page}`}
                    ></button>
                ))}
            </div>
          </div>
        );
    }
  };

  const getTitle = () => {
    let systemTitle = translations['sidebar.rpgSystem'] || "Sistema RPG";
    if (selectedSystem) {
        const selectedSystemInfo = systems.find(s => s.id === selectedSystem);
        if (selectedSystemInfo) {
            systemTitle += ` - ${translations[selectedSystemInfo.nameKey] || selectedSystemInfo.defaultName}`;
        }
    }
    return systemTitle;
  }
  
  return (
    <div className={`${currentThemeStyles.cardClasses} flex flex-col h-screen max-h-screen overflow-hidden`}>
      <div className={`${currentThemeStyles.cardTitleBarClasses} flex-shrink-0 flex items-center justify-between`}>
        <div className="flex items-center">
          <WindowControls />
          <h2 className="font-bold text-sm flex items-center ml-2 truncate">
            <MaterialRPGSystemIcon className="w-4 h-4 mr-2 flex-shrink-0" />
            <span className="truncate">{getTitle()}</span>
          </h2>
        </div>
        <div className="flex items-center space-x-1">
          <button
            onClick={onMinimize}
            className={`${currentThemeStyles.secondaryButtonClasses} !p-1 !px-1.5 text-xs !border-none !shadow-none hover:!bg-black/10 active:!bg-black/20`}
            aria-label={translations['rpgSystem.minimizeWindow'] || "Minimizar Janela do Sistema RPG"}
            title={translations['rpgSystem.minimizeWindow'] || "Minimizar Janela do Sistema RPG"}
          >
            <MaterialKeyboardArrowDownIcon className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className={`${currentThemeStyles.secondaryButtonClasses} !p-1 !px-1.5 text-xs !border-none !shadow-none hover:!bg-black/10 active:!bg-black/20`}
            aria-label={translations['rpgSystem.closeWindowLabel'] || "Fechar Sistema RPG"}
            title={translations['rpgSystem.closeWindowTitle'] || "Fechar Sistema RPG"}
          >
            <MaterialCloseIcon className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="flex-grow overflow-y-auto custom-scrollbar" style={{backgroundColor: currentThemeStyles.bodyBg.startsWith('#') || currentThemeStyles.bodyBg.startsWith('rgb') ? currentThemeStyles.bodyBg : undefined}}>
        {renderContent()}
      </div>
    </div>
  );
};