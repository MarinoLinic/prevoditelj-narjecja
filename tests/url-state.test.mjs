import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_URL_STATE, parseUrlState, serializeUrlState } from '../js/url-state.js';
import { ALPHABETS } from '../js/alphabets.js';
import { LANGUAGES } from '../js/profiles.js';

test('nedostajući parametri vraćaju zadane vrijednosti', () => {
  assert.deepEqual(parseUrlState(''), DEFAULT_URL_STATE);
  assert.deepEqual(parseUrlState('?theme=light'), DEFAULT_URL_STATE);
});

test('serijalizacija piše četiri parametra bez teme', () => {
  assert.equal(
    serializeUrlState({ ...DEFAULT_URL_STATE, theme: 'light' }),
    '?from=standard&to=chakavian&fromAlphabet=latin&toAlphabet=latin',
  );
});

test('nevaljane vrijednosti zamjenjuju se zadanim vrijednostima', () => {
  assert.deepEqual(
    parseUrlState('?from=other&to=dalmatian&fromAlphabet=runic&toAlphabet=cyrillic&theme=blue'),
    { ...DEFAULT_URL_STATE, to: 'dalmatian', toAlphabet: 'cyrillic' },
  );
});

test('stanje se može kružno pročitati i zapisati uz nova pisma', () => {
  const state = {
    from: 'serbian',
    to: 'kajkavian',
    fromAlphabet: 'arebica',
    toAlphabet: 'glagolitic',
  };
  const query = serializeUrlState(state);
  assert.deepEqual(parseUrlState(query), state);
  assert.equal(query, '?from=serbian&to=kajkavian&fromAlphabet=arebica&toAlphabet=glagolitic');
});

test('podržani identifikatori ostaju valjani u oba izbornika', () => {
  for (const alphabet of ALPHABETS) {
    const state = { ...DEFAULT_URL_STATE, fromAlphabet: alphabet, toAlphabet: alphabet };
    assert.deepEqual(parseUrlState(serializeUrlState(state)), state);
  }
  for (const language of LANGUAGES) {
    const state = { ...DEFAULT_URL_STATE, from: language, to: language };
    assert.deepEqual(parseUrlState(serializeUrlState(state)), state);
  }
});

test('stare poveznice s uklonjenim pismima otvaraju latinicu', () => {
  for (const id of ['hebrew', 'georgian', 'hieroglyphs', 'linear-b']) {
    assert.deepEqual(
      parseUrlState(`?from=dalmatian&fromAlphabet=${id}&toAlphabet=${id}&theme=light`),
      { ...DEFAULT_URL_STATE, from: 'dalmatian' },
    );
  }
});
