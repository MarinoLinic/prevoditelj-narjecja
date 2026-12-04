import { adjacentWord } from './morphology.js';

const STANDARD = ['ću', 'ćeš', 'će', 'ćemo', 'ćete', 'će'];
const NEGATIVE = ['neću', 'nećeš', 'neće', 'nećemo', 'nećete', 'neće'];
const QUESTION = ['hoću', 'hoćeš', 'hoće', 'hoćemo', 'hoćete', 'hoće'];
const SUBORDINATE = ['budem', 'budeš', 'bude', 'budemo', 'budete', 'budu'];
const KAJKAVIAN = {
  kajkavian: ['bum', 'buš', 'bu', 'bumo', 'bute', 'buju'],
  medjimurje: ['bom', 'boš', 'bo', 'bomo', 'bote', 'bodo'],
};
const MEDJIMURJE_LONG = ['bodem', 'bodeš', 'bode', 'bodemo', 'bodete', 'bodejo'];
const CLITICS = new Set([
  'li', 'se', 'ga', 'je', 'ju', 'joj', 'mu', 'me', 'te', 'mi', 'ti', 'nas', 'vas', 'ih', 'im', 'nam', 'vam',
]);
const SUBJECT_GENDER = { on: 'm', un: 'm', ona: 'f', ono: 'n', oni: 'mpl', one: 'fpl' };
const TEMPORAL = new Set(['sutra', 'zutra', 'danas', 'denes', 'odmah', 'poslije', 'posle', 'još', 'već', 'onda', 'unda']);
const SUBORDINATORS = new Set(['kad', 'kada', 'dok', 'ako', 'ak', 'čim']);
const INDIRECT_QUESTION_VERBS = new Set([
  'znam', 'znamo', 'znaš', 'znaju', 'znom', 'zna', 'pitam', 'pita', 'pitaju', 'zanima',
]);

function inf(lemma) {
  return lemma?.replace(/ se$/u, '') ?? '';
}

function clipped(lemma) {
  return lemma.endsWith('ti') ? lemma.slice(0, -1) : lemma;
}

function nearby(parts, start, step, skipped) {
  let end = start;
  const between = [];
  let word = adjacentWord(parts, end, step);
  while (skipped.has(word) && between.length < 3) {
    if (step > 0) between.push(word);
    else between.unshift(word);
    end += 2 * step;
    word = adjacentWord(parts, end, step);
  }
  return { word, end: end + 2 * step, between };
}

function subjectGender(parts, start) {
  const { word } = nearby(parts, start, -1, TEMPORAL);
  return Object.hasOwn(SUBJECT_GENDER, word) ? SUBJECT_GENDER[word] : undefined;
}

function verbCandidates(morphology, word, slot, clitics) {
  const candidates = (morphology.get(word) ?? []).filter((candidate) =>
    candidate.type === 'verb' && candidate.slot.startsWith(slot) && candidate.targetLemma);
  if (clitics.includes('se') && candidates.some((candidate) => candidate.reflexive)) {
    return candidates.filter((candidate) => candidate.reflexive);
  }
  return candidates.filter((candidate) => !candidate.reflexive);
}

function personOf(auxiliaries, word, gender) {
  const person = auxiliaries.indexOf(word);
  return person === 2 && auxiliaries[5] === word && gender?.endsWith('pl') ? 5 : person;
}

function endsWithQuestion(parts, index) {
  for (let cursor = index + 1; cursor < parts.length; cursor += 2) {
    const punctuation = parts[cursor].text.match(/[.?!,;:\r\n]/u)?.[0];
    if (punctuation) return punctuation === '?';
  }
  return false;
}

function toKajkavian(parts, start, morphology, local) {
  const first = parts[start].key;
  const potentialAuxiliary = STANDARD.includes(first) || NEGATIVE.includes(first)
    || QUESTION.includes(first) || SUBORDINATE.includes(first);
  if (!potentialAuxiliary && !(morphology.get(first) ?? []).some(({ slot }) => slot === 'inf')) return null;
  const search = nearby(parts, start, 1, CLITICS);
  const subject = subjectGender(parts, start);
  const negative = personOf(NEGATIVE, first, subject);
  const subordinate = SUBORDINATE.indexOf(first);
  const question = search.between[0] === 'li' ? personOf(QUESTION, first, subject) : -1;
  const before = negative >= 0 || subordinate >= 0 || question >= 0 || STANDARD.includes(first);
  const after = before ? -1 : personOf(STANDARD, search.word, subject);
  if (!before && after < 0) return null;
  const person = Math.max(negative, subordinate, question, after, personOf(STANDARD, first, subject));
  const clitics = search.between;
  const trailing = after >= 0 ? nearby(parts, search.end, 1, CLITICS).between : [];
  const key = before ? search.word : first;
  const candidates = verbCandidates(morphology, key, subordinate >= 0 ? 'past_' : 'inf', [...clitics, ...trailing]);
  const genders = subject ? [subject] : person < 3 ? ['m', 'f', 'n'] : ['mpl', 'fpl', 'npl'];
  const forms = subordinate >= 0
    ? candidates.filter(({ slot }) => genders.includes(slot.slice(5))).flatMap(({ targets }) => targets)
    : candidates.flatMap(({ targetForms }) => genders.flatMap((gender) => targetForms['past_' + gender] ?? []));
  if (!forms.length) return null;
  const auxiliary = negative >= 0 ? 'ne ' + local[person] : local[person];
  return {
    end: search.end + 2 * trailing.length,
    options: forms.map((form) => (before ? [auxiliary, ...clitics, form] : [form, ...clitics, auxiliary, ...trailing]).join(' ')),
  };
}

