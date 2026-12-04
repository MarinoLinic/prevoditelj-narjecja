# Provjere prijevoda i frekvencijski presjek

`npm test` provjerava strukturu podataka, dvosmjerne prijevode, sklonidbu, sprezanje, slaganje i višeznačne oblike. Svih 20 primjera prolazi kroz svaki od 49 smjerova, što daje 980 provjera interpunkcije, redaka i segmenata. Svih 30 hrvatskih slova provjerava se između svakog para podržanih pisama.

`npm run audit` provjerava poznate imeničke oblike uz `bez`, `prema`, `kroz`, `o` i `s/z` u oba smjera prema standardnom hrvatskom. U izdanju od 4. prosinca 2026. prolazi 11 156 provjera bez odstupanja. Provjera uspoređuje izlaz s paradigmama i preskače primjere u kojima prijedlog ne može razriješiti dvoznačnost. Zasebni rečenični testovi provjeravaju jezične primjere prema izvorima.

U pregledniku su na širinama od 1200, 390 i 320 piksela provjereni svi smjerovi, izbor primjera, četiri pisma, rječnik, kopiranje, zamjena smjera, varijante, poveznice i oporavak nakon neuspjelog učitavanja. U pregledu svakodnevnog teksta prošlo se 25 sastavljenih upita u svakom od šest profila. Pokrivaju pitanja, buduće vrijeme, obitelj, tržnicu, mjere, padeže, brojeve i istopisnice.

## Standardne leme u rječniku ili gramatici

| Profil | Prvih 100 | Prvih 1000 | Prvih 5000 |
| --- | ---: | ---: | ---: |
| Kvarnerski čakavski | 43 | 219 | 605 |
| Splitski | 48 | 239 | 523 |
| Zadarski | 21 | 79 | 128 |
| Zagrebački kajkavski | 26 | 106 | 152 |
| Međimurski (Sveta Marija) | 32 | 100 | 149 |
| Ekavski srpski | 22 | 164 | 545 |

Presjek je napravljen iz hrLexa 1.3. Za svaku od 96 162 prihvatljive leme zbrojene su frekvencije zabilježenih oblika. Izostavljene su leme s velikim slovima, vlastita imena, simboli, interpunkcija i oznaka `X`. Jednak zbroj razriješen je prema redoslijedu Unicodea nakon normalizacije. Lema se broji ako postoji kao standardna strana rječničkog para ili standardna lema gramatičke paradigme. [hrLex 1.3, preuzimanje i uvjeti uporabe (CC BY-SA 4.0)](https://hdl.handle.net/11356/1232)

Za ponavljanje preuzmite izvornu tablicu i pokrenite naredbu. Posljednji je argument neobavezna putanja nove TSV datoteke.

```sh
npm run coverage -- hrLex_v1.3.gz izvjestaj.tsv
```

Izvještaj za svaku lemu bilježi postoji li u rječniku ili paradigmi i što prevoditelj vraća kad je riječ unesena samostalno. Neke su riječi zajedničke profilima, a neke se mijenjaju tek u rečenici. Brojevi ovise o korpusu i pokrivaju uvrštene natuknice. U prevoditelju ostaju ograničenja kod udaljenog slaganja, nestandardnih zapisa, višeznačnih riječi i mjesnih inačica.
