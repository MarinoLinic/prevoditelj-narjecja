import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { transliterate } from '../js/alphabets.js';
import { loadProfileData } from '../js/profile-data.js';
import { LANGUAGES } from '../js/profiles.js';
import { createTranslator, preserveCase } from '../js/translator.js';

const readJson = async (id) => JSON.parse(await readFile(new URL(`../data/${id}.json`, import.meta.url), 'utf8'));
const profiles = await loadProfileData(readJson);
const samples = await readJson('samples');
const translator = createTranslator({ profiles, random: () => 0 });
const punctuation = (text) => [...text].filter((char) => /\p{P}/u.test(char)).join('');

function assertRoundTrip(id, standard, dialect) {
  assert.equal(translator.translate(standard, 'standard', id), dialect, `${id}: ${standard}`);
  assert.equal(translator.translate(dialect, id, 'standard'), standard, `${id}: ${dialect}`);
}

const DIALECT_ROUND_TRIPS = {
  chakavian: [
    ['Što je na stolu?', 'Ča je na tavoli?'],
    ['Što,  gdje?\nTorba!', 'Ča,  kade?\nBorša!'],
    ['Stavio je torbu na stol.', 'Stavil je boršu na tavolu.'],
    ['Stavim torbu na stol.', 'Stavin boršu na tavolu.'],
    ['Popio je piće i prošetao se.', 'Popil je piće i špašižal se.'],
    ['Roko je stavio torbu na stol, popio piće, stavio dvije boce vode na šank i prošetao se do kuće.',
      'Roko je stavil boršu na tavolu, popil piće, stavil dve boce vode na šank i špašižal se do kuće.'],
    ['Bez velikog stola.', 'Bez vele tavole.'],
    ['Na velikom stolu.', 'Na veloj tavoli.'],
    ['Na najljepšim stolovima.', 'Na najlepših tavolah.'],
    ['O ovoj knjizi.', 'O oven libri.'],
    ['Vidim staroga susjeda.', 'Vidin staroga suseda.'],
    ['O riječima.', 'O besedah.'],
    ['Stavio sam veliku knjigu na ovaj stol.', 'Stavil san veli libar na ovu tavolu.'],
    ['Razljutite se! Ona se razljutila.', 'Razjadite se! Ona se razjadila.'],
    ['Radi! Radite! Idem s mladim čovjekom.', 'Delaj! Delajte! Gren s mladin čovikon.'],
    ['Došao sam i donio novu knjigu.', 'Prišal san i prnesal novi libar.'],
    ['Prije posla sam otvorio prozor.', 'Prej posla san otprl barkun.'],
    ['S bijelom torbom i mokrim ručnicima.', 'S belon boršon i mokrimi šugamani.'],
    ['U prozoru. Ona se smijala.', 'Va barkuni. Ona se smejala.'],
    ['U PROZORU.', 'VA BARKUNI.'],
    ['Kupi dvije velike knjige i tri bijela ručnika.', 'Kupi dva vela libra i tri bela šugamana.'],
    ['Podignuli smo dva velika stola.', 'Podignuli smo dve vele tavole.'],
    ['Kupi dvije  velike\tknjige.', 'Kupi dva  vela\tlibra.'],
    ['Moja lijepa knjiga je kraj starog stola.', 'Moj lepi libar je kraj stare tavole.'],
    ['Mislim da je moj stari stol tamo.', 'Mislim da je moja stara tavola tamo.'],
    ['Kome si dao knjigu koju si kupio?', 'Kemu si dal libar ki si kupil?'],
    ['Knjiga je otvorena. Knjige su otvorene.', 'Libar je otprt. Libri su otprti.'],
    ['Stol koji je u kući je velik.', 'Tavola ka je va kući je vela.'],
    ['Četvrtak je. Čovjek je pio pivo.', 'Četrtak je. Čovik je pil biru.'],
    ['Nisam našla knjigu. Idem u dućan.', 'Nesan našla libar. Gren va butigu.'],
    ['Sam je došao. Došao je sam. Sam sam išao.', 'Sam je prišal. Prišal je sam. Sam san šal.'],
    ['Radio je radio cijeli dan.', 'Radio je delal celi dan.'],
    ['Vidjet ću te sutra u Zagrebu.', 'Videt ću te jutra va Zagrebu.'],
    ['Vidjet ću te i poslati knjigu.', 'Videt ću te i poslat libar.'],
    ['Kupio sam novi ključ. Pjevala je dok je spavao.', 'Kupil san novi kjuč. Kantala je dok je spal.'],
    ['Nov dan. Dam ti svoju knjigu.', 'Nov dan. Dan ti svoj libar.'],
    ['svu noć', 'su noć'],
    ['mjesec dana', 'mesec dan'],
    ['uliti u opletenu bocu', 'let va bocun'],
    ['gotovo je', 'finjeno je'],
    ['bijelo vino', 'belo vino'],
  ],
  dalmatian: [
    ['Radio je radio. Radio je nov. Ovo je radio.', 'Radio je radija. Radio je nov. Ovo je radio.'],
    ['Je li mogao pomoći? Mogao sam pomoći.', 'Je li moga pomoć? Moga san pomoć.'],
    ['More je mirno. Može napisati pismo.', 'More je kalmo. More napisat pismo.'],
    ['S novim ručnikom i hladnom vodom.', 'S novin šugamanon i ladnon vodon.'],
    ['Dva lijepa prozora. Vidim jedan mali prozor.', 'Dvi lipe ponistre. Vidin jednu malu ponistru.'],
    ['Prozor je bio otvoren. Dva prozora su bila otvorena.', 'Ponistra je bila otvorena. Dvi ponistre su bile otvorene.'],
    ['U ponedjeljak trebam ostati kod kuće. Volim ići kući.', 'U ponedjeljak triban ostat kod kuće. Volin ić kući.'],
    ['S našom susjedom idem na tržnicu. Idem u luku.', 'S našon susidon gren na pazar. Gren u porat.'],
    ['Oni dođu u kuhinju. Gdje ideš? Uzmi ručnik i donesi ga.', 'Oni dojdu u kužinu. Di greš? Vazmi šugaman i donesi ga.'],
    ['Vidim lijepog magarca. Dijete i djeca, o djetetu i djeci.', 'Vidin lipoga tovara. Dite i dica, o ditetu i dici.'],
    ['Popio sam mlijeko i otišao. Kupiti dvije rajčice.', 'Popija san mliko i otiša. Kupit dva pomidora.'],
    ['Ona pjeva. Čaša piva. Peć je vruća. Trebam peći kruh.', 'Ona piva. Čaša pive. Peć je vruća. Triban peć kruv.'],
    ['Ona je pila pivo. One su pile pivo.', 'Ona je pila pivu. One su pile pivu.'],
    ['Nisam našla knjigu. On je čitao knjigu. Ona čita knjigu.', 'Nisan našla libar. On je čita libar. Ona čita libar.'],
    ['Lijepo vrijeme i dvije riječi.', 'Lipo vrime i dvi riči.'],
  ],
  zadar: [
    ['Gdje si bio? Vidio sam lijepo mjesto.', 'Di si bija? Vidija san lipo misto.'],
    ['Što si radio? U srijedu sam išao na tržnicu.', 'Što si radija? U sridu san iša na pijacu.'],
    ['Vidim bijelu stolicu u kuhinji. Stavio sam ručnik kraj prozora.', 'Vidin bilu katrigu u kužini. Stavija san šugaman kraj ponistre.'],
    ['Hoćeš li doći? Sutra ću pjevati.', 'Oćeš li doći? Sutra ću pivati.'],
    ['Jučer smo skuhali ručak, a djeca su sjedila na stolici.', 'Jučer smo skuvali ručak, a dica su sidila na katrigi.'],
    ['Dva nova prozora. Vidim brodove.', 'Dvi nove ponistre. Vidin brodi.'],
    ['Pogriješio sam, zato nisam odgovorio.', 'Pogrišija san, zato nisan odgovorija.'],
    ['Pčele i ptice. Pčelom i pticom.', 'Čele i tice. Čelon i ticon.'],
    ['Jedan novi prozor. Prozor je bio otvoren. Prozor je bijel.', 'Jedna nova ponistra. Ponistra je bila otvorena. Ponistra je bila.'],
    ['Dva prozora su bila otvorena. Kupili smo lijepu rajčicu i dvije velike rajčice.',
      'Dvi ponistre su bile otvorene. Kupili smo lipi pomidor i dva velika pomidora.'],
  ],
  kajkavian: [
    ['Što radiš? Gdje je pas? Djed je vidio lijep cvijet u ruci.', 'Kaj delaš? Gde je pes? Deda je videl lep cvet v ruki.'],
    ['Ona će doći. On će ići sutra ujutro. Idem na veliku tržnicu.', 'Ona bu došla. On bu išel sutra vujtro. Idem na velik plac.'],
    ['Ona će ti donijeti vodu. Oni će vidjeti more.', 'Ona bu ti donesla vodu. Oni buju vidli more.'],
    ['Kad budeš došla,  doći ću. Kad ćeš doći kući?', 'Kad buš došla,  došel bum. Kad buš došel kući?'],
    ['Hoćeš li skuhati? Oni neće raditi.', 'Buš li skuhal? Oni ne buju delali.'],
    ['Bavit ću se glazbom. Ona će se baviti glazbom. Čime ćeš se baviti?',
      'Bavil bum se glazbom. Ona bu se bavila glazbom. Čime buš se bavil?'],
    ['Ona će pisati. Hoćemo li skuhati? Ti si bio doma.', 'Ona bu pisala. Bumo li skuhali? Ti si bil doma.'],
  ],
  medjimurje: [
    ['Gdje si bio jučer? Sutra ću doći kući.', 'De si bil fčera? Zutra bom došel dimo.'],
    ['Što si radio jučer? Dođi sa mnom u kuću.', 'Kaj si delal fčera? Dojdi z menom f hižo.'],
    ['Bijela kuća, u bijeloj kući, s bijelom kućom. Na stolu je bio ručak.',
      'Bela hiža, v beli hiži, z belom hižom. Na stolo je bil obed.'],
    ['Ja sam bio u kući. Sam je došao. More. Može raditi.', 'Jo sem bil f hiži. Sam je došel. Morje. More delati.'],
    ['Ona će ti donijeti vodu. Oni će vidjeti more.', 'Ona bo ti donesla vodo. Oni bodo videli morje.'],
    ['Kad budeš došla,  doći ću. Kad ćeš doći kući?', 'Kad boš došla,  došel bom. Kad boš došel dimo?'],
    ['Hoćeš li kuhati? Oni neće raditi.', 'Boš li kuhal? Oni ne bodo delali.'],
    ['Ide spavati. Mora spavati. Išli smo kositi žito.', 'Ide spat. Mora spati. Išli smo kosit žito.'],
    ['Dva velika šešira i dvije bijele kuće.', 'Dvo veljki škrloki i dve bele hiže.'],
    ['Vidio sam dvije dobre djevojke i dva dobra prijatelja. Obje dobre djevojke. Oba dobra prijatelja.',
      'Videl sem dve dobre puce i dvo dobri prijatelji. Obedve dobre puce. Obedvo dobri prijatelji.'],
  ],
  serbian: [
    ['Dijete je pjevalo i pilo mlijeko. Za velikim stolom pijemo dvije boce vode.',
      'Dete je pevalo i pilo mleko. Za velikim stolom pijemo dve flaše vode.'],
    ['Čitat ću vijesti,  a ti ćeš pisati bilješke. Doći ću.', 'Čitaću vesti,  a ti ćeš pisati beleške. Doći ću.'],
    ['Zvat ću susjeda. Jest ćemo. Past će. Doći ću.', 'Zvaću komšiju. Ješćemo. Pašće. Doći ću.'],
    ['Ako budeš gladan,  jest ćeš. Ona će jesti.', 'Ako budeš gladan,  ješćeš. Ona će jesti.'],
    ['Promijenio sam mišljenje nakon što sam provjerio cijene.', 'Promenio sam mišljenje nakon što sam proverio cene.'],
    ['Lijepe djevojke i cvijeće.', 'Lepe devojke i cveće.'],
    ['Sjedam na mali stolac. Sjedim na malome stolcu.', 'Sedam na malu stolicu. Sedim na maloj stolici.'],
    ['Stolac koji je u kući je velik. Onaj stolac koji je kupio je velik.',
      'Stolica koja je u kući je velika. Ona stolica koju je kupio je velika.'],
    ['Kupila sam jedan mali stolac. Dva mala stolca su bila velika.',
      'Kupila sam jednu malu stolicu. Dve male stolice su bile velike.'],
  ],
};

