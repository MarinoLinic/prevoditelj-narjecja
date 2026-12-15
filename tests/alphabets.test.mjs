import test from 'node:test';
import assert from 'node:assert/strict';
import { ALPHABETS, transliterate, toLatin, getAlphabetEntries, getAlphabetDirection } from '../js/alphabets.js';

const ROUND_TRIP_TEXT = 'a b c č ć d dž đ e f g h i j k l lj m n nj o p r s š t u v z ž';

test('ALPHABETS navodi podržana pisma zadanim redom i smjerom prikaza', () => {
  assert.deepEqual(ALPHABETS, ['latin', 'glagolitic', 'cyrillic', 'arebica']);
  assert.equal(getAlphabetDirection('arebica'), 'rtl');
  for (const id of ALPHABETS.filter((alphabet) => alphabet !== 'arebica')) {
    assert.equal(getAlphabetDirection(id), 'ltr');
  }
});

test('ćirilica čuva dvoslove, skupine dvaju glasova, naglaske i vraća izvorni tekst', () => {
  assert.equal(transliterate('Ljubičasti džep', 'latin', 'cyrillic'), 'Љубичасти џеп');
  assert.equal(transliterate('Љубичасти џеп', 'cyrillic', 'latin'), 'Ljubičasti džep');

  const clusterText = 'Injekcija, Tanjug, nadživjeti, podžanr i džep.';
  const clusterCyrillic = 'Инјекција, Танјуг, надживјети, поджанр и џеп.';
  assert.equal(transliterate(clusterText, 'latin', 'cyrillic'), clusterCyrillic);
  assert.equal(toLatin(clusterCyrillic, 'cyrillic'), clusterText);

  assert.equal(
    transliterate('ǈûbav, ǅȅp i ǋȉva. Čȁša, kȕća i đâk.', 'latin', 'cyrillic'),
    'Љубав, Џеп и Њива. Чаша, кућа и ђак.',
  );
  assert.equal(transliterate('Pȑst.', 'latin', 'cyrillic'), 'Прст.');
  assert.equal(transliterate('c\u030C', 'latin', 'cyrillic'), 'ч');
});

test('glagoljica i arebica podupiru oba oblika, stare znakove i povrat u latinicu', () => {
  assert.equal(transliterate('ča', 'latin', 'glagolitic'), 'ⰝⰀ');
  assert.equal(transliterate('ⰝⰀ', 'glagolitic', 'latin'), 'ča');
  assert.equal(toLatin('ⰝⰀ ⱍⰰ', 'glagolitic'), 'ča ča');

  assert.equal(transliterate('čćž đdž nj', 'latin', 'arebica'), 'چࢊژ ڠج ࢉ');
  assert.equal(toLatin(transliterate(ROUND_TRIP_TEXT, 'latin', 'arebica'), 'arebica'), ROUND_TRIP_TEXT);
  assert.equal(toLatin('ڃ ݩ ݗ اى', 'arebica'), 'ć nj đ i');
});

test('preslovljavanje čuva razmake, povezuje nelatinična pisma i ignorira uklonjena pisma', () => {
  assert.equal(transliterate('ča,  kade?\nborša!', 'latin', 'cyrillic'), 'ча,  каде?\nборша!');
  assert.equal(transliterate('ča,  kade?\nborša!', 'latin', 'glagolitic'), 'ⰝⰀ,  ⰍⰀⰄⰅ?\nⰁⰑⰓⰞⰀ!');

  assert.equal(toLatin('ča', 'latin'), 'ča');
  assert.equal(toLatin('ча', 'cyrillic'), 'ča');
  assert.equal(toLatin('ⰝⰀ', 'glagolitic'), 'ča');

  const cyrillic = transliterate('ča', 'latin', 'cyrillic');
  assert.equal(transliterate('ča', 'latin', 'glagolitic'), transliterate(cyrillic, 'cyrillic', 'glagolitic'));

  assert.ok(getAlphabetEntries('latin').some((entry) => entry.source === 'č' && entry.target === 'č'));
  assert.ok(getAlphabetEntries('cyrillic').some((entry) => entry.source === 'lj' && entry.target === 'љ'));
  assert.ok(getAlphabetEntries('glagolitic').some((entry) => entry.source === 'dž' && entry.target === 'ⰄⰆ'));
  assert.deepEqual(Object.keys(getAlphabetEntries('latin')[0]).sort(), ['source', 'target']);

  for (const id of ['hebrew', 'georgian', 'hieroglyphs', 'linear-b', '__proto__']) {
    assert.deepEqual(getAlphabetEntries(id), []);
    assert.equal(transliterate('ča', 'latin', id), 'ča');
    assert.equal(toLatin('ča', id), 'ča');
  }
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
