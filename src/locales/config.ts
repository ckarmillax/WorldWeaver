// locales/config.ts
export const defaultLanguage: string = 'pt-BR';

export const availableLanguages: string[] = [
  'pt-BR', 'en', 'es', 'zh-CN', 'zh-TW', 'hi', 
  'de', 'ar', 'ja', 'ko', 'ro', 'ru', 'sv', 
  'it', 'mn', 'tr', 'id', 'th', 'vi', 'gn', 'sw'
];

// LanguageDisplayNames will be constructed dynamically from translation files.
// Example: common.json for 'en' might have "lang.pt-BR": "Portuguese (Brazil)"

export const getAvailableLanguage = (langCode: string): string | undefined => {
  if (availableLanguages.includes(langCode)) {
    return langCode;
  }
  const baseLang = langCode.split('-')[0];
  return availableLanguages.find(availableLang => availableLang.split('-')[0] === baseLang);
};
