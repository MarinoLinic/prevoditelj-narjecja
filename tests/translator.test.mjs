import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createTranslator, preserveCase } from '../js/translator.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const chakavian = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'chakavian.json'), 'utf8'));
const dalmatian = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'dalmatian.json'), 'utf8'));
const translator = createTranslator({ chakavian, dalmatian, random: () => 0 });

test('Što je na stolu? prevede se u Ča je na tavoli?', () => {
  assert.equal(translator.translate('Što je na stolu?', 'standard', 'chakavian'), 'Ča je na tavoli?');
});

test('akuzativ nakon na: Stavio je torbu na stol.', () => {
  assert.equal(
    translator.translate('Stavio je torbu na stol.', 'standard', 'chakavian'),
    'Stavil je boršu na tavolu.',
  );
});

test('glagolski parovi: Popio je piće i prošetao se.', () => {
  assert.equal(
    translator.translate('Popio je piće i prošetao se.', 'standard', 'chakavian'),
    'Popil je piće i špašižal se.',
  );
});

test('prva osoba sadašnjeg: Stavim torbu na stol.', () => {
  assert.equal(
    translator.translate('Stavim torbu na stol.', 'standard', 'chakavian'),
    'Stavin boršu na tavolu.',
  );
});

test('interpunkcija i razmaci se čuvaju točno', () => {
  assert.equal(
    translator.translate('Što,  gdje?\nTorba!', 'standard', 'chakavian'),
    'Ča,  kade?\nBorša!',
  );
});

test('obrnuti smjer: Ča je na tavoli? u Što je na stolu?', () => {
  assert.equal(translator.translate('Ča je na tavoli?', 'chakavian', 'standard'), 'Što je na stolu?');
});

test('veličina slova se čuva', () => {
  assert.equal(
    translator.translate('TORBA Torba torba', 'standard', 'chakavian'),
    'BORŠA Borša borša',
  );
});

test('isti jezik daje identitet', () => {
  const text = 'Ovo ostaje isto.';
  assert.equal(translator.translate(text, 'standard', 'standard'), text);
  assert.equal(translator.translate(text, 'chakavian', 'chakavian'), text);
  assert.equal(translator.translate(text, 'dalmatian', 'dalmatian'), text);
});

test('inspect vraća broj promijenjenih tokena i segmente', () => {
  const result = translator.inspect('Stavio je torbu na stol.', 'standard', 'chakavian');
  assert.equal(result.text, 'Stavil je boršu na tavolu.');
  assert.equal(result.changed, 3);
  assert.ok(result.matched >= 3);
  assert.equal(result.segments.map((segment) => segment.text).join(''), result.text);
  assert.equal(result.segments.filter((segment) => segment.changed).length, 3);
});

test('preserveCase pokriva sva slova, početno i malo', () => {
  assert.equal(preserveCase('TORBA', 'borša'), 'BORŠA');
  assert.equal(preserveCase('Torba', 'borša'), 'Borša');
  assert.equal(preserveCase('torba', 'borša'), 'borša');
});

test('šetati koristi rječnički par špašižat', () => {
  assert.equal(translator.translate('šetati', 'standard', 'chakavian'), 'špašižat');
});

test('kratke funkcijske riječi ne ulaze u imeničke paradigme', () => {
  assert.equal(translator.translate('do kuće', 'standard', 'chakavian'), 'do kuće');
});

test('pridjev se slaže s rodom prijevoda imenice', () => {
  assert.equal(
    translator.translate('Na velikom stolu.', 'standard', 'chakavian'),
    'Na veloj tavoli.',
  );
  assert.equal(translator.translate('malu uvalu', 'standard', 'chakavian'), 'miću uvalu');
});

test('cijeli korisnikov primjer čuva prijedlog i prevodi oblike', () => {
  assert.equal(
    translator.translate(
      'Roko je stavio torbu na stol, popio piće, stavio dvije boce vode na šank i prošetao se do kuće.',
      'standard',
      'chakavian',
    ),
    'Roko je stavil boršu na tavolu, popil piće, stavil dve boce vode na šank i špašižal se do kuće.',
  );
});

test('u opisu posude navedene tekućine ostaju netaknute', () => {
  assert.equal(translator.translate('čašu vina i ulja', 'standard', 'chakavian'), 'žmuj vina i ulja');
});

