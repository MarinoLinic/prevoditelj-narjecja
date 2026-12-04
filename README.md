# Prevoditelj narječja

[Otvori prevoditelj](https://marinolinic.github.io/prevoditelj-narjecja/)

Prevoditelj obrađuje standardni hrvatski, kvarnerski čakavski, tradicionalni splitski, suvremeni zadarski, zagrebački kajkavski, međimurski i ekavski srpski. Odaberite govor i pismo za svaku stranu. Pokriveni izrazi i gramatički oblici prevode se u oba smjera. Ako prevoditelj ne prepozna riječ, ona ostaje u tekstu.

| Međimurski prijevod | Zadarski prijevod | Splitski prijevod |
| --- | --- | --- |
| ![Prijevod na međimurski s označenim promjenama](docs/screenshots/medjimurski.png) | ![Prijevod na zadarski s označenim promjenama](docs/screenshots/zadarski.png) | ![Prijevod na splitski s označenim promjenama](docs/screenshots/splitski.png) |

[Međimurski na telefonu](docs/screenshots/medjimurski-mobitel.png) · [Glagoljica na telefonu](docs/screenshots/glagoljica-mobitel.png)

## Pokretanje i provjera

Potreban je Node.js za testove i Python 3 za lokalni poslužitelj. Aplikacija se objavljuje kao statička stranica na GitHub Pagesu i nema npm ovisnosti.

```sh
npm test
npm run audit
npm run serve
```

Otvorite [http://127.0.0.1:4173/](http://127.0.0.1:4173/). Lokalni poslužitelj se gasi nakon dva sata od pokretanja. Za ranije gašenje pritisnite `Ctrl+C`. Prilagođeno trajanje ili port zadaju se naredbom `npm run serve -- --seconds 3600 --port 4174`.

Sve se prevodi u pregledniku. Tekst i odabrani primjer ostaju u otvorenoj stranici. Jezik i pismo mogu se podijeliti adresom, dok se tema i prikaz promjena pamte u pregledniku. Stare adrese s uklonjenim pismom prebacuju se na latinicu. Stari parametar teme preuzima se pri otvaranju i uklanja iz adrese.

## Prijevod

- Prevoditelj traži najdulji podudarni izraz, zatim bira gramatički oblik ili natuknicu. Padež se bira prema dostupnim oblicima i okolnim riječima. Pridjev, pokazna zamjenica i imenica mogu promijeniti rod zajedno.
- Uvršteni glagoli imaju pregledane oblike infinitiva, prezenta, imperativa i glagolskoga pridjeva radnog. Pravila futura obuhvaćaju zagrebačko `bum`, međimursko `bom` i srpsko `pisaću`. Međimurski profil razlikuje supin u `idem spat` od infinitiva u `moram spati`.
- Prijevod između dvaju nestandardnih profila prolazi kroz standardni hrvatski. Ostaju sačuvani razmaci i interpunkcija izvan zamijenjenih izraza. U izrazima s drukčijim brojem riječi razmaci unutar izraza slijede izlaz.
- Gumb **Druga varijanta** prikazuje se kada postoje različiti prijevodi za prepoznati oblik. Prvi odabir je stabilan, a klik prolazi kroz dostupne mogućnosti. Značenja i poznate mjesne oznake vidljive su u pretraživom rječniku uz izbornik jezika.

Prijevod predstavlja izbor leksičkih i gramatičkih oblika. Narječja obuhvaćaju različite mjesne govore. Naglasci, sintaksa izvan obrađenih izraza i potpuna razdioba značenja ostaju ograničeni dostupnim podacima.

## Pisma

| Pismo | Pravila |
| --- | --- |
| Latinica | Tekst za rječničku obradu. |
| Ćirilica | Suvremeno preslovljavanje s velikim i malim slovima i posebnim slovima za `dž`, `lj` i `nj`. Prepoznaje česte iznimke poput `injekcija` i `nadživjeti`. |
| Glagoljica | Preslovljavanje suvremene latinice glagoljskim znakovima. `dž`, `lj` i `nj` pišu se kao nizovi. Povrat daje mala slova. [Staroslavenski institut](https://stin.hr/glagoljica/), [NSK, *Croatian Glagolitic Script*](https://www.nsk.hr/wp-content/uploads/2023/10/Kroatu-glagolica-Croatian-Glagolitic-script.pdf). |
| Arebica | Preslovljavanje po uzoru na bosansku arebicu, s posebnim znakovima za `ć` i `nj`. Za `đ` rabi se novija potvrđena inačica `ڠ`. Prikazuje se zdesna nalijevo. Povrat daje mala slova. [Institut za jezik u Sarajevu](https://www.e-bosanski.ba/konverter-pisama/bosanska-arebica/), [Unicodeov prijedlog i povijesni primjeri](https://unicode.org/L2/L2019/19339-bosnian-arabic.pdf). |

Uklonjeni su Linear B, hijeroglifi te projektne hebrejska i gruzijska zamjena znakova. Linear B je slogovno pismo, a hijeroglifi imaju glasovne i značenjske funkcije koje se razlikuju od hrvatske abecede. Kinesko pismo nema odgovarajuću abecednu tablicu za ovaj način preslovljavanja. [Unicodeov opis pisma Linear B](https://www.unicode.org/versions/Unicode17.0.0/UnicodeStandard-17.0.pdf), [Unicodeova baza egipatskih hijeroglifa](https://www.unicode.org/standard/reports/tr57/), [Unicodeov opis hanskih znakova](https://www.unicode.org/versions/Unicode18.0.0/core-spec/chapter-18/).

Noto Sans Glagolitic i Noto Naskh Arabic učitavaju se iz `assets/fonts/`. Tamo su i pripadne OFL licence. Fontovi su preuzeti iz [Google Fonts repozitorija na reviziji ea38d57](https://github.com/google/fonts/tree/ea38d571f5afd617cab890d5e86377c75ced3e99/ofl).

## Izvori i podaci

- [Kvarnerski čakavski](docs/kvarner.md) obuhvaća kvarnerski rječnik, kastavske dopune i gramatičke izvore.
- [Splitski](docs/dalmatian.md) sadrži opis profila, opseg, frekvencijski presjek i izvore.
- [Zadarski](docs/zadar.md) opisuje suvremeni gradski govor Zadra i izvore uz svaki par.
- [Međimurski](docs/medjimurje.md) ima kao osnovu govor Svete Marije u Donjem Međimurju.
- [Zagrebačka kajkavština i ekavski srpski](docs/additional-profiles.md) sadrži izvore i uvjete uporabe morfoloških podataka.
- [Arhiv](graveyard/) sadrži uvezene izvore kvarnerskog rječnika i jednokratne skripte kojima su očišćeni.
- [Provjere i frekvencijski presjek](docs/verification.md) opisuju automatske provjere svih profila, uključujući prvih 5000 standardnih lema.

Rječnički redak ima pet polja.

```json
{ "dialect": "barkun", "standard": "prozor", "note": "", "type": "noun", "origin": "original" }
```

`dialect` i `standard` su po jedan oblik ili izraz. Uz zapise bez sigurnog ekvivalenta `standard` ostaje prazan, a objašnjenje ide u `note`. `type` označuje utvrđenu vrstu, a prazna oznaka zadržava neodređene zapise. `origin` razlikuje naslijeđeni izvorni uvoz (`original`) od projektno sastavljenih parova (`synthetic`). Mjesne oznake i značenjska ograničenja idu u bilješku. Popise zamjena po potrebi razdvojite u više redaka i prvi upišite preferirani oblik.

## Održavanje

| Putanja | Uloga |
| --- | --- |
| `index.html`, `styles.css`, `js/app.js` | Sučelje, dohvat podataka i prikaz rezultata |
| `js/profiles.js`, `js/profile-data.js`, `js/url-state.js`, `js/alphabets.js` | Jezični profili, učitavanje podataka, adresa i preslovljavanje |
| `js/translator.js`, `js/morphology.js`, `js/future.js` | Rječnički indeksi, gramatički odabir, buduća vremena i segmenti izlaza |
| `data/*.json`, `js/chakavian-grammar.js` | Natuknice, primjeri i paradigme |
| `tests/*.test.mjs`, `scripts/audit.mjs`, `scripts/coverage.mjs` | Rečenični testovi, provjera imeničkih oblika i frekvencijski presjek |

Mijenjajte rječnik kad se ispravlja natuknica ili fraza. Za predvidive oblike upotrijebite postojeći obrazac i navedite potrebne iznimke. U paradigmi se s obje strane uparuju ista gramatička mjesta, primjerice `gen_sg`, `pres_1sg`, `past_m` i `imp_2sg`. Uz novi obrazac dodajte izvor i rečenicu za provjeru u oba smjera. Nakon izmjene pokrenite `npm test` i `npm run audit` te provjerite unos, izbor pisma i zamjenu smjera na lokalnoj stranici.
