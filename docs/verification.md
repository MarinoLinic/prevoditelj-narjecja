# Provjere prijevoda i frekvencijski presjek

`npm test` provjerava strukturu podataka, dvosmjerne prijevode, sklonidbu, sprezanje, slaganje i višeznačne oblike. Obuhvaća svih 20 primjera u sučelju, svih šest nestandardnih profila, prijevod između njih preko standardnog hrvatskog, četiri pisma i otvaranje spremljenih adresa. U pregledniku su na širinama od 1200 i 390 piksela provjereni izbor mjesnog govora, zamjena smjera, kopiranje rezultata, adresa s odabranim govorom, rječnik i pismo.

## Standardne leme u rječniku ili gramatici

| Profil | Prvih 100 | Prvih 1000 | Prvih 5000 |
| --- | ---: | ---: | ---: |
| Kvarnerski čakavski | 42 | 205 | 521 |
| Splitski | 47 | 226 | 478 |
| Zadarski | 19 | 75 | 122 |
| Zagrebački kajkavski | 26 | 96 | 134 |
| Međimurski (Sveta Marija) | 29 | 92 | 139 |
| Ekavski srpski | 20 | 132 | 344 |

Presjek je napravljen iz hrLexa 1.3. Za svaku od 96 167 prihvatljivih lema zbrojene su frekvencije zabilježenih oblika. Izostavljene su leme s velikim slovima, vlastita imena, simboli, interpunkcija i oznaka `X`. Jednak zbroj razriješen je prema redoslijedu Unicodea nakon normalizacije. Lema se broji ako postoji kao standardna strana rječničkog para ili standardna lema gramatičke paradigme. [hrLex 1.3, preuzimanje i uvjeti uporabe (CC BY-SA 4.0)](https://hdl.handle.net/11356/1232)

Za ponavljanje preuzmite izvornu tablicu i pokrenite naredbu. Posljednji je argument neobavezna putanja nove TSV datoteke.

```sh
npm run coverage -- hrLex_v1.3.gz izvjestaj.tsv
```

Izvještaj za svaku lemu bilježi postoji li u rječniku ili paradigmi i što prevoditelj vraća kad je riječ unesena samostalno. Neke su riječi zajedničke profilima, a neke se mijenjaju tek u rečenici. Doseg rječnika i gramatike ovdje se mjeri na razini lema. Rečenične provjere pokrivaju konkretne primjere iz automatiziranih testova.
