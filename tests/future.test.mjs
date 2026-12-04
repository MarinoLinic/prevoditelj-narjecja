import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { loadProfileData } from '../js/profile-data.js';
import { createTranslator } from '../js/translator.js';

const read = async (id) => JSON.parse(await readFile(new URL(`../data/${id}.json`, import.meta.url), 'utf8'));
const translator = createTranslator({ profiles: await loadProfileData(read) });

function pair(standard, id, regional) {
  assert.equal(translator.translate(standard, 'standard', id), regional);
  assert.equal(translator.translate(regional, id, 'standard'), standard);
}

test('kajkavski futur prilagođava lice i rod uz kratke zamjenice', () => {
  pair('Ona će ti donijeti vodu. Oni će vidjeti more.', 'kajkavian',
    'Ona bu ti donesla vodu. Oni buju vidli more.');
  pair('Ona će ti donijeti vodu. Oni će vidjeti more.', 'medjimurje',
    'Ona bo ti donesla vodo. Oni bodo videli morje.');
});

test('kajkavski futur razlikuje vremensku surečenicu od glavne rečenice nakon zareza', () => {
  pair('Kad budeš došla,  doći ću.', 'kajkavian', 'Kad buš došla,  došel bum.');
  pair('Kad budeš došla,  doći ću.', 'medjimurje', 'Kad boš došla,  došel bom.');
});

test('kajkavski futur razlikuje vremensko pitanje od vremenske surečenice', () => {
  pair('Kad ćeš doći kući?', 'kajkavian', 'Kad buš došel kući?');
  pair('Kad ćeš doći kući?', 'medjimurje', 'Kad boš došel dimo?');
  assert.equal(translator.translate('Ne znam kad buš došla.', 'kajkavian', 'standard'),
    'Ne znam kad ćeš doći.');
});

test('kajkavski futur obrađuje pitanje i niječnicu', () => {
  pair('Hoćeš li kuhati? Oni neće raditi.', 'medjimurje',
    'Boš li kuhal? Oni ne bodo delali.');
  pair('Hoćeš li skuhati? Oni neće raditi.', 'kajkavian',
    'Buš li skuhal? Oni ne buju delali.');
});

test('kajkavski futur prepoznaje povratnu zamjenicu uz pomoćni glagol', () => {
  pair('Bavit ću se glazbom. Ona će se baviti glazbom.', 'kajkavian',
    'Bavil bum se glazbom. Ona bu se bavila glazbom.');
  pair('Čime ćeš se baviti?', 'kajkavian', 'Čime buš se bavil?');
});

test('kajkavski futur nudi oblike za neizražen rod i ne prelazi preko retka', () => {
  const first = translator.inspect('Sutra ću kupiti cvijet.', 'standard', 'medjimurje');
  assert.equal(first.text, 'Zutra bom kupil cvet.');
  assert.ok(first.hasAlternatives);
  assert.equal(translator.translate('Sutra ću kupiti cvijet.', 'standard', 'medjimurje', { alternativeOffset: 1 }),
    'Zutra bom kupila cvet.');
  assert.equal(translator.translate('Sutra ću\nradi!', 'standard', 'medjimurje'), 'Zutra ću\ndelaj!');
});

test('srpski futur spaja zvat ću i čuva padež imenice u oba smjera', () => {
  pair('Zvat ću susjeda. Jest ćemo. Past će. Doći ću.', 'serbian',
    'Zvaću komšiju. Ješćemo. Pašće. Doći ću.');
  pair('Ako budeš gladan,  jest ćeš. Ona će jesti.', 'serbian',
    'Ako budeš gladan,  ješćeš. Ona će jesti.');
});

test('padež se prenosi kad srpski i hrvatski imaju različit rod stolca', () => {
  pair('Sjedam na mali stolac. Sjedim na malome stolcu.', 'serbian',
    'Sedam na malu stolicu. Sedim na maloj stolici.');
});
