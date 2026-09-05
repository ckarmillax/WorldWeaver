/**
 * Presets de idiomas comuns
 * Baseado em padrões reais de línguas do mundo
 */
import { CharacterGroup, Transform } from '@/tomes_of_creation/conlang_builder/types';

export interface LanguagePreset {
  id: string;
  name: string;
  displayName: string;
  description: string;
  charGroups: Omit<CharacterGroup, 'id' | 'langId'>[];
  transforms: Omit<Transform, 'id' | 'langId'>[];
}

export const LANGUAGE_PRESETS: LanguagePreset[] = [
  {
    id: 'latin-like',
    name: 'latino-like',
    displayName: 'Latino-like',
    description: 'Baseado na estrutura da língua latina: vogais simples, consoantes padrão',
    charGroups: [
      { title: 'Vogais', label: 'V', run: 'aeiou', type: 'vowel', dropoff: 10, dropoffOverride: true },
      { title: 'Consoantes nasais', label: 'M', run: 'mnŋ', type: 'consonant', dropoff: 20, dropoffOverride: true },
      { title: 'Consoantes oclusivas', label: 'P', run: 'ptckbdg', type: 'consonant', dropoff: 15, dropoffOverride: true },
      { title: 'Consoantes frizes', label: 'F', run: 'fszʃʒ', type: 'consonant', dropoff: 20, dropoffOverride: true },
      { title: 'Líquidas', label: 'L', run: 'lr', type: 'liquid', dropoff: 25, dropoffOverride: true },
    ],
    transforms: []
  },
  {
    id: 'japanese-like',
    name: 'japonês-like',
    displayName: 'Japonês-like',
    description: 'Baseado na estrutura japonesa: CV alternado, poucas consoantes',
    charGroups: [
      { title: 'Vogais', label: 'V', run: 'aiueo', type: 'vowel', dropoff: 5, dropoffOverride: true },
      { title: 'Consoantes', label: 'C', run: 'kstnhfmsrw', type: 'consonant', dropoff: 25, dropoffOverride: true },
    ],
    transforms: []
  },
  {
    id: 'germanic-like',
    name: 'germânico-like',
    displayName: 'Germânico-like',
    description: 'Baseado em línguas germânicas: consoantes fortes, vogais simples',
    charGroups: [
      { title: 'Vogais', label: 'V', run: 'aeiouæøå', type: 'vowel', dropoff: 10, dropoffOverride: true },
      { title: 'Consoantes fortes', label: 'C', run: 'btdkgfvszʃʒhp', type: 'consonant', dropoff: 15, dropoffOverride: true },
      { title: 'Líquidas', label: 'L', run: 'lr', type: 'liquid', dropoff: 20, dropoffOverride: true },
    ],
    transforms: []
  },
  {
    id: 'custom',
    name: 'personalizado',
    displayName: 'Personalizado',
    description: 'Crie seu próprio conjunto de grupos de caracteres',
    charGroups: [],
    transforms: []
  }
];