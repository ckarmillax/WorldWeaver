/**
 * coinGlyph — gera "símbolos" de moedas reutilizando a lógica de padrão silábico
 * do Conlang (glifos/wordgen): consoantes+vogais → runas curtas, renderizadas em SVG de moeda.
 */
const CONSONANTS = ["v", "k", "d", "th", "z", "r", "m", "n", "b", "g", "s", "l", "kh", "f", "w"];
const VOWELS = ["a", "e", "i", "o", "u"];
const DIPHTHONGS = ["ae", "oa", "iu", "ei"];
const PATTERNS = ["V", "CV", "VC", "CVC", "CVV"];

/** Gera 'syllables' runas (estilo Conlang) — ex.: "va" "thoa" "zuv" */
export function generateCoinRunes(syllables: number = 2): string {
  let out = "";
  for (let s = 0; s < syllables; s++) {
    const pattern = PATTERNS[Math.floor(Math.random() * PATTERNS.length)];
    let syl = "";
    for (const p of pattern) {
      if (p === "C") syl += CONSONANTS[Math.floor(Math.random() * CONSONANTS.length)];
      else if (p === "V") syl += Math.random() < 0.4 ? DIPHTHONGS[Math.floor(Math.random() * DIPHTHONGS.length)] : VOWELS[Math.floor(Math.random() * VOWELS.length)];
    }
    out += syl;
  }
  return out || "ru";
}

/** Monta um SVG de moeda (círculo + aro + runa) e retorna data-url para symbolImage. */
export function renderCoinGlyphDataUrl(runes: string, color: string = "#ffd700"): string {
  const w = 64, h = 64, r = 30;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
    `<circle cx="${w/2}" cy="${h/2}" r="${r}" fill="${color}" stroke="#000" stroke-width="2"/>` +
    `<circle cx="${w/2}" cy="${h/2}" r="${r-4}" fill="none" stroke="#000" stroke-dasharray="3 2" stroke-width="1"/>` +
    `<text x="${w/2}" y="${h/2}" text-anchor="middle" dominant-baseline="central" font-family="serif" font-size="24" font-weight="bold" fill="#000">${runes}</text>` +
    `</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}