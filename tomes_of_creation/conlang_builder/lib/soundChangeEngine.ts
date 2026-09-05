/**
 * SoundChangeEngine - Núcleo do algoritmo de evolução de palavras
 *
 * Reimplementação otimizada do algoritmo de WEoutput.tsx do ColangToolbox.
 * Aplica transforms e sound changes sequencialmente com contexto/anticontexto,
 * trackeando quais regras foram aplicadas.
 */

import { CharacterGroup, Transform, SoundChange, RuleApplication, EvolutionOutputStyle } from '@/tomes_of_creation/conlang_builder/types';
import escapeRegexp from 'escape-string-regexp';

interface SoundChangeModified {
  seek: (string | string[])[] | RegExp;
  replace: string | (string | string[])[];
  context: (RegExp | null)[];
  anticontext: (RegExp | null)[];
  flagged: boolean;
}

interface CharGroupMap {
  [key: string]: CharacterGroup;
}

function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = Math.random() * 16 % 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

/**
 * Interpreta uma string de busca/substituição, expandindo referências a CharacterGroups.
 */
function interpretFromAndTo(input: string, charGroupMap: CharGroupMap): (string | string[])[] {
  let rules: (string | string[])[] = [];
  let assembly: (string | string[])[] = [];
  let fromTo = "";
  let backslash = false;
  let curly = false;
  let square = false;

  input.split("").forEach(function (q) {
    if (backslash) {
      backslash = false;
      fromTo += "\\" + q;
    } else if (q === "\\") {
      backslash = true;
      return;
    } else if (square) {
      if (q === "]") square = false;
      fromTo += q;
    } else if (q === "[") {
      square = true;
      fromTo += q;
    } else if (curly) {
      if (q === "}") curly = false;
      fromTo += q;
    } else if (q === "{") {
      curly = true;
      fromTo += q;
    } else {
      fromTo += q;
    }
  });

  // Insert missing end braces
  if (square) rules.push("]");
  if (curly) rules.push("}");

  // Look for character groups (%CharGroup references)
  const double = generateUUID().replace(/[%!]/g, "x");
  const negate = generateUUID().replace(/[%!]/g, "x");
  fromTo.replace(/%%/g, double);

  // CharGroup negations (!%)
  assembly = fromTo.split("!%");
  fromTo = assembly.shift() as string;
  assembly.forEach(unit => {
    const q = unit[0];
    const charGroup = charGroupMap[q];
    if (charGroup !== undefined) {
      fromTo += "[^" + escapeRegexp(charGroup.run) + "]" + unit.slice(1);
    } else {
      fromTo += negate + unit;
    }
  });

  // CharGroups (%)
  assembly = fromTo.split("%");
  rules.push(assembly.shift()!);
  assembly.forEach(unit => {
    const q = unit[0];
    const charGroup = charGroupMap[q];
    if (charGroup !== undefined) {
      rules.push(charGroup.run.split(""));
    } else {
      rules.push("%" + unit);
    }
  });

  // Split strings, leave Arrays
  assembly = rules;
  rules = [];
  assembly.forEach(unit => {
    if (!unit) {
      // Skip
    } else if (typeof unit === "string") {
      const d = new RegExp(escapeRegexp(double), "g");
      const n = new RegExp(escapeRegexp(negate), "g");
      rules.push(...(unit.replace(d, "%%").replace(n, "!%")).split(""));
    } else {
      rules.push(unit);
    }
  });

  return rules;
}

/**
 * Constrói um RegExp que expande referências a CharacterGroups.
 */
function calculateCharGroupReferenceRegex(transform: string, charGroupMap: CharGroupMap): RegExp {
  const broken = transform.split("%%");
  const final: string[] = [];

  while (broken.length > 0) {
    let testing = broken.shift()!.split("!%");
    let reformed: string | undefined = testing.shift();

    while (testing.length > 0) {
      const bit = testing.shift();
      const charGroup = charGroupMap[bit!.charAt(0)];
      if (charGroup !== undefined) {
        reformed += `[^${escapeRegexp(charGroup.run)}]${bit!.slice(1)}`;
      } else {
        reformed += "!%" + bit;
      }
    }

    testing = reformed!.split("%");
    reformed = testing.shift();
    while (testing.length > 0) {
      const bit = testing.shift();
      const charGroup = charGroupMap[bit!.charAt(0)];
      if (charGroup !== undefined) {
        reformed += `[${escapeRegexp(charGroup.run)}]${bit!.slice(1)}`;
      } else {
        reformed += "%" + bit;
      }
    }
    final.push(reformed!);
  }

  try {
    return new RegExp(final.join("%"), "g");
  } catch (e) {
    return new RegExp("^$");
  }
}

/**
 * Prepara o mapeamento de SoundChanges para aplicação rápida
 */
