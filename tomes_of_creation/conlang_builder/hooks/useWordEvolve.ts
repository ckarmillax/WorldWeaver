/**
 * Hook para evolução de palavras (Word Evolver)
 */
import { useState, useCallback } from 'react';
import { SoundChangeEngine } from '@/tomes_of_creation/conlang_builder/lib/soundChangeEngine';
import { CharacterGroup, Transform, SoundChange } from '@/tomes_of_creation/conlang_builder/types';

export function useWordEvolve() {
  const [isEvolving, setIsEvolving] = useState(false);
  const [evolved, setEvolved] = useState<string[] | null>(null);
  const [rulesTrace, setRulesTrace] = useState<any[] | null>(null);

  const evolve = useCallback(async (
    words: string[],
    charGroups: CharacterGroup[],
    transforms: Transform[],
    soundChanges: SoundChange[],
    reverse: boolean = false
  ) => {
    setIsEvolving(true);
    try {
      const engine = new SoundChangeEngine(charGroups, transforms, soundChanges);
      const results = engine.evolve(reverse ? [...words].reverse() : words, 'rulesApplied');
      setEvolved(results.map(r => r.word));
      setRulesTrace(results.map(r => r.rules));
      return results;
    } catch {
      return null;
    } finally {
      setIsEvolving(false);
    }
  }, []);

  const evolveSimple = useCallback(async (
    words: string[],
    charGroups: CharacterGroup[],
    transforms: Transform[],
    soundChanges: SoundChange[],
    reverse: boolean = false
  ) => {
    setIsEvolving(true);
    try {
      const engine = new SoundChangeEngine(charGroups, transforms, soundChanges);
      const results = engine.evolveSimple(words, reverse);
      setEvolved(results);
      return results;
    } catch {
      return [];
    } finally {
      setIsEvolving(false);
    }
  }, []);

  return { evolve, evolveSimple, isEvolving, evolved, rulesTrace };
}