test('jezgra prevoditelja čuva veličinu slova, identitet, segmente i razmake', () => {
  assert.equal(preserveCase('TORBA', 'borša'), 'BORŠA');
  assert.equal(preserveCase('Torba', 'borša'), 'Borša');
  assert.equal(preserveCase('torba', 'borša'), 'borša');
  assert.equal(translator.translate('TORBA Torba torba', 'standard', 'chakavian'), 'BORŠA Borša borša');

  for (const id of ['standard', 'chakavian', 'dalmatian']) {
    assert.equal(translator.translate('Ovo ostaje isto.', id, id), 'Ovo ostaje isto.');
  }

  const inspected = translator.inspect('Stavio je torbu na stol.', 'standard', 'chakavian');
  assert.equal(inspected.text, 'Stavil je boršu na tavolu.');
  assert.equal(inspected.changed, 3);
  assert.ok(inspected.matched >= 3);
  assert.equal(inspected.segments.map((segment) => segment.text).join(''), inspected.text);
  assert.equal(inspected.segments.filter((segment) => segment.changed).length, 3);

  const tokens = translator.inspect('TORBA, torba!  ', 'standard', 'chakavian');
  assert.equal(tokens.segments.map((segment) => segment.text).join(''), tokens.text);
  assert.equal(tokens.changed, 2);
  assert.ok(tokens.segments.filter((segment) => /[^\p{L}\s]/u.test(segment.text)).every((segment) => !segment.changed));

  const custom = createTranslator({
    profiles: {
      first: { entries: [{ standard: 'pisat ću', dialect: 'pisaću' }] },
      second: { entries: [{ standard: 'pisat ću', dialect: 'ja ću pisati' }] },
    },
  });
  const contracted = custom.inspect('Sutra,  pisat \t ću!  ', 'standard', 'first');
  assert.equal(contracted.text, 'Sutra,  pisaću!  ');
  assert.equal(contracted.changed, 2);
  assert.equal(custom.translate('PISAĆU!', 'first', 'standard'), 'PISAT ĆU!');
  assert.equal(custom.translate('pisat\nću?', 'standard', 'first'), 'pisat\nću?');

  const pivot = custom.inspect('Sutra  pisaću!', 'first', 'second');
  assert.equal(pivot.text, 'Sutra  ja ću pisati!');
  assert.equal(pivot.changed, 1);
  assert.deepEqual(pivot.segments.filter((segment) => segment.changed).map(({ text }) => text), ['ja', 'ću', 'pisati']);
  assert.equal(translator.translate('Sutra ću\nradi!', 'standard', 'medjimurje'), 'Zutra ću\ndelaj!');
});

