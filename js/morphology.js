import { plainCroatian } from './text.js';

// Slots align corresponding forms across two profiles. Patterns are opt-in:
// similarity between two headword endings does not establish a paradigm.
const NOUN_PATTERNS = {
  a: {
    stem: 1, gender: 'f',
    endings: ['a', 'e', 'i', 'u', 'o', 'i', 'om', 'e', 'a', 'ama', 'e', 'e', 'ama', 'ama'],
  },
  kvarnerA: {
    stem: 1, gender: 'f',
    endings: ['a', 'e', 'i', 'u', 'a', 'i', 'on', 'e', '', 'an', 'e', 'e', 'ah', 'ami'],
  },
  splitA: {
    stem: 1, gender: 'f',
    endings: ['a', 'e', 'i', 'u', 'o', 'i', 'on', 'e', '', 'an', 'e', 'e', 'an', 'an'],
  },
  consonant: {
    stem: 0, gender: 'm',
    endings: ['', 'a', 'u', '', 'e', 'u', 'om', 'i', 'a', 'ima', 'e', 'i', 'ima', 'ima'],
  },
  kvarnerConsonant: {
    stem: 0, gender: 'm',
    endings: ['', 'a', 'u', '', '', 'i', 'on', 'i', '', 'on', 'e', 'i', 'ih', 'i'],
  },
  medjimurjeA: {
    stem: 1, gender: 'f',
    endings: ['a', 'e', 'i', 'o', 'a', 'i', 'om', 'e', '', 'am', 'e', 'e', 'aj', 'ami'],
  },
  medjimurjeConsonant: {
    stem: 0, gender: 'm', pluralCount: true,
    endings: ['', 'a', 'o', '', '', 'o', 'om', 'i', 'of', 'om', 'e', 'i', 'ima', 'ima'],
  },
};

const CASES = ['nom', 'gen', 'dat', 'acc', 'voc', 'loc', 'ins'];
const NOMINAL_SLOTS = ['sg', 'pl'].flatMap((number) => CASES.map((grammaticalCase) => grammaticalCase + '_' + number));

const ADJECTIVE_ENDINGS = {
  // Hard-stem definite adjective. A separate nominative preserves short
  // predicate forms alongside the definite form.
  standard: {
    m: ['i', 'og', 'om', 'i', 'i', 'om', 'im', 'i', 'ih', 'im', 'e', 'i', 'im', 'im'],
    f: ['a', 'e', 'oj', 'u', 'a', 'oj', 'om', 'e', 'ih', 'im', 'e', 'e', 'im', 'im'],
    n: ['o', 'og', 'om', 'o', 'o', 'om', 'im', 'a', 'ih', 'im', 'a', 'a', 'im', 'im'],
  },
  kvarner: {
    m: ['i', 'oga', 'omu', 'i', 'i', 'on', 'in', 'i', 'ih', 'in', 'e', 'i', 'ih', 'imi'],
    f: ['a', 'e', 'oj', 'u', 'a', 'oj', 'on', 'e', 'ih', 'in', 'e', 'e', 'ih', 'imi'],
    n: ['o', 'oga', 'omu', 'o', 'o', 'on', 'in', 'a', 'ih', 'in', 'a', 'a', 'ih', 'imi'],
  },
  split: {
    m: ['i', 'oga', 'omen', 'i', 'i', 'on', 'in', 'i', 'ih', 'in', 'e', 'i', 'in', 'in'],
    f: ['a', 'e', 'on', 'u', 'a', 'on', 'on', 'e', 'ih', 'in', 'e', 'e', 'in', 'in'],
    n: ['o', 'oga', 'omen', 'o', 'o', 'on', 'in', 'a', 'ih', 'in', 'a', 'a', 'in', 'in'],
  },
  medjimurje: {
    m: ['i', 'oga', 'omo', 'i', 'i', 'om', 'im', 'i', 'ih', 'im', 'e', 'i', 'im', 'im'],
    f: ['a', 'e', 'i', 'o', 'a', 'i', 'om', 'e', 'ih', 'im', 'e', 'e', 'im', 'im'],
    n: ['o', 'oga', 'omo', 'o', 'o', 'om', 'im', 'a', 'ih', 'im', 'a', 'a', 'im', 'im'],
  },
};

const PRESENT_SLOTS = ['pres_1sg', 'pres_2sg', 'pres_3sg', 'pres_1pl', 'pres_2pl', 'pres_3pl'];
const PARTICIPLE_SLOTS = ['past_m', 'past_f', 'past_n', 'past_mpl', 'past_fpl', 'past_npl'];
const IMPERATIVE_SLOTS = ['imp_2sg', 'imp_1pl', 'imp_2pl'];
const PRESENT_ENDINGS = {
  a: ['am', 'aš', 'a', 'amo', 'ate', 'aju'],
  an: ['an', 'aš', 'a', 'amo', 'ate', 'aju'],
  e: ['em', 'eš', 'e', 'emo', 'ete', 'u'],
  en: ['en', 'eš', 'e', 'emo', 'ete', 'u'],
  i: ['im', 'iš', 'i', 'imo', 'ite', 'e'],
  in: ['in', 'iš', 'i', 'imo', 'ite', 'e'],
};

const GOVERNED_CASES = {
  bez: ['gen'], brez: ['gen'], prez: ['gen'], blizu: ['gen'], do: ['gen'], ispod: ['gen'], iz: ['gen'],
  iznad: ['gen'], oko: ['gen'], od: ['gen'], pokraj: ['gen'], kraj: ['gen'], zbog: ['gen'], radi: ['gen'],
  umjesto: ['gen'], umesto: ['gen'], uslijed: ['gen'], usled: ['gen'],
  priko: ['gen'], poza: ['gen'], izvanka: ['gen'], zaraj: ['gen'],
  k: ['dat'], ka: ['dat'], prema: ['dat'], prama: ['dat'], prima: ['dat'], nasuprot: ['dat'],
  kroz: ['acc'], niz: ['acc'], uz: ['acc'],
  pri: ['loc'], pre: ['loc'], o: ['loc'], po: ['loc', 'acc'],
  u: ['loc', 'acc'], va: ['loc', 'acc'], v: ['loc', 'acc'], f: ['loc', 'acc'], na: ['loc', 'acc'],
  s: ['ins', 'gen'], sa: ['ins', 'gen'], z: ['ins', 'gen'], ze: ['ins', 'gen'],
  pred: ['ins', 'acc'], pod: ['ins', 'acc'], nad: ['ins', 'acc'], za: ['acc', 'ins', 'gen'],
  među: ['ins', 'acc'], med: ['ins', 'acc'], oj: ['voc'], ej: ['voc'],
};

