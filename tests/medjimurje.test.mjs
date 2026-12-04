import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { loadProfileData } from '../js/profile-data.js';
import { createTranslator } from '../js/translator.js';

const read = async (id) => JSON.parse(await readFile(new URL(`../data/${id}.json`, import.meta.url), 'utf8'));
const profiles = await loadProfileData(read);
const translator = createTranslator({ profiles });

for (const [standard, local] of [
  ['Gdje si bio jučer? Sutra ću doći kući.', 'De si bil fčera? Zutra bom došel dimo.'],
  ['Što si radio jučer? Dođi sa mnom u kuću.', 'Kaj si delal fčera? Dojdi z menom f hižo.'],
  ['Djed ore njivu. Idem u školu.', 'Deda ore njivu. Idem f školo.'],
  ['Bijela kuća, u bijeloj kući, s bijelom kućom.', 'Bela hiža, v beli hiži, z belom hižom.'],
  ['Na stolu je bio ručak.', 'Na stolo je bil obed.'],
  ['Dva velika šešira i dvije bijele kuće.', 'Dvo veljki škrloki i dve bele hiže.'],
  ['Susjedi su došli kući.', 'Sosedi so došli dimo.'],
  ['Ja sam bio u kući. Sam je došao.', 'Jo sem bil f hiži. Sam je došel.'],
  ['Donesi mi sat. Gledam kukuruz.', 'Donesi mi vuro. Gledam kuruzo.'],
  ['More. Može raditi.', 'Morje. More delati.'],
  ['Mogao sam doći. Radit ću.', 'Mogel sem dojti. Delal bom.'],
  ['Plavo more. Bio sam u selu.', 'Plovo morje. Bil sem v seli.'],
]) {
  test(`međimurski u oba smjera: ${local}`, () => {
    assert.equal(translator.translate(standard, 'standard', 'medjimurje'), local);
    assert.equal(translator.translate(local, 'medjimurje', 'standard'), standard);
  });
}

test('međimurski i zagrebački imaju različite oblike u istom iskazu', () => {
  assert.equal(translator.translate('De si bil fčera?', 'medjimurje', 'kajkavian'), 'Gde si bil jučer?');
  assert.equal(translator.translate('Gde si bil jučer?', 'kajkavian', 'medjimurje'), 'De si bil fčera?');
});

test('svaki međimurski par i paradigma imaju sljediv izvor', async () => {
  const { entries, grammar } = profiles.medjimurje;
  const sourcePattern = /^(?:E17|FM20|F21)\s+\d/u;
  const ledger = await readFile(new URL('../docs/medjimurje-sources.tsv', import.meta.url), 'utf8');
  const rows = ledger.trimEnd().split(/\r?\n/u).slice(1).map((line) => line.split('\t'));
  assert.deepEqual(rows.map(([local, standard]) => [local, standard]), entries.map(({ dialect, standard }) => [dialect, standard]));
  assert.ok(rows.every(([, , citation]) => sourcePattern.test(citation)));
  const paradigms = new Set();
  for (const { type, standard, dialect, source } of grammar) {
    const key = `${type}:${standard.lemma}:${dialect.lemma}`;
    assert.ok(!paradigms.has(key), key);
    paradigms.add(key);
    assert.match(source, sourcePattern);
    assert.ok(standard.lemma && dialect.lemma);
    for (const side of [standard, dialect]) {
      for (const word of Object.values(side.forms ?? {}).flat()) assert.match(word, /^\p{L}+$/u);
    }
  }
});
