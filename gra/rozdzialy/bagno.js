// Rozdział 2: Bagno wiedźmy. Opis rozdziału jako dane (E0.3).
// Fale bagna (27 XI 22:35, Patryk: „nie dodawaj potworów z polany, co najwyżej wiedźmy, to nowy rozdział”).
// 22:35, Patryk: „robiliśmy już potwory na bagna”: topielce (z wody), pełzacze i wiedźmy (z portali), na końcu wiedźma bagna.
// Upiór (WROGOWIE.upior) jest w kodzie, ale w żadnej fali. Złość jak na polanie.
// Do 22:35 było tu: fale z polany (ghule, bestie, kolos, rycerz) i doklejone topielce 3, 5, 7, 4.
import polana from './polana.js';
const ETAPY = polana.fale.slice();   // E0.3b: fale bagna to fale polany z podmienionymi potworami, liczbami i tekstami
const W = ['zachod', 'wschod', 'poludnie'];
ETAPY[0] = { ...ETAPY[0], nazwa: 'Coś w wodzie', mysl: 'Woda bulgocze. Coś pod nią idzie.',
  // v221 (Patryk, bagno walka 7: fale 1–3 za łatwe, fala 1 trwała 30 s): było 1.0/1.05/0.9/0.95, 7 topielców i pełzacz
  // v222b (Patryk, 2 XII: „1 i 2 są słabe, dopiero od 3 coś lepiej”): więcej naraz i oskrzydlenie w drugim rzucie, zamiast dużo szybszych potworów (ciasno)
  zlosc: { szybkosc: 1.1, odpoczynek: 0.9, zycie: 1.15, obrazenia: 1.15 },   // v221b 1.06/0.98/1.0/1.0; v221b (Patryk: na bagnie mało miejsca na uniki): było 1.12/0.9/1.05/1.05
  grupy: [{ typ: 'topielec', ile: 9, z: ['woda'], co: 0.95, od: 2 }, { typ: 'pelzacz', ile: 2, z: W, co: 3, od: 5 },
    { typ: 'topielec', ile: 5, z: ['woda'], co: 0.7, gdy: 3 }, { typ: 'pelzacz', ile: 2, z: W, co: 0.5, od: 2, gdy: 3 }] };   // v222b: było 8+2, potem 3+1   // v195d (Antigravity): 8, w tym jeden pancerny pełzacz (v195b: 7 co 2,4 s)   // 27 XI: sam topielec, żeby gracz nauczył się chwytu
ETAPY[1] = { ...ETAPY[1], nazwa: 'Wiedźmy', mysl: 'We mgle ktoś śpiewa. Kilka głosów naraz.',
  przed: ['Bagno oddycha. Słyszę je pod deskami.', 'Topielce wracają do wody, ale nie odpływają.', 'Pochodnie. Póki płoną, woda jest spokojniejsza.'],
  zlosc: { szybkosc: 1.19, odpoczynek: 0.69, zycie: 1.4, obrazenia: 1.27 },   // v222b: było 1.17/0.72/1.35/1.24; v221b: środek (v195d 1.15/0.74/1.3/1.22, v221 1.22/0.66/1.45/1.3); 17 potworów
  grupy: [{ typ: 'topielec', ile: 7, z: ['woda'], co: 1.1, od: 2 }, { typ: 'pelzacz', ile: 2, z: W, co: 4, od: 4 }, { typ: 'wiedzma', ile: 2, z: W, co: 7, od: 6 },
    { typ: 'topielec', ile: 6, z: ['woda'], co: 0.8, gdy: 3 }, { typ: 'pelzacz', ile: 1, z: W, co: 0, od: 2, gdy: 3 }, { typ: 'wiedzma', ile: 2, z: W, co: 3, od: 3, gdy: 3 }] };   // v222b: fala wiedźm, 4 zamiast 2   // v195d: 14 w dwóch rzutach   // v195b: było 7 topielców co 2,6 s, 2 pełzacze
ETAPY[2] = { ...ETAPY[2], nazwa: 'Bagno wstaje', mysl: 'Wszystko, co tu utonęło, idzie po mnie.',
  przed: ['Cisza. Za cicha.', 'Ręka pali. Czuję je w wodzie, zanim wyjdą.', 'Z chaty patrzy światło. Ona na to czeka.'],
  zlosc: { szybkosc: 1.22, odpoczynek: 0.64, zycie: 1.45, obrazenia: 1.32 },   // v221b: łagodniej niż 3. fala polany (ciasno); 17 potworów (v195d 15, v221 20)
  grupy: [{ typ: 'topielec', ile: 7, z: ['woda'], co: 1.1, od: 2 }, { typ: 'pelzacz', ile: 2, z: W, co: 4, od: 4 }, { typ: 'wiedzma', ile: 1, z: W, co: 0, od: 7 },
    { typ: 'utopiec', ile: 1, z: ['woda'], co: 0, gdy: 3 }, { typ: 'topielec', ile: 4, z: ['woda'], co: 0.9, od: 1, gdy: 3 }, { typ: 'wiedzma', ile: 1, z: W, co: 0, od: 4, gdy: 3 }] };   // v195d: mini-boss utopiec z obstawą w drugim rzucie
