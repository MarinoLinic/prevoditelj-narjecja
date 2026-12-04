import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { loadProfileData } from '../js/profile-data.js';
import { createTranslator } from '../js/translator.js';

const read = async (id) => JSON.parse(await readFile(new URL(`../data/${id}.json`, import.meta.url), 'utf8'));
const translator = createTranslator({ profiles: await loadProfileData(read) });

function pair(id, standard, regional) {
  assert.equal(translator.translate(standard, 'standard', id), regional);
  assert.equal(translator.translate(regional, id, 'standard'), standard);
}

test('Kvarner razlikuje subjekt od riječi unutar odnosne rečenice', () => {
  pair('chakavian', 'Stol koji je u kući je velik.', 'Tavola ka je va kući je vela.');
  pair('chakavian', 'Četvrtak je. Čovjek je pio pivo.', 'Četrtak je. Čovik je pil biru.');
  pair('chakavian', 'Nisam našla knjigu. Idem u dućan.', 'Nesan našla libar. Gren va butigu.');
  pair('chakavian', 'Stol je bio otvoren.', 'Tavola je bila otprta.');
  pair('chakavian', 'Prozor je bio otvoren.', 'Barkun je bil otprt.');
});

test('Split razlikuje imenice, prezentske i infinitivne istoobličnice', () => {
  pair('dalmatian', 'Ona pjeva. Čaša piva.', 'Ona piva. Čaša pive.');
  pair('dalmatian', 'Peć je vruća. Trebam peći kruh.', 'Peć je vruća. Triban peć kruv.');
  pair('dalmatian', 'Može napisati pismo. Poslušaj jednu pjesmu.',
    'More napisat pismo. Poslušaj jednu pismu.');
  pair('dalmatian', 'Ona je pila pivo. One su pile pivo.', 'Ona je pila pivu. One su pile pivu.');
  pair('dalmatian', 'Nisam našla knjigu. On je čitao knjigu. Ona čita knjigu.',
    'Nisan našla libar. On je čita libar. Ona čita libar.');
  pair('dalmatian', 'Prozor je bio otvoren.', 'Ponistra je bila otvorena.');
  pair('dalmatian', 'Vidim jedan mali prozor.', 'Vidin jednu malu ponistru.');
  pair('dalmatian', 'Dva prozora su bila otvorena.', 'Dvi ponistre su bile otvorene.');
});

test('Zadar čuva kratku množinu, broj dva i česte lokalne oblike', () => {
  pair('zadar', 'Dva nova prozora. Vidim brodove.', 'Dvi nove ponistre. Vidin brodi.');
  pair('zadar', 'Pogriješio sam, zato nisam odgovorio.', 'Pogrišija san, zato nisan odgovorija.');
  pair('zadar', 'Pčele i ptice. Pčelom i pticom.', 'Čele i tice. Čelon i ticon.');
  pair('zadar', 'Prozor je bio otvoren. Prozor je bijel.', 'Ponistra je bila otvorena. Ponistra je bila.');
  pair('zadar', 'Jedan novi prozor.', 'Jedna nova ponistra.');
  pair('zadar', 'Dva prozora su bila otvorena.', 'Dvi ponistre su bile otvorene.');
  pair('zadar', 'Dva prozora su otvorena.', 'Dvi ponistre su otvorene.');
});

test('Zagreb razlikuje izjavnu prošlost od upitne budućnosti', () => {
  pair('kajkavian', 'Ona će pisati. Hoćemo li skuhati? Ti si bio doma.',
    'Ona bu pisala. Bumo li skuhali? Ti si bil doma.');
});

test('Sveta Marija razlikuje supin od infinitiva i slaže imenice s brojevima', () => {
  pair('medjimurje', 'Ide spavati. Mora spavati. Išli smo kositi žito.',
    'Ide spat. Mora spati. Išli smo kosit žito.');
  pair('medjimurje', 'Vidio sam dvije dobre djevojke i dva dobra prijatelja.',
    'Videl sem dve dobre puce i dvo dobri prijatelji.');
  pair('medjimurje', 'Obje dobre djevojke. Oba dobra prijatelja.',
    'Obedve dobre puce. Obedvo dobri prijatelji.');
});

test('ekavski srpski prenosi oblike i rod preko različitih padeža i rečenica', () => {
  pair('serbian', 'Promijenio sam mišljenje nakon što sam provjerio cijene.',
    'Promenio sam mišljenje nakon što sam proverio cene.');
  pair('serbian', 'Lijepe djevojke i cvijeće.', 'Lepe devojke i cveće.');
  pair('serbian', 'Stolac koji je u kući je velik.', 'Stolica koja je u kući je velika.');
  pair('serbian', 'Onaj stolac koji je kupio je velik.', 'Ona stolica koju je kupio je velika.');
  pair('serbian', 'Kupila sam jedan mali stolac.', 'Kupila sam jednu malu stolicu.');
  pair('serbian', 'Dva mala stolca su bila velika.', 'Dve male stolice su bile velike.');
});
