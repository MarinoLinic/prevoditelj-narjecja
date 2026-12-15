import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { loadProfileData } from '../js/profile-data.js';
import { LANGUAGES } from '../js/profiles.js';

const readJson = async (id) => JSON.parse(await readFile(new URL(`../data/${id}.json`, import.meta.url), 'utf8'));
const readText = (relPath) => readFile(new URL(`../${relPath}`, import.meta.url), 'utf8');

const profiles = await loadProfileData(readJson);
const samples = await readJson('samples');

const SIMPLE_TERM = /^\p{L}+(?:[ '\u2019-]\p{L}+)*$/u;
const RN_ARTIFACT = /(?:^|\s)(?:rn)+(?=\s|$)|(?:rn){2,}$/iu;
const URL_OR_EMAIL = /(?:https?:\/\/|www\.)\S+|(?:\b[\p{L}\p{N}-]+\.)+(?:com|net|org|edu|gov|hr|io)\b|[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.[\p{L}]{2,}/iu;
const TYPES = new Set([
  '', 'noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition', 'conjunction',
  'particle', 'phrase', 'interjection', 'numeral', 'auxiliary', 'participle',
]);
const GENERIC_DESCRIPTION_HEADS = new Set([
  'vrsta', 'onaj', 'ono', 'mjesto', 'područje', 'najčešće', 'primjer', 'služi',
  'ostatak', 'zvuk', 'boca', 'učestal', 'dio', 'posuda', 'sprava', 'osoba', 'naziv',
  'uzrečica', 'mjera', 'predmet', 'jelo', 'napitak', 'igra', 'alat', 'alatka', 'način',
  'izraz', 'radnik', 'stanovnik', 'stanovnica', 'skupina', 'razdoblje', 'komad', 'naprava',
  'imenica', 'glagol', 'pridjev', 'prilog', 'riječ', 'u', 'kod', 'za', 'prije', 'prema', 'od',
]);
const DESCRIPTIVE_LEADS = new Set(['obično', 'često', 'dugo', 'vrlo', 'najčešće', 'uglavnom', 'posebno']);
const FORBIDDEN_TERMS = ['Ala homo', 'Na Grobniku', 'našem portalu', 'rnrn', 'Npr', '!', '?', '(', ')'];
const FORBIDDEN_STANDARDS = [
  'akužaš', 'akužaju', 'primjer', 'obično se daje stoci', 'dugo kuhane s mirodijama', 'vina', 'ulja',
  'imenica muškoga roda', 'prije uporabe ulja', 'u množini',
];

const SOURCE_LEDGERS = [
  {
    id: 'dalmatian',
    path: 'docs/dalmatian-sources.tsv',
    pattern: /^(?:GJ21|GT21|G23|G14|G15|T00|M17|D08|M0|A|G13|TP15|A18|B21|VB23|R25|TR08|DP19|P04)$/u,
    grammarPattern: /^(?:GJ21|GT21|G23|G14|G15|T00|M17|D08|M0|A|G13|TP15|A18|B21|VB23|R25|TR08|DP19|P04)\b/u,
    ordered: true,
    wordPattern: /^\p{L}+(?: \p{L}+)?$/u,
  },
  {
    id: 'zadar',
    path: 'docs/zadar-sources.tsv',
    pattern: /^(?:V15|V19|M12|S24|D89|G13|ZL11|ZL13|ZL23|ZL24)\b/u,
    ordered: false,
    wordPattern: /^\p{L}+(?:['\u2019]\p{L}+)*(?: \p{L}+(?:['\u2019]\p{L}+)*)?$/u,
  },
  {
    id: 'medjimurje',
    path: 'docs/medjimurje-sources.tsv',
    pattern: /^(?:E17|FM20|F21)\s+\d/u,
    ordered: true,
    lemmaPattern: /^\p{L}+(?: \p{L}+)?$/u,
    wordPattern: /^\p{L}+$/u,
  },
];

test('svi profili zadovoljavaju kanonsku shemu rječnika i zabrane duplikata', () => {
  assert.deepEqual(Object.keys(profiles), LANGUAGES.filter((id) => id !== 'standard'));

  for (const [id, { entries }] of Object.entries(profiles)) {
    assert.ok(Array.isArray(entries) && entries.length > 0, id);
    const pairs = new Set();

    for (const [index, row] of entries.entries()) {
      assert.deepEqual(Object.keys(row), ['dialect', 'standard', 'note', 'type', 'origin'], `${id}[${index}]`);
      for (const field of ['dialect', 'standard', 'note', 'type', 'origin']) {
        assert.equal(typeof row[field], 'string', `${id}[${index}].${field}`);
      }
      assert.ok(TYPES.has(row.type), `${id}: ${row.dialect} [${row.type}]`);
      assert.ok(['original', 'synthetic'].includes(row.origin), id);
      if (id !== 'chakavian') assert.equal(row.origin, 'synthetic', id);

      assert.ok(row.dialect.length > 0, `${id}[${index}]`);
      for (const term of [row.dialect, row.standard].filter(Boolean)) {
        assert.equal(term.normalize('NFC'), term, `${id}: ${term}`);
        assert.ok(SIMPLE_TERM.test(term), `${id}: ${term}`);
        assert.ok(term.split(' ').length <= 6, `${id}: ${term}`);
        assert.ok(!/[\d.!?;:(),]/u.test(term), `${id}: ${term}`);
        assert.ok(!URL_OR_EMAIL.test(term) && !RN_ARTIFACT.test(term) && !term.includes('  '), `${id}: ${term}`);
        for (const forbidden of FORBIDDEN_TERMS) {
          assert.ok(!term.toLocaleLowerCase('hr').includes(forbidden.toLocaleLowerCase('hr')), `${term} contains ${forbidden}`);
        }
      }

      if (id === 'chakavian' && row.standard) {
        const words = row.standard.split(' ');
        const firstWord = words[0].toLocaleLowerCase('hr');
        assert.ok((row.type && words.length === 1) || !GENERIC_DESCRIPTION_HEADS.has(firstWord), row.standard);
        assert.ok(words.length === 1 || !DESCRIPTIVE_LEADS.has(firstWord), row.standard);
      }

      assert.ok(row.note.length <= 321 && !URL_OR_EMAIL.test(row.note) && !RN_ARTIFACT.test(row.note));
      assert.ok(!row.note.includes('..') && !row.note.includes(',.') && !row.note.includes('.,'));

      const key = `${row.dialect.normalize('NFC').toLocaleLowerCase('hr')}\u0000${row.standard.normalize('NFC').toLocaleLowerCase('hr')}`;
      assert.ok(!pairs.has(key), `${id}[${index}] duplicate pair: ${row.dialect} / ${row.standard}`);
      pairs.add(key);
    }
  }
});

test('problematični izvorni zapisi i prazni ekvivalenti ostaju zaštićeni', () => {
  const chakavianRows = profiles.chakavian.entries;
  const ozvirchiRows = chakavianRows.filter((row) => row.dialect.toLocaleLowerCase('hr') === 'ozvirchi');
  assert.ok(ozvirchiRows.length > 0);
  for (const row of ozvirchiRows) assert.equal(row.standard, '');

  assert.deepEqual(
    chakavianRows.find((row) => row.type === 'particle' && row.standard === 'da'),
    { dialect: 'ši', standard: 'da', note: '', type: 'particle', origin: 'original' },
  );
  assert.ok(chakavianRows.some((row) => row.origin === 'original'));
  assert.ok(chakavianRows.some((row) => row.origin === 'synthetic'));
  assert.ok(chakavianRows.some((row) => row.standard === ''));

  for (const row of chakavianRows) {
    for (const forbidden of FORBIDDEN_STANDARDS) {
      assert.notEqual(row.standard.toLocaleLowerCase('hr'), forbidden.toLocaleLowerCase('hr'));
    }
    assert.notEqual(row.dialect.toLocaleLowerCase('hr'), 'ili ozvirchi');
  }

  assert.ok(profiles.dalmatian.entries.some((row) => row.dialect === 'pašticada' && !row.standard && row.note));
});

test('gramatičke paradigme imaju jedinstvene ključeve i valjane oblike', () => {
  const strictForms = new Set(['kajkavian', 'serbian']);
  for (const [id, { grammar }] of Object.entries(profiles)) {
    const keys = new Set();
    for (const row of grammar) {
      if (!row.auxiliary) assert.ok(row.standard.lemma && row.dialect.lemma, id);
      const key = `${row.type}:${row.standard.lemma}:${row.dialect.lemma}`;
      assert.ok(!keys.has(key), `${id}: ${key}`);
      keys.add(key);
      if (strictForms.has(id)) {
        assert.ok(Object.keys(row.standard.forms).length > 0, `${id}: ${key}`);
        assert.deepEqual(Object.keys(row.standard.forms), Object.keys(row.dialect.forms), `${id}: ${key}`);
      }
    }
  }
});

test('kurirani profili prate kazala izvora u svim natuknicama i paradigmama', async () => {
  for (const { id, path, pattern, grammarPattern, ordered, lemmaPattern, wordPattern } of SOURCE_LEDGERS) {
    const { entries, grammar } = profiles[id];
    const tsv = await readText(path);
    const rows = tsv.trimEnd().split(/\r?\n/u).slice(1).map((line) => line.split('\t'));

    if (ordered) {
      assert.deepEqual(rows.map(([dialect, standard]) => [dialect, standard]), entries.map((r) => [r.dialect, r.standard]), id);
      assert.ok(rows.every(([, , citation]) => pattern.test(citation)), id);
    } else {
      const key = (dialect, standard) => `${dialect}\u0000${standard}`;
      const sources = new Map(rows.map(([dialect, standard, citation]) => [key(dialect, standard), citation]));
      assert.equal(sources.size, entries.length, id);
      for (const { dialect, standard } of entries) {
        assert.match(sources.get(key(dialect, standard)) ?? '', pattern, `${id}: ${dialect}`);
      }
    }

    for (const row of grammar) {
      assert.match(row.source?.trim() ?? '', grammarPattern ?? pattern, `${id}: ${row.standard.lemma}`);
      for (const side of [row.standard, row.dialect]) {
        assert.match(side.lemma, lemmaPattern ?? wordPattern, `${id}: ${side.lemma}`);
        for (const value of Object.values(side.forms ?? {}).flat()) {
          if (value != null) assert.match(value, wordPattern, `${id}: ${value}`);
        }
      }
    }
  }
});

test('datoteka primjera sadrži 20 duljih tekstova s naslovom', () => {
  assert.equal(samples.length, 20);
  for (const sample of samples) {
    assert.ok(sample.title && sample.text);
    assert.ok(sample.text.length > 120, sample.title);
  }
});
