

import React from 'react';
import ReactDOM from 'react-dom/client';
import { CharApp as App } from './char_App';
import { ThemeModeStyles, defaultTheme } from '../../themes/defaultTheme';
import { Translations } from '../../types';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

// Define dummy props
const dummyOnGoBack = () => {
  console.warn("CharApp: onGoBack called from standalone entry point (char_app/index.tsx). This is a no-op.");
};
const dummyCurrentThemeStyles: ThemeModeStyles = defaultTheme.dark; // Example
const dummyTranslations: Translations = {}; // Empty for standalone


const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App
      onGoBack={dummyOnGoBack}
      currentThemeStyles={dummyCurrentThemeStyles}
      translations={dummyTranslations}
    />
  </React.StrictMode>
);