test('rječnici, nepoznate riječi, čestice i višestruke inačice rade dosljedno', () => {
  assert.ok(translator.getLexicon('chakavian').some((entry) => entry.source === 'torba' && entry.target === 'borša'));
  assert.ok(translator.getLexicon('dalmatian').some((entry) => entry.source === 'riječ' && entry.target === 'rič'));
  assert.ok(translator.getLexicon('zadar').some((entry) => entry.source === 'tržnica' && entry.target === 'pijaca'));
  assert.ok(translator.getLexicon('standard').some((entry) => entry.profile === 'Čakavski (Kvarner)'));
  assert.ok(translator.getLexicon('standard').some((entry) => entry.profile === 'Splitski'));
  assert.ok(translator.getLexicon('dalmatian').some((row) => row.target === 'pašticada' && !row.source && row.note));
  for (const [dialect, meaning] of [['mora', 'Šijavica'], ['te', 'Čaj'], ['bilo', 'bijelo'], ['kola', 'Ljepilo']]) {
    const row = translator.getLexicon('chakavian').find(({ target, source }) => target === dialect && !source);
    assert.ok(row && row.note.includes(meaning), dialect);
  }

  assert.equal(translator.translate('do kuće', 'standard', 'chakavian'), 'do kuće');
  assert.equal(translator.translate('čašu vina i ulja', 'standard', 'chakavian'), 'žmuj vina i ulja');
  assert.ok(!translator.translate('s punom vrećicom', 'standard', 'chakavian').includes('čudom'));
  assert.equal(translator.translate('Amsterdam Indonezija radio.', 'standard', 'chakavian'), 'Amsterdam Indonezija radio.');
  assert.equal(translator.translate('Siti radio i sjever. Možda kvarcni speleolog.', 'standard', 'dalmatian'),
    'Siti radio i sjever. Možda kvarcni speleolog.');

  assert.equal(translator.translate('da', 'standard', 'chakavian'), 'ši');
  assert.equal(translator.translate('Da!', 'standard', 'chakavian'), 'Ši!');
  assert.equal(translator.translate('Mislim da dolazi.', 'standard', 'chakavian').split(' ')[1], 'da');
  assert.equal(translator.translate('Da, gren va kuću.', 'chakavian', 'standard'), 'Da, idem u kuću.');
  assert.equal(translator.translate('reka ši', 'chakavian', 'standard'), 'reka ši');

  const choices = [
    { dialect: 'prvi', standard: 'test', note: '', type: '', origin: 'original' },
    { dialect: 'drugi', standard: 'test', note: '', type: '', origin: 'original' },
  ];
  assert.equal(createTranslator({ chakavian: choices, dalmatian: [], random: () => 0 }).translate('test', 'standard', 'chakavian'), 'prvi');
  assert.equal(createTranslator({ chakavian: choices, dalmatian: [], random: () => 0.999 }).translate('test', 'standard', 'chakavian'), 'drugi');

  const fixture = createTranslator({
    profiles: {
      fixture: {
        entries: [
          { standard: 'prvi izbor', dialect: 'jedan' },
          { standard: 'prvi izbor', dialect: 'neki drugi' },
          { standard: 'prvi izbor', dialect: 'NEKI DRUGI' },
          { standard: 'zadnji', dialect: 'posljednji' },
        ],
      },
    },
  });
  const primary = fixture.inspect('Prvi izbor?', 'standard', 'fixture');
  assert.equal(primary.text, 'Jedan?');
  assert.equal(primary.hasAlternatives, true);
  assert.equal(fixture.translate('Prvi izbor?', 'standard', 'fixture', { alternativeOffset: 1 }), 'Neki drugi?');
  assert.equal(fixture.translate('Prvi izbor?', 'standard', 'fixture', { alternativeOffset: 2 }), 'Jedan?');
  assert.equal(fixture.inspect('Zadnji', 'standard', 'fixture').hasAlternatives, false);
  assert.equal(fixture.inspect('Prvi izbOR?', 'standard', 'standard').hasAlternatives, false);

  for (const [id, input, first, second] of [
    ['dalmatian', 'Što je u kuhinji?', 'Ča je u kužini?', 'Šta je u kužini?'],
    ['kajkavian', 'Ništa!', 'Nikaj!', 'Niš!'],
    ['medjimurje', 'Sutra ću kupiti cvijet.', 'Zutra bom kupil cvet.', 'Zutra bom kupila cvet.'],
    ['chakavian', 'ispred', 'spred', 'spreda'],
    ['chakavian', 'otopljen', 'stopljin', 'stopjen'],
  ]) {
    const res = translator.inspect(input, 'standard', id);
    assert.equal(res.text, first);
    assert.equal(res.hasAlternatives, true);
    assert.equal(translator.translate(input, 'standard', id, { alternativeOffset: 1 }), second);
  }
  const zadarFirst = translator.inspect('Kilogram pomidora.', 'zadar', 'standard');
  const zadarSecond = translator.inspect('Kilogram pomidora.', 'zadar', 'standard', { alternativeOffset: 1 });
  assert.deepEqual(new Set([zadarFirst.text, zadarSecond.text]), new Set(['Kilogram rajčice.', 'Kilogram rajčica.']));
});

