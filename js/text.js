const LATIN_LIGATURES = {
  'Ǆ': 'DŽ', 'ǅ': 'Dž', 'ǆ': 'dž',
  'Ǉ': 'LJ', 'ǈ': 'Lj', 'ǉ': 'lj',
  'Ǌ': 'NJ', 'ǋ': 'Nj', 'ǌ': 'nj',
};

export function plainCroatian(text) {
  if (!/[^\x00-\x7fčćđšžČĆĐŠŽ]/u.test(text)) return text;
  return text
    .replace(/[Ǆ-ǌ]/gu, (letter) => LATIN_LIGATURES[letter])
    .normalize('NFD')
    .replace(/([aeiourAEIOUR])[\u0300\u0301\u0302\u0304\u030b\u030f\u0311]+/gu, '$1')
    .normalize('NFC');
}
