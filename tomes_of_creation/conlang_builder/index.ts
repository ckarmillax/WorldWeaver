/**
 * ColangBuilder - Índice de exportações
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
export { CharGroupEditor } from './components/wg/CharGroupEditor';
export { PreviewPanel } from './components/wg/PreviewPanel';
export { WordEvolver } from './components/we/WordEvolver';
export { TransformEditor } from './components/we/TransformEditor';
export { SoundChangeEditor } from './components/we/SoundChangeEditor';
export { LexiconBrowser } from './components/lex/LexiconBrowser';
export { LexemeEditor } from './components/lex/LexemeEditor';
export { ExportLexicon } from './components/lex/ExportLexicon';
export { MorphoSyntaxEditor } from './components/ms/MorphoSyntaxEditor';
export { GrammarRules } from './components/ms/GrammarRules';
export { ExportPanel } from './components/shared/ExportPanel';
export { ImportPanel } from './components/shared/ImportPanel';