import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createTranslator } from '../js/translator.js';

function readData(name) {
  return JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
}

const dalmatian = readData('dalmatian');
const grammar = readData('dalmatian-grammar');
const translator = createTranslator({ dalmatian, grammar: { dalmatian: grammar } });

const roundTrips = [
  ['Radio je radio.', 'Radio je radija.'],
  ['Radio je nov.', 'Radio je nov.'],
  ['Radio je prenosio vijesti.', 'Radio je prenosio vijesti.'],
  ['Ovo je radio.', 'Ovo je radio.'],
  ['Je li mogao pomoći?', 'Je li moga pomoć?'],
  ['Mogao sam pomoći.', 'Moga san pomoć.'],
  ['U ruci nosim ručnik.', 'U ruki nosin šugaman.'],
  ['Prilazi moru.', 'Prilazi moru.'],
  ['More je mirno.', 'More je kalmo.'],
  ['Može napisati pismo.', 'More napisat pismo.'],
  ['Ja sam radio cijeli dan.', 'Ja san radija cili dan.'],
  ['Mario radi s mojim prijateljem.', 'Mario radi s mojin prijatejen.'],
  ['Prozori su zatvoreni.', 'Ponistre su zatvorene.'],
  ['Njegov prozor je otvoren.', 'Njegova ponistra je otvorena.'],
  ['S novim ručnikom i hladnom vodom.', 'S novin šugamanon i ladnon vodon.'],
  ['Dva lijepa prozora.', 'Dvi lipe ponistre.'],
  ['U ponedjeljak trebam ostati kod kuće.', 'U ponedjeljak triban ostat kod kuće.'],
  ['Volim ići kući.', 'Volin ić kući.'],
  ['Tražim ocat.', 'Išćen kvasinu.'],
  ['S našom susjedom idem na tržnicu.', 'S našon susidon gren na pazar.'],
  ['Luka je došao brodom.', 'Luka je doša brodom.'],
  ['Idem u luku.', 'Gren u porat.'],
  ['Trebate skuhati grah.', 'Tribate skuvat fažol.'],
  ['Tražio je pomoć.', 'Iska je pomoć.'],
  ['Jutros sam otvorio prozor.', 'Jutros san otvorija ponistru.'],
  ['Otvorili smo lijep prozor.', 'Otvorili smo lipu ponistru.'],
  ['Oprala sam prozor.', 'Oprala san ponistru.'],
  ['Gledam prozor.', 'Gledan ponistru.'],
  ['Oni dođu u kuhinju.', 'Oni dojdu u kužinu.'],
  ['Gdje ideš?', 'Di greš?'],
  ['Lijep prozor, lijepa rajčica.', 'Lipa ponistra, lip pomidor.'],
  ['S lijepim ručnikom i lijepim prozorom.', 'S lipin šugamanon i lipon ponistron.'],
  ['Mali stolac u kuhinji.', 'Mala katriga u kužini.'],
  ['Vidim lijepog magarca.', 'Vidin lipoga tovara.'],
  ['Ručnike perem u kuhinji.', 'Šugamane peren u kužini.'],
  ['Stavila sam ručnik kraj prozora.', 'Stavila san šugaman kraj ponistre.'],
  ['Popio sam mlijeko i otišao.', 'Popija san mliko i otiša.'],
  ['Samo se uvrijedio, a onda se zbunila.', 'Samo se ofendija, a onda se skonšumala.'],
  ['Dijete i djeca, o djetetu i djeci.', 'Dite i dica, o ditetu i dici.'],
  ['Kreni prema prozoru.', 'Kreni prama ponistri.'],
  ['U starom govoru.', 'U staron govoru.'],
  ['Kupiti dvije rajčice.', 'Kupit dva pomidora.'],
  ['Uzmi ručnik i donesi ga.', 'Vazmi šugaman i donesi ga.'],
];

for (const [standard, split] of roundTrips) {
  test(`splitski u oba smjera: ${split}`, () => {
    assert.equal(translator.translate(standard, 'standard', 'dalmatian'), split);
    assert.equal(translator.translate(split, 'dalmatian', 'standard'), standard);
  });
}

test('splitski i hrvatski čuvaju sad neprepoznate oblike i razlikuju san od pomoćnoga glagola', () => {
  const unknown = 'Siti radio i sjever. Možda kvarcni speleolog.';
  assert.equal(translator.translate(unknown, 'standard', 'dalmatian'), unknown);
  assert.equal(translator.translate('Čudan san.', 'dalmatian', 'standard'), 'Čudan san.');
  assert.equal(translator.translate('Ja sam.', 'standard', 'dalmatian'), 'Ja san.');
  assert.equal(translator.translate('Ja san.', 'dalmatian', 'standard'), 'Ja sam.');
});

test('tradicionalno ča ima prednost, a potvrđena inačica šta može se odabrati', () => {
  const first = translator.inspect('Što je u kuhinji?', 'standard', 'dalmatian');
  assert.equal(first.text, 'Ča je u kužini?');
  assert.equal(first.hasAlternatives, true);
  assert.equal(
    translator.inspect('Što je u kuhinji?', 'standard', 'dalmatian', { alternativeOffset: 1 }).text,
    'Šta je u kužini?',
  );
});

test('splitski rječnik čuva lokalne nazive bez umjetnoga prijevodnog para', () => {
  const lexicon = translator.getLexicon('dalmatian');
  assert.ok(lexicon.some((row) => row.target === 'pašticada' && !row.source && row.note));
  assert.equal(translator.translate('Skroz nova pašticada.', 'dalmatian', 'standard'), 'Skroz nova pašticada.');
});

test('svaki splitski obrazac navodi izvor i ima standardni i mjesni oblik', () => {
  const forms = /^\p{L}+(?: \p{L}+)?$/u;
  const keys = new Set();
  for (const row of grammar) {
    const key = `${row.type}:${row.standard.lemma}:${row.dialect.lemma}`;
    assert.ok(!keys.has(key), key);
    keys.add(key);
    assert.ok(row.source.trim(), key);
    for (const side of [row.standard, row.dialect]) {
      assert.match(side.lemma, forms, key);
      for (const value of Object.values(side.forms ?? {}).flat()) assert.match(value, forms, key);
    }
  }
});

test('kazalo izvora prati sve splitske parove', () => {
  const sources = readFileSync(new URL('../docs/dalmatian-sources.tsv', import.meta.url), 'utf8');
  const records = sources.trimEnd().split(/\r?\n/u).slice(1);
  assert.deepEqual(records.map((record) => record.split('\t').slice(0, 2)),
    dalmatian.map((row) => [row.dialect, row.standard]));
  assert.ok(records.every((record) => /\t(?:GJ21|GT21|G23|G14|G15|T00|M17|D08|M0|A|G13|TP15|A18|B21|VB23|R25|TR08|DP19|P04)$/u.test(record)));
});
