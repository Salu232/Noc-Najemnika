// Rozdział 4, część 1: Krypta pod kopcem. Opis rozdziału jako dane (E0.3).
// Dźwięki i muzyka Kurhanu, dopóki nie przyjdą własne.
import polana from './polana.js';
import kurhan from './kurhan.js';
export default {
  id: 'krypta', numer: 4, akt: 1,
  nazwa: 'Krypta pod kopcem',
  naglowek: 'Rozdział IV · Krypta pod kopcem',   // E0.3ay: nagłówek dziennika (L)
  wejscie: {                             // E0.3ba: wejście z Kurhanu schodami w dół, z całą postacią (main.js)
    // E0.3ay: rzeczy na próbę (?mapa=krypta bez przejścia z Kurhanu), jak po Kurhanie
    stanNaProbe: { grosze: 60, mikstury: 3, sprzet: { pas: 2, ostrze: 2, pancerz: 1 }, plecak: {}, trwale: {}, dary: { wir: true, doskok: true }, dosw: { pkt: 0, napelnienia: 4, wolne: 0, wolneKsiegi: 0 }, atr: { sila: 4, zwinnosc: 3, intelekt: 2 } },
    ekranStartu: {                       // E0.3ay: tytuł karty i ekran startu
      tytulStrony: 'Noc najemnika: krypta pod kopcem', naglowek: 'Krypta pod kopcem',
      opis: 'Rozdział czwarty, część pierwsza. Schody kończą się w ciemności. Sarkofagi, całuny, wosk i zagadka ojca.',
    },
  },
  bezMapy: true,                         // E0.3ay: mapy pod M w krypcie nie ma
  noce: 1,
  proby: { przeskok: { cel: 'bagno', napis: 'Próba: przeskocz na bagno' } },   // E0.3bb (było w main.js): przycisk próby w pauzie (jak dotąd)
  mapa: 'sale',                          // E0.3aw: mapa z sal i korytarzy, opis w gra/krypta.js (MAPA_KRYPTY), bo plik rozdziału nie importuje nic z gry
  przebiegKrypty: true,                  // E0.3ax: zamiast nocy i fal sale krypty (zasadzki, zagadka urn, kondukt; walka.js startKrypty i krypta)
  rano: { dalej: null, warunki: [] },    // dalej jeszcze nic nie ma
  swit: polana.swit,
  dziennik: polana.dziennik,              // E0.3bf: dziennik poza salami krypty jak na polanie (jak dotąd)                     // E0.3bc: ekran świtu jak na polanie (krypta kończy się własnym ekranem rozdziału)
  rysunek: { ...polana.rysunek, grunt: null, droga: null, oboz: null, zycie: { ...polana.rysunek.zycie, iskry: false, dzikie: false },
    przod: { mgla: 0x08080e, iskry: false, winieta: false, gestosc: 0.46 }, kruki: { naBeczce: false, stale: [] },
    kapliczka: false, wiedzmaGuslarz: false, deszcz: false },   // E0.3au: pod ziemią bez kapliczki, guślarza i deszczu   // E0.3am: czarna mgła, bez iskier i gałęzi, bez kruków   // E0.3aj: bez iskier, zwierząt, deszczu i błyskawic   // E0.3ag/ah: jak na Polanie, ale bez pnia i kociołka w obozie (jak dotąd)
  switPoBossie: polana.switPoBossie,     // E0.3ac: jak dotąd myśli o świcie jak na Polanie
  wyjscieRano: polana.wyjscieRano,       // E0.3ae: jak dotąd wyjście rano jak na Polanie
  grafika: { ziemia: 'kopiec/podloga-krypta.webp', drogaKafel: 'droga-kafel.webp', paralaksa: null, portal: 'portal-ziemia',
    obrazyRekwizytow: ['kopiec/rekwizyty', 'kurhan/skrzynia-zamknieta', 'kurhan/skrzynia-otwarta'],   // E0.3ay: rekwizyty krypty (main.js)
    potwory: { woskowy: 'kopiec-woskowy', calunnik: 'kopiec-calunnik', zebozer: 'kopiec-zebozer', bosakowiec: 'kopiec-bosakowiec' } },   // E0.3ay: paski potworów kopca (main.js)
  prolog: { tekst: 'prologKrypta', glos: 'krypta-prolog-', tlo: 'kurhan' },
  dzwiek: { zestaw: 'kurhan', ambient: 'polana-ambient', odglosy: ['szczur-pisk', 'szubienica-skrzyp'], wilk: true,
    muzykaBezNocy: { walka: 'kryptaWalka', spokoj: 'kryptaSpokoj', spokojGlosnosc: 0.6 },   // E0.3ay: walka, kiedy coś żyje; poza tym cichy zmierzch Kurhanu
    otoczenieWIzbie: true },               // E0.3ay: odgłosy otoczenia jak w izbie (pod ziemią)
  fale: polana.fale,                     // na razie fale polany (jak dotąd: krypta nie miała własnych)
  handel: polana.handel,                 // jak dotąd: starzec i Kowal jak na Polanie
  kowal: { ostrze: kurhan.kowal.ostrze, pancerz: kurhan.kowal.pancerz },   // v576: sprzęt przychodzi z Kurhanu (do 5. poziomu), więc te same poziomy
  kartkiNaMapie: 'polana',               // jak dotąd: kartki z Polany
  wstep: polana.wstep,                   // E0.3s: jak dotąd napisy i myśli Polany
  napisy: polana.napisy,
  poslanieBohatera: { dx: -15, dy: 96, obrot: -1.05, szer: 110, r: 82 },   // E0.3t: jak dotąd posłanie jak na Polanie
  zapisJak: 'polana',                    // E0.3v: w zapisie (kartki w księdze, kwestia o Starcu raz na mapę) Krypta liczy się jak Polana, jak dotąd
};