function buildSoundChangeMap(
  soundChanges: SoundChange[],
  charGroupMap: CharGroupMap
): { [key: string]: SoundChangeModified } {
  const newObj: { [key: string]: SoundChangeModified } = {};

  soundChanges.forEach((change: SoundChange) => {
    let seek: (string | string[])[] | RegExp;
    let replace: string | (string | string[])[];
    let context: (RegExp | null)[];
    let anticontext: (RegExp | null)[];
    let charGroupFlag = (change.seek.indexOf("%") !== -1) && (change.replace.indexOf("%") !== -1);

    // SEEK
    let temp: any = change.seek;
    if (charGroupFlag) {
      seek = interpretFromAndTo(temp, charGroupMap);
      if (seek.every(unit => typeof unit === "string")) {
        charGroupFlag = false;
        seek = new RegExp(seek.join(""), "g");
      }
    } else {
      seek = calculateCharGroupReferenceRegex(temp, charGroupMap);
    }

    // REPLACE
    temp = change.replace;
    if (charGroupFlag) {
      replace = interpretFromAndTo(temp, charGroupMap);
      if (replace.every(unit => typeof unit === "string")) {
        charGroupFlag = false;
        replace = replace.join("");
        let seekTemp = (seek as (string | string[])[]).map(unit =>
          typeof unit === "string" ? unit : "[" + unit.join("") + "]"
        );
        seek = new RegExp(seekTemp.join(""), "g");
      }
    } else {
      replace = temp;
    }

    // CONTEXT
    temp = change.context.split("_");
    if (temp.length !== 2) {
      temp = [null, null];
    } else {
      if (temp[0]) {
        if (temp[0][0] === "#") {
          temp[0] = calculateCharGroupReferenceRegex("^" + temp[0].slice(1) + "$", charGroupMap);
        } else {
          temp[0] = calculateCharGroupReferenceRegex(temp[0] + "$", charGroupMap);
        }
      } else {
        temp[0] = null;
      }
      if (temp[1]) {
        let t = "^" + temp[1];
        if (t[t.length - 1] === "#") {
          temp[1] = calculateCharGroupReferenceRegex(t.slice(0, -1) + "$", charGroupMap);
        } else {
          temp[1] = calculateCharGroupReferenceRegex(t, charGroupMap);
        }
      } else {
        temp[1] = null;
      }
    }
    context = temp;

    // ANTICONTEXT
    temp = change.anticontext.split("_");
    if (temp.length !== 2) {
      temp = [null, null];
    } else {
      if (temp[0]) {
        if (temp[0][0] === "#") {
          temp[0] = calculateCharGroupReferenceRegex("^" + temp[0].slice(1) + "$", charGroupMap);
        } else {
          temp[0] = calculateCharGroupReferenceRegex(temp[0] + "$", charGroupMap);
        }
      } else {
        temp[0] = null;
      }
      if (temp[1]) {
        let t = "^" + temp[1];
        if (t[t.length - 1] === "#") {
          temp[1] = calculateCharGroupReferenceRegex(t.slice(0, -1) + "$", charGroupMap);
        } else {
          temp[1] = calculateCharGroupReferenceRegex(t, charGroupMap);
        }
      } else {
        temp[1] = null;
      }
    }
    anticontext = temp;

    newObj[change.id] = { seek, replace, context, anticontext, flagged: charGroupFlag };
  });

  return newObj;
}

/**
 * Aplica transforms a uma palavra
 */
function applyTransforms(word: string, transforms: Transform[], transformsMap: { [key: string]: RegExp[] }): string {
  transforms.forEach((tr) => {
    const { direction, replace } = tr;
    if (direction === "in") {
      word = word.replace(transformsMap[tr.id][0], replace);
    } else if (direction === "both" || direction === "double") {
      word = word.replace(transformsMap[tr.id][1], replace);
    }
  });
  return word;
}

/**
 * Aplica sound changes a uma palavra, retornando o rastro de regras aplicadas
 */
