# Suvremeni gradski govor Zadra

Profil **Zadarski** koristi potvrđene oblike iz govora grada. Izbor obuhvaća ikavske oblike, glagolski pridjev na `-a` ili `-ja`, neke nastavke na `-n` te lokalne riječi iz kuće, tržnice i pomorstva. U upitnim rečenicama zadržava gradsko `što`, npr. `Što si radija?`. Česti puni infinitivi poput `doći` i `pivati` ostaju, uz zasebno potvrđene oblike poput `vidit`. Zadar ima varijante ovisno o govorniku i naraštaju. Profil bilježi odabranu pisanu inačicu bez tonskih naglasaka. [Vrsaljko 2015](https://hrcak.srce.hr/clanak/226040), [Marković 2012](https://hrcak.srce.hr/en/clanak/145101).

Primjeri u oba smjera.

| Standardni hrvatski | Zadarski |
| --- | --- |
| Što si radio? U srijedu sam išao na tržnicu. | Što si radija? U sridu san iša na pijacu. |
| Vidim bijelu stolicu u kuhinji. | Vidin bilu katrigu u kužini. |
| Stavio sam ručnik kraj prozora. | Stavija san šugaman kraj ponistre. |
| Donesi dvije rajčice. | Donesi dva pomidora. |
| Vidim brodove. Prozor je bio otvoren. | Vidin brodi. Ponistra je bila otvorena. |
| Dva prozora su bila otvorena. | Dvi ponistre su bile otvorene. |

[Rječnik](../data/zadar.json) sadrži 221 redak i 211 prijevodnih parova. [Gramatika](../data/zadar-grammar.json) sadrži 112 paradigmi s vezama na izvore. [Kazalo](zadar-sources.tsv) uz svaki redak navodi izvor. Oznaka `P` znači da je oblik izveden iz zabilježenog leksema ili osnove i opisanog mjesnog obrasca. Zabilježeni oblici imaju prednost pri izboru, a svi parovi nose oznaku projektnog podrijetla. Tekstovi, snimke i izvorni rječnici dostupni su kod svojih izdavača.

## Izvori

| Oznaka | Građa |
| --- | --- |
| V15 | Slavica Vrsaljko, *O suvremenom zadarskom govoru*, Filologija 64 (2015), str. 137–145. Terenska građa i opis gradskog izgovora i morfologije. [Hrčak](https://hrcak.srce.hr/file/226040) |
| M12 | Irena Marković, *Jezični utjecaji i promjene u suvremenom govoru Zadra*, Croatica et Slavica Iadertina VIII/II (2012), str. 313–335. Govorna građa, kontrast naraštaja, riječi, množina i sintaksa. [Hrčak](https://hrcak.srce.hr/en/file/145100) |
| V19 | Slavica Vrsaljko, *Some Examples of Croatian Dialects’ Influence on the Lexical Diversity of the Contemporary Linguistic Idiom of Zadar Among Non-Native Elderly Speakers* (2019), str. 131–149. Intervjui sa starijim stanovnicima grada. Značenja romanizama i turcizama iz tablica provjerena su prema tome kako ih ispitanici rabe. [Hrčak](https://hrcak.srce.hr/229566) |
| S24 | Prozni tekst u časopisu *Zadarska smotra*, br. 3–4/2024, str. 141–142. Neki svakodnevni oblici i padeži iz objavljene regionalne proze dopunjuju terensku građu. [Matica hrvatska](https://ogranakmaticehrvatskeuzadru.hr/wp-content/uploads/2024/12/ZADARSKA-SMOTRA-3-4-2024-NOVO.pdf#page=142) |
| D89 | Đani Maršan, *Zadar u mom srcu* (1989). Nekoliko oblika u pjesmi zadarskog autora potvrđuje mjesnu uporabu, uz odvojenu terensku građu. [Snimka izdavača](https://www.youtube.com/watch?v=Uig5HFDJUWY), [biografija autora](https://crorec.net/izvodjac/dani-marsan/) |
| G13 | Slavko Govorčin, *Gradska loža – kafić (šic?!)* (2013). Kolumna o Zadru potvrđuje nekoliko kratkih oblika u gradskom pisanom kontekstu. Autor je rodom s Iža pa primjeri dopunjuju gradsku građu. [Zadarski list](https://zadarskilist.novilist.hr/novosti/gradska-loza-kafic-sic/), [Društvo hrvatskih književnika](https://dhk.hr/preminuo-slavko-govorcin/) |
| ZL11 | *Najviše kupuju domaći i Slovenci* (2011). Izjave na gradskoj tržnici potvrđuju `pomidor` i `dvi rajčice`. [Zadarski list](https://zadarskilist.novilist.hr/novosti/najvise-kupuju-domaci-i-slovenci/) |
| ZL13 | *“Napolitanke” i mlijeko – novi ljetni hit!* (2013). Govorna potvrda imenice `mliko` u izjavi o zadarskoj glazbenoj sceni. [Zadarski list](https://zadarskilist.novilist.hr/novosti/napolitanke-i-mlijeko-novi-ljetni-hit/) |
| ZL23 | Toni Perinić, reportaža o cijenama na gradskoj pijaci (2023). Zabilježeni su oblici `pomidori` i `pomidore`. [Zadarski list](https://zadarskilist.novilist.hr/zadar-zupanija/galerija-iz-arhive-smo-iskopali-cijene-sa-zadarske-pijace-u-proteklih-17-godina-razlika-je-ogromna/) |
| ZL24 | Reportaža s tržnice na zadarskoj Relji (2024). U izjavama kupaca i prodavača zabilježeni su oblici `pomidor` i `pomidora`. [Zadarski list](https://zadarskilist.novilist.hr/zadar-zupanija/zadar/rajcica-za-salsu-glavna-zvijezda-trznice-na-relji/) |

`node --test tests/zadar.test.mjs` provjerava gradske oblike, slaganje po rodu, padeže uz prijedloge, prošla vremena, dvosmislene oblike i odvojeni splitski profil. Primjeri su sastavljeni za provjeru prevoditelja.
