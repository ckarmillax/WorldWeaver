/**
 * ColangBuilder — Índice de exportações
 * ======================================
 * Exporta apenas o que existe de fato. Novos sub-componentes
 * (CharGroupEditor, SoundChangeEditor, MorphoSyntaxEditor, etc.)
 * serão adicionados conforme forem criados.
 */
export * from './types';
export * from './hooks/useConlangDB';
export * from './hooks/useWordGen';
export * from './hooks/useWordEvolve';
export { SoundChangeEngine } from './lib/soundChangeEngine';
export { LANGUAGE_PRESETS } from './data/presets';
export { checkApiHealth, setApiConfig } from './api/colangApi';

// Componentes
export { ColangSubMenu } from './components/ColangSubMenu';
export { LanguagePanel } from './components/LanguagePanel';
export { LanguageCreator } from './components/LanguageCreator';
export { WordGenerator } from './components/wg/WordGenerator';
export { WordEvolver } from './components/we/WordEvolver';
export { LexiconBrowser } from './components/lex/LexiconBrowser';