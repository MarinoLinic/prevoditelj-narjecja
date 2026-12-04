# Tradicionalni govor Splita

Profil „Splitski” (`dalmatian` u poveznicama) obuhvaća odabrane oblike tradicionalnoga gradskog govora Splita. Glavni su oslonci opis govora starijih Splićana i radovi o splitskoj dijalektalnoj prozi različitih razdoblja. Mjesni govori Zagore, Zadra i otoka imaju vlastite obrasce i nisu spojeni u ovaj profil. [Ministarstvo kulture i medija, *Nematerijalna kulturna dobra Republike Hrvatske*, str. 122](https://min-kulture.gov.hr/UserDocsImages/dokumenti/Digitalna%20publikacija%20Nematerijalna%20kulturna%20dobra%20Republike%20Hrvatske%206.9.23.%20%281%29.pdf#page=122)

## Područje

- **Split.** Analiza govora starijih Splićana daje zabilježene mjesne oblike, a analize Kalilić, Smoje i drugih lokalnih pisaca pomažu provjeriti oblike u rečenici. To omogućuje uporabljiv izbor jedne gradske inačice. [Galović i Jutronić](https://hrcak.srce.hr/clanak/370809), [Galović i Togonal](https://hrcak.srce.hr/268128)
- **Zadar.** Vrsaljko opisuje urbani govor s čakavskim, štokavskim i standardnim osobinama. Ražanac u zadarskom zaleđu Miletić obrađuje kao novoštokavski ikavski govor. Zaseban [zadarski profil](zadar.md) ima vlastite izvore i oblike. [Vrsaljko, *O suvremenom zadarskom govoru*](https://hrcak.srce.hr/clanak/226040), [*Fonološke i osnovne morfološke značajke govora Ražanca*](https://hrcak.srce.hr/31955)
- **Otoci.** Vela Luka dijeli dio ikavskoga leksika sa Splitom, a rabi upitno-odnosno `što`. Usporedbe u radu o Splitu bilježe druge oblike na Šolti, Čiovu, Braču, Hvaru i Visu. Otočke potvrde služe razgraničenju oblika. [Padovan, *Tekstovi na govoru Vele Luke*](https://hrcak.srce.hr/344697), [Galović i Jutronić, §§ 4–5](https://hrcak.srce.hr/file/370808)
- **Zagora.** Lisac opisuje ikavske novoštokavske govore Zagore i razlike među lokalitetima. To potvrđuje potrebu za zasebnim mjesnim podacima kada se obrađuje taj prostor. [Lisac, *Govori Dalmatinske zagore*](https://hrcak.srce.hr/file/51943)

## Podaci i provjere

- [Rječnik](../data/dalmatian.json) sadrži 721 redak, od kojih 716 ima prijevodni par. Posuđenice bez jednoznačne kratke zamjene, poput `pašticada`, imaju objašnjenje u rječniku. [Kazalo izvora](dalmatian-sources.tsv) povezuje svaki redak s izvorom ili načinom sastavljanja.
- [Gramatika](../data/dalmatian-grammar.json) sadrži 210 obrazaca. Pravilni oblici na obrascima s oznakom `pattern` nastaju tijekom učitavanja. Izričiti oblici bilježe nepravilne osnove, inačice i odabrane padeže. Primjerice, `prozor` i `ponistra` imaju različit rod pa se `lijep prozor` prevodi kao `lipa ponistra`. Konstrukcija `dvije rajčice` mijenja i broj u `dva pomidora`.
- Standardni hrvatski prolazi kroz isti rječnik u oba smjera. `Ča` je zadani izbor, a dokumentirano `šta` je dostupna inačica. Izvor potvrđuje i neke formalne dvojnike, primjerice `jemat` i `imat`. Nepokrivene riječi ostaju u tekstu.
- `node --test tests/dalmatian.test.mjs` provjerava prijevod cijelih iskaza u oba smjera, slaganje po rodu, padeže uz prijedloge, nepravilni prezent, perfekt, imperativ, povratne glagole i inačice. Primjeri u testu napisani su za ovaj projekt.
- Frekvencijski presjek služi mjerenju dosega. Iz TSV-a Anje Krišto uzete su jedinstvene standardne natuknice s valjanim poljem `TRUE RANKING`, poredane po frekvenciji. Presjek jednočlanih rječničkih ekvivalenata bez participa i pomoćnih oblika te gramatičkih lema iznosi **56 od prvih 100**, **208 od prvih 1000** i **343 od 2666** natuknica u presjeku. Riječi jednake u oba govora obično ne trebaju poseban redak. Presjek mjeri evidentirane parove i vrijedi za imenice, glagole i pridjeve obuhvaćene tim popisom. [Krišto, podatkovni zapis i CC BY 4.0](https://doi.org/10.15475/calcip.2026.1.6), [izvorni frekvencijski TSV](https://github.com/anjak00/croatian-frequency-wordlist-concepticon), [hrLex 1.3](https://www.clarin.si/repository/xmlui/handle/11356/1232)

- Zaseban presjek hrLexa 1.3 provjerava svih pet nestandardnih profila istom metodom. Broj splitskih podudaranja s rječničkim i gramatičkim lemama te naredba za ponavljanje mjerenja navedeni su uz ostale profile. [Frekvencijski presjek](verification.md)

Oblici su zapisani bez naglasaka. Profil predlaže leksičke i morfološke zamjene. Sintaksa, dob govornika, naglasni sustav i višeznačnost traže dodatni kontekst. `San` se tumači kao pomoćni glagol kraj prepoznatoga participa ili odgovarajućega osobnog oblika. U izrazu `čudan san` ostaje imenica. Izolirani neprepoznati konteksti zadržavaju ulaz. Obrađeni rječnik ostaje manji od frekvencijskog popisa. Izvorni govornici nisu neovisno provjerili projektne dopune.

### Dopuna čestih natuknica

Za dopunu su pregledane frekvencijske natuknice iz hrLexa i potvrde u opisima mjesnoga govora, prozi, kazališnim tekstovima i zapisima razgovora. Razlike poput kraćeg infinitiva i ikavskog odraza poslužile su za traženje kandidata. U objavljene podatke uvršteni su odabrani oblici i provjereni gramatički obrasci. Pravila vrijede za unose s odgovarajućom oznakom i iznimkama.

Dokumentirani obrasci uključuju padeže riječi jednakih u oba govora, poput `ruka`, `žena` i `voda`. Tako `u ruci` postaje `u ruki`, a `s hladnom vodom` postaje `s ladnon vodon`. Slaganje broja, pridjeva i imenice pri promjeni roda provjerene su na `dva lijepa prozora` → `dvi lipe ponistre`. Posebni konteksti zadržavaju imenice `san` i `more`. `Porat` ima objašnjenje u rječniku, a prijevod je vezan uz pomorske izraze, poput `idem u luku` → `gren u porat`. Osobno ime `Luka` ostaje u tekstu.

## Izvori

| Oznaka | Izvor i uporaba |
| --- | --- |
| GJ21 | Galović i Jutronić, *Phonological and morphological characteristics in the speech of older generation in Split* (2021), str. 29–66. Govorni podaci, regionalna varijacija i gramatički obrasci. [Hrčak](https://hrcak.srce.hr/clanak/370809) |
| GT21 | Galović i Togonal, *Šjora Vinka gre u spizu* (2021), str. 51–84. Dijalektološka analiza splitskih pripovijedaka Dunje Kalilić. [Hrčak](https://hrcak.srce.hr/268128) |
| G23 | Galović, *Dnevnik jednog penzionera Miljenka Smoje s dijalektološkog motrišta* (2023), str. 9–41. Dijalektološka analiza Smojine proze. [Hrčak](https://hrcak.srce.hr/314760) |
| G14 | Galović, *Prilog poznavanju splitske čakavštine prve polovice 20. stoljeća* (2014), str. 51–69. Analiza zapisa Tonka Radišića i povijesni leksik. [Hrčak](https://hrcak.srce.hr/130950) |
| G15 | Galović, *Jezične posebnosti jednoga splitskoga romana iz devedesetih godina XX. stoljeća* (2015), str. 75–104. Potvrde i izabrani leksik romana Ljube Plenkovića. [Hrčak](https://hrcak.srce.hr/148435) |
| T00 | Tomelić, *Splitska čakavština u tekstovima Ivana Kovačića* (2000), str. 71–127. Velovaroški primjeri i leksik. [Hrčak](https://hrcak.srce.hr/111662) |
| M17 | Krolo, *Generacijske razlike u splitskom govoru 21. stoljeća* (2017). Snimljeni govor dviju generacija. [Repozitorij FFZG](https://darhiv.ffzg.unizg.hr/id/eprint/9274/1/Diplomski%20rad%20KROATISTIKA%20-%20Generacijske%20razlike%20u%20splitskom%20govoru%2021.%20stolje%C4%87a.pdf) |
| IR18 | *Zadarska smotra* 1–3 (2018), rasprava o varijantama naziva rajčice. Navodi splitsku potvrdu Dunje Jutronić za muški rod `pomidor`. [PDF, str. 93](https://ogranakmaticehrvatskeuzadru.hr/wp-content/uploads/2018/05/ZADARSKA-SMOTRA-1-3-2018.pdf#page=93) |
| G13 | Filip Galović, *Štokavsko i čakavsko. Iz jezika splitskoga dijalekatskoga pjesništva* (2013), str. 121–138. Analiza pjesništva Nikše Krpetića. [Hrčak](https://hrcak.srce.hr/clanak/163080) |
| TR08 | Marijana Tomelić Ćurlin i Anita Runjić-Stoilova, *Morfološke jezične značajke splitske čakavštine Marka Uvodića Splićanina* (2008), str. 75–88. Morfološki podatci iz splitske proze. [Hrčak](https://hrcak.srce.hr/136143) |
| TP15 | Marijana Tomelić Ćurlin i Dora Plazibat, *Nekoliko sintaktičkih kalkova u Smojinu diskursu* (2015), str. 311–332. Potvrde iz četiriju desetljeća Smojina pisanja. [Hrčak](https://hrcak.srce.hr/clanak/228738) |
| A18 | Josip Miletić, *Poznavanje dijalektnih riječi učenika trgovačkoga smjera* (2018), str. 303–349. Splitska građa prikupljena je razgovorom s izvornim govornicima. [Hrčak](https://hrcak.srce.hr/clanak/318911) |
| B21 | Petra Božanić, *Morfološke i sintagmatske specifičnosti vokativnih obilježja splitske čakavštine 20. stoljeća* (2021), str. 85–114. Usporedba lokalnih oblika u pet književnih izvora. [Hrčak](https://hrcak.srce.hr/268130) |
| VB23 | Marina Rea Vuletić i Eni Buljubašić, *Splitski vernakular u dramskome ruhu* (2023), str. 123–151. Potvrde splitskih oblika u kazališnim izvedbama. [Hrčak](https://hrcak.srce.hr/clanak/454835) |
| R25 | Anita Runjić-Stoilova, *Dunja Kalilić. Čakaiku* (2025), str. 311–314. Prikaz suvremene obrade tradicionalnog govora. [Hrčak](https://hrcak.srce.hr/344707) |
| D08 | Jasen Boko, *Meštar nad meštrima* (2008). U navodu iz izjave Borisa Dvornika potvrđen je oblik `otvorija ponistru`. [Matica hrvatska, Vijenac 367](https://www.matica.hr/vijenac/367/mestar-nad-mestrima-4773/) |
| M0 | Projektni primjeri sastavljeni od zabilježenih oblika. Brojevne fraze koriste muški `pomidor` prema T00 i IR18. Pridjev `bil` temelji se na GJ21 i G15. |
| A | Projektne dopune iz uobičajenog regionalnog govora. Ova oznaka ne pripisuje primjer pojedinoj objavljenoj potvrdi. |

`origin: "synthetic"` označava leksički par koji je oblikovan u projektu. Radovi i objavljeni rječnici služe kao potvrde pojedinih oblika i značenja. Repozitorij sadrži kratke ekvivalente i projektne bilješke. Knjige, snimke, novinski tekstovi i cjelovite objavljene rječničke zbirke ostaju na stranicama izdavača i u repozitorijima. [Prava korištenja časopisa *Čakavska rič*](https://hrcak.srce.hr/cakavska-ric), [prava korištenja časopisa *Kroatologija*](https://hrcak.srce.hr/kroatologija?lang=hr)
