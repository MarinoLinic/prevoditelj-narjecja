import { plainCroatian } from './text.js';

export const ALPHABETS = Object.freeze(['latin', 'glagolitic', 'cyrillic', 'arebica']);

export const ALPHABET_LABELS = Object.freeze({
  latin: 'Latinica',
  glagolitic: 'Glagoljica',
  cyrillic: 'Ćirilica',
  arebica: 'Arebica',
});

const CROATIAN_GRAPHEMES = [
  'a', 'b', 'c', 'č', 'ć', 'd', 'dž', 'đ', 'e', 'f', 'g', 'h', 'i', 'j', 'k',
  'l', 'lj', 'm', 'n', 'nj', 'o', 'p', 'r', 's', 'š', 't', 'u', 'v', 'z', 'ž',
];

const CYRILLIC = {
  'dž': 'џ', lj: 'љ', nj: 'њ',
  a: 'а', b: 'б', c: 'ц', č: 'ч', ć: 'ћ', d: 'д', đ: 'ђ', e: 'е',
  f: 'ф', g: 'г', h: 'х', i: 'и', j: 'ј', k: 'к', l: 'л', m: 'м',
  n: 'н', o: 'о', p: 'п', r: 'р', s: 'с', š: 'ш', t: 'т', u: 'у',
  v: 'в', z: 'з', ž: 'ж',
};

const GLAGOLITIC = {
  a: 'Ⰰ', b: 'Ⰱ', c: 'Ⱌ', č: 'Ⱍ', ć: 'Ⱋ', d: 'Ⰴ', đ: 'Ⰼ', e: 'Ⰵ',
  f: 'Ⱇ', g: 'Ⰳ', h: 'Ⱈ', i: 'Ⰹ', j: 'Ⰻ', k: 'Ⰽ', l: 'Ⰾ', m: 'Ⰿ',
  n: 'Ⱀ', o: 'Ⱁ', p: 'Ⱂ', r: 'Ⱃ', s: 'Ⱄ', š: 'Ⱎ', t: 'Ⱅ', u: 'Ⱆ',
  v: 'Ⰲ', z: 'Ⰸ', ž: 'Ⰶ',
};

const GLAGOLITIC_MAP = {
  'dž': GLAGOLITIC.d + GLAGOLITIC.ž,
  lj: GLAGOLITIC.l + GLAGOLITIC.j,
  nj: GLAGOLITIC.n + GLAGOLITIC.j,
  ...GLAGOLITIC,
};

const AREBICA = {
  'dž': 'ج', lj: 'ڵ', nj: 'ࢉ',
  a: 'آ', b: 'ب', c: 'ڄ', č: 'چ', ć: 'ࢊ', d: 'د', đ: 'ڠ', e: 'ە',
  f: 'ف', g: 'غ', h: 'ح', i: 'اٖى', j: 'ي', k: 'ق', l: 'ل', m: 'م',
  n: 'ن', o: 'ۉ', p: 'پ', r: 'ر', s: 'س', š: 'ش', t: 'ت', u: 'ۆ',
  v: 'و', z: 'ز', ž: 'ژ',
};

const LATIN = Object.fromEntries(CROATIAN_GRAPHEMES.map((grapheme) => [grapheme, grapheme]));

const MAPS = Object.freeze({
  latin: Object.freeze(LATIN),
  glagolitic: Object.freeze(GLAGOLITIC_MAP),
  cyrillic: Object.freeze(CYRILLIC),
  arebica: Object.freeze(AREBICA),
});

const AREBICA_INPUT_ALIASES = [['ڃ', 'ć'], ['ݩ', 'nj'], ['ݗ', 'đ'], ['اى', 'i']];
// In these stems, adjacent Latin letters represent two consonants.
const SPLIT_DIGRAPH_STEM = /^(?:nad(?=živ)|pod(?=žanr)|in(?=jek)|kon(?=ju[gkn])|tan(?=jug))/iu;

