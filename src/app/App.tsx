

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { IntroPhase, ThemeName, ThemeMode, UserProfile, Translations, MainApplicationView } from '@/core/types'; // Added MainApplicationView
import IntroScreen from '@/app/shell/IntroScreen';
import { MainApplication } from '@/app/shell/MainApplication';
import { defaultTheme, AppTheme, ThemeModeStyles } from '@/themes/defaultTheme';
import { vampireTheme } from '@/themes/vampireTheme';
import { acidSlimeTheme } from '@/themes/acidSlimeTheme';
import { purpleWitchTheme } from '@/themes/purpleWitchTheme';
import { oldScrollTheme } from '@/themes/oldScrollTheme';
import { kawaiiDreamsTheme } from '@/themes/kawaiiDreamsTheme';
import { pumpkinVinesTheme } from '@/themes/pumpkinVinesTheme';
import { comicStoryTheme } from '@/themes/comicStoryTheme';
import { necroIceTheme } from '@/themes/necroIceTheme'; 
import { cyberpunkWorldTheme } from '@/themes/cyberpunkWorldTheme';
import { initDB, getItemById, STORE_NAMES } from '@/core/utils/db';
import { defaultLanguage, availableLanguages, getAvailableLanguage } from '@/locales/config';
import LanguageSelectionModal from '@/features/settings/LanguageSelectionModal'; // Import for first-time use
import { LoadingSpinner } from '@/shared/components/LoadingSpinner'; // Import shared spinner

const themes: Record<ThemeName, AppTheme> = {
  default: defaultTheme,
  vampire: vampireTheme,
  acid: acidSlimeTheme,
  purpleWitch: purpleWitchTheme,
  oldScroll: oldScrollTheme,
  kawaiiDreams: kawaiiDreamsTheme,
  pumpkinVines: pumpkinVinesTheme,
  comicStory: comicStoryTheme,
  necroIce: necroIceTheme,
  cyberpunkWorld: cyberpunkWorldTheme, 
};

const LOCAL_STORAGE_TUTORIAL_PROMPT_SHOWN = 'worldweaver-tutorial-prompt-shown';
const LOCAL_STORAGE_LANGUAGE_KEY = 'worldweaver-language';
const LOCAL_STORAGE_FIRST_LANGUAGE_SELECTED = 'worldweaver-first-language-selected';
const LOCAL_STORAGE_INTROS_ENABLED = 'worldweaver-intros-enabled';


