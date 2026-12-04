# Međimurski govor Svete Marije

Profil **Međimurski** (`medjimurje` u poveznicama) temelji se na zabilježenom govoru Svete Marije u Donjem Međimurju. Govor pripada draškovečkoj podskupini međimurske kajkavštine. Odabrani oblici zapisuju se običnim latiničnim slovima. Terenski zapis razlikuje više samoglasnika, diftonge i naglaske. U aplikaciji su te razlike pojednostavljene, pa se, primjerice, različite vrijednosti glasa *e* pišu slovom `e`. [Erdelji 2017, str. 14–16, 58–59](https://repozitorij.unipu.hr/theses/unipu%3A1766/download?file_number=0)

| Standardni hrvatski | Međimurski |
| --- | --- |
| Gdje si bio jučer? Sutra ću doći kući. | De si bil fčera? Zutra bom došel dimo. |
| Što si radio jučer? Dođi sa mnom u kuću. | Kaj si delal fčera? Dojdi z menom f hižo. |
| Bijela kuća, u bijeloj kući, s bijelom kućom. | Bela hiža, v beli hiži, z belom hižom. |
| Susjedi su došli kući. | Sosedi so došli dimo. |

[Rječnik](../data/medjimurje.json) ima 202 retka, od kojih 201 ima prijevodni par. [Gramatika](../data/medjimurje-grammar.json) ima 84 paradigme. One obuhvaćaju padeže, pridjevsku sklonidbu, slaganje u brojnoj skupini te oblike prezenta, perfekta i imperativa. Primjeri futura obuhvaćaju česte izraze s glagolima `delati` i `dojti`. Kod dvojbe značenje može odrediti kontekst, primjerice u paru `morje` (more) i `more delati` (može raditi).

[Kazalo izvora](medjimurje-sources.tsv) prati rječničke retke, a oznaka izvora nalazi se i u svakoj paradigmi. Oznaka `P` upućuje na oblik ili izraz sastavljen prema opisanom obrascu. Posebni mjesni likovi i inačice mogu se razlikovati među govornicima. Profil radi s pokrivenim pisanim oblicima i odabranim višerječnim izrazima. `node --test tests/medjimurje.test.mjs` provjerava primjere u oba smjera, uključujući prijelaz u zagrebačku kajkavštinu preko standardnoga hrvatskog. [Frekvencijski presjek](verification.md)

| Oznaka | Izvor |
| --- | --- |
| E17 | Suzana Erdelji, *Mjesni govor Svete Marije* (2017). Terenski zapisi, upitnici, sklonidba, sprezanje i primjeri govora. [Sveučilište Jurja Dobrile u Puli](https://repozitorij.unipu.hr/theses/unipu%3A1766/download?file_number=0) |
| FM20 | Anđela Frančić i Mira Menac-Mihalić, *Rječnik frazema i poslovica međimurskoga govora Svete Marije* (2020). Ovdje su korišteni primjeri navedeni u prikazu Barbare Kovačević, str. 262–263. [Filologija](https://hrcak.srce.hr/en/file/382460#page=2) |
| F21 | Anđela Frančić, *Kum, kuma i njihove izvedenice u govoru Svete Marije* (2021). Mjesni oblici mreže naziva za kumstvo. [Filologija](https://hrcak.srce.hr/en/269224) |
