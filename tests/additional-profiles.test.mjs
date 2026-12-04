import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createTranslator } from '../js/translator.js';
import { transliterate } from '../js/alphabets.js';

const read = (file) => JSON.parse(readFileSync(new URL(`../data/${file}.json`, import.meta.url), 'utf8'));
const profiles = Object.fromEntries(['kajkavian', 'serbian'].map((id) => [
  id,
  { entries: read(id), grammar: read(`${id}-grammar`) },
]));
const translator = createTranslator({ profiles });

test('Dodatni rječnici imaju jedinstvene parove i neprazne gramatičke uloge', () => {
  for (const [id, { entries, grammar }] of Object.entries(profiles)) {
    const pairs = entries.map(({ standard, dialect }) => `${standard}\u0000${dialect}`);
    assert.equal(new Set(pairs).size, entries.length, id);
    for (const entry of entries) {
      assert.deepEqual(Object.keys(entry), ['dialect', 'standard', 'note', 'type', 'origin']);
      assert.ok(entry.dialect && entry.standard && entry.type);
      assert.equal(entry.origin, 'synthetic');
      assert.equal(entry.dialect.normalize('NFC'), entry.dialect);
      assert.equal(entry.standard.normalize('NFC'), entry.standard);
    }
    for (const row of grammar) {
      assert.ok(row.standard.lemma && row.dialect.lemma);
      assert.ok(Object.keys(row.standard.forms).length);
      assert.deepEqual(Object.keys(row.standard.forms), Object.keys(row.dialect.forms));
    }
  }
});

test('Zagrebačka kajkavština prevodi gradske riječi i oblike u oba smjera', () => {
  const standard = 'Što radiš? Gdje je pas? Djed je vidio lijep cvijet u ruci.';
  const zagreb = 'Kaj delaš? Gde je pes? Deda je videl lep cvet v ruki.';
  assert.equal(translator.translate(standard, 'standard', 'kajkavian'), zagreb);
  assert.equal(translator.translate(zagreb, 'kajkavian', 'standard'), standard);
});

test('Zagrebačke fraze čuvaju odabrani rod i vrijeme', () => {
  const standard = 'Ona će doći. On će ići sutra ujutro. Idem na veliku tržnicu.';
  const zagreb = 'Ona bu došla. On bu išel sutra vujtro. Idem na velik plac.';
  assert.equal(translator.translate(standard, 'standard', 'kajkavian'), zagreb);
  assert.equal(translator.translate(zagreb, 'kajkavian', 'standard'), standard);
  assert.equal(translator.translate('Radovi u stanu i na placu.', 'kajkavian', 'standard'), 'Radovi u stanu i na tržnici.');
});

test('Zagrebačka leksička alternativa ima stabilan prvi rezultat', () => {
  const primary = translator.inspect('Ništa!', 'standard', 'kajkavian');
  assert.equal(primary.text, 'Nikaj!');
  assert.equal(primary.hasAlternatives, true);
  assert.equal(translator.translate('Ništa!', 'standard', 'kajkavian', { alternativeOffset: 1 }), 'Niš!');
});

test('Srpski profil prevodi ekavske oblike, padeže i pune nesrodne natuknice', () => {
  const standard = 'Dijete je pjevalo i pilo mlijeko. Za velikim stolom pijemo dvije boce vode.';
  const serbian = 'Dete je pevalo i pilo mleko. Za velikim stolom pijemo dve flaše vode.';
  const cyrillic = 'Дете је певало и пило млеко. За великим столом пијемо две флаше воде.';
  assert.equal(translator.translate(standard, 'standard', 'serbian'), serbian);
  assert.equal(transliterate(serbian, 'latin', 'cyrillic'), cyrillic);
  assert.equal(translator.translate(transliterate(cyrillic, 'cyrillic', 'latin'), 'serbian', 'standard'), standard);
});

test('Srpski futur spaja riječi i čuva vanjsku interpunkciju i razmake', () => {
  const standard = 'Čitat ću vijesti,  a ti ćeš pisati bilješke. Doći ću.';
  const serbian = 'Čitaću vesti,  a ti ćeš pisati beleške. Doći ću.';
  assert.equal(translator.translate(standard, 'standard', 'serbian'), serbian);
  assert.equal(translator.translate(serbian, 'serbian', 'standard'), standard);
});

test('Srpski profil razlikuje određen kontekst i slaže pridjev s promijenjenim rodom', () => {
  const standard = 'U novom tjednu idem na tržnicu.';
  const serbian = 'U novoj sedmici idem na pijacu.';
  assert.equal(translator.translate(standard, 'standard', 'serbian'), serbian);
  assert.equal(translator.translate(serbian, 'serbian', 'standard'), 'U novome tjednu idem na tržnicu.');
  assert.equal(translator.translate('Čeka ih sto ljudi kraj radnog stola.', 'serbian', 'standard'), 'Čeka ih sto ljudi kraj radnog stola.');
  assert.equal(translator.translate('Ko je stavio knjigu na sto?', 'serbian', 'standard'), 'Tko je stavio knjigu na stol?');
  assert.equal(translator.translate('Stavio sam knjigu na stari sto.', 'serbian', 'standard'), 'Stavio sam knjigu na stari stol.');
});

test('Zagrebački homonim more prevodi se kao glagol uz infinitiv', () => {
  const kajkavian = 'More je lepo gledati. Ona ne more sedeti kraj mene.';
  const standard = 'More je lijepo gledati. Ona ne može sjediti kraj mene.';
  assert.equal(translator.translate(kajkavian, 'kajkavian', 'standard'), standard);
});

test('Dva dodatna profila mogu se prevesti preko standardnoga hrvatskog', () => {
  assert.equal(translator.translate('Kaj delaš?', 'kajkavian', 'serbian'), 'Šta radiš?');
  assert.equal(translator.translate('Šta radiš?', 'serbian', 'kajkavian'), 'Kaj delaš?');
});
