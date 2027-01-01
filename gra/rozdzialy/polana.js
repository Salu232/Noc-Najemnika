// Rozdział 1: Polana we mgle. Opis rozdziału jako dane (E0.3): kod pyta o to, co tu jest, a nie „czy to Polana”.
// Etapy nocy: wrogów przybywa stopniowo (Patryk, 23 XI).
// z: z których mgieł wychodzą, co: odstęp między kolejnymi w sekundach.
// Patryk, 24 XI 18:06: „z początku fali przeciętne, ale z każdą nową falą jest ich więcej i są bardziej agresywne”.
// zlosc: mnożnik szybkości i czasu odpoczynku po ataku (mniej odpoczynku to częstsze ataki).
// Do 24 XI etapy miały 1, 3, 16 i 1 + 8 potworów, wszystkie tak samo szybkie.
// 25 XI 13:12, Patryk: fale mocniejsze, potwory trudniejsze, od pierwszej fali więcej potworów.
// Było: 2, 5, 12, kolos + 14 ghuli; złość tylko szybkość i odpoczynek. Teraz 5, 9, 16, dwa kolosy + 18 ghuli,
// a złość dokłada też życie (mnożnik, zaokrąglony) i siłę ciosu.
import { wybierzRzuty } from './rzuty.js';   // v789: noże od Polany
import wzorce from './polana-wzorce.js';   // v585
// v735 (szkic Sala, 25 XII): następne grupy wchodzą, gdy żyje jeszcze 1–3 (dotąd dopiero po wszystkich); każda fala cięższa od poprzedniej. Pomiar: testy/noc-logika.mjs, NIES=1
const fale = [
  {
    // v669 (PLAN_FALE_POLANA §4, Sal 23 XII: „1 fala jest słaba i ona nawet nie uczy gracza”): trzy akty. Najpierw dwa ghule (cios i blok), potem Bestia sama (unik), na końcu razem.
    // akt: następny rusza, gdy zostanie `gdy` potworów z poprzedniego; nauka: tyle pierwszych ataków potwór zapowiada dłużej; uczy: znaki nad bohaterem (ostrzezenia.js)
    nazwa: 'Coś przy totemach',
    mysl: 'Ręka pali. Powietrze pęka jak lód.',
    zlosc: { szybkosc: 1.05, odpoczynek: 0.92, zycie: 1.05, obrazenia: 1.35 },
    srednia: { szybkosc: 1.18, odpoczynek: 0.68, zycie: 1.85, obrazenia: 1.4 },   // v830: Średnia dostaje własne liczby, żeby noc rosła równo, a nie dopiero od trzeciej fali (pomiar: narzedzia/balans)
    trudna: { szybkosc: 1.14, odpoczynek: 0.8, zycie: 1.7, obrazenia: 1.4 },   // v575: trudność „Trudna” (dane.js, TRUDNOSCI)
    uczy: true,
    grupy: [
      { typ: 'ghul', ile: 2, z: ['zachod'], co: 3.5, nauka: 2 },
      { typ: 'bestia', ile: 1, z: ['poludnie'], co: 0, od: 1, akt: 1, gdy: 1, nauka: 1 },
      { typ: 'ghul', ile: 4, z: ['zachod'], co: 0.6, od: 1, akt: 2, gdy: 2 },
      { typ: 'ghul', ile: 4, z: ['wschod'], co: 0.6, od: 2, akt: 2, gdy: 2 },
      { typ: 'bestia', ile: 1, z: ['poludnie'], co: 0, od: 4, akt: 2, gdy: 2 },
    ],
  },
  {
    // audyt_v348 (01_Polana Paczka 2 #4): Fala 2 — Test (mieszanka szybkich bestii i wolniejszych ghuli + wiedźma)
    nazwa: 'Kilku',
    mysl: 'Więcej oczu. Trzymaj się ognia.',
    przerwa: 26,
    przed: ['Co to było? Karczmarka mówiła, że stąd wychodzi się czystym.', 'Nikt nie chciał mnie tu prowadzić. Chcieli, żebym przyszedł sam.', 'Wrócą. Drewno do ognia, mikstury, ostry miecz. Muszę być gotowy.'],
    zlosc: { szybkosc: 1.14, odpoczynek: 0.8, zycie: 1.15, obrazenia: 1.25 },
    srednia: { szybkosc: 1.21, odpoczynek: 0.72, zycie: 1.85, obrazenia: 1.3 },
    trudna: { szybkosc: 1.24, odpoczynek: 0.66, zycie: 1.65, obrazenia: 1.35 },
    grupy: [
      // v676 (PLAN_FALE_POLANA §4): trzy akty, które uczą, kogo bić najpierw. PO_SWIECA (świeca pod kapliczką): o dwa ghule mniej, PO_SREBRO (zabrane srebro z miski): dwie Bestie więcej
      { typ: 'ghul', ile: 6, z: ['wschod'], co: 0.5, mniej: { PO_SWIECA: 1 } },                                  // pierwszy szał krwi
      { typ: 'bestia', ile: 1, z: ['poludnie'], co: 0, od: 4 },
      { typ: 'wiedzma', ile: 1, z: ['poludnie'], co: 0, od: 1, akt: 1, gdy: 3 },                               // pierwsza nić
      { typ: 'ghul', ile: 4, z: ['poludnie'], co: 0.6, od: 2, akt: 1, gdy: 3 },
      { typ: 'bestia', ile: 3, z: ['zachod', 'wschod'], co: 1.5, od: 1, akt: 2, gdy: 3 },                        // skaczą na zmianę
      { typ: 'wiedzma', ile: 1, z: ['zachod'], co: 0, od: 2.5, akt: 2, gdy: 3 },
      { typ: 'ghul', ile: 4, z: ['zachod', 'poludnie'], co: 0.7, od: 3.5, akt: 2, gdy: 3, mniej: { PO_SWIECA: 1 } },
      { typ: 'bestia', ile: 2, z: ['zachod', 'wschod'], co: 2.2, od: 7, akt: 2, gdy: 3, flaga: 'PO_SREBRO' },
    ],
  },
  {
    // audyt_v348 (01_Polana Paczka 2 #4): Fala 3 — Kryzys (uderzenie z dwóch stron naraz + wzmocniony Kolos z obstawą)
    nazwa: 'Horda',
    mysl: 'Idą wszystkie naraz.',
    przerwa: 24,
    przed: ['Cisza. Za cicha.', 'Ręka pali. Czuję je w niej, zanim je zobaczę.', 'Zbierają się. Wszystkie.'],
    zlosc: { szybkosc: 1.16, odpoczynek: 0.82, zycie: 1.15, obrazenia: 1.1 },   // v738: potworów jest 26 zamiast 17, więc na Zwykłej każdy bije lżej (było 0.78, 1.2, 1.25)
    srednia: { szybkosc: 1.2, odpoczynek: 0.82, zycie: 1.75, obrazenia: 1.0 },
    trudna: { szybkosc: 1.28, odpoczynek: 0.62, zycie: 1.6, obrazenia: 1.25 },
    grupy: [
      // v676 (PLAN_FALE_POLANA §4): dwie strony naraz, trzęsienie ziemi, Kolos pod nicią, a w połowie jego życia dwie Bestie
      // v738 (nagranie Sala v26: „3 i boss dalej nie czuję tego”): pierwsze dziewięć padało bez jednej rany, potem 10 s pustki i 40 s sam na sam z Kolosem. Teraz zakładka jak w fali 2, a przy Kolosie cały czas ktoś jest
      { typ: 'ghul', ile: 4, z: ['zachod'], co: 0.45 },
      { typ: 'ghul', ile: 4, z: ['wschod'], co: 0.45, od: 1.5 },
      { typ: 'bestia', ile: 2, z: ['poludnie'], co: 1.2, od: 3 },
      { typ: 'kolos', ile: 1, z: ['poludnie'], co: 0, od: 3.5, akt: 1, gdy: 4, trzesie: 3.5 },
      { typ: 'wiedzma', ile: 1, z: ['wschod'], co: 0, od: 4, akt: 1, gdy: 4 },
      { typ: 'ghul', ile: 4, z: ['zachod', 'wschod'], co: 0.7, od: 4.5, akt: 1, gdy: 4 },
      { typ: 'ghul', ile: 4, z: ['zachod'], co: 0.6, od: 0.5, akt: 2, gdy: 3 },
      { typ: 'bestia', ile: 1, z: ['wschod'], co: 0, od: 2, akt: 2, gdy: 3 },
      { typ: 'bestia', ile: 2, z: ['zachod', 'wschod'], co: 1.5, od: 0.5, akt: 3, gdy: 0, polowa: 'kolos' },     // ruszają, gdy Kolos straci połowę życia
      { typ: 'ghul', ile: 3, z: ['poludnie'], co: 0.6, od: 2.5, akt: 3, gdy: 0, polowa: 'kolos' },
    ],
  },
  {
    // audyt_v348 (01_Polana Paczka 2 #4): Fala 4 — Boss Rycerz (walka na śmierć i życie: serie 2–3 ciosów + furia < 45% HP)
    nazwa: 'Rycerz',
    mysl: 'Przy drodze ktoś stoi. Nie oddycha jak człowiek.',
    // v511 (R1 §5.2): Rycerz mówi łamanym głosem, najwyżej cztery linijki (czwarta przy śmierci: poBossie niżej)
    wFali: [{ staje: true, po: 9, tekst: 'Nie tędy… Zawróć.', kto: 'rycerz' }, { klatwa: true, tekst: 'Nie sięgaj po nią! Nie sięgaj!', kto: 'rycerz' }, { bossZycie: 0.5, tekst: 'Nie poznaję… Cofnij się. Ostatni raz.', kto: 'rycerz' }],
    przerwa: 30,
    przed: ['Koniec? Tyle ich padło…', 'Nie. Mgła nie odchodzi, a ręka dalej pali.', 'To nie było ostatnie. Wypij, póki możesz.'],
    zlosc: { szybkosc: 1.28, odpoczynek: 0.55, zycie: 1.65, obrazenia: 1.33 },   // v727 (Sal 25 XII: „taki słabszy się zrobił, jak na trudnym gram, to jaki on musi być na prostym”; od v725 łatwiej go czytać i parować): życie było 1.45, ciosy 1.28
       // v610: ciosy 1.28 (było 1.4), żeby Polana była najłatwiejsza z trzech map
    srednia: { odpoczynek: 0.5, zycie: 2.2, obrazenia: 1.5 },
    trudna: { szybkosc: 1.35, odpoczynek: 0.42, zycie: 3.1, obrazenia: 1.95 },   // v738: życie było 2.75, ciosy 1.68; v727: było 0.45, 2.3 i 1.52
       // v610: było 2.9 i 1.75
    grupy: [
      { typ: 'rycerz', ile: 1, z: ['boss'], co: 0, od: 3 },
      // v594 (SKLEP_EKONOMIA_PROPOZYCJA.md pkt 7: „zero tłumu”): pojedynek z Rycerzem jest sam na sam; było też 4 ghule od 14 s i bestia od 32 s
    ],
  },
];

