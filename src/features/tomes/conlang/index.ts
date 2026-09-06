/**
 * ColangBuilder — Índice de exportações
 * ======================================
 * Exporta apenas o que existe de fato. Novos sub-componentes
 * (SoundChangeEditor, MorphoSyntaxEditor, etc.)
 * serão adicionados conforme forem criados.
 */
export * from '@/features/tomes/conlang/types';
export * from '@/features/tomes/conlang/hooks/useConlangDB';
export * from '@/features/tomes/conlang/hooks/useWordGen';
export * from '@/features/tomes/conlang/hooks/useWordEvolve';
export { SoundChangeEngine } from '@/features/tomes/conlang/lib/soundChangeEngine';
export { LANGUAGE_PRESETS } from '@/features/tomes/conlang/data/presets';
export { checkApiHealth, setApiConfig } from '@/features/tomes/conlang/api/colangApi';

// Componentes
export { ColangSubMenu } from '@/features/tomes/conlang/components/ColangSubMenu';
export { LanguagePanel } from '@/features/tomes/conlang/components/LanguagePanel';
export { LanguageCreator } from '@/features/tomes/conlang/components/LanguageCreator';
export { CharGroupEditor } from '@/features/tomes/conlang/components/CharGroupEditor';
export { SoundChangeEditor } from '@/features/tomes/conlang/components/SoundChangeEditor';
export { MorphoSyntaxEditor } from '@/features/tomes/conlang/components/MorphoSyntaxEditor';
export { ConceptListEditor } from '@/features/tomes/conlang/components/ConceptListEditor';
export { WordGenerator } from '@/features/tomes/conlang/components/wg/WordGenerator';
export { WordEvolver } from '@/features/tomes/conlang/components/we/WordEvolver';
export { LexiconBrowser } from '@/features/tomes/conlang/components/lex/LexiconBrowser';