function applySoundChanges(
  word: string,
  soundChanges: SoundChange[],
  soundChangeMap: { [key: string]: SoundChangeModified }
): { result: string; rulesApplied: RuleApplication[] } {
  const rulesApplied: RuleApplication[] = [];

  soundChanges.forEach((change: SoundChange) => {
    const modified = soundChangeMap[change.id];
    const contx = modified.context;
    const antix = modified.anticontext;
    let previous = word;

    if (modified.flagged) {
      const seeking = modified.seek as (string | string[])[];
      const replaceArr = modified.replace as (string | string[])[];
      let seekTextBasic = "";
      let seekTextCharGroup = "";
      const ids: [string, string][] = [];

      seeking.forEach((ss) => {
        if (typeof ss === "string") {
          seekTextBasic += ss;
          seekTextCharGroup += ss;
        } else {
          const id = "N" + generateUUID().replace(/[^a-zA-Z0-9]/g, "");
          const ssj = ss.join("");
          seekTextBasic += `[${ssj}]`;
          seekTextCharGroup += `(?<${id}>[${ssj}])`;
          ids.push([id, ssj]);
        }
      });

      const basicSeek = new RegExp(seekTextBasic, "g");
      const charGroupSeek = new RegExp(seekTextCharGroup, "g");
      basicSeek.lastIndex = 0;
      charGroupSeek.lastIndex = 0;

      let basicMatch = basicSeek.exec(word);
      let charGroupMatch = charGroupSeek.exec(word);
      let lastIndex = basicSeek.lastIndex;

      while (basicMatch !== null && charGroupMatch !== null) {
        let okToReplace: boolean | null = true;
        const pre = word.slice(0, basicMatch.index);
        const post = word.slice(basicMatch.index + basicMatch[0].length);

        // Check anticontext
        if (!antix.every(a => !a)) {
          if ((antix[0] ? pre.match(antix[0]) : true) && (antix[1] ? post.match(antix[1]) : true)) {
            okToReplace = null;
          }
        }

        // Check context
        if (okToReplace && !contx.every(c => !c)) {
          if ((!(!contx[0] || pre.match(contx[0]))) || (!(!contx[1] || post.match(contx[1])))) {
            okToReplace = false;
          }
        }

        if (okToReplace) {
          let replaceText = "";
          const g = charGroupMatch.groups || {};
          replaceArr.forEach((transform) => {
            if (typeof transform === "string") {
              replaceText += transform;
            } else {
              const ssj = transform.join("");
              replaceText += g[ssj] || ssj;
            }
          });

          word = pre + replaceText + post;
          rulesApplied.push({ rule: change, replaced: previous, result: word });
          previous = word;
          lastIndex = word.length;
          basicMatch = basicSeek.exec(word);
          charGroupMatch = charGroupSeek.exec(word);
        } else {
          const remaining = word.slice(lastIndex);
          const nextBasic = basicSeek.exec(remaining);
          const nextCharGroup = charGroupSeek.exec(remaining);
          if (nextBasic) {
            nextBasic.index += lastIndex;
            basicMatch = nextBasic;
          } else break;
          if (nextCharGroup) {
            nextCharGroup.index += lastIndex;
            charGroupMatch = nextCharGroup;
          } else break;
        }
      }
    } else {
      // Simple RegExp replacement
      const seekPattern = modified.seek as RegExp;
      seekPattern.lastIndex = 0;
      const match = seekPattern.exec(word);
      if (match) {
        const pre = word.slice(0, match.index);
        const post = word.slice(match.index + match[0].length);
        let skip = false;

        if (!antix.every(a => !a)) {
          if ((antix[0] ? pre.match(antix[0]) : false) && (antix[1] ? post.match(antix[1]) : false)) {
            skip = true;
          }
        }

        if (!skip && !contx.every(c => !c)) {
          if (contx[0] && !pre.match(contx[0])) skip = true;
          if (contx[1] && !post.match(contx[1])) skip = true;
        }

        if (!skip) {
          word = pre + modified.replace + post;
          rulesApplied.push({ rule: change, replaced: previous, result: word });
        }
      }
    }
  });

  return { result: word, rulesApplied };
}

/**
 * Engine principal para evolução de palavras
 */
export class SoundChangeEngine {
  private charGroupMap: CharGroupMap = {};
  private transformsMap: { [key: string]: RegExp[] } = {};
  private soundChangeMap: { [key: string]: SoundChangeModified } = {};

  constructor(
    private charGroups: CharacterGroup[],
    private transforms: Transform[],
    private soundChanges: SoundChange[]
  ) {
    charGroups.forEach((group) => {
      if (group.label) {
        this.charGroupMap[group.label] = group;
      }
    });
    transforms.forEach((transform) => {
      const all: RegExp[] = [];
      const props: ('seek' | 'replace')[] = ['seek', 'replace'];
      props.forEach((prop) => {
        if (transform[prop].indexOf("%") !== -1) {
          all.push(calculateCharGroupReferenceRegex(transform[prop], this.charGroupMap));
        } else {
          all.push(new RegExp(transform[prop], "g"));
        }
      });
      this.transformsMap[transform.id] = all;
    });
    this.soundChangeMap = buildSoundChangeMap(soundChanges, this.charGroupMap);
  }

  evolve(words: string[], outputStyle: EvolutionOutputStyle = 'outputOnly'): { word: string; rules: RuleApplication[] }[] {
    const results: { word: string; rules: RuleApplication[] }[] = [];
    words.forEach((original) => {
      let word = original;
      const allRules: RuleApplication[] = [];
      word = applyTransforms(word, this.transforms, this.transformsMap);
      const { result, rulesApplied } = applySoundChanges(word, this.soundChanges, this.soundChangeMap);
      allRules.push(...rulesApplied);
      results.push({ word: result, rules: outputStyle === 'rulesApplied' ? allRules : [] });
    });
    return results;
  }

  evolveSimple(input: string[], reverse: boolean = false): string[] {
    const words = reverse ? [...input].reverse() : input;
    return this.evolve(words, 'outputOnly').map(r => r.word);
  }
}

export { buildSoundChangeMap, applyTransforms, applySoundChanges };