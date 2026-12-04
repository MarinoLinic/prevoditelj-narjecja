export const PROFILES = Object.freeze({
  standard: { label: 'Standardni hrvatski', lang: 'hr' },
  chakavian: { label: 'Čakavski (Kvarner)', lang: 'hr' },
  dalmatian: { label: 'Splitski', lang: 'hr', note: 'Tradicionalni govor Splita.' },
  zadar: { label: 'Zadarski', lang: 'hr', note: 'Suvremeni gradski govor Zadra.' },
  kajkavian: { label: 'Kajkavski (Zagreb)', lang: 'hr' },
  medjimurje: { label: 'Međimurski', lang: 'hr', note: 'Govor Svete Marije u Donjem Međimurju.' },
  serbian: { label: 'Srpski (ekavski)', lang: 'sr' },
});

export const LANGUAGES = Object.freeze(Object.keys(PROFILES));