const REVERSE_MAPS = Object.freeze(Object.fromEntries(
  Object.entries(MAPS).map(([id, mapping]) => {
    const entries = Object.entries(mapping).map(([grapheme, encoded]) => [encoded.toLowerCase(), grapheme]);
    if (id === 'arebica') entries.push(...AREBICA_INPUT_ALIASES);
    return [id, new Map(entries)];
  }),
));

const ALPHABET_ENTRIES = Object.freeze(Object.fromEntries(
  Object.entries(MAPS).map(([id, mapping]) => [
    id,
    Object.freeze(CROATIAN_GRAPHEMES.map((source) => Object.freeze({ source, target: mapping[source] }))),
  ]),
));

function hasUpperCase(character) {
  return character !== character.toLocaleLowerCase('hr');
}

function preserveCyrillicCase(grapheme, points, index) {
  const first = points[index];
  if (!hasUpperCase(first)) return grapheme;
  if (grapheme.length === 1) return grapheme.toUpperCase();
  let end = index;
  let allUpper = true;
  while (end < points.length && /\p{L}/u.test(points[end])) {
    if (!hasUpperCase(points[end])) allUpper = false;
    end += 1;
  }
  if (allUpper) return grapheme.toLocaleUpperCase('hr');
  return grapheme[0].toLocaleUpperCase('hr') + grapheme.slice(1);
}

function findLatinGrapheme(points, index) {
  const letter = points[index].toLowerCase();
  const pair = letter + (points[index + 1]?.toLowerCase() ?? '');
  if (pair.length === 2 && Object.hasOwn(LATIN, pair)) return pair;
  return Object.hasOwn(LATIN, letter) ? letter : null;
}

function latinToAlphabet(text, alphabet) {
  if (alphabet === 'latin') return text;
  const mapping = ALPHABETS.includes(alphabet) ? MAPS[alphabet] : null;
  if (!mapping) return text;
  return plainCroatian(text).replace(/\p{L}+/gu, (word) => {
    const points = [...word];
    const stem = word.match(SPLIT_DIGRAPH_STEM)?.[0];
    const splitIndex = stem ? stem.length - 1 : -1;
    let output = '';
    for (let index = 0; index < points.length;) {
      const grapheme = index === splitIndex ? points[index].toLowerCase() : findLatinGrapheme(points, index);
      if (!grapheme) {
        output += points[index];
        index += 1;
        continue;
      }
      const encoded = mapping[grapheme];
      output += alphabet === 'cyrillic' && hasUpperCase(points[index]) ? encoded.toUpperCase() : encoded;
      index += grapheme.length;
    }
    return output;
  });
}

function alphabetToLatin(text, alphabet) {
  if (alphabet === 'latin') return text;
  const reverse = ALPHABETS.includes(alphabet) ? REVERSE_MAPS[alphabet] : null;
  if (!reverse) return text;
  const points = [...text.normalize('NFC')];
  let output = '';
  for (let index = 0; index < points.length;) {
    let encodedLength = Math.min(3, points.length - index);
    let match;
    for (; encodedLength > 0; encodedLength -= 1) {
      const candidate = points.slice(index, index + encodedLength).join('').toLowerCase();
      match = reverse.get(candidate);
      if (match) break;
    }
    if (!match) {
      output += points[index];
      index += 1;
      continue;
    }
    output += alphabet === 'cyrillic' ? preserveCyrillicCase(match, points, index) : match;
    index += encodedLength;
  }
  return output;
}

export function getAlphabetEntries(id) {
  return ALPHABETS.includes(id) ? ALPHABET_ENTRIES[id] : [];
}

export function getAlphabetDirection(id) {
  return id === 'arebica' ? 'rtl' : 'ltr';
}

export function transliterate(text, from, to) {
  if (from === to || !text) return text;
  const latin = alphabetToLatin(text, from);
  return latinToAlphabet(latin, to);
}

export function toLatin(text, from) {
  return alphabetToLatin(text, from);
}