const MOTION = new Set([
  'idem', 'ideš', 'ide', 'idemo', 'idu', 'išao', 'išla', 'išli', 'došao', 'došla', 'došli',
  'otišao', 'otišla', 'otišli', 'odlazim', 'odlazi', 'dolazim', 'dolazi', 'krenem',
  'krenuo', 'krenula', 'stavim', 'stavi', 'stavio', 'stavila', 'stavili', 'stavit',
  'gren', 'greš', 'gre', 'gremo', 'gredu', 'greju', 'šal', 'šla', 'šli',
  'priden', 'prideš', 'pride', 'pridu', 'prišal', 'prišla', 'prišli',
  'iša', 'doša', 'otiša', 'stavil', 'stavija', 'išel', 'došel', 'dišel', 'dojdi',
  'sjedam', 'sjedaš', 'sjeda', 'sedam', 'sedaš', 'seda', 'popela', 'popeo', 'popeli',
]);
const OBJECT_VERBS = new Set([
  'vidim', 'vidiš', 'vidi', 'vidimo', 'vide', 'vidio', 'vidjela', 'videl', 'videla', 'vidija',
  'gledam', 'gleda', 'gledaju', 'gledao', 'gledala', 'gledan',
  'vidin', 'nosim', 'nosi', 'nosin', 'nosio', 'nosil', 'čitam', 'čita', 'čitan',
  'popij', 'popijem', 'popije', 'popio', 'popil', 'popija',
  'pošaljem', 'pošalje', 'poslao', 'poslal', 'poslala', 'poslali',
  'stavim', 'staviš', 'stavi', 'stavin', 'stavio', 'stavila', 'stavili', 'stavil', 'stavija',
  'uzmem', 'uzme', 'uzeo', 'uzela', 'uzeli', 'zel', 'zela', 'zeli',
  'donio', 'donijela', 'donijeli', 'prnesal', 'prnesla', 'prnesli',
  'otvoriti', 'otvorim', 'otvorin', 'otvori', 'otvore', 'otvorio', 'otvorija', 'otvorila', 'otvorili', 'otvorit',
  'otprl', 'otprla', 'otprli', 'otpret', 'otpren', 'otpre',
  'oprao', 'opral', 'opra', 'oprala', 'oprali', 'oprat', 'oprati',
  'gledali', 'gledadu', 'gledat', 'gledati',
  'dao', 'dala', 'dali', 'pronaći', 'pronašao', 'pronašla', 'pronašli',
  'zatvorio', 'zatvorija', 'zatvorila', 'zatvorili', 'zatvori', 'zaprl', 'zaprla', 'zaprli',
]);
const OBJECT_LEMMAS = new Set([
  'čitati', 'dati', 'donijeti', 'donositi', 'držati', 'gledati', 'imati', 'jesti', 'kuhati', 'kupiti',
  'naći', 'nositi', 'oprati', 'ostaviti', 'otvoriti', 'piti', 'pokazati', 'popiti', 'popraviti', 'poslati',
  'prati', 'pročitati', 'pronaći', 'skuhati', 'staviti', 'učiniti', 'uzeti', 'vidjeti', 'zatvoriti', 'zvati',
]);
const OBJECT_CUE_HOMOGRAPHS = new Set(['da', 'dan', 'je', 'li', 'more', 'se', 'su', 'te']);
const SUPINE_MOTION_LEMMAS = new Set(['ići', 'doći', 'otići', 'poći', 'krenuti', 'hodati', 'odlaziti', 'dolaziti']);
const QUANTIFIERS = new Set([
  'pet', 'šest', 'sedam', 'sedan', 'sedem', 'osam', 'osan', 'osem', 'devet', 'deset', 'mnogo', 'dosta', 'dovoljno',
  'čaša', 'čašu', 'žmuj', 'boca', 'bocu', 'vreća', 'vreću', 'vrećica', 'vrećicu',
  'kilogram', 'kilograma', 'kilograme', 'kila', 'kile', 'kilu', 'litra', 'litre', 'litru', 'litara',
]);
const LOCATION = new Set([
  'sjedim', 'sjediš', 'sjedi', 'sjedimo', 'sjede', 'sjedio', 'sjedila', 'sjedili',
  'stojim', 'stojiš', 'stoji', 'stoje', 'stajao', 'stajala', 'ostajem', 'ostaje', 'ostao', 'ostala', 'ostali',
  'sedin', 'sediš', 'sedi', 'sedimo', 'sede', 'stojin', 'sidin', 'sidi', 'osta',
]);
const AUXILIARIES = new Set([
  'sam', 'san', 'sem', 'si', 'je', 'smo', 'ste', 'su', 'so',
  'nisam', 'nisan', 'nisi', 'nije', 'neje', 'ni', 'nismo', 'niste', 'nisu', 'neso',
  'ću', 'ćeš', 'će', 'ćemo', 'ćete', 'bi', 'bih', 'bismo', 'biste',
]);
const PRONOUN_CLITICS = new Set(['ga', 'ju', 'me', 'te', 'nas', 'vas', 'ih', 'jih', 'mi', 'ti', 'mu', 'joj', 'nam', 'vam', 'im', 'nan', 'van', 'njin']);
const OBJECT_CLITICS = new Set([...PRONOUN_CLITICS, 'se', 'je']);
const FUTURE_CLITICS = new Set(['ću', 'ćeš', 'će', 'ćemo', 'ćete']);
const COPULAS = new Set(['sam', 'san', 'sem', 'si', 'je', 'smo', 'ste', 'su', 'so', 'siju', 'jesu', 'nije', 'neje', 'nisu', 'neso']);
const PLURAL_COPULAS = new Set(['smo', 'ste', 'su', 'so', 'siju', 'jesu', 'nismo', 'niste', 'nisu', 'neso']);
const COPULAR_PARTICIPLES = new Set(['bio', 'bil', 'bija', 'bila', 'bilo', 'bili', 'bile']);
const PLURAL_COPULAR_PARTICIPLES = { m: 'bili', f: 'bile', n: 'bila' };
const TWO_FORMS = new Set(['dva', 'dvo', 'dvije', 'dve', 'dvi']);
const BOTH_FORMS = new Set(['oba', 'obje', 'obedvo', 'obedve', 'obedvi']);
const FEMININE_DUAL_FORMS = new Set(['dvije', 'dve', 'dvi', 'obje', 'obedve', 'obedvi']);
const SMALL_COUNTS = new Set([...TWO_FORMS, ...BOTH_FORMS, 'tri', 'četiri', 'četire']);
const FEMININE_ONE_ACCUSATIVE = new Set(['jednu', 'jenu']);