const App: React.FC = () => {
  const [introPhase, setIntroPhase] = useState<IntroPhase>(IntroPhase.Initial);
  const [appVersion, setAppVersion] = useState<string>(''); // New state for version

  const [activeThemeName, setActiveThemeName] = useState<ThemeName>(() => {
    return (localStorage.getItem('worldweaver-theme-name') as ThemeName) || 'oldScroll';
  });
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    return (localStorage.getItem('worldweaver-theme-mode') as ThemeMode) || 'light';
  });

  const [isDevModeActive, setIsDevModeActive] = useState<boolean>(() => {
    return localStorage.getItem('worldweaver-devmode-active') === 'true';
  });

  const [areIntrosEnabled, setAreIntrosEnabled] = useState<boolean>(() => {
    return localStorage.getItem(LOCAL_STORAGE_INTROS_ENABLED) !== 'false'; // Default to true
  });

  const [activeUserProfileId, setActiveUserProfileId] = useState<number | null>(() => {
    const storedId = localStorage.getItem('worldweaver-activeUserProfileId');
    return storedId ? parseInt(storedId, 10) : null;
  });
  const [activeUserProfile, setActiveUserProfile] = useState<UserProfile | null>(null);
  
  const [showFirstTimeTutorialPrompt, setShowFirstTimeTutorialPrompt] = useState<boolean>(false);
  const [navigateToTutorial, setNavigateToTutorial] = useState<boolean>(false);
  const [showFirstTimeLanguageModal, setShowFirstTimeLanguageModal] = useState<boolean>(false);

  const [isResettingData, setIsResettingData] = useState<boolean>(false);
  const [resetMessageKey, setResetMessageKey] = useState<string>('');


  const [language, setLanguage] = useState<string>(() => {
    const storedLang = localStorage.getItem(LOCAL_STORAGE_LANGUAGE_KEY);
    if (storedLang && availableLanguages.includes(storedLang)) {
      return storedLang;
    }
    const browserLang = navigator.language || (navigator.languages && navigator.languages[0]);
    if (browserLang) {
      const matchedLang = getAvailableLanguage(browserLang);
      if (matchedLang) return matchedLang;
    }
    return defaultLanguage;
  });
  const [translations, setTranslations] = useState<Translations>({});
  const [languageLoadingError, setLanguageLoadingError] = useState<string | null>(null);

  // State for User Manual global minimization
  const [isUserManualGloballyMinimized, setIsUserManualGloballyMinimized] = useState<boolean>(false);
  const [userManualReturnView, setUserManualReturnView] = useState<MainApplicationView | null>(null);
  
  // New state for Dice Roller minimization
  const [isDiceRollerMinimized, setIsDiceRollerMinimized] = useState<boolean>(false);
  const [diceRollerReturnView, setDiceRollerReturnView] = useState<MainApplicationView | null>(null);
  
  // New useEffect to fetch app version from metadata.json
  useEffect(() => {
    fetch('/metadata.json')
      .then(response => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      })
      .then(data => {
        const name = data.name || '';
        const versionMatch = name.match(/v\.\s?([\d\.]+\d)/); // Regex to find "v. x.x.x.x"
        if (versionMatch && versionMatch[1]) {
          setAppVersion(`v. ${versionMatch[1]}`);
        } else {
          console.warn("Version string not found in metadata.json 'name' field.");
          setAppVersion('v. 0.0.0.0'); // Fallback version
        }
      })
      .catch(error => {
        console.error('Failed to load app version from metadata.json:', error);
        setAppVersion('v. 0.0.0.0'); // Fallback version
      });
  }, []); // Empty dependency array, runs once on mount


  const handleAppResetToInitialIntro = useCallback(() => {
    setIsResettingData(true);
    setResetMessageKey('dataManagement.clearData.successMessage');

    setTimeout(() => {
      setResetMessageKey('dataManagement.clearData.pleaseWaitMessage');
      setTimeout(() => {
        setIsResettingData(false);
        setResetMessageKey('');
        setIntroPhase(IntroPhase.Initial);
        // localStorage items are cleared in DataManagementSubMenu, this just handles UI and phase reset.
      }, 2000); // Time for "Aguarde..." (including its animation)
    }, 2500); // Time for "Limpos com sucesso!" (including its animation)
  }, []);

  useEffect(() => {
    initDB().then(() => {
      console.log("Database initialized successfully.");
      if (activeUserProfileId) {
        getItemById<UserProfile>(STORE_NAMES.USER_PROFILES, activeUserProfileId)
          .then(profile => {
            if (profile) {
              setActiveUserProfile(profile);
            } else {
              localStorage.removeItem('worldweaver-activeUserProfileId');
              setActiveUserProfileId(null);
            }
          })
          .catch(err => {
            console.error("Failed to fetch active user profile:", err);
            localStorage.removeItem('worldweaver-activeUserProfileId');
            setActiveUserProfileId(null); 
          });
      } else {
        setActiveUserProfile(null); 
      }
    }).catch(error => {
      console.error("Failed to initialize database:", error);
    });
  }, [activeUserProfileId]);

  const handleFirstTimeLanguageSelectionConfirmed = useCallback((selectedLang?: string) => {
    if (selectedLang && selectedLang !== language) {
      setLanguage(selectedLang);
    }
    localStorage.setItem(LOCAL_STORAGE_FIRST_LANGUAGE_SELECTED, 'true');
    setShowFirstTimeLanguageModal(false);
  
    if (localStorage.getItem(LOCAL_STORAGE_TUTORIAL_PROMPT_SHOWN) !== 'true') {
      setShowFirstTimeTutorialPrompt(true);
    }
  }, [language]);


  useEffect(() => {
    if (isResettingData) return; // Don't run intro timers if reset messages are showing
    
    if (!areIntrosEnabled) {
      if (introPhase < IntroPhase.ShowMainApp) {
        setIntroPhase(IntroPhase.ShowMainApp);
      }
      return;
    }

    let timerId: number | undefined;
    switch (introPhase) {
      case IntroPhase.Initial:
        timerId = window.setTimeout(() => setIntroPhase(IntroPhase.ShowName), 50);
        break;
      case IntroPhase.ShowName:
        timerId = window.setTimeout(() => setIntroPhase(IntroPhase.ShowSlogan), 2000);
        break;
      case IntroPhase.ShowSlogan:
        timerId = window.setTimeout(() => setIntroPhase(IntroPhase.FadeOutAll), 4000); 
        break;
      case IntroPhase.FadeOutAll:
        timerId = window.setTimeout(() => setIntroPhase(IntroPhase.ShowMainApp), 2000);
        break;
      case IntroPhase.ShowMainApp:
        const firstLanguageSelected = localStorage.getItem(LOCAL_STORAGE_FIRST_LANGUAGE_SELECTED) === 'true';
        const tutorialPromptHasBeenShown = localStorage.getItem(LOCAL_STORAGE_TUTORIAL_PROMPT_SHOWN) === 'true';

        if (!firstLanguageSelected) {
          setShowFirstTimeLanguageModal(true);
          // Tutorial prompt will be triggered by handleFirstTimeLanguageSelectionConfirmed
        } else if (!tutorialPromptHasBeenShown) {
          setShowFirstTimeTutorialPrompt(true);
        }
        break;
    }
    return () => {
      if (timerId) clearTimeout(timerId);
    };
  }, [introPhase, handleFirstTimeLanguageSelectionConfirmed, isResettingData, areIntrosEnabled]); 


  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_LANGUAGE_KEY, language);
    document.documentElement.lang = language;

    const loadTranslations = async (langToLoad: string, isFallback: boolean = false) => {
      try {
        const response = await fetch(`/locales/${langToLoad}/common.json`);
        if (!response.ok) {
          throw new Error(`HTTP error ${response.status} for ${langToLoad}/common.json`);
        }
        const data = await response.json();
        setTranslations(data);
        setLanguageLoadingError(null); // Clear error on successful load
      } catch (error) {
        const errorMessage = (error as Error).message;
        console.error(`Translation loading error: ${errorMessage}`);
        
        if (!isFallback && langToLoad !== defaultLanguage) {
          // Try to provide a more user-friendly error if possible, without relying on potentially unloaded translations
          const userFacingError = `Failed to load translations for ${langToLoad}. Attempting to load the default language (${defaultLanguage}). Details: ${errorMessage}`;
          setLanguageLoadingError(userFacingError);
          await loadTranslations(defaultLanguage, true); // Attempt to load default
        } else { 
          // This means either the primary language failed and it was the default,
          // OR the fallback to default also failed.
          const criticalUserFacingError = `Failed to load translations for ${langToLoad}. This may be the default language or a fallback attempt. Application might not display text correctly. Details: ${errorMessage}`;
          setLanguageLoadingError(criticalUserFacingError);
          setTranslations({}); // Set to empty to prevent using stale/incorrect translations
        }
      }
    };

    loadTranslations(language);
  }, [language]); // Corrected dependency: only 'language'


  const activeThemeObject = useMemo(() => themes[activeThemeName] || themes['oldScroll'], [activeThemeName]);
  const currentThemeStyles: ThemeModeStyles = useMemo(() =>
    themeMode === 'light' ? activeThemeObject.light : activeThemeObject.dark,
    [activeThemeObject, themeMode]
  );

  useEffect(() => {
    localStorage.setItem('worldweaver-theme-name', activeThemeName);
    localStorage.setItem('worldweaver-theme-mode', themeMode);

    const root = document.documentElement;
    if (themeMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    Object.keys(themes).forEach(tName => {
      root.classList.remove(`theme-${tName}`);
    });
    root.classList.add(`theme-${activeThemeName}`);
    
    document.body.style.backgroundColor = currentThemeStyles.bodyBg;

    root.style.setProperty('--scrollbar-track', currentThemeStyles.scrollbar.track);
    root.style.setProperty('--scrollbar-thumb', currentThemeStyles.scrollbar.thumb);
    root.style.setProperty('--scrollbar-thumb-hover', currentThemeStyles.scrollbar.thumbHover);
    root.style.setProperty('--scrollbar-corner', currentThemeStyles.scrollbar.corner);

    const body = document.body;
    if (activeThemeName === 'default') {
        body.style.backgroundImage = (themeMode === 'light') ? 
            'linear-gradient(rgba(0,0,0,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.05) 1px, transparent 1px)' :
            'linear-gradient(rgba(255,255,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.07) 1px, transparent 1px)';
        body.style.backgroundSize = '20px 20px';
    } else if (activeThemeName === 'kawaiiDreams') {
        body.style.backgroundImage = (themeMode === 'light') ?
            'linear-gradient(rgba(255, 209, 220, 0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 209, 220, 0.4) 1px, transparent 1px)' : 
            'linear-gradient(rgba(230, 230, 250, 0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(230, 230, 250, 0.15) 1px, transparent 1px)'; 
        body.style.backgroundSize = '20px 20px';
    } else if (activeThemeName === 'comicStory') {
        const p5linesColorDark = 'rgba(255, 0, 0, 0.07)'; 
        const p5linesColorLight = 'rgba(0, 0, 0, 0.06)'; 
        const p5linesSize = '12px'; 

        body.style.backgroundImage = (themeMode === 'light') ?
            `linear-gradient(135deg, ${p5linesColorLight} 25%, transparent 25%, transparent 50%, ${p5linesColorLight} 50%, ${p5linesColorLight} 75%, transparent 75%, transparent 100%)` :
            `linear-gradient(135deg, ${p5linesColorDark} 25%, transparent 25%, transparent 50%, ${p5linesColorDark} 50%, ${p5linesColorDark} 75%, transparent 75%, transparent 100%)`;
        body.style.backgroundSize = `${p5linesSize} ${p5linesSize}`;
    } else if (activeThemeName === 'cyberpunkWorld' && themeMode === 'dark') {
      body.style.backgroundImage = 'radial-gradient(circle at top left, rgba(0, 255, 255, 0.12) 0%, transparent 30%), radial-gradient(circle at bottom right, rgba(0, 255, 255, 0.12) 0%, transparent 30%), linear-gradient(rgba(0, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 255, 255, 0.1) 1px, transparent 1px)';
      body.style.backgroundSize = '100% 100%, 100% 100%, 15px 15px, 15px 15px';
    } else if (activeThemeName === 'cyberpunkWorld' && themeMode === 'light') {
      const darkLineColor = 'rgba(10, 25, 49, 0.1)'; 
      const lightRadialAccent = 'rgba(0, 119, 153, 0.03)'; 
      body.style.backgroundImage = `radial-gradient(circle at top right, ${lightRadialAccent} 0%, transparent 25%), radial-gradient(circle at bottom left, ${lightRadialAccent} 0%, transparent 25%), linear-gradient(${darkLineColor} 1px, transparent 1px), linear-gradient(90deg, ${darkLineColor} 1px, transparent 1px)`;
      body.style.backgroundSize = '100% 100%, 100% 100%, 20px 20px, 20px 20px';
    }
     else {
        body.style.backgroundImage = 'none'; 
    }
    body.style.color = currentThemeStyles.text.startsWith('text-') ? (currentThemeStyles.text.includes('black') ? '#000000' : (currentThemeStyles.text.includes('white') ? '#FFFFFF' : '#f0f0f0' )) : currentThemeStyles.text;

  }, [activeThemeName, themeMode, currentThemeStyles]);

  const handleSetThemeName = (newName: ThemeName) => {
    setActiveThemeName(newName);
  };

  const handleSetThemeMode = (newMode: ThemeMode) => {
    setThemeMode(newMode);
  };

  const toggleDevModeActive = () => {
    setIsDevModeActive(prev => {
      const newState = !prev;
      localStorage.setItem('worldweaver-devmode-active', String(newState));
      return newState;
    });
  };

  const toggleIntrosEnabled = useCallback(() => {
    setAreIntrosEnabled(prev => {
      const newState = !prev;
      localStorage.setItem(LOCAL_STORAGE_INTROS_ENABLED, String(newState));
      return newState;
    });
  }, []);

  const handleSetActiveUserProfileId = useCallback((id: number | null) => {
    if (id) {
      localStorage.setItem('worldweaver-activeUserProfileId', String(id));
    } else {
      localStorage.removeItem('worldweaver-activeUserProfileId');
    }
    setActiveUserProfileId(id);
  }, []);

  const handleFirstTimeTutorialPromptAction = useCallback((startTutorial: boolean) => {
    localStorage.setItem(LOCAL_STORAGE_TUTORIAL_PROMPT_SHOWN, 'true');
    setShowFirstTimeTutorialPrompt(false);
    if (startTutorial) {
      setNavigateToTutorial(true); 
    }
  }, []);

  const appName = translations.appName || "WorldWeaver";
  const sloganText = translations.appSlogan || "Sua forja de universos, onde a imaginação ganha vida e histórias épicas são tecidas.";

  if (isResettingData) {
    const isSuccessMessage = resetMessageKey === 'dataManagement.clearData.successMessage';
    const messageText = translations[resetMessageKey] || resetMessageKey;
    
    let textClass = "text-2xl font-semibold mb-4";
    if (isSuccessMessage) {
        textClass = "text-3xl font-bold mb-4 animate-fade-in-scale-up";
        if (currentThemeStyles.welcomeGradientClasses) {
            textClass += ` ${currentThemeStyles.welcomeGradientClasses}`; // Apply gradient if theme has it
        }
    } else { // "Aguarde..." message
        textClass = "text-xl font-medium mb-4 animate-fade-in-scale-up animate-text-pulse-opacity";
    }

    return (
      <div
        className={`fixed inset-0 flex flex-col items-center justify-center p-6 text-center ${
          currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''
        }`}
        style={{
          backgroundColor: currentThemeStyles.bodyBg,
          color: !currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : undefined
        }}
        aria-live="assertive"
        aria-busy="true"
      >
        <h1 
          key={resetMessageKey} // Ensures animation replays when message changes
          className={`${textClass} ${currentThemeStyles.text.startsWith('text-') ? currentThemeStyles.text : ''}`} 
          style={!currentThemeStyles.text.startsWith('text-') && !currentThemeStyles.welcomeGradientClasses.includes('text-transparent') ? {color: currentThemeStyles.text} : {}}
        >
          {messageText}
        </h1>
        {!isSuccessMessage && (
          <LoadingSpinner 
            className="h-8 w-8 mt-2"
            // Color is inherited via `currentColor` from parent div's text color
          />
        )}
      </div>
    );
  }

  if (languageLoadingError && introPhase < IntroPhase.ShowMainApp && !showFirstTimeLanguageModal && !isResettingData) {
     return (
      <div className="fixed inset-0 flex flex-col items-center justify-center p-6 bg-gray-100 text-gray-800">
        <h1 className="text-2xl font-bold mb-2">{appName}</h1> {/* appName uses translations, might be "WorldWeaver" if translations failed */}
        <p className="text-red-600 text-center max-w-md">{languageLoadingError}</p>
        <p className="mt-4 text-sm">Attempting to use default values. Some text may be missing or incorrect.</p>
      </div>
    );
  }

  if (introPhase < IntroPhase.ShowMainApp || Object.keys(translations).length === 0 && !languageLoadingError && !isResettingData) { // Added !languageLoadingError to prevent flicker if translations are loading
    return <IntroScreen 
              currentPhase={introPhase} 
              themeStyles={currentThemeStyles}
              activeThemeName={activeThemeName}
              themeMode={themeMode}
              appName={appName}
              sloganText={sloganText}
              translations={translations}
            />;
  }
  
  if (showFirstTimeLanguageModal) {
    // Dynamically construct languageDisplayNames here, or pass it down if it's already in MainApplication
    const languageDisplayNames = {};
    availableLanguages.forEach(langCode => {
      (languageDisplayNames as Record<string, string>)[langCode] = translations[`lang.${langCode}`] || langCode;
    });

    return (
      <>
        <IntroScreen 
            currentPhase={IntroPhase.ShowMainApp} // Keep intro visible behind modal
            themeStyles={currentThemeStyles}
            activeThemeName={activeThemeName}
            themeMode={themeMode}
            appName={appName}
            sloganText={sloganText}
            translations={translations}
        />
        <LanguageSelectionModal
            isOpen={showFirstTimeLanguageModal}
            onClose={() => handleFirstTimeLanguageSelectionConfirmed(language)}
            onSelectLanguage={(lang) => {
                handleFirstTimeLanguageSelectionConfirmed(lang);
            }}
            themeStyles={currentThemeStyles}
            translations={translations}
            currentLanguage={language}
            availableLanguages={availableLanguages}
            languageDisplayNames={languageDisplayNames}
        />
      </>
    );
  }

  const handleCloseUserManualCompletelyGlobal = () => { 
    setIsUserManualGloballyMinimized(false);
  };
  
  const handleCloseDiceRollerCompletelyGlobal = () => { 
    setIsDiceRollerMinimized(false);
  };


  return (
    <MainApplication
      activeThemeName={activeThemeName}
      themeMode={themeMode}
      onSetThemeName={handleSetThemeName}
      onSetThemeMode={handleSetThemeMode}
      themes={themes}
      translations={translations}
      isDevModeActive={isDevModeActive}
      toggleDevModeActive={toggleDevModeActive}
      activeUserProfile={activeUserProfile}
      setActiveUserProfile={setActiveUserProfile}
      setActiveUserProfileId={handleSetActiveUserProfileId}
      showFirstTimeTutorialPrompt={showFirstTimeTutorialPrompt}
      onFirstTimeTutorialPromptAction={handleFirstTimeTutorialPromptAction}
      shouldNavigateToTutorial={navigateToTutorial}
      onTutorialNavigationComplete={setNavigateToTutorial}
      currentLanguage={language}
      onSetLanguage={setLanguage}
      availableLanguages={availableLanguages}
      onAppResetToInitialIntro={handleAppResetToInitialIntro}
      areIntrosEnabled={areIntrosEnabled}
      toggleIntrosEnabled={toggleIntrosEnabled}
      // User Manual Global State Props
      isUserManualGloballyMinimized={isUserManualGloballyMinimized}
      setIsUserManualGloballyMinimized={setIsUserManualGloballyMinimized}
      userManualReturnView={userManualReturnView}
      setUserManualReturnView={setUserManualReturnView}
      onCloseUserManualCompletelyGlobal={handleCloseUserManualCompletelyGlobal}
      // Dice Roller Global State Props
      isDiceRollerMinimized={isDiceRollerMinimized}
      setIsDiceRollerMinimized={setIsDiceRollerMinimized}
      diceRollerReturnView={diceRollerReturnView}
      setDiceRollerReturnView={setDiceRollerReturnView}
      onCloseDiceRollerCompletelyGlobal={handleCloseDiceRollerCompletelyGlobal}
      appVersion={appVersion}
    />
  );
};

export default App;