// Kartki z dziennika rycerza (25 XI, historia Patryka): przeklęty najemnik szuka w przeklętym domku sposobu
// na własną klątwę. Przed nim był tu rycerz, który jej uległ (boss ostatniej nocy). Jedna kartka na każdą falę;
// leży na polanie od początku fali, aż ją podniesiesz. Gra stoi, póki czytasz.
const KARTKI = [
  // pierwsza leży w chacie: bohater przeszukuje ją, bo w wiosce słyszał, że tu można zdjąć klątwę (Patryk, 25 XI 20:35)
  { gdzie: { izba: true, x: 1238, y: 1116 },   // Polana #10 (18 XII): było 1700, 975, czyli w pasie podłogi za przednią ścianą, gdzie kartki prawie nie było widać
    tekst: 'Dotarłem. W wiosce mówili, że w tej chacie klątwa schodzi z człowieka. Chata stoi pusta, ale w palenisku jeszcze żar, a na posłaniu odcisk czyjegoś ciała. Ktokolwiek tu mieszkał, wyszedł w pośpiechu. Zostanę na noc i poszukam, jak on to zrobił.' },
  { gdzie: { dx: 290, dy: -40 }, tekst: 'Wychodzą z mgły, kiedy ogień przygasa. Za dnia przeszukuję chatę: zioła, znaki, cokolwiek. Znalazłem tylko imiona wyryte w belce nad drzwiami. Pięć imion, każde inną ręką. Ostatnie ktoś zdrapał, wióry jeszcze jasne. Nie wiem, kto i po co.', potem: 'Imiona. Chata zbierała ludzi długo przede mną.' },   // v511 (R1 §4.2)
  { gdzie: { dx: 130, dy: 250 }, tekst: 'Klątwa daje siłę, kiedy jej się poddaję. Wczoraj rozbiłem nią trzy bestie naraz i przez chwilę nie czułem bólu. Nie czułem też dłoni. Wiedźma z bagien się śmiała: ta chata nie zdejmuje klątwy, tylko szuka następcy. Następcy czego? Nie powiedziała.', potem: '„Szuka następcy.” To nie brzmi jak lekarstwo.' },
  { gdzie: { dx: -320, dy: -10 }, tekst: 'Jeśli to czytasz, jesteś tu, bo ja przestałem być sobą. Nie sięgaj po klątwę, choćby było ciężko. Każde uderzenie nią to krok bliżej mnie. Będę czekał przy ogniu ostatniej nocy. Nie idź za bagna. Cokolwiek ci tam obiecają, obiecują dla siebie. Wybacz, jeśli cię nie poznam.' },
];