const WORD = /^\p{L}[\p{L}\p{M}]*(?:['’\-]\p{L}[\p{L}\p{M}]*)*$/u;

export function normalizeForm(form) {
  return plainCroatian(form).replaceAll('’', "'").replace(/\s+/gu, ' ').trim().toLowerCase();
}

function endingForms(slots, endings, stem) {
  return Object.fromEntries(slots.flatMap((slot, index) => {
    const ending = endings[index];
    return ending === null || ending === undefined ? [] : [[slot, stem + ending]];
  }));
}

function nounForms(spec) {
  const pattern = NOUN_PATTERNS[spec.pattern];
  const stem = spec.stem ?? (pattern?.stem ? spec.lemma.slice(0, -pattern.stem) : spec.lemma);
  const forms = pattern ? endingForms(NOMINAL_SLOTS, pattern.endings, stem) : {};
  const gender = spec.gender ?? pattern?.gender;
  if (spec.animate && gender === 'm' && forms.gen_sg) forms.acc_sg = forms.gen_sg;
  const resolved = { ...forms, nom_sg: spec.lemma, ...spec.forms };
  if (pattern?.pluralCount && !resolved.count) resolved.count = resolved.nom_pl;
  return { forms: resolved, gender, pluralCount: Boolean(pattern?.pluralCount) };
}

function adjectiveForms(spec) {
  const forms = {};
  const endings = ADJECTIVE_ENDINGS[spec.pattern] ?? {};
  for (const [prefix, stem] of [['', spec.stem], ['cmp_', spec.comparative], ['sup_', spec.comparative && 'naj' + spec.comparative]]) {
    if (!stem) continue;
    for (const [gender, suffixes] of Object.entries(endings)) {
      const soft = gender !== 'f' && (prefix || spec.soft);
      const inflections = soft ? suffixes.map((suffix) => suffix.replace(/^o/u, 'e')) : suffixes;
      Object.assign(forms, endingForms(
        NOMINAL_SLOTS.map((slot) => prefix + gender + '_' + slot), inflections, stem,
      ));
    }
    if (spec.pattern === 'standard') {
      for (const gender of ['m', 'n']) {
        const vowel = prefix || spec.soft ? 'e' : 'o';
        forms[prefix + gender + '_gen_sg'] = [stem + vowel + 'g', stem + vowel + 'ga'];
        forms[prefix + gender + '_dat_sg'] = ['m', 'mu', 'me'].map((suffix) => stem + vowel + suffix);
        forms[prefix + gender + '_loc_sg'] = [stem + vowel + 'm', stem + vowel + 'me'];
      }
    }
    const masculineGenitive = forms[prefix + 'm_gen_sg'];
    if (masculineGenitive) forms[prefix + 'm_acc_sg_live'] = masculineGenitive;
  }
  if (spec.lemma) {
    forms.m_nom_sg = [...list(forms.m_nom_sg), spec.lemma];
    forms.m_acc_sg = [...list(forms.m_acc_sg), spec.lemma];
  }
  return { forms: { ...forms, ...spec.forms } };
}

function verbForms(spec, reflexive) {
  const forms = {};
  if (spec.present && PRESENT_ENDINGS[spec.present.pattern]) {
    Object.assign(forms, endingForms(PRESENT_SLOTS, PRESENT_ENDINGS[spec.present.pattern], spec.present.stem));
  }
  if (spec.participle) {
    const { stem, masculine } = spec.participle;
    Object.assign(forms, endingForms(PARTICIPLE_SLOTS, [null, 'la', 'lo', 'li', 'le', 'la'], stem), { past_m: masculine });
  }
  if (spec.imperative) {
    Object.assign(forms, endingForms(IMPERATIVE_SLOTS, ['', 'mo', 'te'], spec.imperative));
  }
  if (spec.supine) forms.sup = spec.supine;
  if (spec.lemma) forms.inf = reflexive ? spec.lemma.replace(/ se$/u, '') : spec.lemma;
  return { forms: { ...forms, ...spec.forms } };
}

function list(value) {
  return Array.isArray(value) ? value : value ? [value] : [];
}

function expand(spec, type, reflexive) {
  if (type === 'noun') return nounForms(spec);
  if (type === 'verb') return verbForms(spec, reflexive);
  if (type === 'adjective' || type === 'pronoun' && spec.pattern) return adjectiveForms(spec);
  return { forms: spec.forms ?? {} };
}

export function buildMorphology(paradigms, entries, from, to) {
  const index = new Map();
  for (const { type, reflexive, auxiliary, transitive, relative, standard, dialect } of paradigms) {
    const sides = { standard, dialect };
    const source = expand(sides[from], type, reflexive);
    const target = expand(sides[to], type, reflexive);
    for (const [slot, forms] of Object.entries(source.forms)) {
      const targetSlot = slot === 'count' && !target.forms.count ? (target.gender === 'f' ? 'nom_pl' : 'gen_sg')
        : slot === 'sup' && !target.forms.sup ? 'inf' : slot;
      const targets = list(target.forms[targetSlot]);
      if (!targets.length) continue;
      for (const form of list(forms)) {
        const word = normalizeForm(form);
        if (!WORD.test(word)) continue;
        const declaredContext = sides[from].context?.[word];
        const isPast = slot.startsWith('past_');
        const context = slot === 'sup' ? 'supine' : declaredContext === 'participle' || word === 'radio' && isPast
          ? (isPast ? 'participle' : undefined)
          : declaredContext;
        const candidate = {
          type, slot, targets, reflexive, auxiliary, relative, context,
          modalVerb: sides[from].modalVerb,
          objectVerb: type === 'verb' && !reflexive && (transitive ?? OBJECT_LEMMAS.has(standard.lemma)),
          motionVerb: type === 'verb' && SUPINE_MOTION_LEMMAS.has(standard.lemma),
          sourceGender: source.gender,
          targetGender: target.gender,
          sourcePluralCount: source.pluralCount,
          targetPluralCount: target.pluralCount,
          sourceAnimate: Boolean(sides[from].animate),
          targetAnimate: Boolean(sides[to].animate),
          targetForms: target.forms,
          targetLemma: sides[to].lemma,
        };
        if (!index.has(word)) index.set(word, []);
        index.get(word).push(candidate);
        if (from === 'standard' && slot === 'inf' && word.endsWith('ti')) {
          const short = word.slice(0, -1);
          if (!index.has(short)) index.set(short, []);
          index.get(short).push({ ...candidate, context: 'future' });
        }
      }
    }
  }
  for (const entry of entries) {
    if (entry.type !== 'participle' || !entry[from]) continue;
    const word = normalizeForm(entry[from]);
    if (!index.has(word)) index.set(word, []);
    index.get(word).push({ type: 'verb', slot: 'past_attested', targets: [] });
  }
  return index;
}

export function adjacentWord(parts, index, step) {
  const separator = parts[index + step];
  const word = parts[index + step * 2];
  return separator?.type === 'sep' && /^[^\S\r\n]+$/u.test(separator.text) && word?.type === 'word'
    ? word.key : undefined;
}

function preferredFirst(options, source) {
  const index = options.findIndex((form) => normalizeForm(form) === source);
  return index > 0 ? [options[index], ...options.slice(0, index), ...options.slice(index + 1)] : options;
}

function subjectNounCandidates(parts, index, candidates) {
  if (!AUXILIARIES.has(adjacentWord(parts, index, 1))) return candidates;
  const sameGender = candidates.filter((candidate) =>
    candidate.type === 'noun' && candidate.sourceGender && candidate.sourceGender === candidate.targetGender);
  return sameGender.length ? sameGender : candidates;
}

function candidatesAt(parts, index, morphology) {
  return morphology.get(parts[index]?.key) ?? [];
}

function isModifier(candidate) {
  return /^(?:(?:cmp|sup)_)?[mfn]_/u.test(candidate.slot);
}

function caseOf(candidate) {
  return candidate.slot.match(/(?:^|_)(nom|gen|dat|acc|voc|loc|ins)_/u)?.[1];
}

function objectCue(parts, index, morphology) {
  const word = parts[index]?.key;
  return OBJECT_VERBS.has(word)
    || candidatesAt(parts, index, morphology).some((candidate) =>
      candidate.objectVerb && (!OBJECT_CUE_HOMOGRAPHS.has(word)
        || candidate.context && matchesRequiredContext(parts, index, morphology, candidate.context)));
}

function countedNounCandidates(parts, index, morphology, numeral, agreesInGender) {
  return candidatesAt(parts, index, morphology).filter((candidate) => {
    const { type, sourceGender, targetGender, slot, targetForms } = candidate;
    if (type !== 'noun' || !sourceGender || !targetGender) return false;
    if (agreesInGender && FEMININE_DUAL_FORMS.has(numeral) !== (sourceGender === 'f')) return false;
    const acceptable = sourceGender === 'f' ? ['acc_pl', 'nom_pl', 'count'] : ['gen_sg', 'count'];
    const targetSlot = targetGender === 'f' ? 'nom_pl' : 'gen_sg';
    return acceptable.includes(slot) && (list(targetForms.count).length > 0 || list(targetForms[targetSlot]).length > 0);
  });
}

function countedAdjectiveOptions(morphology, parts, index, noun) {
  const { sourceGender, targetGender, sourcePluralCount, targetPluralCount } = noun;
  const sourceSlots = sourceGender === 'f' ? ['f_nom_pl', 'f_acc_pl']
    : sourcePluralCount ? ['m_nom_pl'] : ['n_nom_pl', 'n_acc_pl', 'm_nom_pl'];
  const targetSlot = targetGender === 'f' ? 'f_nom_pl' : targetPluralCount ? 'm_nom_pl' : 'n_nom_pl';
  return candidatesAt(parts, index, morphology).flatMap((candidate) => {
    const degree = candidate.slot.match(/^(?:cmp|sup)_/u)?.[0] ?? '';
    if (!sourceSlots.includes(candidate.slot.slice(degree.length))) return [];
    return list(candidate.targetForms[degree + targetSlot]);
  });
}

function countGender(gender, pluralCount) {
  return gender === 'f' || pluralCount ? gender : 'n';
}

function countedPredicateOptions(parts, index, morphology, noun, replacements) {
  if (!PLURAL_COPULAS.has(adjacentWord(parts, index, 1)) || !adjacentWord(parts, index + 2, 1)) return;
  const { sourceGender, targetGender, sourcePluralCount, targetPluralCount } = noun;
  const from = countGender(sourceGender, sourcePluralCount);
  const to = countGender(targetGender, targetPluralCount);
  if (from === to) return;

  const predicate = index + 4;
  const hasCopularParticiple = COPULAR_PARTICIPLES.has(parts[predicate].key);
  if (hasCopularParticiple && !adjacentWord(parts, predicate, 1)) return;
  const participles = candidatesAt(parts, predicate, morphology).filter(({ slot }) => slot === 'past_' + from + 'pl');
  const past = participles.flatMap(({ targetForms }) => list(targetForms['past_' + to + 'pl']));
  if (!past.length && parts[predicate].key === PLURAL_COPULAR_PARTICIPLES[from]) {
    past.push(PLURAL_COPULAR_PARTICIPLES[to]);
  }
  if (past.length) replacements.set(predicate, past);

  const adjective = hasCopularParticiple ? predicate + 2 : predicate;
  if (adjacentWord(parts, adjective, 1)
    && candidatesAt(parts, adjective + 2, morphology).some(({ type }) => type === 'noun')) return;
  const modifiers = candidatesAt(parts, adjective, morphology).filter(({ slot }) => slot === from + '_nom_pl');
  const options = modifiers.flatMap(({ targetForms }) => list(targetForms[to + '_nom_pl']));
  if (options.length) replacements.set(adjective, options);
}

// The common count construction after 2–4 needs its own agreement.
// https://gramatika.hr/pravilo/brojevi/32/
// A reviewed exceptional noun can supply a count form (e.g. "tri dni").
export function countedGroupOptions(parts, morphology, numerals) {
  const replacements = new Map();
  for (let index = 0; index < parts.length; index += 1) {
    const numeral = parts[index].key;
    if (!SMALL_COUNTS.has(numeral)) continue;
    const genderForms = TWO_FORMS.has(numeral) ? numerals.two : BOTH_FORMS.has(numeral) ? numerals.both : null;
    const modifiers = [];
    for (let cursor = index; cursor <= index + 6; cursor += 2) {
      if (!adjacentWord(parts, cursor, 1)) break;
      const next = cursor + 2;
      const nouns = countedNounCandidates(parts, next, morphology, numeral, genderForms !== null);
      if (nouns.length) {
        const noun = nouns[0];
        const agreement = modifiers.map((modifier) => countedAdjectiveOptions(morphology, parts, modifier, noun));
        if (agreement.every((options) => options.length)) {
          if (genderForms) replacements.set(index, [noun.targetGender === 'f' ? genderForms.feminine : genderForms.other]);
          const targetSlot = noun.targetGender === 'f' ? 'nom_pl' : 'gen_sg';
          replacements.set(next, list(noun.targetForms.count ?? noun.targetForms[targetSlot]));
          modifiers.forEach((modifier, i) => replacements.set(modifier, preferredFirst(agreement[i], parts[modifier].key)));
          countedPredicateOptions(parts, next, morphology, noun, replacements);
        }
        break;
      }
      if (!candidatesAt(parts, next, morphology).some(isModifier)) break;
      modifiers.push(next);
    }
  }
  return replacements;
}

function governingCases(parts, index, morphology) {
  let start = index;
  for (let distance = 0; distance < 3; distance += 1) {
    const previous = adjacentWord(parts, start, -1);
    if (!previous) break;
    const cases = Object.hasOwn(GOVERNED_CASES, previous) ? GOVERNED_CASES[previous] : null;
    if (cases) {
      if (!cases.includes('loc') || !cases.includes('acc')) return cases;
      for (let cursor = start - 2; cursor >= Math.max(0, start - 10); cursor -= 2) {
        const verb = adjacentWord(parts, cursor, -1);
        if (!verb) break;
        if (MOTION.has(verb)) return ['acc'];
        if (LOCATION.has(verb)) return ['loc'];
      }
      return cases;
    }
    if (objectCue(parts, start - 2, morphology)) return ['acc'];
    if (FEMININE_ONE_ACCUSATIVE.has(previous)) return ['acc'];
    if (QUANTIFIERS.has(previous)) return ['gen'];
    if (previous === 'i' || previous === 'ili') {
      for (let cursor = start - 2; cursor >= Math.max(0, start - 12); cursor -= 2) {
        const word = adjacentWord(parts, cursor, -1);
        if (!word || AUXILIARIES.has(word) || candidatesAt(parts, cursor - 2, morphology).some(({ type }) => type === 'verb')) break;
        if (Object.hasOwn(GOVERNED_CASES, word)) return GOVERNED_CASES[word];
      }
    }
    if (AUXILIARIES.has(previous) || OBJECT_CLITICS.has(previous)) {
      for (let cursor = start - 2; cursor >= Math.max(0, start - 4); cursor -= 2) {
        const verb = adjacentWord(parts, cursor, -1);
        if (verb && objectCue(parts, cursor - 2, morphology)) return ['acc'];
        if (!AUXILIARIES.has(verb) && !OBJECT_CLITICS.has(verb)) break;
      }
    }
    if (!candidatesAt(parts, start - 2, morphology).some(isModifier)) break;
    start -= 2;
  }
  return null;
}

function nominativeNounsAt(parts, index, morphology) {
  return candidatesAt(parts, index, morphology).filter((candidate) =>
    candidate.type === 'noun' && candidate.slot.startsWith('nom_') && candidate.sourceGender && candidate.targetGender);
}

function nounAgreement(parts, index, morphology) {
  for (let cursor = index; cursor <= index + 4; cursor += 2) {
    if (!adjacentWord(parts, cursor, 1)) break;
    const next = candidatesAt(parts, cursor + 2, morphology);
    const nouns = subjectNounCandidates(parts, cursor + 2, next)
      .filter((candidate) => candidate.type === 'noun' && candidate.sourceGender && candidate.targetGender);
    if (nouns.length) {
      const cases = governingCases(parts, cursor + 2, morphology);
      const next = cursor + 2;
      const beforeRelative = adjacentWord(parts, next, 1)
        && candidatesAt(parts, next + 2, morphology).some(({ relative }) => relative);
      const viable = cases ? nouns.filter((noun) => cases.includes(caseOf(noun)))
        : beforeRelative ? nouns.filter(({ slot }) => slot.startsWith('nom_')) : nouns;
      return { nouns: viable.length ? viable : nouns, predicate: false };
    }
    if (!next.some(isModifier)) break;
  }
  const previous = adjacentWord(parts, index, -1);
  const copulaBefore = COPULAS.has(previous);
  if (COPULAR_PARTICIPLES.has(previous) && COPULAS.has(adjacentWord(parts, index - 2, -1))) {
    const subject = adjacentWord(parts, index - 4, -1) ? index - 6 : -1;
    return { nouns: nominativeNounsAt(parts, subject, morphology), predicate: true };
  }
  const precedingNounIndex = copulaBefore && adjacentWord(parts, index - 2, -1) ? index - 4 : index - 2;
  if (previous && (copulaBefore || COPULAS.has(adjacentWord(parts, precedingNounIndex, -1)))) {
    const direct = nominativeNounsAt(parts, precedingNounIndex, morphology);
    if (direct.length || !copulaBefore) return { nouns: direct, predicate: true };

    // In "stol koji je u kući je velik", the subject is before the relative clause.
    let relativeCopula = false;
    for (let cursor = index - 2; cursor >= index - 12 && adjacentWord(parts, cursor, -1); cursor -= 2) {
      if (relativeCopula && candidatesAt(parts, cursor, morphology).some(({ relative }) => relative)) {
        return { nouns: nominativeNounsAt(parts, cursor - 2, morphology), predicate: true };
      }
      if (COPULAS.has(parts[cursor]?.key) && cursor !== index - 2) relativeCopula = true;
    }
  }
  return { nouns: [], predicate: false };
}

function subjectParticipleOptions(parts, index, morphology, candidates) {
  if (!COPULAS.has(adjacentWord(parts, index, -1)) || !adjacentWord(parts, index - 2, -1)) return [];
  const copular = COPULAR_PARTICIPLES.has(parts[index].key);
  const following = adjacentWord(parts, index, 1);
  const hasComplement = following && (Object.hasOwn(GOVERNED_CASES, following)
    || candidatesAt(parts, index + 2, morphology).some(isModifier));
  const subjects = subjectNounCandidates(parts, index - 4, nominativeNounsAt(parts, index - 4, morphology));
  return candidates.flatMap((candidate) => {
    if (candidate.type !== 'verb' || !candidate.slot.startsWith('past_')
      || !(copular && hasComplement || candidate.motionVerb)) return [];
    return subjects.flatMap(({ slot, sourceGender, targetGender }) => {
      const number = slot.endsWith('_pl') ? 'pl' : '';
      if (sourceGender === targetGender || candidate.slot !== 'past_' + sourceGender + number) return [];
      return list(candidate.targetForms['past_' + targetGender + number]);
    });
  });
}

function compatibleModifier(candidate, noun) {
  const parts = candidate.slot.match(/^(cmp_|sup_)?([mfn])_([a-z]+_(?:sg|pl))(_live)?$/u);
  if (!parts) return false;
  const [, , gender, slot, live] = parts;
  return noun.sourceGender === gender
    && noun.slot === slot
    && (slot !== 'acc_sg' || gender !== 'm' || Boolean(live) === noun.sourceAnimate);
}

function agree(candidates, nouns, source, predicate) {
  const options = [];
  for (const candidate of candidates) {
    const degree = candidate.slot.match(/^(?:cmp|sup)_/u)?.[0] ?? '';
    for (const noun of nouns) {
      if (!compatibleModifier(candidate, noun)) continue;
      const { slot, targetGender, targetAnimate } = noun;
      const suffix = slot === 'acc_sg' && targetGender === 'm' && targetAnimate ? '_live' : '';
      const forms = list(candidate.targetForms[degree + targetGender + '_' + slot + suffix]);
      options.push(...(predicate ? preferredFirst(forms, normalizeForm(candidate.targetLemma ?? '')) : forms));
    }
  }
  return preferredFirst(options, source);
}

function relativeOptions(parts, index, morphology, candidates) {
  const relatives = candidates.filter((candidate) => candidate.relative);
  if (!relatives.length || !/^[^\S\r\n]*,?[^\S\r\n]*$/u.test(parts[index - 1]?.text ?? '')) return [];
  let head = index - 2;
  if (Object.hasOwn(GOVERNED_CASES, parts[head]?.key) && adjacentWord(parts, head, -1)) head -= 2;
  const nouns = candidatesAt(parts, head, morphology).filter((candidate) => candidate.type === 'noun');
  const resolved = relatives.flatMap((candidate) => {
    const [gender, grammaticalCase, number, live] = candidate.slot.split('_');
    return nouns.filter((noun) => noun.sourceGender === gender && noun.slot.endsWith('_' + number)
      && (grammaticalCase !== 'acc' || gender !== 'm' || number !== 'sg' || Boolean(live) === noun.sourceAnimate))
      .flatMap((noun) => {
        const animate = noun.targetGender === 'm' && noun.targetAnimate && grammaticalCase === 'acc' && number === 'sg';
        const slot = noun.targetGender + '_' + grammaticalCase + '_' + number + (animate ? '_live' : '');
        return list(candidate.targetForms[slot]).map((form) => ({ form, grammaticalCase }));
      });
  });
  const next = adjacentWord(parts, index, 1);
  const auxiliaryWithObject = COPULAS.has(next) && adjacentWord(parts, index + 2, 1)
    && objectCue(parts, index + 4, morphology);
  if (PERSONAL_AUXILIARIES.has(next) || SUBJECT_PRONOUNS.has(next) || auxiliaryWithObject) {
    const objects = resolved.filter(({ grammaticalCase }) => grammaticalCase === 'acc');
    if (objects.length) return objects.map(({ form }) => form);
  }
  const subjects = resolved.filter(({ grammaticalCase }) => grammaticalCase === 'nom');
  if (subjects.length) return subjects.map(({ form }) => form);
  return resolved.map(({ form }) => form);
}

function nearReflexiveClitic(parts, index) {
  return [-1, 1].some((step) => {
    const word = adjacentWord(parts, index, step);
    return word === 'se' || AUXILIARIES.has(word) && adjacentWord(parts, index + step * 2, step) === 'se';
  });
}

const FIRST_PERSON_SUBJECTS = new Set(['ja', 'jas', 'jo']);
const SUBJECT_PRONOUNS = new Set([...FIRST_PERSON_SUBJECTS, 'ti', 'on', 'ona', 'ono', 'mi', 'vi', 'oni', 'one']);
const PERSONAL_AUXILIARIES = new Set(['sam', 'san', 'sem', 'si', 'smo', 'ste']);

export function canUseAuxiliary(parts, index, morphology) {
  const previous = adjacentWord(parts, index, -1);
  const next = adjacentWord(parts, index, 1);
  // In "sam je došao" and "došao je sam" the existing copula already
  // fills the auxiliary slot. "Sam sam došao" keeps its second clitic.
  const firstPerson = ['sam', 'san', 'sem'];
  if ([previous, next].some((word) => COPULAS.has(word) && !firstPerson.includes(word))) return false;
  if (FIRST_PERSON_SUBJECTS.has(previous)) return true;
  return [-1, 1].some((step) => {
    let cursor = index;
    for (let distance = 0; distance < 3; distance += 1) {
      const word = adjacentWord(parts, cursor, step);
      if (!word || AUXILIARIES.has(word)) return false;
      cursor += 2 * step;
      if (candidatesAt(parts, cursor, morphology).some(({ type, slot, auxiliary }) =>
        type === 'verb' && !auxiliary && slot.startsWith('past_'))) return true;
    }
    return false;
  });
}

function nearAuxiliary(parts, index) {
  return [-1, 1].some((step) => {
    const word = adjacentWord(parts, index, step);
    if (AUXILIARIES.has(word)) return true;
    return OBJECT_CLITICS.has(word)
      && AUXILIARIES.has(adjacentWord(parts, index + step * 2, step));
  });
}

function motionBefore(parts, index, morphology) {
  for (let cursor = index; cursor >= index - 4; cursor -= 2) {
    const word = adjacentWord(parts, cursor, -1);
    if (!word) return false;
    if (candidatesAt(parts, cursor - 2, morphology).some(({ motionVerb, slot }) =>
      motionVerb && (slot === 'inf' || /^(?:pres_|past_|imp_)/u.test(slot)))) return true;
    if (!AUXILIARIES.has(word) && !OBJECT_CLITICS.has(word)) return false;
  }
  return false;
}

function matchesRequiredContext(parts, index, morphology, context) {
  if (context === 'supine') return motionBefore(parts, index, morphology);
  if (context === 'future') return FUTURE_CLITICS.has(adjacentWord(parts, index, 1));
  if (context === 'participle') {
    const word = parts[index].key;
    const next = adjacentWord(parts, index, 1);
    if (COPULAS.has(next) && adjacentWord(parts, index + 2, 1)) {
      const afterCopula = candidatesAt(parts, index + 4, morphology);
      if (afterCopula.some(({ slot }) => slot.startsWith('past_') || /^[mfn]_nom_/u.test(slot))) return false;
      if (word === 'radio' && /(?:ao|io)$/u.test(parts[index + 4].key)) return false;
    }
    if (word === 'radio' && !next && adjacentWord(parts, index, -1) === 'je'
      && ['ovo', 'ono', 'to'].includes(adjacentWord(parts, index - 2, -1))) {
      return false;
    }
    return nearAuxiliary(parts, index);
  }
  if (context === 'modal') {
    if (adjacentWord(parts, index, -1) === 'ne' || adjacentWord(parts, index, 1) === 'li') return true;
    for (let cursor = index; cursor <= index + 4; cursor += 2) {
      const word = adjacentWord(parts, cursor, 1);
      if (!word || COPULAS.has(word)) break;
      if (candidatesAt(parts, cursor + 2, morphology).some(({ slot }) => slot === 'inf')) return true;
    }
    return false;
  }
  if (context === 'infinitive') {
    for (let cursor = index; cursor >= index - 4; cursor -= 2) {
      const prior = adjacentWord(parts, cursor, -1);
      if (!prior) break;
      if (FUTURE_CLITICS.has(prior) || candidatesAt(parts, cursor - 2, morphology).some(({ modalVerb }) => modalVerb)) {
        return true;
      }
      if (!AUXILIARIES.has(prior) && !PRONOUN_CLITICS.has(prior)) break;
    }
    return false;
  }
  if (context === 'object-clitic') {
    return [-1, 1].some((direction) => PRONOUN_CLITICS.has(adjacentWord(parts, index, direction))
      && !COPULAS.has(adjacentWord(parts, index + direction * 2, direction)));
  }
  return true;
}

export function isReflexiveClitic(parts, index, morphology) {
  if (parts[index].key !== 'se') return false;
  return [-1, 1].some((step) => {
    let word = adjacentWord(parts, index, step);
    let distance = 1;
    if (AUXILIARIES.has(word)) {
      word = adjacentWord(parts, index + step * 2, step);
      distance = 2;
    }
    return word && candidatesAt(parts, index + distance * step * 2, morphology).some((candidate) => candidate.reflexive);
  });
}

export function morphologyOptions(parts, index, morphology) {
  const all = candidatesAt(parts, index, morphology);
  if (!all.length) return { contextual: [], independent: [] };
  const candidates = all.filter((candidate) =>
    candidate.slot !== 'count'
    && (!candidate.reflexive || nearReflexiveClitic(parts, index))
    && (!candidate.auxiliary || canUseAuxiliary(parts, index, morphology))
    && matchesRequiredContext(parts, index, morphology, candidate.context));
  const supines = candidates.filter((candidate) => candidate.slot === 'inf' && candidate.targetForms.sup);
  if (supines.length && motionBefore(parts, index, morphology)) {
    return { contextual: supines.flatMap((candidate) => list(candidate.targetForms.sup)), independent: [] };
  }
  if (FUTURE_CLITICS.has(adjacentWord(parts, index, 1))) {
    const infinitives = candidates.filter(({ slot }) => slot === 'inf').flatMap((candidate) =>
      candidate.targets.map((form) => form.endsWith('ti') ? form.slice(0, -1) : form));
    if (infinitives.length) return { contextual: infinitives, independent: [] };
  }
  const relative = relativeOptions(parts, index, morphology, candidates);
  if (relative.length) return { contextual: relative, independent: [] };
  const subjectParticiple = subjectParticipleOptions(parts, index, morphology, candidates);
  if (subjectParticiple.length) return { contextual: subjectParticiple, independent: [] };
  const modifiers = candidates.filter(isModifier);
  const { nouns, predicate } = modifiers.length ? nounAgreement(parts, index, morphology) : { nouns: [], predicate: false };
  const agreement = agree(modifiers, nouns, parts[index].key, predicate);
  if (agreement.length) return { contextual: agreement, independent: [] };

  const contextualVerbs = candidates.filter((candidate) => candidate.type === 'verb' && candidate.context)
    .flatMap((candidate) => candidate.targets);
  if (contextualVerbs.length) return { contextual: contextualVerbs, independent: [] };

  const cases = governingCases(parts, index, morphology);
  const previous = adjacentWord(parts, index, -1);
  const precedingModifiers = previous ? candidatesAt(parts, index - 2, morphology).filter(isModifier) : [];
  const modifiedNouns = subjectNounCandidates(parts, index, candidates).filter((candidate) =>
    candidate.type === 'noun'
    && (!cases || cases.includes(caseOf(candidate)))
    && precedingModifiers.some((modifier) => compatibleModifier(modifier, candidate)));
  if (modifiedNouns.length) {
    return { contextual: modifiedNouns.flatMap((candidate) => candidate.targets), independent: [] };
  }

  const next = adjacentWord(parts, index, 1);
  const nextIsCopula = COPULAS.has(next) && adjacentWord(parts, index + 2, 1);
  if (!cases && next && candidatesAt(parts, index + 2, morphology).some(({ relative }) => relative)) {
    const subjects = candidates.filter(({ type, slot }) => type === 'noun' && slot.startsWith('nom_'));
    if (subjects.length) return { contextual: subjects.flatMap(({ targets }) => targets), independent: [] };
  }
  if (!cases && (nextIsCopula || COPULAS.has(previous) && next)) {
    const following = candidatesAt(parts, index + (nextIsCopula ? 4 : 2), morphology).filter(isModifier);
    const predicateSubjects = subjectNounCandidates(parts, index, candidates).filter((candidate) =>
      candidate.type === 'noun' && candidate.slot.startsWith('nom_')
      && following.some((modifier) => compatibleModifier(modifier, candidate)));
    if (predicateSubjects.length) {
      return { contextual: predicateSubjects.flatMap((candidate) => candidate.targets), independent: [] };
    }
  }

  const governed = cases && candidates.filter((candidate) =>
    (candidate.type === 'noun' || candidate.type === 'pronoun' || candidate.type === 'adjective')
    && cases.includes(caseOf(candidate)));
  if (governed?.length) {
    const sorted = cases.flatMap((grammaticalCase) => governed.filter((candidate) => caseOf(candidate) === grammaticalCase));
    return { contextual: preferredFirst(sorted.flatMap((candidate) => candidate.targets), parts[index].key), independent: [] };
  }
  const reflexive = candidates.filter((candidate) => candidate.reflexive || candidate.auxiliary);
  if (reflexive.length) return { contextual: reflexive.flatMap((candidate) => candidate.targets), independent: [] };

  if (SUBJECT_PRONOUNS.has(previous) && candidates.some((candidate) => candidate.type === 'noun')) {
    const finite = candidates.filter((candidate) => candidate.type === 'verb' && candidate.slot.startsWith('pres_'));
    if (finite.length) return { contextual: finite.flatMap((candidate) => candidate.targets), independent: [] };
  }

  const exclamation = /^\s*!/u.test(parts[index + 1]?.text ?? '');
  if (exclamation && !SUBJECT_PRONOUNS.has(previous)) {
    const imperatives = candidates.filter((candidate) => candidate.type === 'verb' && candidate.slot.startsWith('imp_'));
    if (imperatives.length) return { contextual: imperatives.flatMap((candidate) => candidate.targets), independent: [] };
  }

  const repeatsAfterAuxiliary = COPULAS.has(next) && adjacentWord(parts, index + 2, 1) === parts[index].key;
  if (repeatsAfterAuxiliary) {
    const targets = candidates.filter((candidate) => candidate.type === 'noun' && candidate.slot === 'nom_sg')
      .flatMap((candidate) => candidate.targets);
    if (targets.length) return { contextual: targets, independent: [] };
  }
  if (nearAuxiliary(parts, index)) {
    const past = candidates.filter((candidate) => candidate.type === 'verb' && candidate.slot.startsWith('past_'));
    const targets = past.flatMap((candidate) => candidate.targets);
    if (targets.length) return { contextual: targets, independent: [] };
  }

  // With a known following noun, a conflicting adjective reading is weaker
  // than the original surface. Leave it to lexical lookup.
  const independent = candidates.filter((candidate) =>
    (!nouns.length || !isModifier(candidate))
    && !candidate.relative
    && (!candidate.slot.startsWith('voc_') || candidates.every((other) => other.slot.startsWith('voc_'))));
  const preferred = independent.filter((candidate) => candidate.type === 'verb' && candidate.slot.startsWith('past_'));
  const nominal = independent.filter((candidate) => candidate.type === 'noun' && candidate.slot === 'nom_sg');
  const preservesGender = nominal.filter((candidate) => candidate.sourceGender && candidate.sourceGender === candidate.targetGender);
  if (preservesGender.length && preservesGender.length < nominal.length && AUXILIARIES.has(adjacentWord(parts, index, 1))) {
    return { contextual: preservesGender.flatMap((candidate) => candidate.targets), independent: [] };
  }
  return {
    contextual: [],
    independent: preferredFirst(independent.flatMap((candidate) => candidate.targets), parts[index].key),
    reviewedPast: preferred.length > 0 && independent.every((candidate) => candidate.type === 'verb'),
    preferLemmaGender: preservesGender.length > 0 && preservesGender.length < nominal.length
      ? preservesGender.flatMap((candidate) => candidate.targets) : [],
  };
}