test('sinonimi ne stvaraju lažne imeničke oblike', () => {
  const output = translator.translate('s punom vrećicom', 'standard', 'chakavian');
  assert.ok(!output.includes('čudom'));
});

test('nepoznata riječ se ne krati na temelju završetka', () => {
  assert.equal(translator.translate('siti', 'standard', 'dalmatian'), 'siti');
  assert.equal(translator.translate('Amsterdam Indonezija radio.', 'standard', 'chakavian'), 'Amsterdam Indonezija radio.');
  assert.equal(translator.translate('Amsterdam Indonezija radio.', 'standard', 'dalmatian'), 'Amsterdam Indonezija radio.');
});

test('prijevod u dalmatinsku ikavicu traži točne parove', () => {
  assert.equal(translator.translate('Lijepo vrijeme i dvije riječi.', 'standard', 'dalmatian'), 'Lipo vrime i dvi riči.');
  assert.equal(translator.translate('Vidio sam djecu na tržnici.', 'standard', 'dalmatian'), 'Vidija san dicu na pazaru.');
  assert.equal(translator.translate('Popio sam mlijeko i otišao.', 'standard', 'dalmatian'), 'Popija san mliko i otiša.');
  assert.equal(translator.translate('Lipo vrime.', 'dalmatian', 'standard'), 'Lijepo vrijeme.');
});

test('čakavski i dalmatinski prevode se preko standardnog uz očuvanu interpunkciju', () => {
  const text = 'Ča je lipo!';
  const output = translator.translate(text, 'chakavian', 'dalmatian');
  assert.equal([...output].filter((char) => /\p{P}/u.test(char)).join(''), '!');
  assert.ok(output.length > 0);
});

test('segmenti pokrivaju izlaz, a razdjelnici nisu označeni', () => {
  const result = translator.inspect('TORBA, torba!  ', 'standard', 'chakavian');
  assert.equal(result.segments.map((segment) => segment.text).join(''), result.text);
  assert.equal(result.changed, 2);
  assert.equal(result.segments.filter((segment) => segment.changed).length, 2);
  assert.ok(result.segments.filter((segment) => /[^\p{L}\s]/u.test(segment.text)).every((segment) => !segment.changed));
  assert.ok(result.segments.some((segment) => segment.text.includes(',') && !segment.changed));
  assert.ok(result.segments.some((segment) => segment.text.includes('!') && !segment.changed));
});

test('rječnik se može pregledavati za tri jezika', () => {
  assert.ok(translator.getLexicon('chakavian').some((entry) => entry.source === 'torba' && entry.target === 'borša'));
  assert.ok(translator.getLexicon('dalmatian').some((entry) => entry.source === 'riječ' && entry.target === 'rič'));
  assert.ok(translator.getLexicon('standard').some((entry) => entry.profile === 'Čakavski (Kvarner)'));
  assert.ok(translator.getLexicon('standard').some((entry) => entry.profile === 'Splitski'));
});

test('standalone particle se prevodi samo kao zaseban iskaz', () => {
  assert.equal(translator.translate('da', 'standard', 'chakavian'), 'ši');
  assert.equal(translator.translate('Da!', 'standard', 'chakavian'), 'Ši!');
  const sentence = translator.translate('Mislim da dolazi.', 'standard', 'chakavian');
  assert.equal([...sentence.matchAll(/\p{L}+/gu)].map((match) => match[0])[1], 'da');
  assert.equal(translator.translate('ši', 'chakavian', 'standard'), 'da');
  assert.equal(translator.translate('reka ši', 'chakavian', 'standard'), 'reka ši');
});

test('dvosmislen izbor ostaje stabilan za sesiju i mijenja se početnim nasumičnim izborom', () => {
  const choices = [
    { dialect: 'prvi', standard: 'test', note: '', type: '', origin: 'original' },
    { dialect: 'drugi', standard: 'test', note: '', type: '', origin: 'original' },
  ];
  const first = createTranslator({ chakavian: choices, dalmatian: [], random: () => 0 });
  const last = createTranslator({ chakavian: choices, dalmatian: [], random: () => 0.999 });
  assert.equal(first.translate('test', 'standard', 'chakavian'), 'prvi');
  assert.equal(first.translate('test', 'standard', 'chakavian'), 'prvi');
  assert.equal(last.translate('test', 'standard', 'chakavian'), 'drugi');
  assert.equal(last.translate('test', 'standard', 'chakavian'), 'drugi');
});

