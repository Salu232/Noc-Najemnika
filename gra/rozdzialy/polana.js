// Rozdział 1: Polana we mgle. Opis rozdziału jako dane (E0.3): kod pyta o to, co tu jest, a nie „czy to Polana”.
// Etapy nocy: wrogów przybywa stopniowo (Patryk, 23 XI).
// z: z których mgieł wychodzą, co: odstęp między kolejnymi w sekundach.
// Patryk, 24 XI 18:06: „z początku fali przeciętne, ale z każdą nową falą jest ich więcej i są bardziej agresywne”.
// zlosc: mnożnik szybkości i czasu odpoczynku po ataku (mniej odpoczynku to częstsze ataki).
// Do 24 XI etapy miały 1, 3, 16 i 1 + 8 potworów, wszystkie tak samo szybkie.
// 25 XI 13:12, Patryk: fale mocniejsze, potwory trudniejsze, od pierwszej fali więcej potworów.
// Było: 2, 5, 12, kolos + 14 ghuli; złość tylko szybkość i odpoczynek. Teraz 5, 9, 16, dwa kolosy + 18 ghuli,
// a złość dokłada też życie (mnożnik, zaokrąglony) i siłę ciosu.
const fale = [
  {
    // audyt_v348 (01_Polana Paczka 2 #4): Fala 1 — Rozgrzewka (spokojne tempo, nauka rytmu cięć, uniku i bloku)
    nazwa: 'Coś przy totemach',
    mysl: 'Ręka pali. Powietrze pęka jak lód.',
    zlosc: { szybkosc: 0.96, odpoczynek: 1.12, zycie: 0.85, obrazenia: 0.85 },
    grupy: [
      { typ: 'ghul', ile: 4, z: ['zachod'], co: 1.1 },
      { typ: 'ghul', ile: 3, z: ['wschod'], co: 1.1, od: 3.5 },
      { typ: 'bestia', ile: 1, z: ['poludnie'], co: 0, gdy: 2 },
    ],
  },
  {
    // audyt_v348 (01_Polana Paczka 2 #4): Fala 2 — Test (mieszanka szybkich bestii i wolniejszych ghuli + wiedźma)
    nazwa: 'Kilku',
    mysl: 'Więcej oczu. Trzymaj się ognia.',
    przerwa: 26,
    przed: ['Co to było? Karczmarka mówiła, że stąd wychodzi się czystym.', 'Nikt nie chciał mnie tu prowadzić. Chcieli, żebym przyszedł sam.', 'Wrócą. Drewno do ognia, mikstury, ostry miecz. Muszę być gotowy.'],
    zlosc: { szybkosc: 1.14, odpoczynek: 0.82, zycie: 1.15, obrazenia: 1.1 },
    grupy: [
      { typ: 'ghul', ile: 4, z: ['wschod'], co: 0.8 },
      { typ: 'bestia', ile: 2, z: ['zachod', 'poludnie'], co: 2.0, od: 2.5 },
      { typ: 'wiedzma', ile: 1, z: ['poludnie'], co: 0, od: 5 },
      { typ: 'ghul', ile: 4, z: ['zachod', 'poludnie'], co: 0.7, gdy: 3 },
      { typ: 'bestia', ile: 2, z: ['wschod', 'zachod'], co: 2.2, od: 1.5, gdy: 3 },
      { typ: 'wiedzma', ile: 1, z: ['zachod'], co: 0, od: 4, gdy: 3 },
    ],
  },
  {
    // audyt_v348 (01_Polana Paczka 2 #4): Fala 3 — Kryzys (uderzenie z dwóch stron naraz + wzmocniony Kolos z obstawą)
    nazwa: 'Horda',
    mysl: 'Idą wszystkie naraz.',
    przerwa: 24,
    przed: ['Cisza. Za cicha.', 'Ręka pali. Czuję je w niej, zanim je zobaczę.', 'Zbierają się. Wszystkie.'],
    zlosc: { szybkosc: 1.24, odpoczynek: 0.66, zycie: 1.35, obrazenia: 1.28 },
    grupy: [
      { typ: 'ghul', ile: 5, z: ['zachod'], co: 0.55 },
      { typ: 'ghul', ile: 5, z: ['wschod'], co: 0.55, od: 0.2 },
      { typ: 'bestia', ile: 2, z: ['zachod', 'wschod'], co: 2.2, od: 3.5 },
      { typ: 'wiedzma', ile: 1, z: ['wschod'], co: 0, od: 5.5 },
      { typ: 'kolos', ile: 1, z: ['poludnie'], co: 0, gdy: 4 },
      { typ: 'ghul', ile: 4, z: ['zachod', 'wschod'], co: 0.65, od: 1, gdy: 4 },
      { typ: 'bestia', ile: 1, z: ['zachod'], co: 0, od: 3, gdy: 4 },
      { typ: 'wiedzma', ile: 1, z: ['wschod'], co: 0, od: 5, gdy: 4 },
    ],
  },
  {
    // audyt_v348 (01_Polana Paczka 2 #4): Fala 4 — Boss Rycerz (walka na śmierć i życie: serie 2–3 ciosów + furia < 45% HP)
    nazwa: 'Rycerz',
    mysl: 'Przy drodze ktoś stoi. Nie oddycha jak człowiek.',
    przerwa: 30,
    przed: ['Koniec? Tyle ich padło…', 'Nie. Mgła nie odchodzi, a ręka dalej pali.', 'To nie było ostatnie. Wypij, póki możesz.'],
    zlosc: { szybkosc: 1.28, odpoczynek: 0.55, zycie: 1.45, obrazenia: 1.4 },
    grupy: [
      { typ: 'rycerz', ile: 1, z: ['boss'], co: 0, od: 3 },
      { typ: 'ghul', ile: 4, z: ['zachod', 'wschod'], co: 4.5, od: 14 },
      { typ: 'bestia', ile: 1, z: ['poludnie'], co: 0, od: 32 },
    ],
  },
];

