

import React from 'react';
import { InteractiveBookIntroPhaseType, Translations } from '@/core/types';
import { ThemeModeStyles } from '@/themes/defaultTheme';
import { ThemeName, ThemeMode } from '@/core/types';
import { LoadingSpinner } from '@/shared/components/LoadingSpinner'; // Import from shared location

interface InteractiveBookIntroScreenProps {
  currentPhase: InteractiveBookIntroPhaseType;
  themeStyles: ThemeModeStyles;
  activeThemeName: ThemeName;
  themeMode: ThemeMode;
  translations: Translations;
}

const InteractiveBookIntroScreen: React.FC<InteractiveBookIntroScreenProps> = ({ currentPhase, themeStyles, activeThemeName, themeMode, translations }) => {
  const isNameVisible = currentPhase >= InteractiveBookIntroPhaseType.ShowName && currentPhase < InteractiveBookIntroPhaseType.FadeOut;
  const isSloganVisible = currentPhase >= InteractiveBookIntroPhaseType.ShowSlogan && currentPhase < InteractiveBookIntroPhaseType.FadeOut;
  const isScreenFadingOut = currentPhase === InteractiveBookIntroPhaseType.FadeOut;

  const baseTransitionClasses = 'transition-all duration-1500 ease-in-out';
  const screenOpacityClass = isScreenFadingOut ? 'opacity-0' : 'opacity-100';
  
  const nameClasses = `transition-all duration-2000 ease-in-out ${
    isNameVisible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 -translate-y-2'
  }`;

  const sloganClasses = `${baseTransitionClasses} ${
    isSloganVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
  }`;

  let titleStyle = "";
  let sloganStyle = "";
  let titleFontClass = "font-extrabold";
  let sloganFontClass = "italic";
  let backgroundStyleOverride: React.CSSProperties = { backgroundColor: themeStyles.bodyBg };

  // Style adaptation logic (can be copied and adapted from TomesIntroScreen.tsx or CharacterIntroScreen.tsx)
   if (activeThemeName === 'default') {
    titleStyle = "text-[#ff8c00] [text-shadow:2px_2px_0px_#000000,4px_4px_0px_#fdf6e44d]";
    sloganStyle = "text-black [text-shadow:1px_1px_0px_#fdf6e499]";
     if (themeMode === 'dark'){
        titleStyle = "text-gray-200 [text-shadow:2px_2px_0px_#000000,4px_4px_0px_#D2691E4d]";
        sloganStyle = "text-gray-300 [text-shadow:1px_1px_0px_#00000099]";
     }
  } else if (activeThemeName === 'vampire') {
    if (themeMode === 'dark') {
      titleStyle = "text-red-500 [text-shadow:1px_1px_3px_#000000cc,2px_2px_5px_#00000099]";
      sloganStyle = "text-gray-300 [text-shadow:1px_1px_2px_#00000099]";
    } else { 
      titleStyle = "text-red-600 [text-shadow:1px_1px_3px_#00000099,2px_2px_4px_#00000066]";
      sloganStyle = "text-neutral-300 [text-shadow:1px_1px_2px_#00000077]";
    }
  } else if (activeThemeName === 'acid') {
    if (themeMode === 'dark') {
      titleStyle = "text-lime-300 [text-shadow:1px_1px_2px_#1a001acc,2px_2px_4px_#00000099]"; 
      sloganStyle = "text-lime-200 [text-shadow:1px_1px_1px_#1a001a99]"; 
    } else { 
      titleStyle = "text-lime-600 [text-shadow:1px_1px_2px_#dcfce74d,2px_2px_3px_#a7f3d033]"; 
      sloganStyle = "text-purple-700 [text-shadow:1px_1px_1px_#e9d5ff99]"; 
    }
  } else if (activeThemeName === 'purpleWitch') {
    if (themeMode === 'dark') { 
      titleStyle = "text-purple-400 [text-shadow:1px_1px_3px_#000000cc,2px_2px_6px_#4c00b099]";
      sloganStyle = "text-indigo-200 [text-shadow:1px_1px_2px_#000000bb]"; 
    } else { 
      titleStyle = "text-purple-600 [text-shadow:1px_1px_2px_#e9d5ffcc,2px_2px_4px_#c084fc99]";
      sloganStyle = "text-purple-800 [text-shadow:1px_1px_1px_#f3e8ffbb]";
    }
  } else if (activeThemeName === 'oldScroll') {
    if (themeMode === 'dark') { 
      titleStyle = "text-[#EAE0D1] [text-shadow:1px_1px_0px_#A02C2C,2px_2px_3px_#00000099]";
      sloganStyle = "text-[#D8C8B3] [text-shadow:1px_1px_1px_#000000bb]";
    } else { 
      titleStyle = "text-[#7B2424] [text-shadow:1px_1px_0px_#D8C8B3,2px_2px_2px_#4A3B3133]";
      sloganStyle = "text-[#4A3B31] [text-shadow:0px_1px_1px_#FFFFFF99]";
    }
  } else if (activeThemeName === 'kawaiiDreams') {
    if (themeMode === 'dark') { 
      titleStyle = "text-[#FFD1DC] [text-shadow:1px_1px_1px_#483D8B66,2px_2px_3px_#E6E6FA33]";
      sloganStyle = "text-[#E6E6FA] [text-shadow:1px_1px_1px_#2C2A4A99]";
    } else { 
      titleStyle = "text-[#FF69B4] [text-shadow:1px_1px_1px_#FFFACDcc,2px_2px_2px_#B0E0E699]";
      sloganStyle = "text-[#77567A] [text-shadow:0px_1px_1px_#FFFACD99]";
    }
  } else if (activeThemeName === 'pumpkinVines') {
    if (themeMode === 'dark') { 
      titleStyle = "text-[#E87500] [text-shadow:1px_1px_1px_#2A1B1799,2px_2px_3px_#00000077]";
      sloganStyle = "text-[#FAF0E6] [text-shadow:1px_1px_1px_#1A3A1A99]";
    } else { 
      titleStyle = "text-[#CC5500] [text-shadow:1px_1px_1px_#FAF0E6cc,2px_2px_2px_#79554866]";
      sloganStyle = "text-[#4A3B31] [text-shadow:0px_1px_1px_#FFF8DC99]";
    }
  } else if (activeThemeName === 'comicStory') {
    titleFontClass = "font-black";
    sloganFontClass = "font-semibold";
    if (themeMode === 'dark') { 
      titleStyle = "text-white uppercase [text-shadow:0_0_4px_#ff0000,0_0_8px_#ff0000,2px_2px_1px_#000000,3px_3px_0px_#000000]";
      sloganStyle = "text-gray-200 [text-shadow:1px_1px_1px_#000000]";
    } else { 
      titleStyle = "text-black uppercase [text-shadow:0_0_4px_#ff0000,0_0_8px_#ff0000,1px_1px_0px_#D10000]";
      sloganStyle = "text-gray-700 [text-shadow:1px_1px_1px_#FFD1DC66]";
    }
  } else if (activeThemeName === 'necroIce') {
    titleFontClass = "font-bold";
    if (themeMode === 'dark') { 
        titleStyle = "text-[#B2EBF2] [text-shadow:0_0_5px_#4DD0E1,0_0_10px_#00ACC1,1px_1px_2px_#263238]";
        sloganStyle = "text-[#ECEFF1] [text-shadow:1px_1px_1px_#263238]";
    } else { 
        titleStyle = "text-[#007C91] [text-shadow:0_0_3px_#B2EBF2,1px_1px_1px_#90A4AE]";
        sloganStyle = "text-[#455A64] [text-shadow:0_0_1px_#CFD8DC]";
    }
  } else if (activeThemeName === 'cyberpunkWorld') {
    titleFontClass = "font-mono";
    sloganFontClass = "font-mono";
    if (themeMode === 'dark') { 
      titleStyle = "text-[#00FFFF] uppercase [text-shadow:0_0_5px_#00FFFF,0_0_10px_#00FFFF,0_0_15px_#00FFFF,0_0_20px_#00FFFFcc,0_0_25px_#00FFFFaa]";
      sloganStyle = "text-[#E0F2F7] [text-shadow:0_0_3px_#E0F2F799,0_0_5px_#00FFFF77]";
    } else { 
      titleStyle = "text-[#0A1931] uppercase [text-shadow:0_0_2px_rgba(0,119,153,0.2),0_0_4px_rgba(0,119,153,0.15)]";
      sloganStyle = "text-[#0A1931] [text-shadow:0_0_2px_rgba(0,0,0,0.15)]";
    }
  } else { 
    titleStyle = "text-5xl sm:text-6xl md:text-7xl font-black text-indigo-300 [text-shadow:0_0_8px_rgba(165,180,252,0.5),0_0_12px_rgba(129,140,248,0.3)] uppercase tracking-wider";
    sloganStyle = "text-sm sm:text-base md:text-lg text-gray-300 italic";
    if (!themeStyles.bodyBg || themeStyles.bodyBg === 'transparent') {
        backgroundStyleOverride = { background: 'linear-gradient(to br, #1f2937, #3730a3, #4f46e5)' }; 
    }
  }

  return (
    <div
      className={`fixed inset-0 flex flex-col items-center justify-center p-6 ${baseTransitionClasses} ${screenOpacityClass}`}
      style={{ ...backgroundStyleOverride, color: themeStyles.text.startsWith('text-') ? undefined : themeStyles.text }}
      aria-live="polite"
      aria-busy={currentPhase !== InteractiveBookIntroPhaseType.ShowModuleContent}
    >
      <h1
        className={`text-5xl sm:text-6xl md:text-7xl mb-6 text-center ${nameClasses} ${titleFontClass} ${titleStyle}`}
      >
        {translations['intro.interactiveBook.name'] || "Teia das Narrativas"}
      </h1>
      <p
        className={`text-sm sm:text-base md:text-lg text-center max-w-md sm:max-w-lg md:max-w-xl lg:max-w-2xl ${sloganClasses} ${sloganFontClass} ${sloganStyle}`}
      >
        {translations['intro.interactiveBook.slogan'] || "Onde cada escolha é um caminho e cada caminho uma nova aventura. Teça o destino na Teia das Narrativas."}
      </p>
      {isSloganVisible && (
        <div className="mt-8">
          <LoadingSpinner className="h-8 w-8" />
        </div>
      )}
    </div>
  );
};

export default InteractiveBookIntroScreen;