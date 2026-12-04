import test from 'node:test';
import assert from 'node:assert/strict';
import { ALPHABETS, transliterate, toLatin, getAlphabetEntries, getAlphabetDirection } from '../js/alphabets.js';

const ROUND_TRIP_TEXT = 'a b c č ć d dž đ e f g h i j k l lj m n nj o p r s š t u v z ž';

test('ALPHABETS navodi podržana pisma zadanim redom', () => {
  assert.deepEqual(ALPHABETS, [
    'latin', 'glagolitic', 'cyrillic', 'arebica',
  ]);
});

test('latinica u ćirilicu: Ljubičasti džep', () => {
  assert.equal(transliterate('Ljubičasti džep', 'latin', 'cyrillic'), 'Љубичасти џеп');
});

test('ćirilica se vraća u izvorni tekst', () => {
  const original = 'Ljubičasti džep';
  const round = transliterate(transliterate(original, 'latin', 'cyrillic'), 'cyrillic', 'latin');
  assert.equal(round, original);
});

test('ćirilica razlikuje poznate skupine dvaju glasova od dvoslova', () => {
  const text = 'Injekcija, Tanjug, nadživjeti, podžanr i džep.';
  const result = 'Инјекција, Танјуг, надживјети, поджанр и џеп.';
  assert.equal(transliterate(text, 'latin', 'cyrillic'), result);
  assert.equal(toLatin(result, 'cyrillic'), text);
});

test('latinica u glagoljicu: ča', () => {
  assert.equal(transliterate('ča', 'latin', 'glagolitic'), 'ⰝⰀ');
});

test('glagoljica se vraća u mala slova', () => {
  const round = transliterate(transliterate('ča', 'latin', 'glagolitic'), 'glagolitic', 'latin');
  assert.equal(round, 'ča');
});

test('interpunkcija i razmaci prolaze netaknuti', () => {
  assert.equal(transliterate('ča,  kade?\nborša!', 'latin', 'cyrillic'), 'ча,  каде?\nборша!');
  assert.equal(transliterate('ča,  kade?\nborša!', 'latin', 'glagolitic'), 'ⰝⰀ,  ⰍⰀⰄⰅ?\nⰁⰑⰓⰞⰀ!');
});

test('toLatin normalizira ulaz', () => {
  assert.equal(toLatin('ča', 'latin'), 'ča');
  assert.equal(toLatin('ча', 'cyrillic'), 'ča');
  assert.equal(toLatin('ⰝⰀ', 'glagolitic'), 'ča');
});

test('transliteracija između dva nelatinična pisma prolazi kroz latinicu', () => {
  const cyrillic = transliterate('ča', 'latin', 'cyrillic');
  assert.equal(transliterate('ča', 'latin', 'glagolitic'), transliterate(cyrillic, 'cyrillic', 'glagolitic'));
});

test('alfabetski pregled izlaže preslikavanja bez metapodataka izvora', () => {
  assert.ok(getAlphabetEntries('latin').some((entry) => entry.source === 'č' && entry.target === 'č'));
  assert.ok(getAlphabetEntries('cyrillic').some((entry) => entry.source === 'lj' && entry.target === 'љ'));
  assert.ok(getAlphabetEntries('glagolitic').some((entry) => entry.source === 'dž' && entry.target === 'ⰄⰆ'));
  assert.deepEqual(Object.keys(getAlphabetEntries('latin')[0]).sort(), ['source', 'target']);
});

test('arebica koristi preslikavanje Bosanske arebice i vraća ulaz', () => {
  assert.equal(transliterate('čćž đdž nj', 'latin', 'arebica'), 'چࢊژ ڠج ࢉ');
  const encoded = transliterate(ROUND_TRIP_TEXT, 'latin', 'arebica');
  assert.equal(toLatin(encoded, 'arebica'), ROUND_TRIP_TEXT);
});

test('arebica može pročitati znakove prijašnje verzije', () => {
  assert.equal(toLatin('ڃ ݩ ݗ اى', 'arebica'), 'ć nj đ i');
});

test('glagoljica se čita u oba Unicode oblika', () => {
  assert.equal(toLatin('ⰝⰀ ⱍⰰ', 'glagolitic'), 'ča ča');
});

test('rastavljeni naglasni znakovi se normaliziraju prije preslovljavanja', () => {
  assert.equal(transliterate('c\u030C', 'latin', 'cyrillic'), 'ч');
});

test('uklonjena pisma nemaju preslikavanje', () => {
  for (const id of ['hebrew', 'georgian', 'hieroglyphs', 'linear-b', '__proto__']) {
    assert.deepEqual(getAlphabetEntries(id), []);
    assert.equal(transliterate('ča', 'latin', id), 'ča');
    assert.equal(toLatin('ča', id), 'ča');
  }
});

test('arebica se prikazuje zdesna nalijevo', () => {
  assert.equal(getAlphabetDirection('arebica'), 'rtl');
  for (const id of ALPHABETS.filter((alphabet) => alphabet !== 'arebica')) {
    assert.equal(getAlphabetDirection(id), 'ltr');
  }
});
test('preslovljavanje čuva č, ć i đ kad ulaz ima naglaske i spojena dvoslova', () => {
  assert.equal(transliterate('ǈûbav, ǅȅp i ǋȉva. Čȁša, kȕća i đâk.', 'latin', 'cyrillic'),
    'Љубав, Џеп и Њива. Чаша, кућа и ђак.');
  assert.equal(transliterate('Pȑst.', 'latin', 'cyrillic'), 'Прст.');
});

test('svih 30 slova prolazi kroz svaki par podržanih pisama', () => {
  for (const source of ALPHABETS) {
    const encoded = transliterate(ROUND_TRIP_TEXT, 'latin', source);
    for (const target of ALPHABETS) {
      const converted = transliterate(encoded, source, target);
      assert.equal(toLatin(converted, target), ROUND_TRIP_TEXT, `${source} → ${target}`);
    }
  }
});
