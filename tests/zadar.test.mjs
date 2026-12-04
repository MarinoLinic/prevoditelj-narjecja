import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { loadProfileData } from '../js/profile-data.js';
import { createTranslator } from '../js/translator.js';
import { parseUrlState, serializeUrlState } from '../js/url-state.js';

const read = async (id) => JSON.parse(await readFile(new URL(`../data/${id}.json`, import.meta.url), 'utf8'));
const profiles = await loadProfileData(read);
const translator = createTranslator({ profiles });

for (const [standard, zadar] of [
  ['Gdje si bio? Vidio sam lijepo mjesto.', 'Di si bija? Vidija san lipo misto.'],
  ['Što si radio? U srijedu sam išao na tržnicu.', 'Što si radija? U sridu san iša na pijacu.'],
  ['Vidim bijelu stolicu u kuhinji.', 'Vidin bilu katrigu u kužini.'],
  ['Vidio sam mali prozor.', 'Vidija san malu ponistru.'],
  ['Prozori su zatvoreni.', 'Ponistre su zatvorene.'],
  ['Stavio sam ručnik kraj prozora.', 'Stavija san šugaman kraj ponistre.'],
  ['Hoćeš li doći? Sutra ću pjevati.', 'Oćeš li doći? Sutra ću pivati.'],
  ['Jučer smo skuhali ručak, a djeca su sjedila na stolici.', 'Jučer smo skuvali ručak, a dica su sidila na katrigi.'],
  ['S bijelom torbom i lijepim ručnikom.', 'S bilon boršon i lipin šugamanon.'],
  ['Donesi dvije rajčice.', 'Donesi dva pomidora.'],
  ['Kupili smo lijepu rajčicu i dvije velike rajčice.', 'Kupili smo lipi pomidor i dva velika pomidora.'],
  ['Rajčice su velike.', 'Pomidori su veliki.'],
]) {
  test(`zadarski u oba smjera: ${zadar}`, () => {
    assert.equal(translator.translate(standard, 'standard', 'zadar'), zadar);
    assert.equal(translator.translate(zadar, 'zadar', 'standard'), standard);
  });
}

test('Zadar i Split imaju odvojene rječnike, oblike i poveznice', () => {
  const state = parseUrlState('?from=zadar&to=dalmatian&fromAlphabet=cyrillic');
  assert.equal(state.from, 'zadar');
  assert.equal(state.to, 'dalmatian');
  assert.deepEqual(parseUrlState(serializeUrlState(state)), state);
  assert.equal(translator.translate('Što si radija?', 'zadar', 'dalmatian'), 'Ča si radija?');
  assert.equal(translator.translate('Donesi dva pomidora.', 'zadar', 'dalmatian'), 'Donesi dva pomidora.');
  assert.ok(translator.getLexicon('zadar').some(({ source, target }) => source === 'tržnica' && target === 'pijaca'));
});

test('zemljopisni profil čuva značenja homografa', () => {
  assert.equal(
    translator.translate('More je mirno. Sunce sija. Susjed ima kru. Baba pita.', 'zadar', 'standard'),
    'More je mirno. Sunce sija. Susjed ima kruh. Baba pita.',
  );
  assert.equal(translator.translate('More raditi.', 'zadar', 'standard'), 'Može raditi.');
  assert.equal(translator.translate('Sam je doša.', 'zadar', 'standard'), 'Sam je došao.');
  assert.equal(translator.translate('Nosim knjigu sa sobom.', 'standard', 'zadar'), 'Nosin knjigu sa sobom.');
  assert.equal(
    translator.translate('To je sila. On piva. On je piva. Natoči čašu piva.', 'zadar', 'standard'),
    'To je sila. On pjeva. On je pjevao. Natoči čašu piva.',
  );
  assert.equal(translator.translate('Moje dite pije mliko.', 'zadar', 'standard'), 'Moje dijete pije mlijeko.');
});

test('zadarski zadržava genitiv uz mjernu jedinicu', () => {
  assert.equal(translator.translate('Kilogram rajčica.', 'standard', 'zadar'), 'Kilogram pomidora.');
  const first = translator.inspect('Kilogram pomidora.', 'zadar', 'standard');
  const second = translator.inspect('Kilogram pomidora.', 'zadar', 'standard', { alternativeOffset: 1 });
  assert.deepEqual(new Set([first.text, second.text]), new Set(['Kilogram rajčice.', 'Kilogram rajčica.']));
});

test('svaki zadarski par i paradigma imaju sljediv izvor', async () => {
  const ledger = await readFile(new URL('../docs/zadar-sources.tsv', import.meta.url), 'utf8');
  const lines = ledger.trimEnd().split(/\r?\n/u).slice(1).map((line) => line.split('\t'));
  const key = (dialect, standard) => `${dialect}\u0000${standard}`;
  const sources = new Map(lines.map(([dialect, standard, source]) => [key(dialect, standard), source]));
  const { entries, grammar } = profiles.zadar;
  assert.equal(sources.size, entries.length);
  for (const { dialect, standard } of entries) {
    assert.match(sources.get(key(dialect, standard)) ?? '', /^(?:V15|V19|M12|S24|D89|G13|ZL11|ZL13|ZL23|ZL24)\b/u);
  }
  for (const row of grammar) {
    assert.ok(row.standard.lemma && row.dialect.lemma);
    assert.match(row.source, /^(?:V15|V19|M12|S24|D89|G13|ZL11|ZL13|ZL23|ZL24)\b/u);
  }
});
