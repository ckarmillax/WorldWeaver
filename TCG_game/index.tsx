


import React from 'react';
import ReactDOM from 'react-dom/client';
import App from '@/TCG_game/TCGStudioApp'; // Changed from '@/TCG_game/tcg_app'
import { defaultTheme, ThemeModeStyles } from '@/themes/defaultTheme'; // Import theme definitions
import { ThemeName, ThemeMode, Translations } from '@/types'; // Import ThemeName and ThemeMode

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

// Define dummy props to satisfy TCGStudioAppProps
const dummyOnGoBack = () => {
  console.warn("TCGStudioApp: onGoBack called from standalone entry point (TCG_game/index.tsx). This is a no-op.");
  // In a real standalone scenario, this might navigate or close a window.
  // For integration with WorldWeaver, the actual onGoBack is provided by MainApplication.
};

const dummyOnSetTcgIntroActive = (isActive: boolean) => {
  console.warn(`TCGStudioApp: onSetTcgIntroActive called with ${isActive} from standalone entry point (TCG_game/index.tsx). This is a no-op.`);
};

const dummyThemeStyles: ThemeModeStyles = defaultTheme.dark; // Use dark theme as a default example
const dummyActiveThemeName: ThemeName = 'default'; // Example theme name
const dummyThemeMode: ThemeMode = 'dark'; // Example theme mode
const dummyTranslations: Translations = {}; // Dummy translations object
const dummyActiveUserId = 1; // Provide a dummy user ID for standalone mode

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App 
      onGoBack={dummyOnGoBack}
      currentThemeStyles={dummyThemeStyles}
      translations={dummyTranslations}
      activeThemeName={dummyActiveThemeName}
      themeMode={dummyThemeMode}
      onSetTcgIntroActive={dummyOnSetTcgIntroActive}
      activeUserId={dummyActiveUserId}
    />
  </React.StrictMode>
);
