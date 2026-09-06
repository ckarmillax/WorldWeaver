// tomes_of_creation/cultures/constants.ts
import { CulturalAttributeKey, CulturalCharacteristicKey } from "@/core/types";

interface AttributeDefinition {
    key: CulturalAttributeKey;
    gradientColors: [string, string]; // [colorFor-3, colorFor+3]
}

export const ATTRIBUTE_DEFINITIONS: AttributeDefinition[] = [
    { key: 'xenophobiaXenophilia', gradientColors: ['#B91C1C', '#16A34A'] }, // red to green
    { key: 'aggressiveness', gradientColors: ['#B91C1C', '#1D4ED8'] },     // red to blue (inverted)
    { key: 'hierarchy', gradientColors: ['#4F46E5', '#FBBF24'] },          // indigo to yellow (inverted)
    { key: 'innovationTradition', gradientColors: ['#F97316', '#0EA5E9'] }, // orange to sky (inverted)
    { key: 'traditionPreservation', gradientColors: ['#A855F7', '#4B5563'] }, // purple to gray (inverted)
    { key: 'communalIndividualistic', gradientColors: ['#16A34A', '#FBBF24'] }, // green to yellow
    { key: 'materialSpiritual', gradientColors: ['#475569', '#A855F7'] }, // slate to purple
    { key: 'libertarianTotalitarian', gradientColors: ['#B91C1C', '#16A34A'] }, // red to green (inverted)
    { key: 'scientificAntiScientific', gradientColors: ['#F97316', '#0EA5E9'] }, // orange to sky (inverted)
    { key: 'matriarchyPatriarchy', gradientColors: ['#3B82F6', '#EC4899'] }, // blue to pink (inverted)
];

export const CULTURAL_CHARACTERISTIC_KEYS: CulturalCharacteristicKey[] = [
  'cuisine', 'potions', 'philosophy', 'languages', 'magicSystem',
  'symbols', 'martialArts', 'relics', 'currencies', 'technology',
  'legends', 'beliefs', 'rituals', 'factions', 'literature', 'politics'
];