test('kurirani padeži čuvaju odvojeni dativ i lokativ te rod imenice i zamjenice', () => {
  const cases = [
    ['Bez velikog stola.', 'Bez vele tavole.'],
    ['Na velikom stolu.', 'Na veloj tavoli.'],
    ['Na najljepšim stolovima.', 'Na najlepših tavolah.'],
    ['O ovoj knjizi.', 'O oven libri.'],
    ['Vidim staroga susjeda.', 'Vidin staroga suseda.'],
    ['O riječima.', 'O besedah.'],
  ];
  for (const [standard, chak] of cases) {
    assert.equal(translator.translate(standard, 'standard', 'chakavian'), chak);
    assert.equal(translator.translate(chak, 'chakavian', 'standard'), standard);
  }
  assert.equal(translator.translate('Djetetu priča.', 'standard', 'chakavian').split(' ')[0], 'Ditetu');
  assert.match(translator.translate('O djetetu.', 'standard', 'chakavian'), /\bditeti\b/u);
});

test('obrađuje prezent, perfekt, imperativ, povratni glagol i homonimne oblike', () => {
  const cases = [
    ['Stavio sam veliku knjigu na ovaj stol.', 'Stavil san veli libar na ovu tavolu.'],
    ['Razljutite se!', 'Razjadite se!'],
    ['Ona se razljutila.', 'Ona se razjadila.'],
    ['Prošetao sam se.', 'Špašižal san se.'],
    ['Radi! Radite!', 'Delaj! Delajte!'],
    ['Idem s mladim čovjekom.', 'Gren s mladin čovikon.'],
    ['Radio sam.', 'Delal san.'],
    ['Na radio.', 'Na radio.'],
  ];
  for (const [standard, chak] of cases) {
    assert.equal(translator.translate(standard, 'standard', 'chakavian'), chak);
    assert.equal(translator.translate(chak, 'chakavian', 'standard'), standard);
  }
  assert.equal(translator.translate('San.', 'chakavian', 'standard'), 'San.');
});

test('alternative su stabilne, odabir kruži i neće se nuditi duplikati', () => {
  const testTranslator = createTranslator({
    profiles: {
      fixture: { label: 'Test', entries: [
        { standard: 'prvi izbor', dialect: 'jedan' },
        { standard: 'prvi izbor', dialect: 'neki drugi' },
        { standard: 'prvi izbor', dialect: 'NEKI DRUGI' },
        { standard: 'zadnji', dialect: 'posljednji' },
      ] },
    },
  });
  const primary = testTranslator.inspect('Prvi izbor?', 'standard', 'fixture');
  assert.equal(primary.text, 'Jedan?');
  assert.equal(primary.hasAlternatives, true);
  assert.equal(testTranslator.translate('Prvi izbor?', 'standard', 'fixture', { alternativeOffset: 1 }), 'Neki drugi?');
  assert.equal(testTranslator.translate('Prvi izbor?', 'standard', 'fixture', { alternativeOffset: 2 }), 'Jedan?');
  assert.equal(testTranslator.inspect('Zadnji', 'standard', 'fixture').hasAlternatives, false);
  assert.equal(testTranslator.inspect('Prvi izbOR?', 'standard', 'standard').hasAlternatives, false);
});

test('fraza s promjenom broja riječi zadržava razmake izvan fraze kroz oba smjera i pivot', () => {
  const testTranslator = createTranslator({
    profiles: {
      first: { entries: [{ standard: 'pisat ću', dialect: 'pisaću' }] },
      second: { entries: [{ standard: 'pisat ću', dialect: 'ja ću pisati' }] },
    },
  });
  const contracted = testTranslator.inspect('Sutra,  pisat \t ću!  ', 'standard', 'first');
  assert.equal(contracted.text, 'Sutra,  pisaću!  ');
  assert.equal(contracted.changed, 2);
  assert.equal(testTranslator.translate('PISAĆU!', 'first', 'standard'), 'PISAT ĆU!');
  assert.equal(testTranslator.translate('pisat\nću?', 'standard', 'first'), 'pisat\nću?');

  const pivot = testTranslator.inspect('Sutra  pisaću!', 'first', 'second');
  assert.equal(pivot.text, 'Sutra  ja ću pisati!');
  assert.equal(pivot.changed, 1);
  assert.equal(pivot.segments.map((segment) => segment.text).join(''), pivot.text);
  assert.deepEqual(pivot.segments.filter((segment) => segment.changed).map(({ text }) => text), ['ja', 'ću', 'pisati']);
  assert.ok(pivot.segments.some(({ text, changed }) => text === 'Sutra' && !changed));
});