// Kartki z dziennika rycerza (25 XI, historia Patryka): przeklęty najemnik szuka w przeklętym domku sposobu
// na własną klątwę. Przed nim był tu rycerz, który jej uległ (boss ostatniej nocy). Jedna kartka na każdą falę;
// leży na polanie od początku fali, aż ją podniesiesz. Gra stoi, póki czytasz.
const KARTKI = [
  // pierwsza leży w chacie: bohater przeszukuje ją, bo w wiosce słyszał, że tu można zdjąć klątwę (Patryk, 25 XI 20:35)
  { gdzie: { izba: true, x: 1700, y: 975 }, tekst: 'Dotarłem. W wiosce mówili, że w tej chacie klątwa schodzi z człowieka. Chata stoi pusta, ale w palenisku jeszcze żar, a na posłaniu odcisk czyjegoś ciała. Ktokolwiek tu mieszkał, wyszedł w pośpiechu. Zostanę na noc i poszukam, jak on to zrobił.' },
  { gdzie: { dx: 290, dy: -40 }, tekst: 'Wychodzą z mgły, kiedy ogień przygasa. Za dnia przeszukuję chatę: zioła, znaki, cokolwiek. Znalazłem tylko imiona wyryte w belce nad drzwiami. Pięć imion, każde inną ręką. Ostatnie jest świeże.' },
  { gdzie: { dx: 130, dy: 250 }, tekst: 'Klątwa daje siłę, kiedy jej się poddaję. Wczoraj rozbiłem nią trzy bestie naraz i przez chwilę nie czułem bólu. Nie czułem też dłoni. Wiedźma z bagien się śmiała: ta chata nie zdejmuje klątwy, tylko szuka następcy.' },
  { gdzie: { dx: -320, dy: -10 }, tekst: 'Jeśli to czytasz, jesteś tu, bo ja przestałem być sobą. Nie sięgaj po klątwę, choćby było ciężko. Każde uderzenie nią to krok bliżej mnie. Będę czekał przy ogniu ostatniej nocy. Wybacz, jeśli cię nie poznam.' },
];

export default {
  id: 'polana', numer: 1, akt: 1,
  nazwa: 'Polana',                       // slot zapisu, „Kontynuuj”, mapa pod M
  noce: 1,
  rano: { dalej: 'bagno', warunki: ['boss'] },   // dokąd prowadzi zapis o poranku i po czym
  grafika: { ziemia: 'ziemia.webp', drogaKafel: 'droga-kafel.webp', paralaksa: 'polana', portal: 'portal-ziemia' },
  prolog: { tekst: 'prolog', glos: 'prolog-', tlo: null },
  dzwiek: { zestaw: 'polana', ambient: 'polana-ambient', odglosy: [], wilk: true },
  fale,                                  // fale nocy po kolei (E0.3b, wcześniej ETAPY w dane.js)
  // E0.3c: co u starca i u Kowala zależy od rozdziału (reszta towarów i cen w dane.js: HANDLARZ, SPRZET)
  handel: { napoje: [], olejLup: { pazur: 2 }, rzuty: {}, zobaczyl: 'Starzec z latarnią. Przy drodze, w środku nocy. Jak on tu przeszedł przez mgłę?' },
  kowal: {                               // poziomy 2 i 3 ostrza i pancerza (poziom 1 jest wspólny)
    ostrze: [{ cena: 40, lup: { pazur: 4 }, opis: 'Szlifowane pazurami: cięcia o 30% mocniejsze, zamach o 8% szybszy.' },
      { cena: 70, lup: { helm: 1 }, opis: 'Hartowane w żarze przyłbicy: cięcia o 45% mocniejsze, mocny cios przebija pancerz pełzacza.' }],
    pancerz: [{ cena: 40, lup: { kiel: 2 }, opis: 'Kolczuga: rany o 15% lżejsze, trucizna z kałuż rani o połowę słabiej.' },
      { cena: 70, lup: { krew: 1 }, opis: 'Kolczuga natarta krwią wiedźmy: +25 życia, chwyt topielca trwa o połowę krócej.' }],
  },
  kartki: KARTKI,                        // kartki dziennika rycerza, po jednej na falę
};