export default {
  id: 'polana', numer: 1, akt: 1,
  nazwa: 'Polana',                       // slot zapisu, „Kontynuuj”, mapa pod M
  naglowek: 'Rozdział I · Polana we mgle',   // E0.3ay: nagłówek dziennika (L)
  noce: 1,
  rano: { dalej: 'bagno', warunki: ['boss'] },   // dokąd prowadzi zapis o poranku i po czym
  // E0.3bc (było w main.js): ekran świtu. tytul: napis albo { boss, inaczej }. teksty: pierwszy pasujący z boss (po bossie), rozmowa
  // (po rozmowie z wiedźmą), inaczej; każdy to napis albo [z żarem klątwy, bez żaru]. ruszaj: przycisk drogi dalej, dalej: tekst pod nim
  // (oba tylko, gdy rano.dalej i spełnione rano.warunki).
  swit: {
    tytul: { boss: 'Świt nad polaną', inaczej: 'Świt' },
    teksty: {
      boss: ['Rycerz leży w trawie, a słońce pierwszy raz od dawna dotyka polany. Klątwa zeszła z tego miejsca, ale żar pod Twoją skórą już nie gaśnie. Ręka pali, kiedy nie tniesz.',
        'Rycerz leży w trawie, a słońce pierwszy raz od dawna dotyka polany. Klątwa zeszła z tego miejsca, a żar pod Twoją skórą przygasa. Nie sięgałeś po nią bez potrzeby.'],
      inaczej: ['Mgła cofa się do lasu, ale żar pod skórą już nie gaśnie. Ręka pali, kiedy nie tniesz. Rycerz pisał, że domek szuka następcy.',
        'Mgła cofa się do lasu, a żar pod skórą przygasa. Nie sięgałeś po klątwę bez potrzeby. Może jednak da się ją zdjąć.'],
    },
    ruszaj: 'Ruszaj na bagno',
    dalej: 'To dopiero pierwszy etap. Rycerz pisał o bagnach wiedźmy: tam jest następny ślad.',
  },
  // E0.3ag (było w rysowanie.js): odcienie i światło. ziemiaTint/droga null: bez przyciemnienia; bloto: odcień łat błota na rozwidleniach;
  // ogien: blask ogniska (przesunięcie dx, kolor, średnica, krycie) i krąg światła w ciemności (swiatloDx, swiatlo)
  portalKlab: { czas: 1.25, ciezki: 1.6, od: 34, do: 84 },   // v811 (Sal: „żeby nie było za powolno”): było 1,75 dla wszystkich; ciezki: Kolos
     // v810 (Sal: „potwory wypadają w kłębie śluzu i popiołu i składają sobie kości, zanim wstaną”)
  portalOtwarcie: 2.75,   // v807: Rana potrzebuje czasu: krew płynie z dłoni, powietrze pęka, palce rozrywają. Potwory wychodzą o tej samej porze co dotąd względem otwartej rany
  // v844 (Sal 30.12: „mocniejszy kontrast i chiaroscuro”): nocny klimat lokacji, opis pól w klimat.js. Na innej mapie wystarczy wpis klimat: {}
  klimat: { rogLD: 0.24,
    nocJakWalka: true,   // v897 (Sal 1.01: „noce na polanie są za ciemne, czemu nie mogą być takie, jak walczysz z potworami”)
    dzien: { jasnosc: 1.95, cienie: 1.12, miekko: 0.12, swiatla: 0.26, nasycenie: 0.8, nocBezZmian: true, bezMroku: 0.8, barwa: [1.02, 1.0, 0.95], od: 0.36, do: 0.5 },   // v897 (Sal: „dzień powinien wyglądać jak świt”): cały dzień jasny jak świt, ciemnieje dopiero z zachodem (było od 0.24: każde obejrzane miejsce zabierało światło). v888 (Sal: „Najpierw Bagno, potem Polana”): ten sam spokojny dzień co na Bagnie, nocą bez zmian
    cienie: [   // ślady na ziemi względem ogniska: trzy kłody, pniak z siekierą, kowadło z osełką, studnia
    { a: [58, -46], b: [130, -14], r: 13, h: 26 }, { a: [-134, 50], b: [-58, 86], r: 13, h: 26 }, { a: [60, 86], b: [136, 44], r: 13, h: 26 },
    { a: [-327, -32], b: [-327, -32], r: 25, h: 44 }, { a: [202, 72], b: [230, 72], r: 24, h: 52 }, { a: [350, -10], b: [350, -10], r: 54, h: 70, max: 130 }] },
  rysunek: { drogaPoszarpana: true,   // E0.3be (było w obrazki.js): v197 brzegi drogi poszarpane, koleiny przerywane
    ziemiaTint: null, bloto: 0xc8c8cc,
    droga: { tint: 0xffffff, alfaLatki: 0.92, pas: { rys: 'koleiny', tint: 0xf4ece0, skala: 0.66,
      mal: { rys: 'bloto-droga', kafel: [610, 655], tint: 0xc9d0cc, niebo: [0.17, 0.19, 0.18] } } },   // v583: droga z koleinami i kałużami jak na Kurhanie, węższa
    // v583: trawa na łące, ściółka pod drzewami, wydeptane przy ognisku, furtce i na ścieżce do drogi (grunt.js): szer i r w j. świata
    grunt: { laka: 'laka', las: 'poszycie', ognisko: 190, place: [[1340, 1390, 120]], sciezki: [{ pkt: [[1560, 1480], [1640, 1550], [1720, 1580]], szer: 62 }, { pkt: [[1890, 1070], [1970, 1050], [2060, 1070]], szer: 58 }] }, ogien: { dx: 0, tint: 0xffffff, blask: 300, alfa: 0.55, swiatloDx: 0, swiatlo: 380 },
    oboz: { pien: { dx: -329, dy: -41, tint: 0xd4cdc4, wzorzec: true }, kowadlo: { dx: 205, dy: 78 }, kociolek: [-136, -30] },   /* v587: pniak z siekierą jest z wzorca chaty (wzorzec: true = bez osobnej grafiki), kociołek po lewej stronie ognia */   /* v509: osełka i kowadło polowe */ drewno: null, trup: 0xbc, kruk: 0xc8c8d0,
    // E0.3ai: portal: wir = wir w wodzie zamiast pękniętej ziemi; ziemia/szczelina: odcień obrazów (null = bez); obwodka i blask: żarzenie; kol/jasny: dym w szczelinie; drobiny, iskra, blysk: rysowane w środku
    portal: { rana: true, wir: false, odmiana: '-zar', ziemia: null, szczelina: null, obwodka: 0xe08048, blask: 0xff7a30, dym: 0x211a18, zamkniecie: 0xffa060, kol: 0x2a0a06, jasny: 0xff9050, drobiny: 0xff3a1a, iskra: 0xffb070, blysk: 0xffe0c0 },
    // E0.3aj: życie na mapie. iskry: z ogniska; szubienica: skrzyp przy wisielcu; dzikie: false = poza iskrami i szubienicą nic (zwierzęta, liście, mgła, deszcz, wilk);
    // miasto: szczury w mieście, wilk omija miasto; mokryDeszcz: większe krople na wodzie; wilkMysl: myśl bohatera przy pierwszym wilku
    zycie: { iskry: true, szubienica: false, dzikie: true, nietoperze: true, miasto: false, lis: true, zaby: false, wazki: false, ogniki: false, liscie: true, mgla: false, mokryDeszcz: false, kregi: false, pioruny: true, wilk: true, wilkMysl: true },
    // E0.3ak: cienie przy ziemi. drzewa: cień korony (× wysokość drzewa); korzenie: drzewa kd_ (Kurhan) mają plamę pod całym splotem korzeni;
    // podDrzewem: [dx, dy, szer × promień, wys × promień] przy pniu; podRzecza: [dx, dy, szer × szerokość, wys × szerokość, alfa] pod beczkami i drewnem
    cienie: { drzewa: { w: 0.42, h: 0.12, alfa: 0.8 }, korzenie: false, podDrzewem: [[3, 2, 5.2, 1.7], [2, 1, 2.8, 0.95]], podRzecza: [[2, 3, 1.24, 0.38, 0.9], [1, 1, 0.78, 0.22, 1]] },
    // E0.3am: pierwszy plan (mgla: odcień kłębów mgły, iskry: unoszące się iskry, winieta: ciemne gałęzie w rogach); kruki: naBeczce = kruk na tylnej beczce przy ognisku, stale: [x, y, wysokość, strona] kruków siedzących od startu
    przod: { mgla: 0xb8c0cc, iskry: true, winieta: true, gestosc: 0.46 }, kruki: { naBeczce: false, stale: [[1655, 1202, 74, -1, 95]] },   // v587: kruk siedzi na beczce przy drewutni z wzorca chaty
    // Sal 18 XII 11:06: ślady butów bohatera na ziemi (rysowanie.js): co krok jednostek drogi, leżą czas s (od połowy bledną), najwyżej ile naraz, wielkosc: mnożnik odcisku
    sladyButow: { bloto: { czas: 40, alfa: 0.85, ile: 170, plac: [1470, 1350, 400, 175], droga: 58 },   /* v632 (Sal: „dobre by było zostawianie śladów na tym błocie”): na podwórku, drodze i ścieżkach głębokie odciski, które deszcz powoli rozmywa; na trawie dalej ledwo widać */ krok: 30, czas: 10, alfa: 0.28, kolor: 0x15100a, ile: 80, wielkosc: 1.2 },   // Sal 11:15 „trochę za bardzo są widoczne”: alfa 0,55 → 0,28, wielkość 1,5 → 1,2
    // E0.3an: ognikiStale: [x, y, kolor] błędnych ogników dryfujących od startu; dymKlatwyOdRazu: dym klątwy z bohatera już przed totemem;
    // blyskiWyjscia: { x } złote błyski rano na dole mapy (wyjście dalej) albo null; swiatloDrzwi: mnożnik blasku z otwartych drzwi chaty
    ognikiStale: [], dymKlatwyOdRazu: false, blyskiWyjscia: null, swiatloDrzwi: 1,
    // E0.3ap: spiLezac: bez filmu snu (oboz-sen) bohater śpi widoczny, leżąc (ostatnia klatka upadku), zamiast znikać w posłaniu;
    // drzewaPrzygasaja: korony przygasają, gdy zasłaniają bohatera i potwory
    spiLezac: false, drzewaPrzygasaja: true,
    mglaNisko: false,
    // E0.3at: mokraZiemia: { ziemia, plamy, droga, drogaAlfa, drogaRozmycie } ciemniejsza mokra ziemia i rozmyta droga albo null;
    // ciemneDrzewa: { martwe, inne } mnożnik jasności drzew z arkusza albo null; noweDrzewa: [{ plik, ax, ay }] podmiana co 3. drzewa
    mokraZiemia: null, ciemneDrzewa: null, noweDrzewa: [],
    // E0.3au: kapliczka: kapliczka na skraju lasu (mapa.kapliczka); wiedzmaGuslarz: wiedźmy rysowane jako Skażony Guślarz; deszcz: krople na ekranie
    kapliczka: false,   // v585: kapliczka ze stopniami jest z wzorca Sala (polana-wzorce.js), stara grafika już nie stoi
    wiedzmaGuslarz: true, deszcz: true,
    rekwizyty: null },   // E0.3av: rekwizyty: położenia rekwizytów Bagna (latarnie, tatarak, żaby…) albo null   // E0.3ar: mglaNisko: płaty mgły płynące nisko nad ziemią między drzewami i postaciami   // E0.3ah: pień w obozie, stos drewna (null = bez przyciemnienia), ciała (szarość), kruki
  // E0.3ae (było w walka.js): rano bohater wychodzi drogą na północ (za chatą, przez las); na skraju mapy zdarzenie zmienia mapę.
  // Podpowiedź w drodze co `co` sekund, gdy nic nie mówi.
  wyjscieRano: { strona: 'polnoc', zdarzenie: 'na-bagno', podpowiedz: 'Za chatą, po prawej, droga idzie na północ przez las. Tamtędy na bagna.', co: 22,
    wyruszenie: 'Bagna wiedźmy są na północy. Za chatą zaczyna się droga przez las.' },   // E0.3bb (było w walka.js): myśl po „Ruszaj na bagno”
  // E0.3bb (było w main.js): przyciski prób w pauzie. przeskok: „Próba: …” (cel i napis); skokDoKonca: przycisk „do wiedźmy” (etap ostatniej ciszy) albo brak
  proby: { przeskok: { cel: 'bagno', napis: 'Próba: przeskocz na bagno' } },
  // E0.3ac (było w walka.js): myśli bohatera o świcie po bossie (czas w s, tekst albo [przy żarze, bez żaru])
  switPoBossie: { rano: true, kwestie: [   // v827: rano: mówi je dopiero po filmie i karcie, w drodze (wcześniej przepadały w kolejce za ostatnimi słowami Rycerza)
    [4.5, 'Świt. Mgła cofa się do lasu.'],
    [9, 'Klątwa zeszła z tej polany. Czuję to w ziemi.'],
    [13.5, ['Ze mnie nie zeszła. Ręka dalej pali.', 'Ze mnie jeszcze nie. Ale żar przygasa.']],
    [18, 'Rycerz pisał o bagnach wiedźmy. Tam jest następny ślad.'],
  ] },
  grafika: { ziemia: 'ziemia.webp', drogaKafel: 'polana/droga.webp', nowePliki: { 'polana/wz-chata': 'polana/wz-chata3', 'polana/wz-chata-zaslony': 'polana/wz-chata-zaslony3', 'polana/wz-chata-izba': 'polana/wz-chata-izba2', 'polana/wz-chata-otw': 'polana/wz-chata-drzwi' }, obrazyRekwizytow: ['kurhan/koleiny', 'polana/bloto-droga', 'polana/laka', 'polana/poszycie', ...wzorce.flatMap(w => ['polana/wz-' + w.id, 'polana/wz-' + w.id + '-zaslony', ...Object.keys(w.osobne || {}).map(n => 'polana/wz-' + w.id + '-' + n)])], paralaksa: 'polana', portal: 'portal-ziemia', trawaWysoka: 'trawa-wysoka' },   // Polana P3: wysokie kępy trawy od Sala (grafika/trawa-wysoka.webp)
  prolog: { tekst: 'prolog', glos: 'prolog-', tlo: null },
  // E0.3bd (było w main.js): muzyka. walka: utwór w walce, pierwszy pasujący z boss (żywy boss), wrog ([nazwa wroga na mapie, utwór]),
  // odEtapu ([fala, utwór]), odNocy ([noc, utwór]), inaczej. spokoj: utwór poza walką; dzien: utwór rano (świt i droga), który też
  // przenika jak zmierzch; ognisko: { utwor, blizej, zachod }: przy ognisku (bliżej niż px) albo gdy słońce zaszło dalej niż zachod.
  // mapaM: mapa pod M: tytul ({noc}: numer nocy), woda: całe tło wodą z wyspami i kładkami, chata: chata na mapie.
  dzwiek: { zestaw: 'polana', ambient: 'polana-ambient', odglosy: ['rycerz-przemiana', 'rana-rozdarcie', 'rana-zszycie', 'szept-borut-1', 'szept-borut-2', 'szept-borut-3'], wilk: true,
    muzyka: { walka: { boss: 'polanaBoss', inaczej: 'polanaWalka' }, spokoj: 'polanaZmierzch', cisza: 'polanaZmierzch', swit: 'polanaSwit' } },   // v512: cisza: noc bez potworów; swit: po bossie (zamiast switKurhan)
  // E0.3bf (było w dziennik.js): dziennik (L). izba: miejsca w izbie i napis, jak do niej wejść ({E}: klawisz albo napis na dole);
  // pierwszaKartka: gdzie leży pierwsza kartka (null: nie ma jej w zadaniach ani w liczniku zmierzchu); obejrzane: cel, gdy wszystko obejrzane;
  // poslanie: zadanie „Odpocznij na posłaniu” w ciszy; starzec: gdzie stoi; wiedzmaKleczy: zadanie rozmowy z klęczącą wiedźmą;
  // kociolIPochodnie: zadania kotła, ziela i pochodni; rano: droga dalej po świcie (dokad: drogaPolnoc, koniecGrobli albo obozy: [, gdzie…]);
  // kopiec: zadanie po Wędrowcu, gdy kopiec stoi otworem
  dziennik: {
    izba: { miejsca: ['palenisko', 'poslanie'], tekst: 'W izbie chaty: podejdź do drzwi, otwórz je ({E}) i wejdź.' },
    pierwszaKartka: 'Leży na podłodze w izbie chaty. Otwórz drzwi ({E}), wejdź i podejdź do niej, a podniesie się sama.',
    obejrzane: 'Wszystko obejrzane. Zaraz zapadnie noc: trzymaj się ognia.',
    poslanie: true, starzec: 'Stoi przy drodze',
    rano: { tytul: 'Ranek', cel: 'Idź na bagno: drogą na północ, przez las.', zadanie: 'Idź drogą na bagna',
      opis: 'Za chatą, po prawej, droga skręca na północ przez las. Idź nią do górnego skraju mapy.', dokad: 'drogaPolnoc' },
  },
  mapaM: { tytul: 'Polana', chata: true },
  fale,                                  // fale nocy po kolei (E0.3b, wcześniej ETAPY w dane.js)
  // E0.3c: co u starca i u Kowala zależy od rozdziału (reszta towarów i cen w dane.js: HANDLARZ, SPRZET)
  // E0.3be (było w main.js): handel.nicNaSprzedaz: napis w sprzedaży, gdy nie ma czego sprzedać; handel.talizmany: starzec sprzedaje talizmany;
  // kowal.przekuj: Kowal przekuwa rękojeść ze skrzyni w miecz rycerza
  monetyNaStart: 12,   // v600 (SKLEP_EKONOMIA §3): razem z kapliczką 20, na jedną rzecz u Starca przed pierwszą nocą
  starzecPoObejrzeniu: true,   // v600: przed nocą przychodzi dopiero, gdy zostaje sam totem (wcześniej „Chata, ognisko i nikogo”)
  // v637 (R1_POLANA §4.3, Paczka B): Starzec z latarnią po falach 1–3 (klucz = numer odpartej fali). Najpierw rozmowa, potem sklep (walka.js jak na Bagnie).
  // Pytanie raz zadane nie wraca (flaga PO_S…). wyborNaKoncu: jego jedyne pytanie; odpowiedź pamięta na Bagnie. wejscie: myśl, gdy w mgle widać światło; wyjscie: tuż przed następną falą.
  wizytyStarca: (() => {
    const P = (nr, pyt, odp, gdy = {}) => ({ id: 'sp' + nr, flaga: 'PO_S' + nr, gdy: { ...gdy, bez: ['PO_S' + nr] }, pyt, odp });
    const P13 = [P(1, 'Skąd się tu wziąłeś?', [{ t: 'Chodzę, gdzie ludzie płacą. Najlepiej płacą tam, gdzie boli.', g: 'starzec-p1' }]),
      P(2, 'Ta chata zdejmuje klątwę?', [{ t: 'Nie. Kto mówi inaczej, mówi, bo mu się opłaca. Ktoś tę plotkę puścił i ktoś ją karmi. Ja tylko sprzedaję tym, co przychodzą.', g: 'starzec-p2' }]),
      P(3, 'Widziałeś tu kogoś takiego jak ja?', [{ t: 'Widziałem już takich jak ty.', g: 'starzec-p3a' }, { b: 'Co się z nimi stało?', t: 'Zależy, kto ile wytrzymał.', g: 'starzec-p3b' }])];
    const P45 = [P(4, 'Mieszkał tu ktoś w zbroi.', [{ t: 'Ten w żelazie? Płacił bez targu. Tacy mają krótko.', g: 'starzec-p4' }]),
      P(5, 'Szare płótno na totemie. Czyje?', [{ t: 'Nie moje. I nie biorę w zastaw nic, co tak związane. Następne pytanie.', g: 'starzec-p5' }], { flagi: ['PO_SZARY'] })];
    const P6 = P(6, 'Ten w żelazie miał dziecko?', [{ t: 'Nie pytam klientów, co mają w domu. Pytam, czy zapłacą.', g: 'starzec-p6' }], { jednaZ: ['PO_ZAB', 'PO_KON', 'PO_SKRAWEK'] });
    return {
      1: { wejscie: 'Z mgły idzie światło. Za wolne na potwora.',
        baza: [{ t: 'Spokojnie. Ja tylko sprzedaję. Mam tyle czasu, ile mgła mi da.', g: 'starzec-polana-1' }, { t: 'Latarnia trzyma je z dala, ale nie długo. Targujemy się szybko.', g: 'starzec-polana-2' }], pytania: P13,
        koniec: [{ t: 'A ty? Ktoś na ciebie czeka?', g: 'starzec-koniec' }], wyborNaKoncu: true,
        wybor: [{ id: 'nikt', pyt: 'Nikt.', flaga: 'STARZEC_NIKT', odp: [{ b: 'Nikt.', t: 'Tacy też mówili.', g: 'starzec-koniec-nikt' }] }, { id: 'zamk', pyt: 'Nie twoja sprawa.', flaga: 'STARZEC_ZAMKNIETY', odp: [{ b: 'Nie twoja sprawa.', t: 'Słusznie.', g: 'starzec-koniec-zamk' }] }],
        wyjscie: [{ t: 'Idą. Słyszysz? Ja też nie chcę. Wrócę, jak je odeprzesz.', kto: 'starzec' }, { t: 'Światło gaśnie w mgle. Nikt go nie goni.' }] },
      2: { baza: [{ t: 'Żyjesz. Dobrze. Martwi nie kupują.', g: 'starzec-polana-2a' }], pytania: [...P13, ...P45], wyjscie: [{ t: 'Nie siadam przy ogniu. Ogień zbiera ciekawskich.', kto: 'starzec' }] },
      3: { baza: [{ t: 'Trzeci raz. Zwykle kończą na drugim. Nie podejdę bliżej. Mgła się układa, jakby czekała.', g: 'starzec-polana-3a' }], pytania: [...P13, ...P45, P6],
        wyjscie: [{ t: 'Co przyjdzie teraz, nie kupuje. Bierze.', kto: 'starzec' }, { t: 'Wie, kiedy iść. Zawsze wie.' }, { t: 'Światło stoi na skraju mgły. Potem się odwraca.' }] },
    };
  })(),
  handel: { dzwonek: true, napoje: [], olejLup: { pazur: 2 }, rzuty: wybierzRzuty('noze', 'pochodnia'), zobaczyl: 'Starzec z latarnią. Przy drodze, w środku nocy. Jak on tu przeszedł przez mgłę?',
    nicNaSprzedaz: 'Nie masz nic, co by go zainteresowało. Pazury, kły i krew z potworów kupi chętnie.' },
  kowal: {                               // poziomy 2 i 3 ostrza i pancerza (poziom 1 jest wspólny)
    ostrze: [{ cena: 40, lup: { pazur: 4 }, opis: 'Szlifowane pazurami: cięcia o 30% mocniejsze, zamach o 8% szybszy.' },
      { cena: 70, lup: { helm: 1 }, opis: 'Hartowane w żarze przyłbicy: cięcia o 45% mocniejsze, mocny cios przebija pancerz pełzacza.' }],
    pancerz: [{ cena: 40, lup: { kiel: 1 },   /* v893 (Sal 1 I, ekonomia 3.3): było 2, a w falach jest jeden Kolos */ opis: 'Kolczuga: rany o 15% lżejsze, trucizna z kałuż rani o połowę słabiej.' },
      { cena: 70, lup: { krew: 1 }, opis: 'Kolczuga natarta krwią wiedźmy: +25 życia, chwyt topielca trwa o połowę krócej.' }],
  },
  kartki: KARTKI,                        // kartki dziennika rycerza, po jednej na falę
  // v511 (R1 §3.8): wybór przy posłaniu (ekran decyzji, jak księga na Bagnie). przedmiot: trafia do plecaka.
  wybory: { kon: { serce: 'kon', tytul: 'Drewniany koń', tekst: 'W kurzu przy posłaniu dwa rodzaje śladów: duże buty i małe, bose stopy. Stare, kurz je wyrównał. Pod słomą drewniany koń, obgryziony po uszach, wygładzony od trzymania.',
    opcje: [{ napis: 'Zabierz konia', flaga: 'PO_KON', mysl: 'Zabieram. Sam nie wiem po co.', przedmiot: 'kon' }, { napis: 'Zostaw', flaga: 'PO_KON_ZOSTAWIONY', mysl: 'Nie moje. Zostaje.' }] },
    // v625 (ECHA_SNY_WYBORY §2). Skutki: druga fala wyżej w tym pliku (mniej, flaga). Myśl o monetach w komnacie ojca: rozdział 4
    miska: { tytul: 'Miska pod kapliczką', tekst: 'Pod świecami gliniana miska. Kilkanaście srebrnych monet, sczerniałych od deszczu. Ktoś przynosił po jednej.',
      opcje: [{ napis: 'Zapal świecę', flaga: 'PO_SWIECA', mysl: 'Nie wiem, za kogo. Niech się pali.' }, { napis: 'Zabierz srebro', flaga: 'PO_SREBRO', mysl: 'Srebro to srebro.', monety: 20 }] } },
  sny: [{ id: 'kon', grafika: 'sny/sen-1.webp', dzwiek: 'noz', tekst: 'Ktoś struga przy ogniu. Z drewna wychodzi jedno ucho, potem drugie. Widzę tylko ręce. Jedna jest czarna.' }],   // v626 (ECHA_SNY_WYBORY §3): pierwszy sen w chacie
  rekwizytyWyborow: [
    { plik: 'polana/miska-srebro.webp', x: 726, y: 912, szer: 34, bez: ['PO_SWIECA', 'PO_SREBRO'] }, { plik: 'polana/miska-pusta.webp', x: 726, y: 912, szer: 34, gdy: ['PO_SREBRO'] },
    { plik: 'polana/miska-swieca.webp', x: 726, y: 912, szer: 34, gdy: ['PO_SWIECA'], plomien: [740.4, 898.5] }],
  // v511 (R1 §5.4–5.5): po śmierci Rycerza po kolei (s od śmierci), potem amulet (flaga PO_AMULET, nie liczy się do OJCIEC)
  poBossie: [{ t: 0.3, tekst: 'Nie dawaj… im ręki.', kto: 'rycerz' }, { t: 3, tekst: 'Bredzi.' }, { t: 5.2, tekst: 'Ale do końca patrzył na rękę, nie na ostrze.' },
    { t: 9.6, tekst: 'Upadł. Klątwa schodzi z niego jak dym.', serce: 'rycerz' }, { t: 14.8, tekst: 'Za mały. Nosił go przy skórze jak coś, z czym nie chciał się rozstać.', flaga: 'PO_AMULET' }],
  switMysli: ['Ręka dalej czarna. Tak samo, jak wczoraj.', 'Plotka kłamała. Starzec miał rację: ktoś ją puścił, żeby ludzie tu przychodzili.'],   // v511 (R1 §6)
  // E0.3r: podpowiedzi wstępu (było w walka.js): pierwsza, gdy nic jeszcze nie obejrzane i nic nie jest blisko; druga, gdy zostaje tylko kartka
  podpowiedzi: { poczatek: 'Droga prowadzi do chaty. Tam, gdzie coś błyszczy, warto się zatrzymać (E).', kartka: 'W izbie coś leży na podłodze. Kartka?' },
  // E0.3s (było w walka.js): myśl przy przyjściu i gdy zapada noc (klucze tekstów w WSTEP, dane.js, jak prolog.tekst)
  wstep: { przyjscie: 'przyjscie', noc: 'noc' },
  napisy: { tytulNocy: 'Noc na polanie', ogienPrzygasa: 'Ogień przygasa. Drewno leży pod ścianą chaty.', wRanek: 'Ranek · droga na bagno' },   // E0.3s: tytuł nocy u góry, myśl przy gasnącym ognisku, napis rano w drodze
  // E0.3t (było w walka.js): audyt_v348 (01_Polana Paczka 3): Dary Nocy dopiero po bossie (wybór 1 mocnego daru jako nagroda);
  // Paczka 3.2 #4: Guślarz podchodzi w widoczny obszar ekranu, zanim zacznie rzucać (zasięg ataku i dystans zamiast tych z WROGOWIE)
  daryNocyPoBossie: true,
  guslarzPodchodzi: { zasieg: 240, dystans: 155 },
  moce: true,   // v671: moce potworów z gra/moce.js (Ghul: szał krwi)
  poslanieWIzbie: true,   // v623 (Sal, 22 XII): posłanie działa tylko w środku chaty, przy ognisku się tylko siada
  poslanieBohatera: { dx: 0, dy: 122, obrot: -1.05, szer: 110, r: 82 },   // E0.3t: miejsce posłania bohatera przy ognisku (audyt_v348, było w walka.js)
  startNaDrodze: { ulamek: 0.2 },        // E0.3u (było w walka.js): bohater wchodzi na drogę w 20% jej długości, przy skraju lasu (Patryk, 26 XI 12:27)
  // E0.3e: układ mapy Polany (liczby przeniesione ze swiat.js bez zmian). swiat.js bierze je stąd przez ROZDZIAL.mapa.
  // Obrys chaty (piksele obrazu chata.webp) i losowanie drzew zostają na razie w swiat.js.
  // Punkty: { x, y } wprost albo { chata: [px, py] } (piksel obrazu chaty) albo { przy: 'ognisko' | 'stos' | 'totem' | 'prog' |
  // 'palenisko' | 'poslanie' | 'kapliczka' } (punkt liczony w swiat.js); dx/dy przesuwają od niego.
  mapa: (() => {
    const WYS = 2400;   // wysokość mapy, jak WYS w swiat.js
    return {
      rozmiar: [3200, WYS],                          // E0.3n: szerokość i wysokość mapy
      chataPolany: true,                             // E0.3n: chata z obrazu chata.webp stoi tylko tu (na innych mapach odsunięta poza mapę)
      // v587: chata z podwórkiem, studnią i ogniskiem 1:1 z wzorca Sala (polana-wzorce.js, lokacja „chata”): ognisko i drewutnia stoją tam, gdzie na wzorcu
      ognisko: { x: 1495, y: 1355, promien: 42, krag: [61, 26, -3, 10] },   // v652 (Sal: „patrz, wchodzi w kamienie”): połowa szerokości i wysokości kręgu kamieni i przesunięcie środka, zmierzone na rysunku; tylko dla kroków bohatera
      // v589 (Sal: „zrobić, że on siada na tej kłodzie”): trzy kłody z wzorca. siad: gdzie siedzi, stoi: gdzie staje przed kłodą od strony ognia; tyl: tyłem do nas, lustro: odbita poza
      lawki: [{ siad: [1580, 1320], stoi: [1569, 1346], lustro: true }, { siad: [1401, 1399], stoi: [1413, 1390], tyl: true }, { siad: [1591, 1398], stoi: [1579, 1389], tyl: true, lustro: true }],
      start: { x: 1535, y: 1530 },
      stosDrewna: { x: 1560, y: 1198 },
      // Mgły na skraju lasu. Z nich wychodzą potwory (pomysł Patryka, 23 XI). Bagno ma te same.
      mgly: {
        zachod: { x: 560, y: 1380, r: 280 },
        wschod: { x: 2660, y: 1180, r: 280 },
        poludnie: { x: 1720, y: 2060, r: 300 },
      },
      // 27 XI: zostaje jeden totem z czaszką, jako znak dawnego mieszkańca (wstęp: „Kość i pióra na palu”). Bez x i y stoi na swojej mgle.
      totemy: [{ mgla: 'zachod', rys: 'totem_czaszka', wys: 175, promien: 30 }],
      // E0.3k: koła zderzeń przy ognisku: pień z siekierą (niski, przewrót go przeskakuje) i kociołek. audyt_v348 (01_Polana #3 + Posłanie):
      // pień odsunięty wyraźnie na bok od posłania i z dala od drogi. Paczka wdrożeniowa (7 XII): mała kolizja u podstawy (rysowanie.js, zbudujOboz).
      // Polana P1 (Sal 18 XII, do poprawy #25): między beczkami a pniem ma się dać przejść. Koło pnia mniejsze (28 → 22) i w miejscu rysunku (dy 54 → 60).
      obozKola: [...[-154, -136, -118].map(dx => ({ przy: 'ognisko', dx, dy: -39, promien: 4 })), ...[187, 206, 225].map(dx => ({ przy: 'ognisko', dx, dy: 69, promien: 6 }))],   // kociołek i kowadło z osełką (rysunek.oboz); pniak ma kolizję z wzorca chaty
      ciasnoPrzyOgniu: 160,   // v632
      luzBohatera: 6,   // v583: jak na Kurhanie: bohater trzyma od pni, ścian i płotu o 6 większy odstęp i nie drży w kątach; potwory bez zmian
      kapliczka: { x: 750, y: 900, wzorzec: true },   // v585: wzorzec: rysunek, stopnie i kolizje z mapa.wzorce; punkt zostaje dla miejsca do obejrzenia
      swiece: [{ x: 700, y: 946, zx: 737, zy: 931 }],   // v602: świeca przy kapliczce
      wzorce,   // v585: lokacje 1:1 z wzorców Sala (polana-wzorce.js, narzedzia/polana)
      // kapliczka: v323: ukryty kąt Polany na skraju lasu, z dala od mgieł i drogi (v329: ma kolizję)
      // v197 (Patryk, 1 XII: „z ostrego rozwidlenia V na jeden łagodny łuk omijający chatę i placyk z ogniskiem”):
      // jedna droga z południa, łukiem na wschód od placyku i chaty, dalej przez las na północ (na bagno). Do furtki idzie się po placyku.
      droga: [{ x: 820, y: WYS + 60 }, { x: 1010, y: 2140 }, { x: 1260, y: 1880 }, { x: 1530, y: 1690 }, { x: 1780, y: 1520 }, { x: 1960, y: 1320 },
        { x: 2050, y: 1110 }, { x: 2090, y: 900 }, { x: 2120, y: 640 }, { x: 2095, y: 390 }, { x: 2140, y: 160 }, { x: 2165, y: -60 }],
      drogiWierzch: [['droga', [1260, 1880], [2120, 640], 260, 160]],   // v632 (Sal: „nie zgrywa się z podłożem”): droga leży na brzegu podwórka, więc jej lewy skraj jest tak samo poszarpany jak prawy
      // drewno stawiane względem drogi: f to miejsce na drodze (0 skraj lasu, 1 furtka), bok to strona, od to odległość od środka drogi
      // v197: beczki i pochodnia stoją przy placyku z ogniskiem i ścieżce do furtki, a nie przy drodze
      rzeczy: [
        // Polana P2b (Sal 18 XII 08:28: „wywal, po co w ogóle jest, jak przy chacie masz drewno”): bez stosu drewna przy drodze (drewno bierze się przy chacie)
        { rys: 'pochodnia', x: 1506, y: 1238, szer: 34, promien: 9, swiatlo: true },   // v587: między gankiem a drewutnią; beczki są z wzorca chaty
      ],
      // E0.3i: las (liczby przeniesione ze swiat.js bez zmian). ile: najwięcej drzew, prob: ile losowań, odstep: najmniejsza odległość
      // między drzewami (kepy: [szansa, duży, mały] odstęp losowany), wolne: pola bez drzew (elipsa rx/ry/r, pas pol/y0/y1, koło r/sy),
      // rysunki: gatunki z wagami (suma 100), odDrogi: drzewa dalej od drogi niż szerokość drogi × odDrogi.
      // wMgle: prześwity przy mgłach (r mgły × wMgle). samotne: drzewa na skraju polany [x, y, rysunek].
      las: {
        ile: 230, prob: 6000, odstep: 92, odDrogi: 0.75,
        wolne: [{ x: 1600, y: 1260, rx: 980, ry: 700, r: 1 }],   // polana
        wMgle: 0.75,
        przestaw: [{ nr: 69, x: 468, y: 996, h: 224 }],   // v585: świerk zasłaniał lewy róg stopni kapliczki
        samotne: [[980, 900, 'dab'], [2250, 860, 'brzoza'], [1080, 1640, 'swierk_c'], [2180, 1600, 'brzoza'], [2420, 1350, 'dab']],
        rysunki: [['swierk_a', 26], ['swierk_b', 26], ['swierk_c', 20], ['dab', 11], ['brzoza', 11], ['pien', 3], ['kloda', 3]],   // v186: dąb, brzoza, trzeci świerk (Gemini)
        kloda: { t: [0.12, 0.34, 0.56, 0.78, 0.94], promien: 12, niski: true },   // Polana P1 (Sal 18 XII, do poprawy #25): kłoda blokuje na całej długości, przewrót ją przeskakuje
      },
      // E0.3j: ozdoby (liczby przeniesione ze swiat.js bez zmian). polana i las: rysunki na otwartym środku i w lesie.
      // ile: najwięcej ozdób, prob: ile losowań, srodek: elipsa otwartego środka (q: próg), pustySrodek: szansa, że na środku nic nie wyrośnie.
      // przyPniach: kępy przy pniach drzew, brzegDrogi: kępy na brzegach drogi, przyChacie: kępy przy płocie i ścianach chaty [px, py obrazu chaty, rysunek].
      ozdoby: {
        // Polana P3 (Sal 18 XII): do starych kęp dochodzą wysokie kępy trawy Sala (trawa_w0…w7, zawsze stoją i uginają się pod krokiem)
        polana: ['trawa_a', 'trawa_b', 'trawa_c', 'trawa_d', 'trawa_e', 'trawa_f', 'trawa_g', 'trawa_w0', 'trawa_w1', 'trawa_w2', 'trawa_w3', 'trawa_w4', 'trawa_w5', 'trawa_w6', 'trawa_w7'],   // audyt_v348 (01_Polana #1): bez ciemnych plam na otwartej polanie
        las: ['mech_a', 'mech_b', 'mech_c', 'mech_d', 'mech_e', 'liscie', 'liscie', 'trawa_c', 'trawa_d', 'trawa_f', 'ziemia_d', 'krzak_a', 'krzak_b', 'krzak_b'],
        ile: 420, prob: 9000, krzakiBezKolizji: true,   // Polana P1 (Sal 18 XII, do poprawy #25): krzaki i kępy nie blokują przejścia, bohater chowa się za nimi
        srodek: { x: 1600, y: 1260, rx: 980, ry: 700, q: 0.92 }, pustySrodek: 0.95,   // audyt_v348 (01_Polana #1): środek polany czysty
        przyPniach: { trawy: ['trawa_a', 'trawa_b', 'trawa_c', 'trawa_d', 'trawa_e', 'trawa_f', 'trawa_g', 'trawa_w0', 'trawa_w1', 'trawa_w2', 'trawa_w3', 'trawa_w4', 'trawa_w5', 'trawa_w6', 'trawa_w7'], odDrogi: 0.55 },
        brzegDrogi: ['trawa_a', 'trawa_b', 'trawa_c', 'trawa_d', 'trawa_e', 'trawa_f', 'trawa_g', 'trawa_w0', 'trawa_w1', 'trawa_w2', 'trawa_w3', 'trawa_w4', 'trawa_w5', 'trawa_w6', 'trawa_w7'],
        przyChacie: [[-40, 640, 'trawa_b'], [-36, 790, 'trawa_f'], [70, 928, 'trawa_d'],   // Polana P4: trzy pierwsze były na plecionce bocznego płotu, teraz pod nim z zewnątrz
          [120, 912, 'trawa_a'], [220, 914, 'trawa_e'], [330, 912, 'trawa_c'],
          [575, 912, 'trawa_c'], [670, 914, 'trawa_g'], [710, 860, 'trawa_d'], [956, 470, 'trawa_c'], [880, 382, 'trawa_b'], [170, 384, 'trawa_e']],
        // Polana P4 (do poprawy #9): podwórko z bocznym płotem [px, py obrazu chaty]: tu nie stoi żadna kępa z losowania ani z łąki (swiat.js)
        podworko: [[80, 485], [168, 465], [170, 690], [720, 692], [720, 905], [105, 905], [42, 912], [-14, 825], [-14, 625]],
        // Polana P3b (Sal 18 XII 09:02): łąka wysokich kęp na otwartej polanie (swiat.js): grupy kęp, w grupie kepy [od, do] w promieniu r,
        // zasieg: część elipsy srodek, odOgniska: wolny plac z ogniskiem i posłaniem, skala kęp [od, do], własne ziarno
        laka: { grupy: 60, kepy: [4, 8], r: 54, zasieg: 1.0, odOgniska: 230, skala: [0.7, 1.05], ziarno: 1812,
          rysunki: ['trawa_w0', 'trawa_w1', 'trawa_w2', 'trawa_w3', 'trawa_w4', 'trawa_w5', 'trawa_w6', 'trawa_w7', 'trawa_c', 'trawa_e'] },
      },
      // Miejsca do obejrzenia we wstępie. Ognisko i totem na polanie, reszta w chacie.
      miejsca: [
        // v511 (R1 §3): g = warstwa „Przyjrzyj się bliżej” po pierwszym obejrzeniu (flaga do poszlak, OJCIEC liczy PO_STRAZ, PO_PIOLUN, PO_IMIE, PO_SKRAWEK, PO_ZAB, PO_KON)
        { id: 'ognisko', nazwa: 'ognisko', przy: 'ognisko', dy: 20, mysl: 'Kamienie ułożone równo, jeden przy drugim. Ktoś dbał, żeby ten ogień nie zgasł.',
          g: { flaga: 'PO_STRAZ', tekst: 'Kamienie wytarte tylko z jednej strony. Ktoś siadał zawsze tak samo, twarzą na północ, plecami do chaty. Pilnował drogi, nie ognia.' } },
        { id: 'totem', nazwa: 'totem', przy: 'totem', dx: 30, dy: 20, mysl: 'Kość i pióra na palu. Dotykam go i ręka zapłonęła. Z lasu coś odpowiada.',
          g: { flaga: 'PO_SZARY', tekst: 'Pióra związane pasem szarego płótna. Stare, wyblakłe. W chacie wszystko trzyma się na rzemieniach. Ten węzeł jest cudzy.' } },
        { id: 'stos', nazwa: 'stos drewna', przy: 'stos', mysl: 'Drewna na całą zimę. Nie planował odchodzić.',
          g: { flaga: 'PO_PIOLUN', tekst: 'Pod spodem wiązki piołunu. Kilkadziesiąt, każda z innym rokiem wciętym w sznurek. Ktoś zbierał to latami i chował w suchym.', piolun: 3 } },
        { id: 'belka', serce: 'belka', nazwa: 'belkę nad drzwiami', x: 1275, y: 1204, dalej: 62,   // v685: widać ją już sprzed schodków, nie trzeba stać pod drzwiami
          mysl: 'Nad drzwiami pięć imion, każde wyryte inną ręką. Cztery stare, wytarte, ale do odczytania: Jarogniew. Mirosz. Dobrogost. Wawrzek. Piąte ktoś zdrapał do żywego drewna.',
          g: { flaga: 'PO_IMIE', tekst: 'Z piątego zostały dwie litery i kreska. Wióry jeszcze jasne. Nie przeczytam. Jeszcze.' } },
        { id: 'palenisko', wSrodku: true, nazwa: 'palenisko', przy: 'palenisko', dy: 45, mysl: 'Żar jeszcze ciepły. W popiele zwęglone kartki. Próbował coś spalić, zanim odszedł.',
          g: { flaga: 'PO_SKRAWEK', tekst: 'Róg jednej kartki ocalał. „…nie podpisuję, bo on czyta wszystko, co po mnie zostaje. Jeśli dojdzie do rąk mojego chłop…” Reszta spalona.' } },
        { id: 'kapliczka', nazwa: 'kapliczkę', wsk: 'W lesie, z dala od chaty, ktoś postawił kapliczkę.', nagroda: 8, przy: 'kapliczka', dx: -58, dy: 46, mysl: 'Spalone kartki przy kapliczce i dwa wydeptane dołki w ziemi. Ktoś klęczał tu często i długo. Palił papiery, zanim wrócił do chaty.',
          g: { flaga: 'PO_ZAB', serce: 'zab', tekst: 'W szczelinie, zawinięty w kawałek skóry, mleczny ząb. Dziecięcy. Ktoś zostawił go tu jak ofiarę.' } },   // v323: głos P1
        { id: 'miska', opcja: true, nazwa: 'miskę', wybor: 'miska', x: 748, y: 955 },   // v625
        { id: 'poslanie', wSrodku: true, nazwa: 'posłanie', przy: 'poslanie', dx: 20, mysl: 'Na wilczej skórze odcisk ciała. Ciężkiego, jakby spał w zbroi.',
          g: { flaga: 'PO_SLADY', tekst: 'W kurzu przy posłaniu dwa rodzaje śladów: duże buty i małe, bose stopy. Stare, kurz je wyrównał. Pod słomą drewniany koń, obgryziony po uszach, wygładzony od trzymania.', wybor: 'kon' } },
      ],
    };
  })(),
};