function fromKajkavian(parts, start, morphology, local, profile) {
  const first = parts[start].key;
  const negative = first === 'ne' || profile === 'medjimurje' && first === 'naš';
  const auxIndex = first === 'ne' ? start + 2 : start;
  const localPerson = (word) => {
    const person = local.indexOf(word);
    return person >= 0 || profile !== 'medjimurje' ? person : MEDJIMURJE_LONG.indexOf(word);
  };
  const firstPerson = first === 'naš' && profile === 'medjimurje' ? 1
    : localPerson(first === 'ne' ? adjacentWord(parts, start, 1) : first);
  const before = firstPerson >= 0;
  if (!before && !(morphology.get(first) ?? []).some(({ slot }) => slot.startsWith('past_'))) return null;
  const search = nearby(parts, before ? auxIndex : start, 1, CLITICS);
  const person = before ? firstPerson : localPerson(search.word);
  if (person < 0) return null;
  const trailing = before ? [] : nearby(parts, search.end, 1, CLITICS).between;
  const clitics = [...search.between, ...trailing];
  const candidates = verbCandidates(morphology, before ? search.word : first, 'past_', clitics);
  const preceding = nearby(parts, start, -1, TEMPORAL);
  const markerIndex = SUBORDINATORS.has(preceding.word) ? preceding.end : preceding.end - 2;
  const marker = preceding.word && adjacentWord(parts, markerIndex + 2, -1);
  const temporalQuestion = (marker === 'kad' || marker === 'kada') &&
    (endsWithQuestion(parts, search.end + 2 * trailing.length)
      || INDIRECT_QUESTION_VERBS.has(adjacentWord(parts, markerIndex, -1)));
  const subordinate = !negative && SUBORDINATORS.has(marker) && !temporalQuestion;
  const precedingWord = adjacentWord(parts, start, -1);
  const question = before && search.between[0] === 'li';
  const matchingNumber = candidates.filter(({ slot }) => slot.endsWith('pl') === (person >= 3));
  const choices = matchingNumber.length ? matchingNumber : candidates;
  if (!choices.length) return null;
  const auxiliary = negative ? NEGATIVE[person] : subordinate ? SUBORDINATE[person]
    : question ? QUESTION[person] : STANDARD[person];
  return {
    end: search.end + 2 * trailing.length,
    options: choices.flatMap(({ targets, targetLemma }) => {
      if (subordinate) return targets.map((form) => [auxiliary, ...clitics, form].join(' '));
      const lemma = inf(targetLemma);
      return negative || question || precedingWord
        ? [[auxiliary, ...clitics, lemma].join(' ')]
        : [[clipped(lemma), auxiliary, ...clitics].join(' ')];
    }),
  };
}

function serbianStem(lemma) {
  return (lemma.endsWith('sti') ? lemma.slice(0, -3) + 'š' : lemma.slice(0, -2));
}

function toSerbian(parts, start, morphology) {
  const auxiliary = adjacentWord(parts, start, 1);
  if (!STANDARD.includes(auxiliary)) return null;
  const choices = verbCandidates(morphology, parts[start].key, 'inf', [])
    .map(({ targetLemma }) => targetLemma).filter((lemma) => lemma.endsWith('ti'));
  return choices.length ? {
    end: start + 2, options: choices.map((lemma) => serbianStem(lemma) + auxiliary),
  } : null;
}

function fromSerbian(morphology) {
  const fused = new Map();
  for (const [lemma, candidates] of morphology) {
    if (!lemma.endsWith('ti')) continue;
    for (const candidate of candidates) {
      if (candidate.slot !== 'inf' || candidate.reflexive) continue;
      for (const auxiliary of new Set(STANDARD)) {
        const key = serbianStem(lemma) + auxiliary;
        if (!fused.has(key)) fused.set(key, []);
        fused.get(key).push({ form: clipped(candidate.targetLemma) + ' ' + auxiliary, candidate });
      }
    }
  }
  for (const [key, choices] of fused) {
    if (choices.some(({ candidate }) => candidate.objectVerb)) {
      const objectCue = { type: 'verb', slot: 'future_fused', objectVerb: true, targets: [] };
      morphology.set(key, [...(morphology.get(key) ?? []), objectCue]);
    }
  }
  return (parts, start) => {
    const choices = fused.get(parts[start].key);
    return choices ? { end: start, options: choices.map(({ form }) => form) } : null;
  };
}

export function createFutureFinder(profile, forward, morphology) {
  if (profile === 'serbian') return forward ? (parts, start) => toSerbian(parts, start, morphology) : fromSerbian(morphology);
  const local = Object.hasOwn(KAJKAVIAN, profile) ? KAJKAVIAN[profile] : null;
  if (!local) return null;
  return forward
    ? (parts, start) => toKajkavian(parts, start, morphology, local)
    : (parts, start) => fromKajkavian(parts, start, morphology, local, profile);
}
