"""
Conlang Service
===============
Servicos de IA para o ConlangBuilder (WorldWeaver).

Provee:
- geracao de silabas/palavras a partir de CharacterGroups (deterministico, local)
- evolucao de palavras aplicando transforms + sound changes
- sugestao de regra fonologica via LLM local (Ollama), se disponivel

Contrato casado com colangApi.ts (front-end):
  GET  /api/conlang/health
  POST /api/conlang/generate        -> { words, syllables }
  POST /api/conlang/evolve          -> { results: EvolutionTrace[] }
  POST /api/conlang/suggest-change  -> { rule }
"""

import re
import json
import random
import logging
from typing import List, Dict, Any, Optional

logger = logging.getLogger(__name__)

CONSONANT = 'consonant'
VOWEL = 'vowel'
DIPHTHONG = 'diphthong'
LIQUID = 'liquid'

_SEED = 20240601


def _groups_by_type(char_groups):
    result = {'consonant': [], 'vowel': [], 'diphthong': [], 'liquid': []}
    for g in char_groups or []:
        gtype = g.get('type', CONSONANT)
        run = [c for c in (g.get('run', '') or '') if c.strip()]
        if gtype in result:
            result[gtype].extend(run)
    return result


def _build_syllable(ss, vs, dph, liq, rng):
    if not vs:
        vs = ['a']
    fallback_c = ss if ss else (dph if dph else ['t'])
    pattern = rng.choice(['CV', 'CVC', 'V', 'CV'])
    nucleus = rng.choice(vs)

    def _c():
        pool = fallback_c + liq
        return rng.choice(pool)

    if pattern == 'V':
        return nucleus
    if pattern == 'CV':
        return _c() + nucleus
    if pattern == 'CVC':
        return _c() + nucleus + _c()
    return _c() + nucleus + _c()


def generate_words(config, char_groups, seed=None):
    """Gera palavras/silabas a partir de charGroups (deterministico)."""
    rng = random.Random(seed if seed is not None else _SEED)
    max_len = int(config.get('maxWordLength', 5) or 5)
    mono_rate = int(config.get('monosyllableRate', 20) or 20)
    groups = _groups_by_type(char_groups)
    ss, vs, dph, liq = groups['consonant'], groups['vowel'], groups['diphthong'], groups['liquid']

    syll_pool = []
    for _ in range(60):
        s = _build_syllable(ss, vs, dph, liq, rng)
        if s not in syll_pool:
            syll_pool.append(s)

    words, seen = [], set()
    while len(words) < 12:
        n_syll = 1 if rng.randint(1, 100) <= mono_rate else rng.randint(2, min(max_len, 5))
        word = ''.join(rng.choice(syll_pool) for _ in range(n_syll))
        if word in seen:
            continue
        seen.add(word)
        if config.get('capitalizeWords', False):
            word = word[0].upper() + word[1:]
        words.append(word)

    sort_by = config.get('sortBy', 'none')
    if sort_by == 'alphabetical':
        words.sort(key=lambda w: w.lower())
    elif sort_by == 'length':
        words.sort(key=len)

    return {'words': words, 'syllables': syll_pool}


def _apply_transforms(word, transforms):
    out = word
    for t in transforms or []:
        seek, replace = t.get('seek', ''), t.get('replace', '')
        if seek:
            out = out.replace(seek, replace)
    return out


def _safe_group(expr):
    return '(?:' + expr.replace('(?:', '').replace('(?', '(?:') + ')'


def evolve_words(words, transforms, sound_changes):
    """Aplica sound changes em ordem e retorna EvolutionTrace[]"""
    results = []
    ordered = sorted(sound_changes or [], key=lambda sc: int(sc.get('order', 0) or 0))

    for w in words or []:
        current = _apply_transforms(w, transforms)
        rules_applied = []
        for sc in ordered:
            seek, replace = sc.get('seek', ''), sc.get('replace', '')
            context, anti = sc.get('context', ''), sc.get('anticontext', '')
            if not seek or seek not in current:
                continue
            pattern = '(' + re.escape(seek) + ')'
            if anti:
                pattern = '(?<!' + _safe_group(anti) + ')' + pattern
            if context:
                pattern += '(?=' + _safe_group(context) + ')'
            try:
                new_word, n = re.subn(pattern, replace, current)
            except re.error as exc:
                logger.warning('Regex invalida para sound change: %s', exc)
                continue
            if n > 0:
                rules_applied.append({'rule': sc, 'replaced': current, 'result': new_word})
                current = new_word
        results.append({'word': w, 'rulesApplied': rules_applied, 'output': current})

    return {'results': results}


def suggest_change(description, ollama=None):
    """Sugere uma regra de sound change via Ollama."""
    prompt = (
        'You are a conlanging phonology expert. Given the description, propose '
        'exactly one sound change rule. Reply with a JSON object of the form '
        '{"seek": "...", "replace": "...", "context": "", "description": "..."}.\n'
        'Description: ' + description + '\nReturn only the JSON object.'
    )
    try:
        if ollama is None:
            from services.ollama_client import get_ollama_client
            ollama = get_ollama_client()
        resp = ollama.generate_chat(
            messages=[{'role': 'user', 'content': prompt}],
            temperature=0.2,
            max_tokens=200,
        )
        content = (resp.get('message') or {}).get('content', '')
        m = re.search(r'\{.*\}', content, re.DOTALL)
        if m:
            rule = json.loads(m.group(0))
            return {'rule': rule, 'source': 'ollama'}
        return {
            'rule': {'seek': '', 'replace': '', 'context': '', 'description': description},
            'source': 'parse-failed',
        }
    except Exception as exc:  # noqa: BLE001
        logger.warning('Ollama indisponivel p/ sugestao: %s', exc)
        return {
            'rule': {
                'seek': '', 'replace': '',
                'context': '',
                'description': 'Sugestao automatica indisponivel (Ollama offline). Detalhe: ' + str(exc),
            },
            'source': 'ollama-offline',
        }