for (const [id, cases] of Object.entries(DIALECT_ROUND_TRIPS)) {
  test(`${id}: reprezentativni dvosmjerni prijevodi`, () => {
    for (const [standard, dialect] of cases) assertRoundTrip(id, standard, dialect);
  });
}

test('kontekstni homonimi, dativ/lokativ, padežna slaganja i ćirilični krug', () => {
  assert.equal(translator.translate('Djetetu priča.', 'standard', 'chakavian').split(' ')[0], 'Ditetu');
  assert.match(translator.translate('O djetetu.', 'standard', 'chakavian'), /\bditeti\b/u);
  for (const [text, expected] of [
    ['Kako je bilo?', 'Kako je bilo?'],
    ['Ona je trudna. Ona voli sina.', 'Ona je trudna. Ona voli sina.'],
    ['Drago mi je. Blago tebi.', 'Drago mi je. Blago tebi.'],
    ['Taj kaput. Kolo i kola. Pasa nema.', 'Taj kaput. Kolo i kola. Pasa nema.'],
    ['San.', 'San.'],
    ['More.', 'More.'],
  ]) assert.equal(translator.translate(text, 'chakavian', 'standard'), expected);
  assert.equal(translator.translate('Ona se razjadila.', 'standard', 'chakavian'), 'Ona se razjadila.');
  assert.equal(translator.translate('Razjaditi se.', 'standard', 'chakavian'), 'Razjaditi se.');
  assert.equal(translator.translate('Veće je gotovo. Čaj i kaput.', 'standard', 'chakavian'), 'Veće je gotovo. Čaj i kapot.');
  assert.equal(translator.translate('Vjetar, vrijeme, posuđe.', 'standard', 'chakavian'), 'Vetar, vrime, posuđe.');
  assert.equal(translator.translate('Dati, zašto, doći.', 'standard', 'chakavian'), 'Dat, zač, prit.');
  for (const [dialect, standard] of [
    ['kujin', 'bratić'], ['kujina', 'sestrična'], ['grm', 'hrast'], ['grmić', 'hrastić'],
    ['kušćer', 'gušter'], ['kušćerica', 'gušterica'], ['kamijon', 'kamion'], ['kamijoncin', 'kamiončić'],
    ['obedvat', 'ručati'], ['lanpa', 'svjetiljka'], ['lanpat', 'sijevati'],
  ]) {
    assert.equal(translator.translate(dialect, 'chakavian', 'standard'), standard);
    assert.equal(translator.inspect(dialect, 'chakavian', 'standard').hasAlternatives, false);
  }

  assert.equal(translator.translate('Čudan san.', 'dalmatian', 'standard'), 'Čudan san.');
  assert.equal(translator.translate('Ja sam.', 'standard', 'dalmatian'), 'Ja san.');
  assert.equal(translator.translate('Ja san.', 'dalmatian', 'standard'), 'Ja sam.');

  assert.equal(translator.translate('More je mirno. Sunce sija. Susjed ima kru. Baba pita.', 'zadar', 'standard'),
    'More je mirno. Sunce sija. Susjed ima kruh. Baba pita.');
  assert.equal(translator.translate('More raditi.', 'zadar', 'standard'), 'Može raditi.');
  assert.equal(translator.translate('Sam je doša.', 'zadar', 'standard'), 'Sam je došao.');
  assert.equal(translator.translate('To je sila. On piva. On je piva. Natoči čašu piva.', 'zadar', 'standard'),
    'To je sila. On pjeva. On je pjevao. Natoči čašu piva.');
  assert.equal(translator.translate('Moje dite pije mliko.', 'zadar', 'standard'), 'Moje dijete pije mlijeko.');
  assert.equal(translator.translate('Kilogram rajčica.', 'standard', 'zadar'), 'Kilogram pomidora.');

  assert.equal(translator.translate('Radovi u stanu i na placu.', 'kajkavian', 'standard'), 'Radovi u stanu i na tržnici.');
  assert.equal(translator.translate('Ne znam kad buš došla.', 'kajkavian', 'standard'), 'Ne znam kad ćeš doći.');
  assert.equal(translator.translate('More je lepo gledati. Ona ne more sedeti kraj mene.', 'kajkavian', 'standard'),
    'More je lijepo gledati. Ona ne može sjediti kraj mene.');

  assert.equal(translator.translate('U novom tjednu idem na tržnicu.', 'standard', 'serbian'), 'U novoj sedmici idem na pijacu.');
  assert.equal(translator.translate('U novoj sedmici idem na pijacu.', 'serbian', 'standard'), 'U novome tjednu idem na tržnicu.');
  assert.equal(translator.translate('Čeka ih sto ljudi kraj radnog stola.', 'serbian', 'standard'),
    'Čeka ih sto ljudi kraj radnog stola.');
  assert.equal(translator.translate('Ko je stavio knjigu na sto?', 'serbian', 'standard'), 'Tko je stavio knjigu na stol?');
  assert.equal(translator.translate('Stavio sam knjigu na stari sto.', 'serbian', 'standard'), 'Stavio sam knjigu na stari stol.');
  const serbianLatin = 'Dete je pevalo i pilo mleko. Za velikim stolom pijemo dve flaše vode.';
  const serbianCyrillic = 'Дете је певало и пило млеко. За великим столом пијемо две флаше воде.';
  assert.equal(transliterate(serbianLatin, 'latin', 'cyrillic'), serbianCyrillic);
  assert.equal(
    translator.translate(transliterate(serbianCyrillic, 'cyrillic', 'latin'), 'serbian', 'standard'),
    'Dijete je pjevalo i pilo mlijeko. Za velikim stolom pijemo dvije boce vode.',
  );
});

