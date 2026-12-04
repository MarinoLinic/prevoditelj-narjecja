import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createTranslator } from '../js/translator.js';

const entries = JSON.parse(readFileSync(new URL('../data/chakavian.json', import.meta.url), 'utf8'));
const translator = createTranslator({ chakavian: entries });
const fromKvarner = (text) => translator.translate(text, 'chakavian', 'standard');
const toKvarner = (text) => translator.translate(text, 'standard', 'chakavian');

test('Česte istopisnice ne mijenjaju smisao ni sintaksu rečenice', () => {
  for (const [source, expected] of [
    ['Kako je bilo?', 'Kako je bilo?'],
    ['Kade su deca?', 'Gdje su djeca?'],
    ['Mi ćemo prit.', 'Mi ćemo doći.'],
    ['Čut ću te.', 'Čut ću te.'],
    ['Ona je trudna. Ona voli sina.', 'Ona je trudna. Ona voli sina.'],
    ['Drago mi je. Blago tebi.', 'Drago mi je. Blago tebi.'],
    ['Taj kaput. Kolo i kola. Pasa nema.', 'Taj kaput. Kolo i kola. Pasa nema.'],
  ]) assert.equal(fromKvarner(source), expected, source);
  assert.equal(toKvarner('Veće je gotovo. Čaj i kaput.'), 'Veće je gotovo. Čaj i kapot.');
});

test('Usko značenje ostaje dostupno u rječniku, a potvrđene fraze se prevode', () => {
  for (const [dialect, meaning] of [
    ['mora', 'Šijavica'], ['te', 'Čaj'], ['bilo', 'bijelo'], ['kola', 'Ljepilo'],
  ]) {
    const row = translator.getLexicon('chakavian').find(({ target, source }) => target === dialect && !source);
    assert.ok(row, dialect);
    assert.ok(row.note.includes(meaning), dialect);
  }
  for (const [dialect, standard] of [
    ['su noć', 'svu noć'],
    ['mesec dan', 'mjesec dana'],
    ['let va bocun', 'uliti u opletenu bocu'],
    ['finjeno je', 'gotovo je'],
    ['belo vino', 'bijelo vino'],
  ]) {
    assert.equal(fromKvarner(dialect), standard);
    assert.equal(toKvarner(standard), dialect);
  }
});

test('Različite natuknice iz jednoga izvornoga retka imaju vlastite ekvivalente', () => {
  for (const [dialect, standard] of [
    ['kujin', 'bratić'], ['kujina', 'sestrična'],
    ['grm', 'hrast'], ['grmić', 'hrastić'],
    ['kušćer', 'gušter'], ['kušćerica', 'gušterica'],
    ['kamijon', 'kamion'], ['kamijoncin', 'kamiončić'],
    ['obedvat', 'ručati'], ['lanpa', 'svjetiljka'], ['lanpat', 'sijevati'],
  ]) {
    assert.equal(fromKvarner(dialect), standard);
    assert.equal(translator.inspect(dialect, 'chakavian', 'standard').hasAlternatives, false);
  }
});

test('Dvojne inačice zapisuju se zasebno', () => {
  for (const [standard, choices] of [
    ['ispred', ['spred', 'spreda']],
    ['otopljen', ['stopljin', 'stopjen']],
  ]) {
    assert.equal(toKvarner(standard), choices[0]);
    assert.equal(translator.translate(standard, 'standard', 'chakavian', { alternativeOffset: 1 }), choices[1]);
    for (const choice of choices) assert.equal(fromKvarner(choice), standard);
  }
});