ETAPY[3] = {
  nazwa: 'Wiedźma',
  mysl: 'Mgła przed chatą gęstnieje. Ktoś w niej stoi.',
  przerwa: 30,
  przed: ['Cicho. Nawet żaby przestały.', 'W chacie pali się światło. Wcześniej go nie było.', 'Ona tam jest. Czeka, aż przyjdą wszystkie.'],
  zlosc: { szybkosc: 1.28, odpoczynek: 0.55, zycie: 1.5, obrazenia: 1.45 },
  grupy: [
    { typ: 'czarownica', ile: 1, z: ['boss'], co: 0, od: 3 },
    { typ: 'topielec', ile: 6, z: ['woda'], co: 3.2, od: 8 },
    { typ: 'pelzacz', ile: 2, z: W, co: 10, od: 12 },
    { typ: 'utopiec', ile: 1, z: ['woda'], co: 0, od: 25 },
  ],
};

// v191 (Antigravity, bagno 3 0:56: w izbie wiedźmy leżała kartka z polany „Dotarłem. W wiosce mówili…”): bagno ma własne kartki.
// Ten sam dziennik rycerza, z czasu, gdy był u wiedźmy (beczki z jego herbem leżą w błocie). Pierwsza leży w izbie przy stole
// (KARTKA_START), kolejne przy ognisku na wyspie. Teksty do poprawy przez Patryka.
const KARTKI = [
  { gdzie: { izba: true }, tekst: 'Wiedźma z bagna przyjmuje każdego, kto przyniesie ziele. Mnie przyjęła o zmierzchu. Powiedziała, że klątwę da się wypić, tylko nie mnie. Ktoś musi ją wziąć za mnie. Zostawiła mnie przy kotle i zeszła do wody. Do rana nie wróciła.' },
  { gdzie: { dx: 170, dy: 70 }, tekst: 'Po zmroku z wody wychodzą topielcy. Nie gonią, czekają, aż podejdę do brzegu. Jeden złapał mnie za kostkę i ciągnął, dopóki nie odciąłem mu ręki. Pochodnie na palach trzymają ich z daleka, póki się palą.' },
  { gdzie: { dx: -210, dy: 50 }, tekst: 'Starzec z latarnią handluje na kładkach. Mówi, że widział już takich jak ja. Spytałem, co się z nimi stało. Pokazał wodę. Nocami wiedźma śpiewa, a woda odpowiada jej wieloma głosami.' },
  { gdzie: { dx: 60, dy: 170 }, tekst: 'Wiedźma wróciła. Klątwy nie zdejmie, ale może ją uśpić, jeśli przyniosę jej to, co we mnie rośnie. Nie wiem, czy mówiła o bestii, czy o mnie. Wracam na polanę, do chaty z imionami w belce.' },
];

