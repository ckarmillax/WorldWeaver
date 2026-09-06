// usermenu/constants.ts
import { MoralAlignment } from '@/core/types';

// The labels for these values will now come from translation files (e.g., "moralAlignments.lawfulGood")
export const MORAL_ALIGNMENT_VALUES: MoralAlignment[] = [
  '',
  'Lawful Good', 
  'Neutral Good', 
  'Chaotic Good',
  'Lawful Neutral', 
  'True Neutral', 
  'Chaotic Neutral',
  'Lawful Evil', 
  'Neutral Evil', 
  'Chaotic Evil',
];

// This structure can be generated dynamically in the component using translations.
// Example:
// const moralAlignmentsOptions = MORAL_ALIGNMENT_VALUES.map(value => ({
//   value,
//   label: translations[`moralAlignments.${value.replace(/\s+/g, '').toLowerCase()}`] || value || translations['moralAlignments.select'],
// }));
// For an empty value, the key could be 'moralAlignments.select'.
