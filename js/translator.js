import { CHAKAVIAN_GRAMMAR } from './chakavian-grammar.js';
import {
  buildMorphology, canUseAuxiliary, countedGroupOptions, isReflexiveClitic, morphologyOptions, normalizeForm,
} from './morphology.js';
import { PROFILES } from './profiles.js';
import { createFutureFinder } from './future.js';

const TOKEN_RE = /\p{L}[\p{L}\p{M}]*(?:['’\-]\p{L}[\p{L}\p{M}]*)*/gu;
const JOINING_SPACE = /^[^\S\r\n]+$/u;

export function preserveCase(source, target, singleLetterIsInitial = false) {
  const letters = [...source].filter((character) => /\p{L}/u.test(character));
  if (!letters.length) return target;
  if ((!singleLetterIsInitial || letters.length > 1)
    && letters.every((character) => character.toUpperCase() === character && character.toLowerCase() !== character)) {
    return target.toUpperCase();
  }
  const [first, ...rest] = letters;
  if (first.toUpperCase() === first && rest.every((character) => character.toLowerCase() === character)) {
    return target.replace(/\p{L}/u, (character) => character.toUpperCase());
  }
  return target;
}

function tokenize(text) {
  const parts = [];
  let end = 0;
  let wordIndex = 0;
  for (const match of text.matchAll(TOKEN_RE)) {
    if (match.index > end) parts.push({ type: 'sep', text: text.slice(end, match.index) });
    parts.push({ type: 'word', text: match[0], key: normalizeForm(match[0]), origins: [wordIndex] });
    wordIndex += 1;
    end = match.index + match[0].length;
  }
  if (end < text.length) parts.push({ type: 'sep', text: text.slice(end) });
  return parts;
}

function appendTarget(map, key, target) {
  if (!map.has(key)) map.set(key, []);
  const options = map.get(key);
  if (!options.some((other) => normalizeForm(other) === normalizeForm(target))) options.push(target);
}

function buildIndex(id, entries, grammar, from, to, random) {
  const lexical = new Map();
  const particles = new Map();
  const auxiliaries = new Map();
  const phrasePrefixes = new Set();
  for (const entry of entries) {
    if (!entry[from] || !entry[to]) continue;
    const source = normalizeForm(entry[from]);
    const standalone = entry.type === 'particle' && normalizeForm(entry.standard) === 'da';
    const options = standalone ? particles : entry.type === 'auxiliary' ? auxiliaries : lexical;
    appendTarget(options, source, entry[to]);
    if (options === lexical && source.includes(' ')) {
      for (let space = source.indexOf(' '); space !== -1; space = source.indexOf(' ', space + 1)) {
        phrasePrefixes.add(source.slice(0, space));
      }
    }
  }

  // Optional seeded ordering supports callers that previously supplied an RNG.
  // Normal use starts at the same first form every time.
  if (random) {
    for (const options of [lexical, particles, auxiliaries]) {
      for (const [key, choices] of options) {
        const sample = Math.floor(random() * choices.length);
        const first = Number.isFinite(sample) ? Math.max(0, Math.min(choices.length - 1, sample)) : 0;
        options.set(key, [...choices.slice(first), ...choices.slice(0, first)]);
      }
    }
  }

  const morphology = buildMorphology(grammar, entries, from, to);
  const future = createFutureFinder(id, from === 'standard', morphology);
  const numeral = (word) => from === 'standard' ? lexical.get(word)?.[0] ?? word : word;
  const numerals = {
    two: { feminine: numeral('dvije'), other: numeral('dva') },
    both: { feminine: numeral('obje'), other: numeral('oba') },
  };
  return { lexical, particles, auxiliaries, phrasePrefixes, morphology, numerals, future };
}

function findPhrase(parts, start, { phrasePrefixes, lexical }) {
  let key = parts[start].key;
  let longest = null;
  let cursor = start;
  while (phrasePrefixes.has(key)) {
    const separator = parts[cursor + 1];
    const word = parts[cursor + 2];
    if (separator?.type !== 'sep' || !JOINING_SPACE.test(separator.text) || word?.type !== 'word') break;
    cursor += 2;
    key += ' ' + word.key;
    if (lexical.has(key)) longest = { end: cursor, options: lexical.get(key) };
  }
  return longest;
}

function wordOptions(parts, index, lookups, standalone) {
  const { lexical, morphology, particles, auxiliaries } = lookups;
  const { key } = parts[index];
  if (standalone && particles.has(key)) return particles.get(key);
  if (isReflexiveClitic(parts, index, morphology)) return [parts[index].text];
  const grammatical = morphologyOptions(parts, index, morphology);
  if (grammatical.contextual.length) return grammatical.contextual;
  if (auxiliaries.has(key) && canUseAuxiliary(parts, index, morphology)) return auxiliaries.get(key);
  if (grammatical.reviewedPast) return [...grammatical.independent, ...(lexical.get(key) ?? [])];
  if (grammatical.preferLemmaGender?.length) {
    return [...grammatical.preferLemmaGender, ...(lexical.get(key) ?? []), ...grammatical.independent];
  }
  return lexical.get(key) ?? grammatical.independent;
}

function uniqueOptions(options) {
  if (options.length < 2) return options;
  const distinct = new Map();
  for (const option of options) {
    const key = normalizeForm(option);
    if (!distinct.has(key)) distinct.set(key, option);
  }
  return [...distinct.values()];
}

function writeReplacement(source, replacement, singleLetterIsInitial) {
  const words = source.filter((part) => part.type === 'word');
  const target = tokenize(replacement);
  const targetWords = target.filter((part) => part.type === 'word');
  if (words.length === targetWords.length) {
    let index = 0;
    return source.map((part) => {
      if (part.type !== 'word') return part;
      const text = preserveCase(part.text, targetWords[index].text, singleLetterIsInitial);
      index += 1;
      return { ...part, text, key: normalizeForm(text) };
    });
  }

  const origins = [...new Set(words.flatMap((word) => word.origins))];
  const upper = words.every((word) => word.text === word.text.toUpperCase())
    && (!singleLetterIsInitial || words.some((word) => [...word.text].length > 1));
  let wordIndex = 0;
  return target.map((part, index) => {
    if (part.type !== 'word') return part;
    const text = upper ? part.text.toUpperCase()
      : index === 0 ? preserveCase(words[0].text, part.text, singleLetterIsInitial) : part.text;
    const mappedOrigins = targetWords.length === origins.length ? [origins[wordIndex]] : origins;
    wordIndex += 1;
    return { ...part, text, key: normalizeForm(text), origins: mappedOrigins };
  });
}

function convert(parts, lookups, alternativeOffset) {
  const output = [];
  const standalone = parts.filter((part) => part.type === 'word').length === 1
    && parts.every((part) => part.type === 'word' || /^[\s\p{P}]*$/u.test(part.text));
  const singleLetterIsInitial = parts.some((part) => part.type === 'word' && part.text !== part.text.toUpperCase());
  const counted = countedGroupOptions(parts, lookups.morphology, lookups.numerals);
  let index = 0;
  let matched = 0;
  let hasAlternatives = false;
  while (index < parts.length) {
    const part = parts[index];
    if (part.type === 'sep') {
      output.push(part);
      index += 1;
      continue;
    }

    const phrase = findPhrase(parts, index, lookups) ?? lookups.future?.(parts, index);
    const options = uniqueOptions(phrase?.options ?? counted.get(index) ?? wordOptions(parts, index, lookups, standalone));
    if (options.length) {
      const replacement = options[alternativeOffset % options.length];
      const end = phrase?.end ?? index;
      output.push(...writeReplacement(parts.slice(index, end + 1), replacement, singleLetterIsInitial));
      matched += (end - index) / 2 + 1;
      hasAlternatives ||= options.length > 1;
      index = end + 1;
      continue;
    }
    output.push(part);
    index += 1;
  }
  return { output, matched, hasAlternatives };
}

function resultFrom(original, output, matched, hasAlternatives) {
  const originalWords = original.filter((part) => part.type === 'word');
  const occurrences = new Array(originalWords.length).fill(0);
  for (const part of output) {
    for (const origin of part.origins ?? []) occurrences[origin] += 1;
  }
  const changed = new Set(occurrences.flatMap((count, index) => count === 0 ? [index] : []));
  const segments = output.map((part) => {
    if (part.type === 'sep') return { text: part.text, changed: false };
    const [origin] = part.origins;
    const differs = part.origins.length !== 1 || occurrences[origin] !== 1 || originalWords[origin].text !== part.text;
    if (differs) {
      for (const id of part.origins) changed.add(id);
    }
    return { text: part.text, changed: differs };
  });
  return { text: segments.map((segment) => segment.text).join(''), changed: changed.size, matched, segments, hasAlternatives };
}

function profileLexicon(entries) {
  return entries.filter((entry) => entry.dialect || entry.standard).map((entry) => ({
    source: entry.standard,
    target: entry.dialect,
    note: entry.note,
    type: entry.type,
    origin: entry.origin,
    ...(entry.region ? { region: entry.region } : {}),
  })).sort((a, b) => (a.source || a.target).localeCompare(b.source || b.target, 'hr'));
}

export function createTranslator({ chakavian = [], dalmatian = [], grammar = {}, profiles = {}, random } = {}) {
  const definitions = {
    chakavian: {
      label: PROFILES.chakavian.label,
      entries: chakavian,
      grammar: grammar.chakavian ?? (chakavian.length ? CHAKAVIAN_GRAMMAR : []),
    },
    dalmatian: { label: PROFILES.dalmatian.label, entries: dalmatian, grammar: grammar.dalmatian ?? [] },
    ...profiles,
  };
  const lookup = new Map();
  const lexicons = new Map();
  const standardLexicon = [];
  for (const [id, definition] of Object.entries(definitions)) {
    if (id === 'standard') continue;
    const { entries = [], grammar: paradigms = [], label = PROFILES[id]?.label ?? id } = definition;
    lookup.set(id, {
      forward: buildIndex(id, entries, paradigms, 'standard', 'dialect', random),
      reverse: buildIndex(id, entries, paradigms, 'dialect', 'standard', random),
    });
    const lexicon = profileLexicon(entries);
    lexicons.set(id, lexicon);
    standardLexicon.push(...lexicon.filter((entry) => entry.source).map((entry) => ({ ...entry, profile: label })));
  }
  lexicons.set('standard', standardLexicon.sort((a, b) => a.source.localeCompare(b.source, 'hr')));

  function inspect(text, from, to, { alternativeOffset = 0 } = {}) {
    const original = tokenize(text);
    const offset = Number.isSafeInteger(alternativeOffset) && alternativeOffset > 0 ? alternativeOffset : 0;
    const supported = (id) => id === 'standard' || lookup.has(id);
    if (from === to || !supported(from) || !supported(to)) return resultFrom(original, original, 0, false);

    const reversed = from === 'standard'
      ? { output: original, matched: 0, hasAlternatives: false }
      : convert(original, lookup.get(from).reverse, offset);
    const forwarded = to === 'standard'
      ? { output: reversed.output, matched: 0, hasAlternatives: false }
      : convert(reversed.output, lookup.get(to).forward, offset);

    return resultFrom(
      original, forwarded.output, reversed.matched + forwarded.matched,
      reversed.hasAlternatives || forwarded.hasAlternatives,
    );
  }

  function translate(text, from, to, options) {
    return inspect(text, from, to, options).text;
  }

  function getLexicon(language) {
    return (lexicons.get(language) ?? []).map((entry) => ({ ...entry }));
  }

  return { translate, inspect, getLexicon };
}
