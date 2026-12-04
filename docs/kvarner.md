# Kvarnerski čakavski

Rječnik spaja odabrane kvarnerske govore. Zadani oblici daju prednost široko prepoznatljivim kvarnerskim oblicima i kastavskim potvrdama. Mjesne varijante poput klanjskog `kaj` uz `ča` imaju zasebne zapise. Govor Kastva pripada ekavskoj čakavštini, a susjedni govori mogu imati drukčiji odraz jata i gramatičke nastavke. [Drpić, *Fonološke značajke današnjega govora Kastva*](https://hrcak.srce.hr/9293).

## Rječnik

Početni je materijal [Čakavski rječnik Kvarnera](https://lokalpatrioti-rijeka.com/cakavski-rjecnik/). Arhiv sadrži [uvoz](../graveyard/data/source-chakavian.json), [stariju inačicu izvora](../graveyard/data/source-chakavian-legacy.json) i [jednokratne skripte](../graveyard/scripts/). Prvi uvoz obuhvatio je 2079 popisnih natuknica, a čišćenje je isključilo fiumanske i talijanske blokove. U izvoru nije označena strojno čitljiva licenca.

U izdanju su pregledani rizični zapisi iz uvoza. U pregled su ušli najčešći standardni ključevi, višerječne definicije, zabilješke s primjerima, kratke funkcijske riječi, višeznačne natuknice, ortografske anomalije i duplikati. Frekvencije i oblici iz hrLexa služili su kao pomoć pri pronalasku zapisa za pregled. Oblici i frekvencije iz hrLexa nisu uvršteni u ovaj kvarnerski skup. Pogrešne parove poput `gren / ići` zamijenili su odgovarajući oblici poput `gren / idem`, a značenja iz primjera o riječima `kaj` i `mona` uklonjena su iz prijevodnog indeksa. `Lazno` ostaje opis slobodnog vremena u rječniku. `Vrime` je par za opće značenje `vrijeme`. [hrLex 1.3](https://hdl.handle.net/11356/1232).

Nove kastavske potvrde, među njima `bit`, `lep`, `lepji`, `va`, `danaska` i `razjadit se`, upisane su kao projektni parovi. Oko dvije stotine postojećih parova dobilo je oznaku vrste riječi nakon podudaranja obiju strana s jednoznačno označenom natuknicom u kastavskom rječniku. Projekt čuva izvorne tekstove u povijesnom arhivu, a aktivni rječnik koristi kratke ekvivalente i bilješke. [Miletić, *Rječnik Cvjetane Miletić*](https://kastav.poduckun.net/rjecnik/).

## Gramatika i provjera

[Kurirane paradigme](../js/chakavian-grammar.js) povezuju istovjetna gramatička mjesta, s posebnim izborom za nastavke vezane uz pojedini govor. Primjeri iz provjera uključuju `Na velikom stolu.` / `Na veloj tavoli.`, `Stavio sam veliku knjigu na ovaj stol.` / `Stavil san veli libar na ovu tavolu.` te `Ona se razljutila.` / `Ona se razjadila.`. [Kastavski oblici i morfologija](https://hrcak.srce.hr/268247), [Grobnički padežni oblici](https://hrcak.srce.hr/file/238400).

Kvarnersko `razjadit se` znači razljutiti se. U standardnom hrvatskom `razjaditi se` označuje žalost. Gramatička provjera čuva tu razliku. [Hrvatski jezični portal](https://hjp.znanje.hr/index.php?id=dltgWRA%3D&show=search_by_id), [Kastavski rječnik](https://kastav.poduckun.net/rjecnik/).

`npm test` provjerava rječničku shemu, problematične natuknice, prijevod u oba smjera, padežne izraze, glagolske oblike, homonime i odabir inačica. Vrsta riječi ili gramatički obrazac dodaju se kad postoji pouzdana potvrda. Izvorni uvoz ima i dalje rjeđe natuknice i regionalne parove bez nezavisne provjere, uz dijelove rječnika bez potvrđenih gramatičkih oznaka.
