/**
 * ColangBuilder — Índice de exportações
 * ======================================
 * Exporta apenas o que existe de fato. Novos sub-componentes
 * (CharGroupEditor, SoundChangeEditor, MorphoSyntaxEditor, etc.)
 * serão adicionados conforme forem criados.
 */
export * from '@/tomes_of_creation/conlang_builder/types';
export * from '@/tomes_of_creation/conlang_builder/hooks/useConlangDB';
export * from '@/tomes_of_creation/conlang_builder/hooks/useWordGen';
export * from '@/tomes_of_creation/conlang_builder/hooks/useWordEvolve';
export { SoundChangeEngine } from '@/tomes_of_creation/conlang_builder/lib/soundChangeEngine';
export { LANGUAGE_PRESETS } from '@/tomes_of_creation/conlang_builder/data/presets';
export { checkApiHealth, setApiConfig } from '@/tomes_of_creation/conlang_builder/api/colangApi';

// Componentes
export { ColangSubMenu } from '@/tomes_of_creation/conlang_builder/components/ColangSubMenu';
export { LanguagePanel } from '@/tomes_of_creation/conlang_builder/components/LanguagePanel';
export { LanguageCreator } from '@/tomes_of_creation/conlang_builder/components/LanguageCreator';
export { WordGenerator } from '@/tomes_of_creation/conlang_builder/components/wg/WordGenerator';
export { WordEvolver } from '@/tomes_of_creation/conlang_builder/components/we/WordEvolver';
export { LexiconBrowser } from '@/tomes_of_creation/conlang_builder/components/lex/LexiconBrowser';