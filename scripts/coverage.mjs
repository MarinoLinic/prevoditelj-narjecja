import { createReadStream } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { createGunzip } from 'node:zlib';
import { loadProfileData } from '../js/profile-data.js';
import { createTranslator } from '../js/translator.js';
import { normalizeForm } from '../js/morphology.js';

const [input, output] = process.argv.slice(2);
if (!input || input === '--help') {
  console.log('npm run coverage -- hrLex_v1.3.gz [report.tsv]');
  process.exit(input ? 0 : 1);
}

const excluded = new Set(['PROPN', 'SYM', 'PUNCT', 'X']);
const counts = new Map();
const corpus = createReadStream(input);
const inflated = createGunzip();
corpus.on('error', (error) => inflated.destroy(error));
const lines = createInterface({ input: corpus.pipe(inflated), crlfDelay: Infinity });

for await (const line of lines) {
  if (!line) continue;
  const fields = line.split('\t');
  if (fields.length !== 8 || !/^\d+$/u.test(fields[6])) {
    throw new Error('Expected the eight-column hrLex 1.3 frequency file.');
  }
  const [, lemma, , , upos, , count] = fields;
  if (excluded.has(upos) || !/^\p{L}+$/u.test(lemma) || lemma.toLowerCase() !== lemma || lemma.toUpperCase() === lemma) {
    continue;
  }
  const key = normalizeForm(lemma);
  counts.set(key, (counts.get(key) ?? 0) + Number(count));
}

const limits = [100, 1000, 5000];
const ranked = [...counts].sort(([left, a], [right, b]) => b - a || (left < right ? -1 : Number(left !== right)));
if (ranked.length < limits.at(-1)) throw new Error('The input has fewer than 5,000 eligible lemmas.');

const readData = async (id) => JSON.parse(await readFile(new URL(`../data/${id}.json`, import.meta.url), 'utf8'));
const profiles = await loadProfileData(readData);
const translator = createTranslator({ profiles });
const rows = ranked.slice(0, limits.at(-1));
const summary = {};
const headers = ['rank', 'lemma', 'occurrences'];
const report = rows.map(([lemma, count], index) => [index + 1, lemma, count]);

for (const [id, { entries, grammar }] of Object.entries(profiles)) {
  const lexical = new Set(entries.filter((row) => row.standard && row.dialect).map((row) => normalizeForm(row.standard)));
  const inflected = new Set(grammar.map((row) => normalizeForm(row.standard.lemma)));
  headers.push(`${id}_evidence`, `${id}_output`);
  const outcomes = rows.map(([lemma], index) => {
    const listed = lexical.has(lemma);
    const paradigm = inflected.has(lemma);
    const { text, changed } = translator.inspect(lemma, 'standard', id);
    const evidence = [listed && 'lemma', paradigm && 'paradigm', changed && 'changed'].filter(Boolean).join('+');
    report[index].push(evidence || 'passthrough', text);
    return { listed: listed || paradigm, changed: Boolean(changed) };
  });
  summary[id] = Object.fromEntries(limits.map((limit) => {
    const prefix = outcomes.slice(0, limit);
    return [limit, {
      listed: prefix.filter((outcome) => outcome.listed).length,
      changed: prefix.filter((outcome) => outcome.changed).length,
    }];
  }));
}

if (output) {
  // Give the report an exclusive destination, leaving earlier comparisons intact.
  await writeFile(output, [headers, ...report].map((row) => row.join('\t')).join('\n') + '\n', { flag: 'wx' });
}
console.log(JSON.stringify({ eligibleLemmas: ranked.length, profiles: summary }, null, 2));