test('dopunjene svakodnevne paradigme rade kroz više surečenica', () => {
  const cases = [
    ['Došao sam i donio novu knjigu.', 'Prišal san i prnesal novi libar.'],
    ['Prije posla sam otvorio prozor.', 'Prej posla san otprl barkun.'],
    ['S bijelom torbom i mokrim ručnicima.', 'S belon boršon i mokrimi šugamani.'],
    ['Može raditi.', 'More delat.'],
    ['U prozoru.', 'Va barkuni.'],
    ['U PROZORU.', 'VA BARKUNI.'],
    ['Ona se smijala.', 'Ona se smejala.'],
  ];
  for (const [standard, chak] of cases) {
    assert.equal(translator.translate(standard, 'standard', 'chakavian'), chak);
    assert.equal(translator.translate(chak, 'chakavian', 'standard'), standard);
  }
  assert.equal(translator.translate('More.', 'chakavian', 'standard'), 'More.');
  assert.equal(translator.translate('Ona se razjadila.', 'standard', 'chakavian'), 'Ona se razjadila.');
  assert.equal(translator.translate('Razjaditi se.', 'standard', 'chakavian'), 'Razjaditi se.');
});

test('brojevi od dva do četiri tvore skupinu s pridjevom i imenicom promijenjena roda', () => {
  const cases = [
    ['Kupi dvije velike knjige i tri bijela ručnika.', 'Kupi dva vela libra i tri bela šugamana.'],
    ['Podignuli smo dva velika stola.', 'Podignuli smo dve vele tavole.'],
    ['Tri dana sam kod kuće.', 'Tri dni sam kod kuće.'],
    ['Kupi dvije  velike\tknjige.', 'Kupi dva  vela\tlibra.'],
  ];
  for (const [standard, chak] of cases) {
    assert.equal(translator.translate(standard, 'standard', 'chakavian'), chak);
    assert.equal(translator.translate(chak, 'chakavian', 'standard'), standard);
  }
});

test('rod se prenosi na posvojni i odnosni oblik te na predikatni pridjev', () => {
  const cases = [
    ['Moja lijepa knjiga je kraj starog stola.', 'Moj lepi libar je kraj stare tavole.'],
    ['Mislim da je moj stari stol tamo.', 'Mislim da je moja stara tavola tamo.'],
    ['Kome si dao knjigu koju si kupio?', 'Kemu si dal libar ki si kupil?'],
    ['Knjiga je otvorena.', 'Libar je otprt.'],
    ['Knjige su otvorene.', 'Libri su otprti.'],
    ['U novom tjednu.', 'Va novoj šetemani.'],
  ];
  for (const [standard, chak] of cases) {
    assert.equal(translator.translate(standard, 'standard', 'chakavian'), chak);
    assert.equal(translator.translate(chak, 'chakavian', 'standard'), standard);
  }
});

test('homonimi se razrješavaju poduprtim kontekstom, uz očuvane klitike i futur', () => {
  const cases = [
    ['Sam je došao. Došao je sam. Sam sam išao.', 'Sam je prišal. Prišal je sam. Sam san šal.'],
    ['Radio je radio cijeli dan.', 'Radio je delal celi dan.'],
    ['Vidjet ću te sutra u Zagrebu.', 'Videt ću te jutra va Zagrebu.'],
    ['Vidjet ću te i poslati knjigu.', 'Videt ću te i poslat libar.'],
    ['Kupio sam novi ključ.', 'Kupil san novi kjuč.'],
    ['Pjevala je dok je spavao.', 'Kantala je dok je spal.'],
    ['Nov dan. Dam ti svoju knjigu.', 'Nov dan. Dan ti svoj libar.'],
  ];
  for (const [standard, chak] of cases) {
    assert.equal(translator.translate(standard, 'standard', 'chakavian'), chak);
    assert.equal(translator.translate(chak, 'chakavian', 'standard'), standard);
  }
});