export default {
  id: 'bagno', numer: 2, akt: 1,
  nazwa: 'Bagno wiedźmy',
  noce: 1,
  rano: { dalej: 'kurhan', warunki: ['boss', 'rozmowa'] },   // po wiedźmie i rozmowie z nią
  grafika: { ziemia: 'ziemia-bagno.webp', drogaKafel: 'droga-kafel.webp', paralaksa: 'bagno', portal: 'portal-wir' },
  prolog: { tekst: 'prologBagno', glos: 'bagno-', tlo: null },
  dzwiek: { zestaw: 'bagno', ambient: 'bagno-ambient', odglosy: ['zaba-kumkanie', 'kociol-bulgot'], wilk: false },
  fale: ETAPY,
  handel: { napoje: [], olejLup: { ziele: 2 }, rzuty: {}, zobaczyl: 'Starzec z latarnią. Na bagnie, w środku nocy. Jak on tu przeszedł przez wodę?' },
  kowal: {                               // v204: na bagnie nie ma ghuli ani rycerza, więc te same poziomy z bagiennego łupu za więcej monet
    ostrze: [{ cena: 50, lup: { ziele: 4 }, opis: 'Szlifowane gorzkim zielem z bagna: cięcia o 30% mocniejsze, zamach o 8% szybszy.' },
      { cena: 85, lup: { krew: 1, ziele: 3 }, opis: 'Hartowane we krwi wiedźmy: cięcia o 45% mocniejsze, mocny cios przebija pancerz pełzacza.' }],
    pancerz: [{ cena: 50, lup: { ziele: 3 }, opis: 'Kolczuga przeplatana zielem: rany o 15% lżejsze, trucizna z kałuż rani o połowę słabiej.' },
      { cena: 70, lup: { krew: 1 }, opis: 'Kolczuga natarta krwią wiedźmy: +25 życia, chwyt topielca trwa o połowę krócej.' }],
  },
  kartki: KARTKI,
  // E0.3d: układ mapy Bagna (liczby przeniesione ze swiat.js bez zmian). swiat.js bierze je stąd przez ROZDZIAL.mapa.
  // Chata wiedźmy na palach (obrys z obrazu) zostaje na razie w swiat.js.
  mapa: (() => {
    const WYS = 2400;   // wysokość mapy, jak WYS w swiat.js
    return {
      rozmiar: [3200, WYS],                          // E0.3n: szerokość i wysokość mapy (jak Polana)
      ognisko: { x: 1600, y: 1120, promien: 30 },
      mgly: polana.mapa.mgly,                       // E0.3e: mgły jak na Polanie
      stosDrewna: { x: 1395, y: 1085 },
      drogaDoOgniska: { dx: 4, dy: 62 },            // E0.3l: rysowana droga kończy się pod ogniskiem (koniec grobli → ognisko)
      bezDrogiPolnoc: true,                          // E0.3l: drogi na północ (jak na Polanie) tu nie ma
      obozKola: polana.mapa.obozKola,               // E0.3k: pień z siekierą i kociołek przy ognisku jak na Polanie
      topielecNie: { x0: 1340, x1: 1930, y0: 400, y1: 1080 },   // E0.3k: topielec nie wynurza się spod chaty ani spod pomostu (28 XI 02:45)
      totemy: [
        { mgla: 'wschod', rys: 'totem_czaszka', x: 2580, y: 1050, wys: 175, promien: 30 },   // bagno: kamień ze znakiem (na razie rysunek totemu)
      ],
      // Woda jest wszędzie, ląd to wyspy (elipsy), grobla od południa (droga) i kładki między wyspami.
      wyspy: [
        { x: 1600, y: 1150, rx: 430, ry: 260 },      // środkowa: ognisko; chata wiedźmy stoi nad wodą przy jej północnym brzegu
        { x: 720, y: 980, rx: 300, ry: 190 },        // zachodnia: wóz rycerza
        { x: 2520, y: 1080, rx: 300, ry: 190 },      // wschodnia: kamień ze znakiem
        { x: 760, y: 1790, rx: 260, ry: 160 },       // południowo-zachodnia
        { x: 2400, y: 1820, rx: 280, ry: 170 },      // południowo-wschodnia
        { x: 1650, y: 380, rx: 340, ry: 150 },       // północna
        { x: 380, y: 420, rx: 200, ry: 130 },
        { x: 2880, y: 430, rx: 210, ry: 130 },
        { x: 2050, y: 2200, rx: 170, ry: 90 },
      ],
      // Pochodnie na palach (27 XI 20:54): po jednej na zewnętrznych wyspach.
      latarnie: [{ x: 820, y: 900 }, { x: 2440, y: 1020 }, { x: 700, y: 1740 }, { x: 2470, y: 1770 }, { x: 1520, y: 360 }],
      kladki: [
        { a: { x: 1185, y: 1120 }, b: { x: 1005, y: 1010 }, szer: 24 },   // środek – zachód
        { a: { x: 2020, y: 1130 }, b: { x: 2235, y: 1090 }, szer: 24 },   // środek – wschód
        { a: { x: 1965, y: 1020 }, b: { x: 1900, y: 470 }, szer: 22 },    // środek – północ, obok chaty
        { a: { x: 720, y: 1165 }, b: { x: 760, y: 1635 }, szer: 22 },     // zachód – południowy zachód
        { a: { x: 2500, y: 1265 }, b: { x: 2420, y: 1655 }, szer: 22 },   // wschód – południowy wschód
        { a: { x: 430, y: 500 }, b: { x: 620, y: 840 }, szer: 22 },      // 28 XI: wysepka na północnym zachodzie wyglądała na ląd, a nie było na nią wejścia
        { a: { x: 2830, y: 520 }, b: { x: 2640, y: 930 }, szer: 22 },     // 28 XI: tak samo wysepka na północnym wschodzie
      ],
      // grobla: od południowego brzegu mapy na środkową wyspę, do kotła
      droga: [{ x: 1500, y: WYS + 60 }, { x: 1450, y: 2150 }, { x: 1540, y: 1850 }, { x: 1500, y: 1600 }, { x: 1560, y: 1420 }, { x: 1600, y: 1250 }],
      drogaZanik: 170,                               // ostatnie jednostki rysunku drogi gasną w ubitej ziemi przy ognisku (28 XI 11:33)
      koniecGrobli: { x: 1490, y: WYS - 120 },       // v281: rano wyjście na dolnym końcu grobli
      handlarz: { x: 1505, y: 1268 },
      // 28 XI 02:50: stos to rysunek drewna; wozu nie ma w żadnym arkuszu, więc stoi beczka z tym samym herbem
      rzeczy: [
        { rys: 'drewno', x: 1395, y: 1085, szer: 78, promien: 22 },
        { rys: 'beczka', x: 765, y: 1012, szer: 40, promien: 17 },
        { rys: 'beczka', x: 737, y: 1034, szer: 36, promien: 15, lustro: true },
      ],
      // E0.3i: las (liczby przeniesione ze swiat.js bez zmian). ile: najwięcej drzew, prob: ile losowań, odstep: najmniejsza odległość
      // między drzewami (kepy: [szansa, duży, mały] odstęp losowany), wolne: pola bez drzew (elipsa rx/ry/r, pas pol/y0/y1, koło r/sy),
      // rysunki: gatunki z wagami (suma 100), odDrogi: drzewa dalej od drogi niż szerokość drogi × odDrogi.
      // Martwe drzewa tylko na wyspach (naWyspie), nie przy chacie wiedźmy i kładce (chataWiedzmy: [bok, góra, dół]), nie przed pochodniami
      // (latarnie: [bok, góra, dół]), nie na wodzie (glebia) ani przy kładkach (kladki). nasada: kółko zderzenia u nasady pnia [od, do, × wysokość].
      las: {
        ile: 150, prob: 8000, odstep: 105, odDrogi: 0.75,
        wolne: [{ x: 1600, y: 1150, rx: 430, ry: 260, r: 0.85 }],   // środkowa wyspa wolna: tu się walczy
        naWyspie: 0.9, chataWiedzmy: [40, 60, 260], latarnie: [140, 90, 280], glebia: 0.15, kladki: 60,
        rysunki: [['swierk_b', 8], ['martwe_a', 24], ['martwe_b', 24], ['zlamane', 16], ['mszyste', 12], ['pien', 8], ['kloda', 8]],   // v182–v184 (Patryk): martwy las
        nasada: [26, 34, 0.13],   // audyt_v348 (02_Bagno)
        // E0.3l: audyt_v348 (02_Bagno): leżąca kłoda ma 3 zachodzące na siebie koła po skosie wzdłuż korpusu (t: miejsca na pniu 0–1);
        // blokują pień, nie blokują beczek ani kładki. Bez tego kłoda ma jedno małe niskie koło w środku (przewrót je przeskakuje).
        kloda: { t: [0.22, 0.50, 0.78], promien: 14 },
      },
      // E0.3j: ozdoby (liczby przeniesione ze swiat.js bez zmian). polana i las: rysunki na otwartym środku i w lesie.
      // ile: najwięcej ozdób, prob: ile losowań, srodek: elipsa otwartego środka (q: próg), pustySrodek: szansa, że na środku nic nie wyrośnie.
      // Nic w wodzie (glebia) ani przy chacie wiedźmy (chataWiedzmy: [bok, góra, dół]). przyPalach: kępy trzcin przy palach chaty i kładce
      // ({ slup }: od pala, { kladka: true }: od dolnego końca kładki, { kladka: f }: od miejsca f na kładce). trzciny: w płytkiej wodzie (glebia od–do).
      ozdoby: {
        polana: ['bloto', 'bloto', 'mech_a', 'mech_c', 'mech_d', 'trawa_c', 'trawa_d', 'trawa_f', 'trawa_g', 'ziemia_d'],
        las: ['mech_a', 'mech_b', 'mech_c', 'mech_d', 'mech_e', 'bloto', 'bloto', 'trawa_c', 'trawa_d', 'trawa_f', 'krzak_a'],
        ile: 420, prob: 9000,
        srodek: { x: 1600, y: 1260, rx: 980, ry: 700, q: 0.92 }, pustySrodek: 0.75,
        glebia: 0.2, chataWiedzmy: [20, 40, 20],
        przyPalach: [   // v193 (Antigravity); v195 (Antigravity, bagno 4): kępy nachodzące na sam dolny stopień i brzeg kładki
          { slup: 0, dx: 6, dy: 8, rys: 'trawa_c' }, { slup: 1, dx: -8, dy: 9, rys: 'trawa_d' }, { slup: 2, dx: 9, dy: 7, rys: 'trawa_f' },
          { slup: 6, dx: -7, dy: 8, rys: 'trawa_c' }, { slup: 9, dx: 8, dy: 6, rys: 'trawa_d' },
          { kladka: true, dx: -34, dy: 14, rys: 'trawa_f' }, { kladka: true, dx: 30, dy: 10, rys: 'trawa_c' },
          { kladka: true, dx: -8, dy: 5, rys: 'trawa_d' }, { kladka: true, dx: 14, dy: 3, rys: 'trawa_f' }, { kladka: 0.88, dx: -30, dy: 6, rys: 'trawa_c' },
        ],
        trzciny: { ile: 260, prob: 20000, glebia: [0.05, 0.85], podChata: 220, odst: 46, rysunki: ['trawa_c', 'trawa_d', 'trawa_f', 'trawa_c', 'trawa_d'] },
      },
      // audyt_v348 (02_Bagno Paczka 2.5 #1 + 2.6 #1): collidery 2 latarni, 2 omszałych pniaków, totemu wiedźmy i brzegu zatopionego czółna
      kola: [
        { x: 1218, y: 1095, promien: 16 },
        { x: 1470, y: 1325, promien: 16 },
        { x: 1285, y: 1255, promien: 24 },
        { x: 1311, y: 1259, promien: 16 },
        { x: 1905, y: 1250, promien: 24 },
        { x: 1879, y: 1254, promien: 16 },
        { x: 1665, y: 950, promien: 18 },
        { x: 1985, y: 1325, promien: 22 },
      ],
      progBohatera: 0.02,                            // bohater nie wchodzi do wody wcale (27 XI 23:34)
      kartkaStart: { x: 1640, y: 705 },              // pierwsza kartka: w izbie wiedźmy, przy stole
      // Miejsca do obejrzenia. przy: punkt liczony w swiat.js (ognisko, stos, kociol), dx/dy: przesunięcie od niego.
      miejsca: [
        { id: 'ognisko', opcja: true, nazwa: 'ognisko', przy: 'ognisko', dy: 20, mysl: 'Ognisko na wyspie, kamienie mokre od mgły. Jedyne suche miejsce w okolicy.', wsk: 'Na wyspie ktoś ułożył kamienie pod ogień.' },
        { id: 'kociol', nazwa: 'kocioł', przy: 'kociol', dy: 12, mysl: 'Kocioł nad żarem. W środku coś gęstego, jeszcze ciepłe. Pachnie ziołami i krwią.', wsk: 'Na pomoście przed chatą coś bulgocze. Ktoś tu gotował.' },
        { id: 'chata', nazwa: 'izbę wiedźmy', x: 1560, y: 690, mysl: 'Słoje, zioła, czaszki na półkach. Na stole otwarta księga. Świeca jeszcze się pali, a wiedźmy nie ma.', wsk: 'Chata na palach, drzwi zamknięte. Ktoś w niej mieszka?' },
        { id: 'stos', opcja: true, nazwa: 'drewno', przy: 'stos', mysl: 'Suche polana złożone na wyspie. Tutaj suche jest cenniejsze od złota.', wsk: 'Ogień pod kotłem trzeba czymś karmić.' },
        { id: 'kladka', nazwa: 'kładkę', nagroda: 8, x: 1100, y: 1068, mysl: 'Zatopiona łódka w trzcinach. Ktoś próbował ominąć groblę i chatę Wiedźmy bokiem. Bagno nie puszcza nikogo.', wsk: 'Na zachód prowadzą deski nad wodą.' },
        { id: 'woz', nazwa: 'beczki', nagroda: 10, x: 752, y: 1072, mysl: 'Beczki w błocie, rozbite. Na denku wypalony herb: ten sam, co na pancerzu rycerza. Był tu przede mną.', wsk: 'Na zachodniej wyspie coś leży w błocie.' },
        { id: 'totem', nazwa: 'kamień ze znakiem', x: 2580 - 30, y: 1050 + 25, mysl: 'Półksiężyc i trzcina wyryte w kamieniu. Znak z amuletu. Ręka płonie, woda wokół się burzy.', wsk: 'Na wschodniej wyspie stoi kamień. Amulet ciąży w dłoni.' },
      ],
    };
  })(),
};
