/**
 * Hook para geração de palavras (Word Generator)
 * Baseado no algoritmo WGoutput.tsx do ColangToolbox
 */
import { useState, useCallback } from 'react';
import { SoundChangeEngine } from '@/tomes_of_creation/conlang_builder/lib/soundChangeEngine';
import { CharacterGroup, Transform, SoundChange, WordGenConfig, WordGenResult } from '@/tomes_of_creation/conlang_builder/types';
import { checkApiHealth, generateWords as apiGenerateWords } from '@/tomes_of_creation/conlang_builder/api/colangApi';

export function useWordGeneration() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<WordGenResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [useBackend, setUseBackend] = useState(false);
  const [backendAvailable, setBackendAvailable] = useState(true);

  const checkBackend = useCallback(async () => {
    const available = await checkApiHealth();
    setBackendAvailable(available);
    setUseBackend(available);
  }, []);

  const generateLocal = useCallback(async (
    config: WordGenConfig,
    charGroups: CharacterGroup[],
    transforms: Transform[] = [],
    soundChanges: SoundChange[] = []
  ): Promise<WordGenResult> => {
    setIsGenerating(true);
    setError(null);
    try {
      const consonantGroups = charGroups.filter(g => g.type === 'consonant' || g.type === 'custom');
      const vowelGroups = charGroups.filter(g => g.type === 'vowel');
      const liquidGroups = charGroups.filter(g => g.type === 'liquid');
      const syllables: string[] = [];
      const words: string[] = [];
      const maxSyllables = Math.min(config.maxSyllables, 15);

      for (let i = 0; i < 50; i++) {
        let syllable = '';
        if (consonantGroups.length > 0 && Math.random() * 100 > config.characterGroupDropoff) {
          const group = consonantGroups[Math.floor(Math.random() * consonantGroups.length)];
          syllable += group.run[Math.floor(Math.random() * group.run.length)];
        }
        if (vowelGroups.length > 0) {
          const group = vowelGroups[Math.floor(Math.random() * vowelGroups.length)];
          syllable += group.run[Math.floor(Math.random() * group.run.length)];
        }
        if (liquidGroups.length > 0 && Math.random() * 100 > config.characterGroupDropoff) {
          const group = liquidGroups[Math.floor(Math.random() * liquidGroups.length)];
          syllable += group.run[Math.floor(Math.random() * group.run.length)];
        }
        if (syllable) syllables.push(syllable);
      }

      for (let w = 0; w < 100; w++) {
        let word = '';
        const numSyllables = 1 + Math.floor(Math.random() * maxSyllables);
        for (let s = 0; s < numSyllables; s++) {
          if (syllables.length > 0) {
            word += syllables[Math.floor(Math.random() * syllables.length)];
          }
        }
        if (word) {
          if (transforms.length > 0) {
            const engine = new SoundChangeEngine(charGroups, transforms, soundChanges);
            word = engine.evolveSimple([word])[0] || word;
          }
          if (config.capitalizeWords && w === 0) {
            word = word.charAt(0).toUpperCase() + word.slice(1);
          }
          words.push(word);
        }
      }

      if (config.sortBy === 'alphabetical') words.sort();
      else if (config.sortBy === 'length') words.sort((a, b) => a.length - b.length);

      return { words: [...new Set(words)].slice(0, 50), syllables: [...new Set(syllables)].slice(0, 20) };
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Erro desconhecido');
    }
  }, []);

  const generateWithBackend = useCallback(async (
    config: WordGenConfig,
    charGroups: CharacterGroup[]
  ): Promise<WordGenResult> => {
    const response = await apiGenerateWords({ config, charGroups });
    return response;
  }, []);

  const generate = useCallback(async (
    config: WordGenConfig,
    charGroups: CharacterGroup[],
    transforms: Transform[] = [],
    soundChanges: SoundChange[] = []
  ) => {
    try {
      let result: WordGenResult;
      if (useBackend && backendAvailable) {
        try {
          result = await generateWithBackend(config, charGroups);
        } catch {
          setBackendAvailable(false);
          setUseBackend(false);
          result = await generateLocal(config, charGroups, transforms, soundChanges);
        }
      } else {
        result = await generateLocal(config, charGroups, transforms, soundChanges);
      }
      setResult(result);
      return result;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(msg);
      return { words: [], syllables: [] };
    } finally {
      setIsGenerating(false);
    }
  }, [useBackend, backendAvailable, generateLocal, generateWithBackend]);

  return { generate, generateLocal, generateWithBackend, isGenerating, result, error, useBackend, setUseBackend, backendAvailable, checkBackend };
}