test('prijelazi između nestandardnih profila i svih 20 uzoraka čuvaju strukturu', () => {
  for (const [from, to, input, expected] of [
    ['zadar', 'dalmatian', 'Što si radija?', 'Ča si radija?'],
    ['zadar', 'dalmatian', 'Donesi dva pomidora.', 'Donesi dva pomidora.'],
    ['medjimurje', 'kajkavian', 'De si bil fčera?', 'Gde si bil jučer?'],
    ['kajkavian', 'medjimurje', 'Gde si bil jučer?', 'De si bil fčera?'],
    ['kajkavian', 'serbian', 'Kaj delaš?', 'Šta radiš?'],
    ['serbian', 'kajkavian', 'Šta radiš?', 'Kaj delaš?'],
  ]) assert.equal(translator.translate(input, from, to), expected);

  const pivot = translator.translate('Ča je lipo!', 'chakavian', 'dalmatian');
  assert.equal(punctuation(pivot), '!');
  assert.ok(pivot.length > 0);

  for (const sample of samples) {
    for (const source of LANGUAGES) {
      const example = translator.translate(sample.text, 'standard', source);
      if (source !== 'standard') {
        assert.ok(translator.inspect(sample.text, 'standard', source).changed > 0, `${sample.title}: ${source}`);
      }
      for (const target of LANGUAGES) {
        const label = `${sample.title} (${source} → ${target})`;
        const { text, segments } = translator.inspect(example, source, target);
        assert.equal(segments.map((segment) => segment.text).join(''), text, label);
        assert.equal(punctuation(text), punctuation(sample.text), label);
        assert.equal(text.match(/\r?\n/g)?.length, sample.text.match(/\r?\n/g)?.length, label);
      }
    }
  }
});
