// char_types.ts — Shim de compatibilidade.
// Os tipos reais agora vivem em core/types/character.
// Mantido para não quebrar os componentes do Character Studio.
export { PartCategory } from '../../core/types/character';
export type {
  CharacterPart,
  CustomPartStored,
  Layer,
  SavedLayer,
  SavedCharacterConfiguration,
  PartSelectionProps,
} from '../../core/types/character';
