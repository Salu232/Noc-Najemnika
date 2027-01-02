// Rozdział 3: Kurhan, 4 noce w 4 obozach. Opis rozdziału jako dane (E0.3).
// v535 (poprawiona, zbalansowana przebudowa Kurhanu 8000×6000):
// - Rozmiar 8000×6000 (+56% powierzchni, sladyRT 4000×3000 poniżej limitu 4096 px GPU).
// - Zwarte, proporcjonalne Miasto (s = 1620, środek 2720, 2550): koniec z pustym placem i rozjechanymi dojściami,
//   bramy 206 px idealnie dopasowane do grafiki brama-miasta (345 px), baszta: 0.080 bez szpar, spójny rynek z detalami.
// - Skorygowana paleta uwzględniająca warstwę plamy (0.62) + zmierzch + OBROBKA_GLSL (koniec z czarną smołą!):
//   ziemia 0xb4afa4, trakt 0xb0a696, błoto 0xa49c8e (zero niebieskiego, czytelny mokry kamień i ziemia w nocy).
// - Kopalnia (520, 3850) wbudowana w masyw skalny (6 brył skał/grzbietu z twardą blokadą tyłu i bezPrzeswitu).
// - Rozbudowany Cmentarz (20 grobów, 21 przęseł płotu rombu, r = 720), 460 drzew, zero trzcin w suchym lesie.
import { RZUTY } from './rzuty.js';   // v789
import polana from './polana.js';
import wzorce from './kurhan-wzorce.js';
import wnetrza from './kurhan-wnetrza.js';
import stopy from './kurhan-stopy.js';
import skraj from './kurhan-skraj.js';   // v841: kępy i kamienie pod skarpami
const ETAPY = polana.fale;
// v581: kolizje rzeczy, których obrazek leży wyżej niż punkt podstawy albo które kolizji nie miały [dx, dy, promień, niski]
const LEZACY_PIEN = [[-62, -52, 26, true], [-22, -68, 28, true], [18, -88, 26, true], [55, -110, 24, true], [85, -128, 16, true]], POBOJOWISKO = [[-38, -33, 18, true], [-10, -30, 21, true], [19, -30, 21, true], [41, -34, 15, true]];
const KAMIENNY_KRAG = [[-58, -56, 28, true], [-22, -70, 32, true], [22, -72, 32, true], [60, -62, 26, true], [-24, -44, 24, true], [26, -44, 24, true]];
const noceFal = (() => {
  const [p1, p2, p3] = ETAPY.slice(0, 3).map(({ srednia, ...e }) => e);
  const kolosy = { ...p3, nazwa: 'Kamienie wstają', mysl: 'Ziemia drży. Coś ciężkiego idzie od kopca.', przerwa: 26,
    przed: ['Wszystko, co tu pochowano, wstaje.', 'Jeszcze jedna fala. Wytrzymaj do świtu.', 'Ręka płonie tak, że ledwo trzymam miecz.'],
    grupy: [{ typ: 'ghul', ile: 5, z: ['zachod', 'wschod'], co: 0.7 }, { typ: 'kolos', ile: 1, z: ['poludnie'], co: 0, od: 4 }, { typ: 'wiedzma', ile: 1, z: ['wschod'], co: 0, od: 8 },
      { typ: 'kolos', ile: 1, z: ['zachod'], co: 0, gdy: 2 }, { typ: 'ghul', ile: 6, z: ['poludnie', 'wschod'], co: 0.6, od: 1, gdy: 2 }, { typ: 'bestia', ile: 2, z: ['zachod', 'poludnie'], co: 2, od: 3, gdy: 2 }] };
  const U = (ile, od = 0, co = 0.5, gdy) => ({ typ: 'umarlak', ile, z: ['zachod', 'wschod', 'poludnie'], co, od, ...(gdy != null ? { gdy } : {}) });
  const J = (typ, ile = 1, od = 0, co = 0, gdy) => ({ typ, ile, z: ['poludnie'], co, od, ...(gdy != null ? { gdy } : {}) });
  const N = (sz, odp, zy, ob) => ({ szybkosc: sz, odpoczynek: odp, zycie: zy, obrazenia: ob });
  const S = (ile = 1, od = 0, co = 3, gdy) => J('szermierz', ile, od, co, gdy);
  const jako = (pom, g) => ({ ...g, pom });   // v642: rola w fali (gra/pomysly-fal.js). gotowe: true = liczby są ostateczne, pętla niżej ich nie zmienia
  // v735 (szkic Sala, 25 XII): każda fala nocy cięższa od poprzedniej o ok. 25–45%; w nocy 4 „Z kopca” i „Ci, co klęczeli” zamienione miejscami. Pomiar: testy/noc-logika.mjs, NIES=1
  const NOCE = [
    [{ ...p1, nazwa: 'Umarli z karawany', mysl: 'Pod plandeką coś się rusza. Kupcy nie odeszli daleko.', przed: [], zlosc: N(1.3, 0.7, 1.05, 1.3),
       grupy: [{ ...U(7, 0, 0.35), mniej: { KU_POCHOWANI: 2 } }, { ...U(7, 0.2, 0.35), mniej: { KU_POCHOWANI: 2 } }, S(1, 5), U(10, 0, 0.4, 6), S(1, 1.5, 0, 6), { ...U(3, 3, 0.8), flaga: 'KU_SREBRO' }] },   // v625: kupcy przy wozie (wybór przed pierwszą nocą)
     { ...p2, nazwa: 'Więcej', mysl: 'Woźnice wstają spod wozu. Trzymaj się ognia.', przed: ['Kupcy. Woźnice. Wszyscy wrócili.', 'Ktoś ich tu zabił i zostawił, żeby wstali.', 'Drewno do ognia. Do świtu jeszcze daleko.'],
       zlosc: N(1.32, 0.66, 1.1, 1.35), gotowe: true, wejscie: 'strony',   // v642: z dwóch stron naraz
       grupy: [U(5, 0, 0.3), U(4, 1.2, 0.3), J('upior', 1, 4), S(2, 5, 3), U(4, 0, 0.3, 5), U(4, 1.5, 0.3, 5), S(2, 2.5, 2, 5), J('upior', 1, 2, 0, 5), { ...U(3, 3, 0.8), flaga: 'KU_SREBRO' }] }],
    [{ ...p2, nazwa: 'Ruiny', mysl: 'Między murami szura. Miasto nie śpi.', przed: [], zlosc: N(1.33, 0.64, 1.1, 1.38),
       gotowe: true,   // v642: szermierze czekają za plecami umarlaków
       grupy: [U(5, 0, 0.35), U(4, 1.6, 0.35), jako('czai', S(2, 3.6, 0.5)), J('upior', 1, 6), U(4, 0, 0.35, 5), jako('czai', S(2, 2, 0.5, 5)), J('upior', 1, 3, 0, 5)] },
     { ...p3, nazwa: 'Miasto wstaje', mysl: 'Idą z każdej ulicy naraz.', przed: ['Tu mieszkały setki ludzi.', 'Wszyscy w jedną noc, jak na cmentarzu.'],
       zlosc: N(1.35, 0.62, 1.12, 1.42), gotowe: true, wejscie: 'drzwi',   // v642: z drzwi domów, po trzech
       grupy: [U(3, 0, 0.3), U(3, 1.7, 0.3), U(3, 3.6, 0.3), J('upior', 1, 7), S(1, 10), U(3, 0, 0.3, 5), S(1, 3, 0, 5), J('posag', 1, 0, 0, 4), U(4, 1, 0.3, 4), J('upior', 1, 4, 0, 4), S(1, 6, 0, 4), U(4, 9, 0.3, 4)] },
     // v627 (R3 §1, nazwy fal od Sala): na każde uderzenie dzwonu wstaje cała gromada naraz (dzwony: sekundy uderzeń, walka.js)
     { ...p3, nazwa: 'Dzwony', mysl: 'Dzwon w katedrze. Nikt go nie ciągnie.', przed: [], dzwony: [0.4, 10, 19], zlosc: N(1.36, 0.61, 1.13, 1.43),
       gotowe: true, grupy: [{ ...U(7, 0.4, 0.12), razem: true }, S(2, 2, 2), { ...U(8, 10, 0.12), razem: true }, J('upior', 2, 11, 1.5), { ...U(8, 19, 0.12), razem: true }, J('posag', 1, 19.6), S(2, 22, 3)] }],
    [{ ...p3, nazwa: 'Grobowiec', mysl: 'Drzwi grobowca zgrzytnęły. Same.', przed: [], zlosc: N(1.37, 0.6, 1.13, 1.45),
       gotowe: true,   // v642: rządzi Całunnik. Dopóki żyje, reszta stoi w kole i rzuca się, gdy złapie bohatera
       grupy: [jako('wladca', J('calunnik', 1, 1)), jako('kolo', U(4, 0, 0.35)), jako('kolo', U(4, 1.6, 0.35)), J('upior', 2, 6, 4), S(1, 9), jako('kolo', U(5, 1, 0.35, 5)), S(1, 3, 0, 5), J('upior', 1, 4, 0, 5), { ...jako('wladca', J('calunnik', 1, 0, 0, 4)), flaga: 'KU_BUDZENIE' }] },
     { ...p3, nazwa: 'Cmentarz', mysl: 'Groby wokół rozkopane od środka.', przed: [], zlosc: N(1.38, 0.59, 1.14, 1.47),   // v627: głównie upiory
       grupy: [U(7, 0, 0.35), U(7, 0.2, 0.35), J('upior', 2, 3, 3), S(1, 8), U(10, 0, 0.35, 6), J('upior', 2, 1, 3, 6), S(1, 3, 0, 6)] },
     { ...kolosy, nazwa: 'Strażnicy', mysl: 'Posągi przy wejściu. Przed chwilą stały inaczej.', przed: ['Ręka pali. Czuję je w niej, zanim je zobaczę.'],
       zlosc: N(1.4, 0.58, 1.15, 1.5), gotowe: true,   // v642: dwa posągi naraz i kilku umarlaków
       grupy: [J('posag', 1, 0.5), J('posag', 1, 2.5), U(4, 0, 0.4), U(3, 7, 0.4), J('upior', 1, 8), S(1, 10), U(5, 0, 0.4, 4), J('upior', 1, 2, 0, 4), S(1, 4, 0, 4)] },   // v627: lżej o upiora, szermierza i kilku umarlaków, bo nie jest już ostatnia w nocy
     { ...p3, nazwa: 'Wszyscy w jedną noc', mysl: 'Cały cmentarz naraz. Nikt nie został w ziemi.', przed: ['Jeszcze jedna fala. Wytrzymaj do świtu.'], zlosc: N(1.41, 0.57, 1.15, 1.5),   // v627: każdy rodzaj naraz
       grupy: [U(8, 0, 0.35), U(8, 0.2, 0.35), J('posag', 1, 4), J('upior', 1, 6), S(1, 9), U(11, 0, 0.35, 7), J('calunnik', 1, 1, 0, 7), S(2, 3, 3, 7), J('upior', 1, 4, 0, 7)] }],
    [{ ...p2, nazwa: 'Pod kopcem', mysl: 'Kamień ze znakiem świeci. Coś go woła.', przed: [], zlosc: N(1.37, 0.6, 1.13, 1.45),
       gotowe: true,   // v642: krótka i szybka, sami biegnący
       grupy: [jako('biegnie', U(4, 0, 0.25)), jako('biegnie', U(4, 1.8, 0.25)), S(1, 4), jako('biegnie', U(5, 5, 0.25)), S(1, 7), J('upior', 2, 5, 4), jako('biegnie', U(5, 0, 0.25, 4)), S(1, 2, 0, 4)] },
     { ...p3, nazwa: 'Ci, co klęczeli', mysl: 'Wstają z kolan. Każdy z ostrzem.', przed: ['Ostatnia noc. Potem do środka.', 'Nie oglądaj się. Tnij.'], zlosc: N(1.42, 0.57, 1.14, 1.5),   // v627: mało sztuk, same silne ostrza
       grupy: [U(6, 0, 0.35), S(1, 1), S(1, 9), J('posag', 1, 6), S(2, 0, 4, 4), U(7, 2, 0.35, 4)] },
     { ...p3, nazwa: 'Z kopca', mysl: 'Kopiec otwiera się od środka.', przed: ['Kopiec oddycha. Czuję to w ręce.'],
       zlosc: N(1.42, 0.56, 1.15, 1.52), gotowe: true, wejscie: 'kopiec',   // v642: schodzą rzędem od kopca, posąg na czele
       grupy: [jako('czolo', J('posag', 1, 0)), jako('rzad', U(8, 0.6, 0.45)), J('upior', 1, 9), S(1, 11), jako('czolo', J('posag', 1, 0, 0, 3)), jako('rzad', U(5, 0.6, 0.45, 3)), S(1, 7, 0, 3), J('upior', 1, 8, 0, 3)] },
     { ...p3, nazwa: 'Przed kamieniem', mysl: 'Zostali tylko oni i kamień.', przed: ['Trzy noce za mną. Ta jest najgorsza.'], zlosc: N(1.43, 0.56, 1.15, 1.53),   // v627
       grupy: [U(7, 0, 0.35), U(7, 0.2, 0.35), U(7, 0.4, 0.35), J('posag', 1, 3), J('upior', 2, 5, 3), S(1, 8), J('posag', 1, 0, 0, 5), U(8, 0, 0.35, 5), S(1, 3, 0, 5)] },
     { ...kolosy, nazwa: 'Zdrada', skryta: true, mysl: 'Wędrowiec wstaje od ognia. Nie patrzy na umarłych. Patrzy na mnie.',
       przed: ['Wędrowiec od dawna nic nie mówi.', 'Ręka płonie, kiedy on jest blisko.'],
       grupy: [{ typ: 'wedrowiec', ile: 1, z: ['boss'], co: 0, od: 2 }] }],
  ];
  for (const noc of NOCE) for (const e of noc) if (e.grupy && !e.gotowe && !e.grupy.some(g => g.typ === 'wedrowiec')) {
    e.grupy = e.grupy.map(g => g.typ === 'umarlak' ? { ...g, ile: Math.max(3, Math.round(g.ile * 0.6)), co: g.razem ? 0.12 : 0.5 } : g);
    e.grupy.push(S(1, 4), J('upior', 1, 9));
  }
  // v579 (Sal, 22 XII: „3 mapa musi być trudniejsza”): mnożniki [życie, ciosy, szybkość, odpoczynek] do liczb nocy wyżej, osobno dla Zwykłej i Trudnej (dane.js, TRUDNOSCI).
  // Zmierzone automatem (narzedzia/balans): Kurhan trudniejszy niż Polana i rośnie z nocy na noc. Wędrowiec osobno.
  const SILA = {
    // v610 (SKLEP_EKONOMIA §6): noc 1 o ok. 12%, noc 2 o 7%, noc 3 o 5% silniejsze na Zwykłej (pełne +20% i +10% z planu próbne noce pokazały jako mur dla słabszego gracza)
    zwykla: { noce: [[1.8, 2.1], [1.87, 1.95], [1.9, 1.9], [2.1, 2.2]], wedrowiec: [2.7, 2.0] },
    trudna: { noce: [[1.95, 2.42, 1.03, 0.97], [1.97, 2.34, 1.04, 0.95], [2.03, 2.34, 1, 0.97], [2.35, 2.7]], wedrowiec: [3.8, 2.1] },
  };
  NOCE.forEach((noc, n) => { for (const e of noc) {
    const z = e.zlosc, licz = S => { const [zy, ob, sz = 1, od = 1] = e.grupy.some(g => g.typ === 'wedrowiec') ? S.wedrowiec : S.noce[n];
      return { szybkosc: z.szybkosc * sz, odpoczynek: z.odpoczynek * od, zycie: (z.zycie || 1) * zy, obrazenia: (z.obrazenia || 1) * ob }; };
    e.trudna = licz(SILA.trudna); e.zlosc = licz(SILA.zwykla);
  } });
  const KURHAN_TYP = { ghul: 'umarlak', kolos: 'posag', wiedzma: 'upior', bestia: 'szermierz' };
  for (const noc of NOCE) for (const e of noc) if (e.grupy) e.grupy = e.grupy.map(g => ({ ...g, typ: KURHAN_TYP[g.typ] || g.typ }));
  return NOCE;
})();

export default {
  id: 'kurhan', numer: 3, akt: 1,
  nazwa: 'Kurhan',
  naglowek: 'Rozdział III · Kurhan',
  wejscie: {},
  noce: 4,
  proby: { przeskok: { cel: 'polana', napis: 'Próba: wróć na polanę' } },
  rano: { dalej: null, warunki: [] },
  swit: {
    tytul: { boss: 'Świt pod kurhanem', inaczej: 'Świt' },
    teksty: {
      boss: ['Wędrowiec leży pod kamieniem ze znakiem. Szedł z Tobą trzy noce i przez trzy noce wiedział, po co. Klątwa w ręce pali jak nigdy. Kopiec stoi otworem.',
        'Wędrowiec leży pod kamieniem ze znakiem. Szedł z Tobą trzy noce i przez trzy noce wiedział, po co. Powiedział jedno: to ojciec przeniósł na Ciebie klątwę. Kopiec stoi otworem.'],
      inaczej: polana.swit.teksty.inaczej,
    },
  },
  // v535: zbalansowana paleta pod plamyZiemi (0.62) + zmierzch (0.55) + OBROBKA_GLSL (bez zapadania się w czarną smołę)
  // v846 (Sal 30.12: „rzeczy pod głębię na dużej mapie”): opis pól w klimat.js i klimat-teren.js
  klimat: {
    chmury: 0.2, mrok: 0.7, szarosc: 0.4, zar: 0.62, winieta: 0.78, kreska: 0, swiatlaMapy: 3.4, walka: { mrok: 0.96, szarosc: 0.3, kreska: 0, winieta: 0.48 },
    rzeka: {   // v847: cień konstrukcji na wodzie i odbicia latarni; współrzędne świata
      cienie: [
        { pod: [[3765, 6890], [4300, 7168], [4240, 7220], [4229, 7216], [4174, 7184], [4092, 7142], [3906, 7043], [3780, 6974], [3704, 6934]], dx: 8, dy: 48, r: 9, moc: 0.42,   // v879: lżejszy i miększy, bo pod kładką widać teraz pale i jej odbicie; kładka przy młynie (v860: obrys prawdziwych desek)
          bez: [[3655, 6945], [3697, 6870], [3765, 6877], [4312, 7167], [4330, 7176], [4240, 7221], [4229, 7215], [4174, 7183], [4092, 7141], [3906, 7042], [3780, 6973], [3704, 6933]] },
        { pod: [[4272, 7393], [4350, 7350], [4558, 7425], [4664, 7474], [4668, 7484], [4560, 7545], [4520, 7526], [4439, 7482]], dx: 6, dy: 46, r: 4, moc: 0.84, bez: [[4237, 7349], [4350, 7302], [4432, 7350], [4558, 7413], [4664, 7470], [4667, 7479], [4550, 7540], [4520, 7526], [4439, 7482], [4272, 7393]] },   // rozbity pomost (v859: obrys prawdziwych desek; wcześniej cień wchodził pasem na deski)
        { pod: [[5362, 5104], [5400, 5040], [5466, 5004], [5536, 5034], [5584, 5104], [5598, 5180], [5510, 5172], [5420, 5140]], dx: -10, dy: 26, r: 7, moc: 0.82, wszedzie: true },   // pod łukiem kamiennego mostu
      ],
      odbicia: [
        { x: 3674, y: 7116, dl: 250, szer: 22, moc: 1.8, faza: 0.7, barwy: [0xffc070, 0xd8702c] },    // latarnia młyna
        { x: 5074, y: 5236, dl: 120, szer: 19, moc: 1.6, faza: 2.9, barwy: [0xffc070, 0xd8702c] },    // latarenka przy kapliczce obok mostu
      ],
    },
    las: { barwa: [0.74, 0.78, 0.8], moc: 0.8 },
    nocJakWalka: true,   // v898: jak na Polanie i Bagnie (Sal 1.01: „czemu noce nie mogą być takie, jak walczysz z potworami”)
    strefy: [   // zimny granat przy cmentarzu, mauzoleum i kopcu, cieplej w mieście i przy karawanie, czerń przy wisielcu i kopalni
      { x: 9072, y: 6888, r: 1500, barwa: [0.80, 0.93, 1.22], moc: 0.75 }, { x: 7589, y: 5711, r: 1500, barwa: [0.82, 0.95, 1.18], moc: 0.7 }, { x: 8890, y: 2128, r: 1900, barwa: [0.80, 0.92, 1.20], moc: 0.7 },
      { x: 3900, y: 3000, r: 1700, barwa: [1.14, 1.0, 0.84], moc: 0.6 }, { x: 1800, y: 7320, r: 1200, barwa: [1.15, 1.0, 0.82], moc: 0.6 },
      { x: 1045, y: 2160, r: 1200, barwa: [0.78, 0.80, 0.84], moc: 0.7 }, { x: 655, y: 5590, r: 1100, barwa: [0.80, 0.80, 0.84], moc: 0.6 },
    ],
    ognie: [[1608, 7526, 240, 0.8]],   // palenisko kowala przy karawanie
    teren: { bez: ['jezioro', 'mlyn', 'mostek', 'kopiec'], wewn: 0.25, wolne: [[3900, 3100, 1250]] },
    dzien: { lokacje: { grobowiec: 0.66, cmentarz: 0.78, kopiec: 0.88, straznica: 0.86, mlyn: 0.84 }, jasnosc: 4.2, cienie: 1.12, miekko: -0.16, swiatla: -0.85, nasycenie: 0.9, ogienNoc: 0.62, barwa: [1.0, 1.0, 0.985], od: 0.24, do: 0.46 },   // v885: równe światło pochmurnego dnia, matowe barwy; v869: w drodze i przy oglądaniu obozu dzień, noc dopiero na fale
    bohOgien: 0.85,   // v867 (Sal: „nie bije w niego ten blask za bardzo?”): mniej żaru na bohaterze przy ognisku
    stopy: 1, dach: 0.6, dachy: [[655, 5430, 130, 150]],   // v849: wejście do kopalni
    rozbryzgi: { moc: 0.2, bez: [   // v849: skały nad kopalnią i ściana z wrotami krypty są namalowane na podłożu
      [[-40, 5150], [1250, 5150], [1250, 5800], [1060, 5760], [960, 5640], [800, 5560], [700, 5540], [560, 5490], [440, 5490], [250, 5560], [60, 5640], [-40, 5640]],
      [[7450, 4800], [8500, 4800], [8500, 5500], [8060, 5420], [7940, 5290], [7830, 5250], [7700, 5290], [7450, 5200]],
    ] },
    posagi: 0xb2b3a0,   // v850: kamienne posągi w mauzoleum w tonie posadzki i murów
    miejsca: {   // v848: światło i cień poszczególnych miejsc (klimat-miejsca.js); współrzędne świata
      czern: [
        // rozkopane groby na cmentarzu
        { pod: [[8729, 6845], [8761, 6829], [8787, 6838], [8753, 6868]], r: 2, moc: 0.9 },
        { pod: [[8773, 6876], [8793, 6865], [8821, 6876], [8801, 6893]], r: 2, moc: 0.9 },
        { pod: [[8826, 6903], [8863, 6885], [8894, 6900], [8856, 6925]], r: 2, moc: 0.9 },
        { pod: [[9168, 6925], [9203, 6903], [9234, 6914], [9201, 6942]], r: 2, moc: 0.9 },
        { pod: [[9022, 7008], [9042, 6999], [9073, 7008], [9044, 7028]], r: 2, moc: 0.9 },
        { pod: [[9085, 7039], [9108, 7030], [9138, 7041], [9111, 7058]], r: 2, moc: 0.9 },
        { pod: [[8927, 7124], [8962, 7104], [8997, 7116], [8952, 7143]], r: 2, moc: 0.9 },
        // dół pod drzewem wisielca: cały i sam środek
        { pod: [[1060, 2262], [1094, 2245], [1134, 2238], [1179, 2243], [1219, 2267], [1212, 2291], [1179, 2308], [1134, 2314], [1094, 2301], [1067, 2281]], r: 4, moc: 0.62 }, { pod: [[1094, 2267], [1121, 2256], [1156, 2254], [1192, 2267], [1197, 2284], [1170, 2298], [1134, 2301], [1103, 2289]], r: 6, moc: 0.9 },
        // v850: pod przewróconym wózkiem na torach
        { pod: [[326, 5700], [332, 5714], [369, 5742], [404, 5733], [456, 5713], [460, 5698], [444, 5694], [369, 5718]], r: 3, moc: 0.95 }, { pod: [[318, 5690], [328, 5722], [369, 5752], [414, 5742], [476, 5712], [478, 5688]], r: 8, moc: 0.6 },
        // głąb sztolni
        { pod: [[647, 5405], [698, 5407], [737, 5433], [743, 5510], [717, 5530], [662, 5498], [644, 5455]], r: 5, moc: 0.95 },
      ],
      // cztery posągi w mauzoleum: zimne światło pada z wejścia do krypty
      cienie: [[7158, 5743, 250], [7456, 5502, 230], [8016, 5706, 215], [7757, 5975, 215]].map(([x, y, dl]) => ({ x, y, dl, od: [7880, 5060], szer: 42, moc: 0.3 })),   // v897 (Sal, zrzut 10): było 0.72, za dnia leżały w poprzek placu czarne pasy
      zaulki: { x: 3900, y: 3100, r: 1350, moc: 0.36, lampy: [[3592, 3172, 330], [4138, 3266, 330], [3363, 3566, 330], [4328, 3556, 330], [4790, 3150, 300]] },
      blyski: [
        ...[[3592, 3172], [4138, 3266], [3363, 3566], [4328, 3556]].map(([x, y]) => ({ x, y: y + 6, rx: 130, ry: 72, ile: 30, moc: 1.35, bruk: true, bez: [3513, 3300, 165, 95], barwy: [0xffc070, 0xd8702c] })),   // v853: bez błysków pod leżącym posągiem
        { x: 4760, y: 3190, rx: 120, ry: 60, ile: 20, moc: 1.2, barwy: [0xffc070, 0xd8702c] },   // kuźnia
        { x: 2060, y: 4960, rx: 170, ry: 62, ile: 28, moc: 1.15, barwy: [0xe2a4ff, 0x8a3cc8] },   // runa: kałuże przed progiem chaty
      ],
      // v853 (Sal): miękki czarny cień tam, gdzie rekwizyt styka się z ziemią; [x, y, rx, ry, moc]
      styki: [
        [389, 5708, 72, 27, 0.8], [532, 5562, 36, 14, 0.7], [765, 5649, 36, 14, 0.7], [714, 5669, 32, 12, 0.7],   // kopalnia: wózek na torach, dwa trójnogi, koksownik
        [7158, 5743, 78, 34, 0.45], [7456, 5502, 78, 34, 0.45], [8016, 5706, 74, 32, 0.45], [7757, 5975, 78, 34, 0.45],   // mauzoleum: cokoły posągów
      ],
      poswiaty: [
        [5075, 5022, 95, 46, 0xe08a34, 0.6], [5075, 5000, 34, 24, 0xffc070, 0.5],   // v853: latarnia przy kapliczce koło mostka
        ...[[9917, 4185], [10014, 4157], [10148, 4146], [9835, 4262], [9825, 4460], [10396, 4248], [10447, 4523]].map(([x, y]) => [x, y, 58, 28, 0xe09040, 0.42]),   // v853: świece przy ołtarzu
        [2000, 4884, 120, 52, 0x9a48e0, 0.26], [2050, 4960, 200, 80, 0x7a34c0, 0.12],   // próg pod runą
        // v903: zimna poświata z wejścia do krypty zdjęta (Sal)
        [7690, 5392, 120, 62, 0xd8702c, 0.62], [7722, 5448, 90, 46, 0xc05c22, 0.34], [7975, 5512, 115, 60, 0xd8702c, 0.62], [7935, 5560, 95, 48, 0xc05c22, 0.34],   // v850: ogień koksowników spływa z postumentów na schody
      ],
      mgly: [
        // v903: mgła spływająca z krypty po schodach zdjęta (Sal)
        { sciezka: [[4330, 2700], [4500, 2800], [4680, 2880], [4860, 2950], [5000, 3010]], ile: 14, szer: 330, wys: 120, moc: 0.6, czas: 80 },   // za kościołem
      ],
    },
    // v848: obóz z wozem, cienie od ogniska jak na Polanie; tylko gdy ognisko stoi przy wozie (noc 1)
    cienieGdzie: [1800, 7320], cienieMoc: 0.46,
    cienie: [
      { a: [70, -62], b: [205, -28], r: 24, h: 92, max: 190 }, { a: [215, -45], b: [275, -20], r: 30, h: 60, max: 130 },   // wóz i jego dyszel ze skrzyniami
      { a: [-160, 0], b: [-90, -34], r: 12, h: 30 }, { a: [-150, 62], b: [-78, 104], r: 13, h: 26 }, { a: [-8, 172], b: [78, 134], r: 13, h: 26 },   // trzy kłody
      { a: [-205, 34], b: [-205, 34], r: 26, h: 44 }, { a: [-245, 128], b: [-245, 128], r: 20, h: 82, max: 135 }, { a: [-330, 160], b: [-300, 145], r: 18, h: 50 },   // pniak, kowal, jego stół
      { a: [-350, -30], b: [-225, -70], r: 16, h: 34 },   // martwy koń
    ],
  },
  rysunek: {
    // v722 (pomysł 17): przyłbica Rycerza oparta o kłodę i wiązka ziół z kością po Wiedźmie; [dx, dy] od ogniska, osobno na każdą noc
    pamiatki: { 1: { przylbica: [-75, 118], wiedzma: [82, 42] }, 2: { przylbica: [192, -24], wiedzma: [84, 36] }, 3: { przylbica: [-126, 4], wiedzma: [84, 38] }, 4: { przylbica: [-176, 10], wiedzma: [84, 38] } },
    krok1Czysty: false,                             // SPEC M1: pełne warstwy aktywne z nową drogą droga-k3a.png i paletą bez smoły
    drogaPoszarpana: true,
    grunt: { laka: 'laka-k2', las: 'poszycie-k2', skala: 600, ognisko: 170, droga: 70, barwa: [0.60, 0.59, 0.55, 0.55], cechy: [0.85, 0.13] },   // v680 (Sal: „musisz ładnie dobrać podłoże do kurhanu, jak zrobiłeś w polanie i bagnie”): trawa jak na malunkach miejsc, ściółka pod drzewami
    ziemiaTint: 0xb4afa4,                           // paleta Kurhanu (na stałe)
    ozdobyTint: 0x9e9a88,                           // zeschła, czytelna trawa bez jaskrawej zieleni z Polany
    droga: { tint: 0xe2e6ee, alfaLatki: 0.92, pas: { rys: 'koleiny', zwrotnice: true, tint: 0xffffff, mal: { rys: 'bloto-droga', kafel: [610, 655], tint: 0xb6cee6, niebo: [0.185, 0.20, 0.196], kaluza: true },   // v679: malowane błoto jak na Polanie, w barwie błota z wzorca Karawany
      objazd: [] } },   // v679: trakt wychodzi z bramy SW prosto z bruku i dopiero dalej skręca (tylko rysunek; tak samo jak przy bramie SE)
        // paleta Kurhanu (na stałe): drogaTint = 0xe2e6ee
    bloto: 0xa49c8e,
    ogien: { dx: 36, tint: 0xff9e48, blask: 530, alfa: 0.65, swiatloDx: 24, swiatlo: 640 },
    // v863 (Sal: „masz 7 grafik od Atiego”): ten sam krzak, pniak i kupka kamieni w kilku odmianach: [obraz, szerokość względem pierwszego, punkt zaczepienia w pionie]
    odmiany: { 'k-krzak': [['k-krzak', 1, 0.95], ['k-krzak2', 1.06, 0.86], ['k-krzak3', 0.84, 0.95]], 'k-kamienie': [['k-kamienie', 1, 0.95], ['k-kamienie2', 1.04, 0.95], ['k-kamienie3', 0.72, 0.95]],
      // v866: druga paczka Atiego; czwarta liczba: barwa
      'k-korzen': [['k-korzen', 1, 0.95], ['k-korzen2', 1.04, 0.92], ['k-kloda', 1.35, 0.86]], 'k-trawa': [['k-trawa', 1.0, 0.95, 0x98a088], ['k-trawa2', 1.15, 0.9, 0x98a088], ['k-trawa3', 0.95, 0.93, 0x98a088]],
      'k-ciernie': [['k-ciernie', 1.1, 0.9, 0xa39e90], ['k-ciernie2', 1.15, 0.88, 0xa39e90]], 'k-plyta': [['k-plyta', 0.95, 0.9, 0x9c9a94], ['k-plyta2', 0.95, 0.9, 0x9c9a94]], 'k-czaszka': [['k-czaszka', 1.15, 0.93, 0xa09c90]] },
    // v863 (Sal: „przy takich kamieniach pojedynczych możesz trawy dodać z lewej strony”): malowane kępy w arkuszu k-kepy, na styku kamieni, pniaków i krzaków z ziemią
    kepy: { ramki: [[0, 0, 150, 110], [154, 14, 120, 96], [278, 20, 170, 90], [452, 0, 100, 110], [556, 6, 190, 104], [750, 40, 130, 70]], barwa: [0xd8d4c0, 0xc4c8b0, 0xcfc4ac] },
    gladkie: ['trzciny-a', 'trzciny-b', 'k-kamienie3', 'k-kloda', 'k-trawa2', 'k-trawa3', 'k-ciernie2', 'k-plyta2', 'k-krzak2', 'k-krzak3', 'k-korzen2', 'k-kamienie2', 'k-kepy', 'k-trawa', 'k-ciernie', 'k-krzak', 'k-kamienie', 'k-plyta', 'k-czaszka', 'k-korzen', 'pien', 'skrzynia-otwarta', 'skrzynia-zamknieta', 'pal-czaszki', 'kamien-milowy', 'drogowskaz', 'pobojowisko', 'szkielet', 'beczki', 'beczki-karczma', 'gruz', 'skaly', 'kapliczka', 'woz-przewrocony', 'kowadlo', 'zgliszcza', 'stragan', 'pregierz', 'kaluza'],   // v860
    oboz: { pien: { dx: 228, dy: 16, tint: 0xa8a096, obraz: 'pien-karawana', szer: 94 }, kowadlo: { dx: -330, dy: 60, szer: 88 } },
    drewno: 0x9e968a,
    trup: 0xb2,
    kruk: 0xa8aaae,
    portal: polana.rysunek.portal,
    sladyButow: { bloto: { czas: 40, alfa: 0.75, ile: 170, droga: 62, kamien: [[[6930, 5600], [7420, 5350], [7650, 5150], [8100, 5280], [8250, 5650], [8200, 5900], [7700, 6220], [7250, 6230], [6950, 5950]], [[5278, 4852], [5383, 4826], [5502, 4850], [5674, 4905], [5846, 5030], [5995, 5122], [5906, 5276], [5794, 5250], [5639, 5095], [5510, 4995], [5373, 4965], [5235, 4940]]] },   // v679 (Sal: „ślady na błocie tu nic nie ma albo słabo”): głębokie odciski na traktach i na błocie lokacji
      krok: 30, ile: 34, czas: 3.2, alfa: 0.17, kolor: 0x100e0a, wielkosc: 1.0 },
    zycie: { iskry: true, szubienica: true, dzikie: true, nietoperze: true, miasto: true, lis: false, zaby: false, wazki: false, ogniki: false, liscie: false, mgla: true, mokryDeszcz: false, kregi: false, pioruny: true, wilk: true, wilkMysl: false },
    cienie: {
      ...polana.rysunek.cienie,
      drzewa: { w: 0.64, h: 0.18, alfa: 1 },
      korzenie: true,
    },
    przod: { ...polana.rysunek.przod, mgla: 0x9aa2a6, gestosc: 0.24 },
    kruki: { naBeczce: false, stale: [] },
    ognikiStale: [], dymKlatwyOdRazu: false, blyskiWyjscia: null, swiatloDrzwi: 1,
    spiLezac: true, drzewaPrzygasaja: true, mglaNisko: true, mokraZiemia: null,
    ciemneDrzewa: { martwe: 0.80, inne: 0.84 },
    noweDrzewa: [],
    kapliczka: false, wiedzmaGuslarz: false, deszcz: true, rekwizyty: null,
  },
  dzienObozy: {
    myslRano: ['', 'Dzień. Dalej na północ. Tam rozbiję następny obóz.', 'Dzień. Za ruinami droga skręca. Na wschodzie, wśród grobów, stoi kamienny grobowiec.', 'Ostatni dzień. Kopiec jest już blisko, na północy przy drodze.'],
    podpowiedz: ['', 'Ruiny są za lasem.', 'Grobowiec stoi na wschodzie, za ruinami, wśród grobów.', 'Kopiec na północy. Ostatni obóz przy drodze, przed kamieniem.'],
    co: 25, zDala: 1500, doszedl: 320,
  },
  kopiecRano: { mysl: 'Kamień zgrzyta. Płyta w kopcu schodzi w ziemię. W dół prowadzą schody.', podpowiedz: 'Wejście jest w kopcu, za kamieniem ze znakiem. Rozdam punkty, zanim zejdę.', co: 20, zDala: 600 },
  // v749 (nagranie Sala: Wędrowiec padł daleko, a tekst mówił „pod kamieniem”): dalej niż `odKamienia` od płyty kopca te dwa słowa znikają
  switPoBossie: { odKamienia: 420, bez: [' pod kamieniem ze znakiem', ' pod kamieniem'], kwestie: [
    [4.5, 'Świt. Wędrowiec leży pod kamieniem. Nie wstanie.'],
    [9, 'Ojciec. Przeniósł ją na mnie, kiedy leżałem w kołysce.'],
    [13.5, ['Ręka pali mocniej niż kiedykolwiek.', 'Żar przygasa. Ale teraz wiem, skąd się wziął.']],
  ] },
  grafika: { okna: { stol: 'stol-okno-kurhan#' }, bezWrogow: ['rycerz'], ziemia: 'kurhan/ziemia-4.webp', drogaKafel: 'kurhan/droga-k3a.png', paralaksa: 'kurhan', portal: 'portal-ziemia', trawaWysoka: 'trawa-wysoka',
    // v562: dawne obrazy kopca (kurhan, kamien-zgaszony, kamien-swiecacy, kopiec-otwarty) zastąpił wzorzec A4
    nowePliki: { 'wz-kopiec-runa': 'wz-kopiec-runa6', 'wz-kopiec-runak': 'wz-kopiec-runak6', 'wz-kopiec-plyta': 'wz-kopiec-plyta6', 'wz-jezioro': 'wz-jezioro5', 'wz-jezioro-zaslony': 'wz-jezioro-zaslony5', 'wz-jezioro-glazy': 'wz-jezioro-glazy2', 'pal-czaszki': 'pal-czaszki2', 'pobojowisko': 'pobojowisko2', 'kapliczka': 'kapliczka2', 'kamien-milowy': 'kamien-milowy2', 'skaly': 'skaly2', 'kociolek-oboz': 'kociolek-oboz2', 'wz-mlyn': 'wz-mlyn5', 'wz-mlyn-bruk': 'wz-mlyn-bruk5', 'wz-mlyn-woda': 'wz-mlyn-woda2', 'wz-jezioro-woda': 'wz-jezioro-woda2', 'wz-mlyn-zaslony': 'wz-mlyn-zaslony5', 'wz-kopalnia': 'wz-kopalnia5', 'wz-kopalnia-zaslony': 'wz-kopalnia-zaslony5', 'wz-karawana': 'wz-karawana5', 'wz-karawana-zaslony': 'wz-karawana-zaslony5', 'wz-chata': 'wz-chata5', 'wz-chata-zaslony': 'wz-chata-zaslony5', 'wz-wisielec': 'wz-wisielec6', 'wz-wisielec-zaslony': 'wz-wisielec-zaslony6', 'wz-menhiry': 'wz-menhiry2', 'wz-menhiry-zaslony': 'wz-menhiry-zaslony2', 'wz-cmentarz': 'wz-cmentarz6', 'wz-cmentarz-zaslony': 'wz-cmentarz-zaslony6', 'wz-grobowiec': 'wz-grobowiec6', 'wz-grobowiec-zaslony': 'wz-grobowiec-zaslony6', 'wz-grobowiec-bruk': 'wz-grobowiec-bruk6', 'pien-karawana': 'pien-karawana2', 'wz-straznica': 'wz-straznica6', 'wz-straznica-zaslony': 'wz-straznica-zaslony6', 'wz-straznica-bruk': 'wz-straznica-bruk2', 'wz-mostek': 'wz-mostek3', 'wz-mostek-nurt': 'wz-mostek-nurt2', 'wz-mostek-zaslony': 'wz-mostek-zaslony2', 'wz-kopiec': 'wz-kopiec8', 'wz-kopiec-zaslony': 'wz-kopiec-zaslony7' },   // v876: nogi koksownika i pochodni wycięte po obrysie
    obrazyKurhanu: ['koleiny', 'bloto-droga', 'dom-kuznia-spod', 'dom-spalony-spod', 'wn-kosciol', 'wn-kosciol-zaslony', 'wn-karczma', 'wn-karczma-zaslony', 'las-dab6', 'las-suchy', 'las-mech', 'las-wierzba', 'las-olcha', 'las-swierk6', 'las-zlamany', 'las-osmalony', 'las-podloze', 'kociolek-oboz', 'las-mgla', 'drzewa-oliwka', 'grobowiec', 'plac-miasto', 'filar-grob', 'filar-niski', 'murek-grob', 'nisza-grob', 'kosz-grob', 'grob-latarnia', 'bruk-ruin-izo', 'bruk-uliczka',
        'studnia', 'mur_prosty_nowy', 'mur_popekany_nowy', 'mur_wylom_nowy', 'baszta_cala_nowa', 'baszta_ruina_nowa', 'naroznik_ruina_nowy', 'naroznik_caly_nowy', 'naroznik_N_nowy', 'naroznik_W_nowy', 'naroznik_E_nowy', 'brama_miasto_nowa', 'wozek', 'beczki', 'skrzynie', 'szyld', 'gruz', 'belki', 'posag-rozbity',
        'lodz', 'kamien-rysy', 'kamien-dlon', 'k-trawa', 'k-ciernie', 'k-krzak', 'k-kamienie', 'k-plyta', 'k-czaszka', 'trzciny-a', 'trzciny-b', 'k-korzen', 'laka-k2', 'poszycie-k2', 'k-kamienie3', 'k-kloda', 'k-trawa2', 'k-trawa3', 'k-ciernie2', 'k-plyta2', 'las-zlamany2', 'k-krzak2', 'k-krzak3', 'k-korzen2', 'k-kamienie2', 'k-kepy',
        ...wzorce.flatMap(w => ['wz-' + w.id, 'wz-' + w.id + '-zaslony', ...[...(w.runa ? ['runa', 'runak', 'plyta'] : []), ...(w.poklad || w.tafla ? ['woda', 'nurt', 'kafel', 'glazy'] : []), ...(w.kolo ? ['woda', 'nurt', 'kolo'] : []), ...(w.zar ? ['zar', 'zark'] : [])].map(n => 'wz-' + w.id + '-' + n)]),
        'wz-karawana-krag', 'sciezka-lesna', 'mgla-warstwa', 'pien-karawana', 'wz-zrodlo', 'wz-zrodlo-woda', 'wz-zrodlo-nurt', 'wz-mlyn-bruk', 'wz-grobowiec-bruk', 'wz-straznica-bruk', 'wz-straznica-brod', 'wz-kopiec-darn',
        'brama-miasta', 'latarnia', 'latarnia-szyba', 'drogowskaz', 'pal-czaszki', 'kamien-milowy', 'skrzynia-zamknieta', 'skrzynia-otwarta', 'kapliczka', 'szkielet', 'pobojowisko',
        'stragan', 'woz-przewrocony', 'beczki-karczma', 'pregierz', 'kowadlo', 'zgliszcza', 'skaly', 'grzbiet', 'pien', 'kaluza',
        'strumyk', 'woda-staw', 'dno-jeziora', 'prog-lewy', 'prog-prawy', 'bloto-rozwidlenie', 'cien-prop',
        ...['kupiec', 'mlyn', 'spalony', 'stajnia', 'zbrojownia', 'kamienica', 'karczma', 'kosciol', 'ratusz', 'kuznia', 'piekarnia'].map(n => 'dom-' + n)],
    potwory: { umarlak: 'umarlak', posag: 'posag', upior: 'upior', szermierz: 'szermierz', wedrowiec: 'wedrowiec', calunnik: 'kopiec-calunnik' },
  },
  prolog: { tekst: 'prologKurhan', glos: 'kurhan-prolog-', tlo: 'kurhan' },
  dzwiek: { zestaw: 'kurhan', ambient: 'polana-ambient', odglosy: ['szczur-pisk', 'szubienica-skrzyp'], wilk: true,
    nocZapada: { n: 'kurhan-noc-zapada', glos: 0.6 },
    muzyka: { walka: { wrog: ['wedrowiec', 'wedrowiec'], inaczej: 'kurhan' }, spokoj: 'zmierzchKurhan', dzien: 'zmierzchKurhan', swit: 'kurhanSwit',   /* v636: własny świt Kurhanu */
      ognisko: { utwor: 'ognisko', blizej: 450, zachod: 0.25 } } },
  dziennik: {
    izba: polana.dziennik.izba,
    pierwszaKartka: null,
    obejrzane: 'Obóz obejrzany. Zaraz zapadnie noc: trzymaj się ognia.',
    poslanie: true, starzec: 'Stoi przy drodze',
    rano: { tytul: 'Dzień', obozy: ['', 'do ruin miasta, droga wchodzi w jego bramę', 'do grobowca, na wschód, za ruinami', 'pod kopiec, ostatni obóz przy drodze na północy'] },
    kopiec: { tytul: 'Świt pod kurhanem', cel: 'Kopiec stoi otworem. Wejdź do środka.', zadanie: 'Wejdź do kurhanu', opis: 'Wejście jest w kopcu, za kamieniem ze znakiem. Punkty z paska rozdaj przed zejściem.' },
  },
  mapaM: { tytul: 'Kurhan, noc {noc}' },
  noceFal,
  handel: {
    napoje: [{ id: 'woda', nazwa: 'Woda święcona', cena: 12, opis: 'Do końca następnej fali cięcia ranią upiory, posągi i szermierza o 40% mocniej.', napoj: true }],
    olejLup: { kosc: 2 }, rzuty: RZUTY, podszewka: true, zobaczyl: 'Starzec z latarnią. Przy drodze, w środku nocy. Jak on tu przeszedł przez mgłę?',
    sprzet: true, talizmany: true, sidla: true, pekniety: true,
    nicNaSprzedaz: 'Nie masz nic, co by go zainteresowało. Kości, mgłę upiorów, runy z posągów i medaliony kupi chętnie.' },
  kowal: {
    npc: true, styl: true, okuwka: true,
    reakcje: [   // v627 (ECHA_SNY_WYBORY §5): pierwsze pasujące, każde raz na grę
      { flaga: 'KO_POCHOWANI', gdy: { flagi: ['KU_POCHOWANI'] }, t: 'Łopata wróciła czysta. Rzadkość.' },
      { flaga: 'KO_SREBRO', gdy: { flagi: ['KU_SREBRO'] }, t: 'Nie pytam, skąd. Oni zapytają.' },
      { flaga: 'KO_KON', gdy: { flagi: ['PO_KON'] }, t: 'Dobre drewno. Kto strugał, jedną rękę miał słabszą.' },
      { flaga: 'KO_SKAZA', gdy: { skazaOd: 0.5 }, t: 'Miecz podaj tą drugą.' },
      { flaga: 'KO_CZYSTA', gdy: { skazaDo: 0.25 }, t: 'Równo tniesz. Bez niej też się da.' }],
    przekuj: true,
    ostrze: [{ cena: 40, lup: { kosc: 4 }, opis: 'Szlifowane kośćmi umarlaków: cięcia o 30% mocniejsze, zamach o 8% szybszy.' },
      { cena: 70, lup: { runa: 1, kosc: 2 }, opis: 'Hartowane w odłamku runy z posągu: cięcia o 45% mocniejsze, mocny cios przebija pancerz pełzacza.' },
      // v576 (Sal, 22 XII, karta balansu): poziomy 4 i 5 tylko na Kurhanie
      { cena: 90, lup: { medalion: 2 }, opis: 'Klinga wzmocniona medalionami karawany: cięcia o 60% mocniejsze.' },
      { cena: 140, lup: { runa: 2 }, opis: 'Klinga z odłamkami run z posągów: cięcia o 75% mocniejsze.' }],
    pancerz: [{ cena: 40, lup: { mgla: 2 }, opis: 'Kolczuga hartowana mgłą upiora: rany o 15% lżejsze, trucizna z kałuż rani o połowę słabiej.' },
      { cena: 70, lup: { medalion: 1, mgla: 1 }, opis: 'Kolczuga z płytkami z medalionów karawany: +25 życia, chwyt topielca trwa o połowę krócej.' },
      { cena: 90, lup: { mgla: 2 }, opis: 'Kolczuga drugi raz hartowana mgłą upiora: rany o 25% lżejsze zamiast 15%.' },
      { cena: 140, lup: { medalion: 3 }, opis: 'Kolczuga gęsto obszyta medalionami karawany: jeszcze +25 życia.' }],
  },
  // v622 (R3 §4): cztery kartki strażnika drogi. Pierwsze trzy leżą przy ognisku po ostatniej fali nocy 1–3, czwarta jest w strażnicy (noc 4).
  kartki: [
    { gdzie: { dx: -36, dy: 104 }, tekst: 'Dwunasty dzień na drodze. Przeor kazał nikogo nie puszczać na północ, a puszczam, bo karawany płacą dobrze i nie pytają, po co. Pieczętarz znów nie tknął wieczerzy. Mówi, że kto trzyma, ten głodny. Ręka czarna do łokcia i pali go nawet we śnie. Dobry człowiek. Nie chciałbym być na jego miejscu.' },
    { gdzie: { dx: -36, dy: 104 }, tekst: 'Przeor zwołał miasto. Pieczętarz prosi, żeby ktoś go zastąpił, choćby na rok. Nikt się nie zgłosił. Ja też nie. Wstyd mi. Patrzył na nas po kolei, jakby liczył. Potem poszedł do bramy i stał tam do rana, twarzą na północ.' },
    { gdzie: { dx: -36, dy: 104 }, tekst: 'Pieczętarz wrócił od kamienia inny. Zjadł chleb, pierwszy raz od lat. Mówi, że znalazł sposób: położy dłoń na kamieniu, klątwa zejdzie, z niego i z nas. Przeor każe dzwonić. Ja nie dzwonię. Człowiek, który tak długo nie jadł, nie powinien tak się cieszyć.' },
    { gdzie: { dx: -36, dy: 104 }, tekst: 'Dzwony biją same. Pieczętarz stoi na rynku i patrzy w ziemię, a ziemia się rusza. Ręka u niego biała, czysta. Czysta! Mówił, że zdejmie z nas. Zdjął z siebie. Zamknąłem się na strażnicy. Kto to czyta: nie dawaj mu ręki i nie kładź jej na kamieniu. Kopiec jest zamknięty nie bez powodu.' },
  ],
  kartkiOpis: { zbior: 'Kartki strażnika drogi', jedna: 'Kartka strażnika drogi.', czyje: 'strażnika drogi' },
  // v624 (ECHA_SNY_WYBORY §1): sceny z tamtej nocy. noc: od którego wieczoru widać (niedokończone wracają w kolejne). Ruchy postaci: gra/echa.js. okna: [x, y, szer, wys, skos]
  echa: [
    { id: 'mlyn', noc: 1, x: 3310, y: 6962, mysl: 'Nie bali się. Nie zdążyli.' },
    { id: 'jezioro', noc: 1, x: 4830, y: 7452, mysl: 'Łódź dopłynęła. Pusta.' },
    { id: 'brama', noc: 2, x: 3264, y: 3668, mysl: 'Stał sam. Nikt nie podszedł.', okna: [[3381, 3793, 21, 43, 0.58], [3375, 3671, 24, 43, 0.58], [3455, 3836, 21, 42, 0.58], [3448, 3716, 28, 45, 0.58]] },
    { id: 'kosciol', noc: 2, x: 4073, y: 3212, mysl: 'Puścił linę. Dzwon nie przestał.' },
    { id: 'rynek', noc: 3, x: 3808, y: 3406, mysl: 'Jeden został na nogach.' },
    { id: 'chata', noc: 3, x: 1916, y: 4940, serce: 'echo-chata' },   // bez słowa: tylko dwa uderzenia serca
  ],
  // v627 (R3 §7): Starzec po każdej fali. Klucz: noc i fala (23 = noc 2, po fali 3). Reakcje na wybory i Skazę z ECHA_SNY_WYBORY §5. Pytanie o Wędrowca pada raz.
  wizytyStarca: (() => {
    const W = (g, t, ...dalej) => ({ baza: [{ t, g }, ...dalej], pytania: [{ id: 'wezel', gdy: { wedrowiec: 2, bez: ['KU_STARZEC_WEZEL'] }, flaga: 'KU_STARZEC_WEZEL', pyt: 'Kto siedzi przy naszym ogniu?', odp: [{ t: 'Ten od szarego węzła. Nie rozmawiam.', g: 'starzec-kurhan-pyt' }] }] });
    return {
      11: W('starzec-kurhan-1', 'Karawana kupców z południa. Tych, co mieli stoiska, znałem. Nie wrócą.', { gdy: { flagi: ['KU_POCHOWANI'] }, t: 'Ktoś zakopał kupców. Szkoda, byli mi winni.', g: 'starzec-reakcja-1' }, { gdy: { flagi: ['KU_SREBRO'] }, t: 'Srebro z tamtego wozu. Przyjmę. Srebro nie pamięta. Oni tak.', g: 'starzec-reakcja-2' }),
      12: W('starzec-kurhan-2', 'Wozy zostały, ludzie nie. Dobry towar, zły kupiec.'),
      21: { ...W('starzec-kurhan-3', 'Dzwonów miał handlarzy. Żaden nie wrócił.'), baza: [{ gdy: { flagi: ['KU_BRAMA'] }, t: 'Dzwonów miał handlarzy. Żaden nie wrócił.', g: 'starzec-kurhan-3' }, { gdy: { bez: ['KU_BRAMA'] }, t: 'Tu kiedyś był targ. Teraz są kamienie i ja.', g: 'starzec-kurhan-4' }] },
      22: W('starzec-kurhan-5', 'Mury pamiętają targ. Ja pamiętam, ile płacili.', { gdy: { skazaOd: 0.5 }, t: 'Monety połóż na ziemi. Nie z ręki.', g: 'starzec-reakcja-3' }, { gdy: { skazaDo: 0.25 }, t: 'Ręka ci nie rośnie. Albo jesteś ostrożny, albo kłamiesz.', g: 'starzec-reakcja-4' }),
      23: W('starzec-kurhan-6', 'Dalej będzie gorzej. Kupuj teraz.'),
      31: W('starzec-kurhan-7', 'Grobowce nie kupują. Ich strażnicy też nie.'),
      32: W('starzec-kurhan-8', 'Ktoś szeptał tu przed tobą. Nie odpowiadaj.'),
      33: W('starzec-kurhan-9', 'Cmentarz długo czeka. Cierpliwi umarli to najgorsi.'),
      34: W('starzec-kurhan-10', 'Idziesz pod kopiec. Tam rozłożę się ostatni raz. Dalej nikt nie płaci.'),
      41: W('starzec-kurhan-11', 'Ostatni raz tanio.'),
      42: W('starzec-kurhan-12', 'Zostaw sobie tyle, ile potrzebujesz.'),
      43: W('starzec-kurhan-13', 'Nie oglądaj się za mną.'),
    };
  })(),
  // v628 (R3 §5): Wędrowiec przy ogniu, noc po nocy. baza leci sama, potem wybór (tylko noc 1) i pytania z poszlak. Bez g: nagranie szukane po tekście (GLOSY_MYSLI).
  // Reakcje z ECHA_SNY_WYBORY §5 stoją na początku nocy 2 i w nocy 1. Serce nigdy przy nim nie bije.
  rozmowyWedrowca: {
    1: { baza: [
        { t: 'Dobrze, że jesteś. Sam bym ich nie odpędził. Siadaj, ogień starczy dla dwóch.', nieMowil: true },
        { gdy: { flagi: ['KU_POCHOWANI'] }, t: 'Płytko, ale równo. Mnie kiedyś kopali głębiej.' }, { gdy: { flagi: ['KU_SREBRO'] }, t: 'Dobrze, że bierzesz. Martwi trzymają za mocno.' },
        { kto: 'b', t: 'Kim jesteś?', g: 'boh-n1-2' }, { t: 'Wędrowiec. Szedłem na północ z tą karawaną. Zostałem sam. Zawsze ktoś zostaje.', g: 'wed-n1-2' },
        { t: 'Znałem kiedyś człowieka z takim znakiem na ręce. Nie wiem, co się z nim stało.', g: 'wedrowiec-2b' },
        { t: 'Umarli mnie nie ruszają. Za długo chodzę po tej ziemi. Pokaż jeszcze raz tę rękę.', g: 'wedrowiec-3b' }],
      wybor: [{ id: 'pokaz', pyt: 'Pokaż rękę', flaga: 'REKA_POKAZANA', odp: [{ t: 'Czernieje od dołu. Dobrze. Jeszcze masz czas.', g: 'wed-wd-reka-a' }] },
        { id: 'schowaj', pyt: 'Schowaj rękę', flaga: 'REKA_SCHOWANA', odp: [{ t: 'Jak chcesz. I tak ją zobaczę, kiedy zacznie palić.', g: 'wed-wd-reka-b' }] }],
      pytania: [
        { id: 'n1p1', pyt: 'Skąd wiesz o kopcu?', odp: [{ t: 'Wszyscy w okolicy wiedzą. Tylko nikt nie mówi.', g: 'wed-n1-p1' }] },
        { id: 'n1p2', gdy: { flagi: ['KU_KAJET'] }, pyt: 'Woźnica pisał o starym, co nie jadł i pokazywał drogę.', odp: [{ t: 'Wielu nie je w drodze. Strach. A drogę znałem, bo szedłem nią wcześniej.', g: 'wed-n1-p2' }] },
        { id: 'n1p3', gdy: { jednaZ: ['KU_SLUP', 'PO_SZARY'] }, pyt: 'Szare płótno na słupie. Taką samą masz na ręce.', odp: [{ t: 'Z jednej beli szyli pół traktu. Każdy ma swoją szmatę.', g: 'wed-n1-p3' }] },
        { id: 'n1p4', gdy: { flagi: ['KU_MLYN'] }, pyt: 'W młynie ktoś bił się klątwą.', odp: [{ t: 'Z takimi jak ty. Kiedyś było ich więcej.', g: 'wed-n1-p4' }] },
        { id: 'n1p5', gdy: { flagi: ['KU_KOLYSKA'] }, pyt: 'W chacie przy trakcie leżała kołyska i klamra rycerza.', odp: [{ t: 'Rycerz? Nie znam rycerzy. Ludzie zostawiają, co im ciążyło.', g: 'wed-n1-p5' }] },
        { id: 'n1p6', gdy: { starzec: true }, pyt: 'Handlarz na skraju. Znasz go?', odp: [{ t: 'Handlarze chodzą za wojskiem i za padliną. Nie dla mnie.', g: 'wed-n1-p6' }] }] },
    2: { baza: [
        { gdy: { skazaOd: 0.5 }, t: 'Ciemnieje. Przy mnie nie musisz jej chować.' }, { gdy: { skazaDo: 0.25 }, t: 'Oszczędzasz tę rękę. Po co? I tak przyjdzie jej użyć.' },
        { t: 'Dobrze tniesz. Kto cię tego uczył?' }, { kto: 'b', t: 'Nikt. Sam się nauczyłem, kiedy trzeba było przeżyć.' }, { t: 'Widać. Bijesz jak ktoś, kto nie ma nic do stracenia.' },
        { t: 'Rodzice?', g: 'wed-n2-4a' }, { kto: 'b', t: 'Nie znałem. Obcy mnie chowali.', g: 'boh-n2-4' }, { t: 'Każdy kogoś miał. Nawet jeśli o nim nie wie.', g: 'wed-n2-4b' },
        { kto: 'b', t: 'Znasz tę drogę. Tu nikt nie chodzi od lat.' }, { t: 'Kiedyś chodzili tu wszyscy. Szedłem nią, zanim to miasto umarło.' }, { kto: 'b', t: 'To miasto umarło sto lat temu.' },
        { t: 'Dziad mnie tędy prowadził, jak byłem mały. Opowiadał tak, że pamiętam, jakbym sam szedł.', g: 'wed-n2-8' }],
      pytania: [
        { id: 'n2p1', pyt: 'Za dnia cię nie ma.', odp: [{ t: 'Zwiad. Drogę trzeba znać.', g: 'wed-n2-p1' }] },
        { id: 'n2p2', pyt: 'Czemu nie pokazujesz prawej?', odp: [{ t: 'Stara rana. Brzydka. Nie chcę ci psuć wieczoru.', g: 'wed-n2-p2' }] },
        { id: 'n2p3', gdy: { flagi: ['KU_BRAMA'] }, pyt: 'Na bramie stoi: Dzwonów. Mówiłeś o nim jak o znajomym.', odp: [{ t: 'Z opowieści, chłopcze. Z opowieści.', g: 'wed-n2-p3' }] },
        { id: 'n2p4', gdy: { flagi: ['KU_WISIELEC'] }, pyt: 'Wisielec. Nikt nie wie, kto go zdjął.', odp: [{ t: 'Ktoś musiał.', g: 'wed-n2-p4' }] },
        { id: 'n2p5', gdy: { flagi: ['KU_ZWIAD'] }, pyt: 'Na skraju obozu stała latarnia. Ktoś stał obok niej.', odp: [{ t: 'Wiele rzeczy stoi na skraju. Pilnuj ognia.', g: 'wed-n2-p5' }] }],
      koniec: [{ t: 'Pilnuj lewej strony. Idą znowu.', przerwa: true }] },
    3: { baza: [
        { kto: 'b', t: 'Nic nie jesz. Od trzech dni.' }, { t: 'Jem, kiedy śpisz. Nie lubię, jak ktoś patrzy.' }, { kto: 'b', t: 'Ja prawie nie śpię.' }, { t: 'Wtedy jem rzadziej. Daj starcowi spokój.', g: 'wed-n3-4' },
        { t: 'Jeszcze jedna fala. Potem kamień i będzie po wszystkim.', przerwa: true }, { kto: 'b', t: 'Dla mnie czy dla ciebie?', przerwa: true }, { t: 'Dla nas obu, chłopcze.', przerwa: true },
        { t: 'Jutro będzie po wszystkim. Położysz dłoń na kamieniu i klątwa zejdzie. Zaufaj mi.' }, { t: 'Polubiłem cię, chłopcze. Dlatego tak długo zwlekałem.' }],
      pytania: [
        { id: 'n3k3', gdy: { kartki: 3 }, pyt: 'Pieczętarz mówił to samo. „Położy dłoń na kamieniu, klątwa zejdzie.” Dzień przed śmiercią miasta.', odp: [{ t: 'Martwi piszą różnie.', g: 'wed-n3-k3' }] },
        { id: 'n3p1', gdy: { flagi: ['KU_OPASKI'] }, pyt: 'Umarli mają szare płótno na rękach. Takie jak twoje.', odp: [{ t: 'Wszyscy tu coś noszą.', g: 'wed-n3-p1' }] },
        { id: 'n3p2', gdy: { flagi: ['KU_GROB'] }, pyt: 'W grobowcu leżał ktoś, kto wychodził i wracał.', odp: [{ t: 'Kiedy człowiek za długo żyje, każde miejsce jest dobre do leżenia.', g: 'wed-n3-p2' }] },
        { id: 'n3p3', gdy: { flagi: ['PO_KON'] }, pyt: 'To z Polany. Dla dziecka.', odp: [{ t: 'Zostaw to. Dziecięce rzeczy niosą pecha.', g: 'wed-n3-p3a' }, { b: 'Czemu się spiąłeś?', t: 'Nie spiąłem się.', g: 'wed-n3-p3b' }] },
        { id: 'n3p4', gdy: { wedrowiec: 4 }, flaga: 'W_ZDEMASKOWANY', pyt: 'Kłamiesz od pierwszej nocy. Kim jesteś?', odp: [{ t: 'Tym, co ci pomaga. Przez trzy noce. Wystarczy?', g: 'wed-n3-p4' }] }] },
  },
  starzecZDala: { noc: 4, etap: 4, dalej: 320, czas: 8.5, mysl: 'Światło stoi na skraju mgły. Potem się odwraca.' },   // v627 (R3 §7, 4 / 4): nie podchodzi
  // v631 (R3 §6): scena przy kamieniu, silnik w gra/kamien.js. Każda kwestia: { t, kto: 'w' (Wędrowiec), gdy, ef, dzwiek, wstrzas, czas (bez słów) }. dx/dy od środka kamienia.
  kamien: { noc: 4, etap: 4, wybor: 'kamien', wedr: { dx: -128, dy: 74 }, bohater: { dx: -67, dy: 44, kat: 0 },   // v701: staje bokiem przy płycie, tak żeby wyciągnięta dłoń leżała na znaku
   
    wstaje: [{ t: 'Wędrowiec wstaje od ognia. Nie patrzy na umarłych. Patrzy na mnie.' }, { kto: 'w', t: 'Po falach. Chodź, chłopcze. Kamień czeka.' }],
    zadanie: ['Idź za Wędrowcem do kamienia', 'Kamień ze znakiem stoi na placu nad obozem, po schodach.'],
    prosba: [{ kto: 'w', t: 'Dłoń na znaku. Reszta sama.' }],
    sceny: {
      KAMIEN_NAKARMIONY: [
        { t: 'Kamień jest ciepły. Za ciepły.', ef: 'dotyk', dzwiek: 'serce-klatwa', glos: 0.6 },
        { kto: 'w', t: 'Dobrze. Puść się, chłopcze. Puść.', ef: 'ciagnie' },
        { t: 'To nie schodzi ze mnie. To ze mnie wychodzi. Jakby ktoś wyciągał mi kość z ręki.', ef: 'ciagnie' },
        { ef: 'biala', czas: 2.4, dzwiek: 'serce-klatwa', glos: 0.9, wstrzas: 9 },
        { kto: 'w', t: 'Sto lat. Sto lat czekałem na tę rękę.', ef: 'biala' }, { t: 'Kłamałeś!', ef: 'biala' }, { kto: 'w', t: 'Nie. Zdejmę. Tylko nie tak, jak myślisz.', ef: 'biala' },
        { kto: 'w', t: 'Nie ty pierwszy stoisz tu z tą ręką. Twój ojciec też. Nie położył dłoni na kamieniu. Położył ją na tobie. W kołysce.', ef: 'biala' },
        { t: 'Co?! O czym ty mówisz?!', ef: 'biala' }, { kto: 'w', t: 'Zrzucił ją na ciebie jak worek z rzeki, żeby samemu nie zdechnąć. Ty płacisz od dziecka. Za dwóch.', ef: 'biala' },
        { t: 'Czemu mi to mówisz?', ef: 'biala' }, { kto: 'w', t: 'Żebyś nie umierał głupi. Dłoń, chłopcze. Zrobię to szybko.', ef: 'biala' },
        { t: 'Wyrywam dłoń. Klątwa wraca jak łańcuch, z hukiem w kościach.', ef: 'huk', dzwiek: 'grobowiec-drzwi', glos: 0.9, wstrzas: 18 }, { t: 'Nie.', ef: 'huk' },
        { kto: 'w', t: 'Wstańcie. Jeszcze mi służycie.', ef: 'huk', po: 0.1 }],
      KAMIEN_NIERUSZONY: [
        { t: 'Czekaj. Najpierw powiedz, kim jesteś.' }, { t: 'Pieczętarz z Dzwonowa.', gdy: { wieKim: true } }, { kto: 'w', t: 'Tak mnie tu nazywali. Zanim przestali.', gdy: { wieKim: true }, po: 1.2 },
        { kto: 'w', t: 'Tak myślałem. Za mądry. Cała wasza rodzina jest za mądra.' }, { t: 'Nie dotknę. Nie tym razem.' },
        { ef: 'gasnie', czas: 2.6, wstrzas: 6, dzwiek: 'grobowiec-drzwi', glos: 0.5 }, { kto: 'w', t: 'To zrobimy po staremu. Wstańcie.', ef: 'gasnie', po: 0.1 }] },
    start: 'Już jesteś mój, chłopcze.', pekl: 'Pękł. Ale ręka pamięta.',
    mowa: {
      KAMIEN_NAKARMIONY: [{ prog: 0.8, kwestie: [['w', 'Skup się, chłopcze.']], palil: [['w', 'Wciąż palisz piołun? Długo nie wytrzyma. Klątwa się uczy.']] }, { prog: 0.6, kwestie: [], palil: [['w', 'Skup się, chłopcze.']] }, { prog: 0.3, kwestie: [['w', 'Jesteś twardy, chłopcze... Może jednak dobrze postąpił.']] }],
      KAMIEN_NIERUSZONY: [{ prog: 0.8, kwestie: [['w', 'Nie ty pierwszy stoisz tu z tą ręką.']] }, { prog: 0.6, kwestie: [['w', 'Twój ojciec też. Nie położył jej na kamieniu. Położył na tobie. W kołysce.']] }, { prog: 0.3, kwestie: [['w', 'Jesteś twardy, chłopcze... Może jednak dobrze postąpił.']] }] },
    ojciec: { KAMIEN_NAKARMIONY: 'Ojciec. Przeniósł ją na mnie, kiedy leżałem w kołysce. Nie pytał. Nie miałem wyboru.', KAMIEN_NIERUSZONY: 'Ojciec. Przeniósł ją na mnie. W kołysce. Tylko tyle wiem.' },
    zamkniete: ['Kamień milczy. Płyta stoi. Nic nie otworzy się samo.', 'Skoro nie dałem mu ręki, muszę otworzyć sam. Wiedząc, co robię.'],
    zadaniePlyta: ['Otwórz płytę', 'Podejdź do kamienia ze znakiem. Bez Wędrowca nic nie otworzy się samo.'],
    krew: 'Rozcinam dłoń i przykładam do rowka. Krew, nie klątwa.',
    poOtwarciu: { KAMIEN_NAKARMIONY: ['Ręka jest ciężka. Cięższa niż przedtem. I… cichsza. Jakby mnie mniej bolało. Nie lubię tego.', 'Kopiec stoi otworem. Odpowiedzi są w środku.'], KAMIEN_NIERUSZONY: ['Płyta ustępuje. Powoli. Tak, jak chciałem.', 'Wiem mniej. Ale ręka jest moja.', 'Kopiec stoi otworem. Odpowiedzi są w środku.'] },
    slady: ['Po Wędrowcu nie został trup. Został płaszcz i szary pasek płótna. Na kamieniu biały ślad dłoni, jakby z wosku.', 'Przy kamieniu stoi latarnia. Zgaszona. Nikogo.'] },
  kartkiPoNocy: 3,
  bezKartek: true,
  // v622 (R3 §3, noc 3): wybór przy sarkofagu. budzi: w pierwszej fali nocy 3 dochodzi jeden Całunnik (grupa z flaga: 'KU_BUDZENIE')
  wybory: { kamien: { tytul: 'Kamień', tekst: '„Dłoń na znaku. Reszta sama.”',   // v631: Wstrzymaj dłoń dopiero po 3 śladach Wędrowca albo po „Kim jesteś?”
      opcje: [{ napis: 'Przyłóż dłoń', flaga: 'KAMIEN_NAKARMIONY' }, { napis: 'Wstrzymaj dłoń', flaga: 'KAMIEN_NIERUSZONY', gdyJedno: [{ wedrowiec: 3 }, { flagi: ['W_ZDEMASKOWANY'] }], zgaszona: 'Nie mam dość pewności, żeby mu odmówić.' }] },
    grobowiec: { tytul: 'Grobowiec', tekst: 'W sarkofagu bez wieka wgłębienie na kształt człowieka. Pod nim kawałek szarego płótna, a od wewnątrz na wieku ślady paznokci. Ktoś leżał tu długo. I wychodził.',
    opcje: [{ napis: 'Wejdź głębiej i przeszukaj', flaga: 'KU_BUDZENIE', mysl: 'Coś się tu poruszyło, jak ja wszedłem.', monety: 12 }, { napis: 'Zostaw' }] },
    // v625 (ECHA_SNY_WYBORY §2): tylko przed pierwszą nocą, po obejrzeniu wozu
    kupcy: { tytul: 'Kupcy', tekst: 'Jednak są. Trzech kupców pod plandeką, ułożonych równo, jeden przy drugim. W skrzyni srebro i sukno. Do nocy niewiele czasu.',
      opcje: [{ napis: 'Pochowaj ich', flaga: 'KU_POCHOWANI', mysl: 'Płytko, ale zawsze ziemia.' }, { napis: 'Zabierz srebro', flaga: 'KU_SREBRO', mysl: 'Im już niepotrzebne.', monety: 40 }] } },
  sny: [   // v626 (ECHA_SNY_WYBORY §3): po = ile nocy za nim. Ostatni wypada dzień przed zdradą
    { id: 'stopy', po: 1, grafika: 'sny/sen-3.webp', dzwiek: 'kroki', tekst: 'Bose stopy na zimnej podłodze. Do ognia daleko. Ktoś mówi: śpij, jeszcze noc.' },
    { id: 'kolyska', po: 3, grafika: 'sny/sen-4.webp', dzwiek: 'szept', tekst: 'Ktoś pochyla się nade mną i długo milczy. Potem wyciąga rękę.', szept: 'On jest taki mały.' }],
  rekwizytyWyborow: [
    { plik: 'kurhan/skrzynia-otwarta.webp', x: 2124, y: 7310, szer: 42, tint: 0xb8b0a8, noc: 1, bez: ['KU_SREBRO'] }, { plik: 'kurhan/skrzynia-zamknieta.webp', x: 2124, y: 7310, szer: 42, tint: 0xb8b0a8, noc: 1, gdy: ['KU_SREBRO'] },
    ...[[2116, 7176], [2168, 7150], [2220, 7124]].map(([x, y]) => ({ plik: 'kurhan/kopczyk.webp', x, y, z: y - 14, szer: 74, tint: 0xc8c2ba, kotwica: [0.5, 0.75], noc: 1, gdy: ['KU_POCHOWANI'] }))],
  podpowiedzi: { poczatek: 'Droga prowadzi na północ, ku kopcowi. Tam, gdzie coś błyszczy, warto się zatrzymać (E).' },
  wstep: { przyjscie: 'przyjscieKurhan', przyjscieNoce: 'przyjscieKurhanNoce', noc: 'nocKurhan' },
  napisy: { spanieWObozie: ['Śpisz przy ognisku.', 'Rany się goją. Noc poczeka, aż wstaniesz.'],
    nazwyNocy: ['Karawana', 'Ruiny miasta', 'Grobowiec', 'Kamień pod kopcem'], ogienPrzygasa: 'Ogień przygasa. Drewno leży na stosie przy ognisku.',
    drogaDo: ['', 'ruin', 'grobowca', 'kopca'], wejscieKopca: 'Świt · wejście do kurhanu' },
  pomrukKopca: { noc: 4, pierwszyPo: 6, co: 16, rozrzut: 10, wstrzas: 3 },
  sprzetWbity: { kto: 'wedrowiec', id: 'miecz-wedrowca', dx: 215, dy: 70 },
  straznikKopalni: { x: 640, y: 5710, widzi: 620, smycz: 640, zlosc: { szybkosc: 1.12, odpoczynek: 0.75, zycie: 7, obrazenia: 1.5 }, skrzynia: 'skrzynia-3' },
  posagiObozu: {
    2: { straz: [[2674, 3862, 1], [2914, 3980, -1], [4705, 3967, 1], [4946, 3853, -1]] },   // v699 (Sal: „porozstawiane przypadkowo”): po dwa przy obu bramach miasta, po bokach bruku pod łukiem, równolegle do muru; [x, y, strona]
    3: { odX: 7589, punkty: wzorce.find(w => w.id === 'grobowiec').cokoly.map(([x, y]) => [x - 7589, y]), cokoly: 63 },   // v557: 4 posągi Gwardii na cokołach z wzorca A3; cokoly: o ile wyżej stoją
    4: { odX: 8890, punkty: [[-232, 2108], [232, 2108]] },   // v562: dwa posągi po bokach kamienia ze znakiem (A4); v699: równo po obu stronach, przodem do kamienia
  },
  bezPortali: true,
  poslanieBohatera: { dx: 150, dy: 64, obrot: -1.05, szer: 110, r: 78 },
  wedrowiecPrzyOgnisku: true,
  daryOdStartu: { wir: true },
  wedrowiecPoslanie: { doNocy: 3 },
  startNaDrodze: { odDolu: 260 },
  mapa: (() => {
    const WYS = 8400;
    const ALEJA = 0.06;
    return {
      rozmiar: [11200, WYS],
      wnetrza: { sale: wnetrza, drzwi: { kosciol: { przed: { x: 4040, y: 3108 } }, karczma: { przed: { x: 2838, y: 3310 } } } },   // v785: drzwi kościoła i karczmy (wnetrza.js)
      ogniskoObozu: { promien: 28 },
      // M1 (Krok 1): zupełnie nowy rozkład lasu (ziarno 7319), zero drzew na drogach (odDrogi 2.35), przy młynie, mostku i na placu Grobowca
      las: {
        ziarno: 7319,
        ile: 830, prob: 72000, kepy: [0.62, 275, 130], odDrogi: 2.35,
        obozy: 560, zakatki: 85, budowle: 80, miasto: 120, ulice: 90,
        kloda: { t: [0.15, 0.45, 0.75, 0.92], promien: 12, niski: true },
        wolne: [
          { x: 10108, y: 4336, r: 380, sy: 1.3 },               // krąg menhirów
          { przy: 'totem', r: 245 },                           // czysty pas wokół Totemu
          { x: 520, y: 5450, r: 300 },                         // czysty plac przed kopalnią
          { x: 2215, y: 4905, r: 270 },                        // SPEC M1d (B4): Samotna Chata lekko na NE (z dala od skał Kopalni z lewej!)
          { x: 3820, y: 6740, r: 370 },                        // SPEC M1b (B4): Stary Młyn + zatoka przesunięte 180 px na północ (bez Karawany i pomostu Jeziora w kadrze)
        ],
        zdejmij: [
          { x: 4803, y: 1989, r: 30 },                         // v582: dąb zasłaniał źródło i bród na szlaku do Strażnicy
          { x: 7618, pol: 900, y0: 5052, y1: 6292 },   // A3: powiększony dziedziniec Grobowca z tarasem, niszą Mnicha i sarkofagami
          { x: 5765, pol: 340, y0: 4726, y1: 5346 },   // M1 (v547: nowy mostek): czysty mostek i oba przyczółki
          { x: 7038, pol: 190, y0: 5912, y1: 6212 }, { x: 7098, pol: 150, y0: 6202, y1: 6352 },   // A3 (v548): Aleja Procesyjna za traktem
          { x: 6928, pol: 220, y0: 5372, y1: 5852 },   // M1: czyste podejście od mostka pod Grobowiec
          { x: 2896, pol: 260, y0: 3776, y1: 4226 },   // A2 1:1: czysty wjazd SW (1808, 3013)
          { x: 4720, pol: 260, y0: 3776, y1: 4226 },   // A2 1:1: czysty wyjazd SE (3632, 3013)
          { x: 954, pol: 30, y0: 2712, y1: 2782 },   // v568: złamany pień zasłaniał krąg pali przy Wisielcu
          { x: 2467, pol: 30, y0: 5660, y1: 5720 },   // v567: kopczyk z kamieni przy trakcie ma być widoczny
          { x: 8643, pol: 230, y0: 7209, y1: 7579 }, { x: 9582, pol: 190, y0: 7048, y1: 7328 },   // v552: droga pod bramę Cmentarza
          { x: 3740, pol: 340, y0: 6540, y1: 6980 },   // SPEC M1b: czyste podejście i front Młyna (zero wielkiego ułamanego pnia przed schodkami!)
        ],
        // SPEC M1d + M2: gęsta zasłona między Kopalnią a Chatą + 2 drzewa zasłaniające dach Chaty z kadru Bramy SW
        // v547 (Sal, raport F8): 2 drzewa przestawione ręcznie (nr z losowania)
        // v548: las losuje się względem zamrożonej listy budowli [x, y, szer] z v546 (na niej Sal układał w F8), więc przesunięcie budowli nie przetasowuje już całego lasu
        budowleLosowania: [[2080, 7230,380],[2190, 7395,200],[1276, 7187,175],[3790, 2963,610],[4283, 3169,590],[3306, 3016,370],[2670, 3402,470],[2383, 3577,410],[2737, 3767,430],[3561, 4205,380],[4084, 4191,400],[4739, 3323,440],[5205, 3559,420],[3820, 6889,410],[2215, 4998,410],[4013, 3509,175],[3802, 4356,447],[2221, 3684,441],[2516, 3827,441],[3259, 4150,441],[3465, 4250,441],[1897, 3516,391],[4150, 4251,441],[4355, 4152,441],[5099, 3828,441],[5430, 3666,439],[5722, 3501,363],[2113, 3330,441],[2417, 3182,439],[2781, 3023,543],[3139, 2833,439],[3448, 2686,441],[5430, 3307,441],[5118, 3154,439],[4799, 2998,441],[4486, 2845,439],[4168, 2688,441],[3808, 2527,482],[3618, 3426,140],[3678, 3556,145],[3923, 3571,185],[4633, 3371,135],[25, 5480,310],[140, 5560,320],[255, 5425,245],[130, 5360,340],[290, 5210,340],[534, 5149,390],[770, 5250,310],[840, 5420,260],[520, 5450,420],[6614, 1490,440],[1060, 2250,480],[5085, 7265,220],[9642, 6870,270],[9949, 7005,250],[9928, 4236,80],[10108, 4166,74],[10288, 4236,78],[10298, 4396,80],[9918, 4406,74],[10118, 4476,125],[2888, 4010,542],[4727, 4006,542],[3563, 3301,62],[4053, 3301,62],[3563, 3561,62],[4073, 3561,62],[2345, 4685,78],[7855, 6429,72],[7872, 6219,98],[8406, 6735,58],[1890, 4480,58],[1020, 5820,72],[7324, 1690,72],[6384, 1320,280],[741, 1531,280],[10249, 5742,280],[8300, 2568,320],[4452, 6552,210],[8462, 3288,210],[5667, 5826,190],[2251, 7005,165],[5844, 5139,330],[7616, 4130,280],[6104, 2422,210],[3690, 1789,220],[3883, 2871,60],[6644, 1220,60],[345, 5465,60],[5185, 7175,60],[2171, 6886,110],[7250, 5170,110],[10108, 4336,140],[7044, 1660,150],[8028, 5617,760],[7589, 5828,280],[7313, 5384,170],[6960, 5589,170],[8218, 5909,170],[7865, 6114,170],[7002, 5737,170],[7610, 6089,170],[7115, 5773,140],[6832, 5617,90],[8342, 5811,84],[7426, 5400,130],[8162, 5826,130],[7016, 5638,130],[7752, 6064,130],[7013, 5398,215],[7037, 5375,118],[7009, 5436,170],[6900, 5455,140],[8225, 5990,150],[7985, 6113,120],[7706, 5503,78],[8052, 5614,78],[7090, 5840,74],[7366, 6000,74],[2084, 3408,94],[2207, 3355,85],[2304, 3288,70],[2353, 3241,103],[3145, 2815,104],[3184, 2753,164],[3294, 2730,94],[3351, 2661,106],[3520, 2592,96],[3569, 2546,71],[3642, 2523,116],[3704, 2458,114],[3854, 2428,182],[3964, 2508,97],[4066, 2581,109],[4160, 2600,97],[4282, 2681,70],[4323, 2733,92],[4441, 2777,79],[4495, 2815,201],[4584, 2855,79],[4657, 2917,98],[4738, 2965,109],[4868, 3014,171],[4920, 3076,80],[5025, 3137,204],[5172, 3200,204],[5271, 3246,127],[5366, 3300,159],[5426, 3363,157],[5519, 3409,121],[3841, 4401,109],[3915, 4361,173],[3992, 4314,122],[4076, 4284,94],[4114, 4220,92],[4234, 4154,91],[4322, 4099,186],[4940, 3767,101],[5025, 3712,105],[5115, 3676,95],[5193, 3632,175],[5247, 3602,118],[5348, 3518,97],[5460, 3473,196],[2102, 3418,89],[2305, 3557,172],[2531, 3662,121],[2591, 3707,110],[2714, 3772,93],[3316, 4120,105],[3401, 4184,88],[3558, 4267,192],[3653, 4331,94],[3766, 4385,129],[2839, 3794,156],[3075, 3886,96],[4281, 3757,143],[4517, 3675,70],[3294, 3065,112],[3157, 2985,65],[2976, 3284,97],[2820, 3429,72],[2978, 3591,77],[3752, 3906,140],[3877, 3665,83],[3877, 3994,156],[3737, 3621,88],[4654, 3342,70],[4510, 3305,158],[4379, 3585,85],[4816, 3727,95]],
        przestaw: [],
        poFiltrach: [[1333, 4873], [1505, 4755], [1710, 4625], [2251, 4567], [2335, 4750], [2667, 4951], [1273, 5866],   // v567: drzewa wokół podwórza Samotnej Chaty, jak na wzorze
          [385, 2257], [668, 1940], [820, 1862], [1285, 1886], [1418, 1946], [1673, 2106], [399, 2442],   // v568: krąg martwych drzew wokół Wisielca
          [10328, 3951], [10038, 3926], [9818, 3976], [9526, 4224], [10672, 4246], [10632, 4566], [10556, 4737], [9807, 4880]],   // v569: bór wokół Kręgu Menhirów
        // v553 (Sal: „wybierz z naszych grafik drzewa do Kurhanu i wtop je”): rysunki las-* (narzedzia/plac/drzewa.py) dobrane do miejsca jak na wzorach.
        // strefy: [nazwa, promień, { rysunek: waga }] w kolejności sprawdzania; pien: pół grubości pnia przy ziemi / wysokość drzewa (z tego kolizja).
        gatunki: {
          strefy: [
            ['woda', 340, { 'las-wierzba': 42, 'las-olcha': 28, 'las-mech': 20, 'las-suchy': 10 }],
            ['kopalnia', 950, { 'las-swierk': 46, 'las-zlamany': 22, 'las-suchy': 22, 'las-dab': 10 }],
            ['kopiec', 1500, { 'las-osmalony': 38, 'las-suchy': 34, 'las-zlamany': 14, 'las-dab': 14 }],
            ['wisielec', 820, { 'las-suchy': 76, 'las-osmalony': 14, 'las-zlamany': 10 }],   // v568 (B7): wokół polany tylko martwe drzewa
            ['miasto', 330, { 'las-suchy': 34, 'las-dab': 30, 'las-mech': 22, 'las-osmalony': 14 }],
            ['bor', 0, { 'las-dab': 36, 'las-mech': 30, 'las-suchy': 26, 'las-zlamany': 8 }],
          ],
          zamiastKikuta: 'las-dab',   // v875
          pien: { 'las-dab': 0.125, 'las-suchy': 0.12, 'las-mech': 0.115, 'las-wierzba': 0.12, 'las-olcha': 0.17, 'las-swierk': 0.1, 'las-zlamany': 0.09, 'las-osmalony': 0.085, 'las-kikut': 0.2 },
        },
        rysunki: [
          ['kd_0', 15], ['kd_1', 14], ['kd_2', 7], ['kd_3', 15], ['kd_4', 15], ['kd_5', 14],
          ['martwe_a', 6], ['martwe_b', 6], ['zlamane', 4], ['pien', 4],
        ],
      },
      // v535: czyste kępy trawy (bez plam błota na rynku i w obozach!), z mchem i liśćmi w lesie oraz wtapianiem pni i obozu
      ozdoby: {
        polana: ['trawa_a', 'trawa_b', 'trawa_c', 'trawa_d', 'trawa_e', 'trawa_f', 'trawa_g'],
        las: ['mech_a', 'mech_b', 'mech_c', 'mech_d', 'mech_e', 'liscie', 'liscie', 'trawa_c', 'trawa_d', 'trawa_f', 'ziemia_d', 'krzak_a', 'krzak_b', 'krzak_b'],
        ile: 3100, prob: 72000, krzakiBezKolizji: true,
        srodekObozy: 460, pustySrodek: 0.78,
        kopiec: [760, 1220], zakatki: 0.85, ulice: 8, miasto: [-40, 0.55], budowle: [0.6, 40], kamien: { dy: -40, rx: 185, ry: 155 },
        korzenie: ['trawa_a', 'trawa_c', 'trawa_d', 'trawa_e', 'trawa_f'],
        przyPniach: { trawy: ['trawa_a', 'trawa_c', 'trawa_d', 'trawa_e', 'trawa_f'], odDrogi: 1.0 },
        przyObozie: ['trawa_a', 'trawa_c', 'trawa_d', 'trawa_e', 'trawa_f'],
        brzegDrogi: ['trawa_a', 'trawa_b', 'trawa_c', 'trawa_d', 'trawa_e', 'trawa_f', 'trawa_g'],
        przyChacie: [],
      },
      // A2 1:1 (Sal + Neon): romb s=1900, środek (2720, 2440), szczelne bramy SW (1808,3013) i SE (3632,3013) z basztami na styk
      miasto: {
        aleja: ALEJA, rynek: 0.14,
        // v554 (Sal: „porównać do murów… chyba że one są za małe”): mury, baszty i bramy 1,5 raza większe, ten sam obrys miasta. wieze: przód narożnych wież,
        // brama: x środka progu (oś traktu), przed / za: kawałki muru z lewej i z prawej strony bramy na ekranie. Trzecia brama w NW na trakt do Drzewa Wisielców.
        mury: {
          skala: 1.5,
          wieze: { W: [1769, 3403], S: [3802, 4347], E: [5828, 3424], N: [3808, 2438] },
          sw: { brama: 2883, przed: ['mur_prosty_nowy', 'mur_prosty_nowy'], za: ['mur_prosty_nowy', 'mur_prosty_nowy'] },
          se: { brama: 4732, przed: ['mur_prosty_nowy', 'mur_prosty_nowy'], za: ['mur_prosty_nowy', 'mur_popekany_nowy'] },
          nw: { brama: 2781, przed: ['mur_prosty_nowy', 'mur_popekany_nowy'], za: ['mur_prosty_nowy', 'mur_prosty_nowy'] },
          ne: { przed: ['mur_prosty_nowy', 'mur_popekany_nowy', 'mur_prosty_nowy', 'mur_prosty_nowy'] },
        },
        trakty: { doDrzwi: 46, boczne: 64 },
        ulice: [
          { u0: -0.03, v0: 0.52, u1: 0.5, v1: 0.5, pol: ALEJA, rodzaj: 'glowna' },
          { u0: 0.5, v0: 0.5, u1: 0.48, v1: 1.03, pol: ALEJA, rodzaj: 'glowna' },
        ],
        dojscia: [],
        dojsciaReczne: {},
        // A2 wg wzorca (Sal 21 XII): bruk rynku, 3 aleje od bram (SW, SE, NW) i dróżka pod próg każdego domu (swiat.js, BRUK_MIASTA).
        // przez: punkty (u, v rombu) między progiem a aleją, gdzie prosta przecięłaby inny dom.
        bruk: {
          rynek: [[4238, 3416], [4205, 3512], [4112, 3593], [3973, 3647], [3808, 3666], [3643, 3647], [3504, 3593], [3411, 3512], [3378, 3416], [3411, 3320], [3504, 3239], [3643, 3185], [3808, 3166], [3973, 3185], [4112, 3239], [4205, 3320]],   // v551: okrągły rynek 430 × 250 wokół ogniska
          aleje: [[[2778, 3941], [2864, 3889], [3808, 3416]], [[3808, 3416], [4752, 3889], [4838, 3941]]],
          alejaNW: [60, 160],   // od rynku pod bramę NW i 160 za mur
          szerAlei: 132, szerDrozki: 74, odProgu: 70,
          przez: { 'dom-kupiec': [[0.2869, 0.7815], [0.3239, 0.705]], 'dom-karczma': [[0.333, 0.3149]], 'dom-piekarnia': [[0.1584, 0.231], [0.263, 0.2739], [0.333, 0.3149]], 'dom-kuznia': [[0.6701, 0.651]], 'dom-zbrojownia': [[0.7426, 0.8152]] },
          podloze: { rys: 'plac-miasto', x: 1728, y: 2156, sk: 0.7, tint: 0xa8a8a6 },   // v551: wypieczone podłoże miasta (narzedzia/plac/miasto.py)
        },
        // krzaki, gruz, beczki i plamy błota przy wewnętrznej podstawie murów i na brzegach bruku (bez zderzeń)
        ozdobyMurow: {
          bez: [[3545, 2548, 30]],   // v850: ta sterta gruzu wchodziła w mur za ratuszem i miała ostro uciętą krawędź
          ziarno: 421, odMuru: 0.045, krok: 0.05, krokBruku: 200, szansaBruku: 0.55,
          bramy: [['sw', 0.3, 0.72], ['se', 0.28, 0.7], ['nw', 0.25, 0.67]],
          // [rysunek, waga, szer od, szer do, wysokość/szerokość, płaskie, odcień]
          rodzaje: [['k-krzak', 34, 90, 130, 360 / 461, false, 0xaaa496], ['k-ciernie', 12, 80, 110, 224 / 461, false, 0xa39e90], ['k-kamienie', 14, 70, 100, 300 / 461, false, 0x8a8882], ['gruz', 14, 150, 210, 344 / 461, false, 0x7d705a],
            ['beczki', 7, 100, 125, 338 / 461], ['k-trawa', 10, 70, 100, 458 / 461, false, 0x98a088]],
          rodzajeBruku: [['k-krzak', 1, 70, 100, 360 / 461, false, 0xaaa496], ['k-kamienie', 1, 55, 80, 300 / 461, false, 0x8a8882], ['k-trawa', 1, 60, 85, 458 / 461, false, 0x98a088]],   // v860: krzaki w mieście nie świecą na biało
        },
        wozRynku: [3538, 3101],   // v554: poza kręgiem walki (270 j. od ognia)
        gruzRynku: [[3923, 2911, 290, 1]],   // gruz przy rynku (było też 2045,1835: dziś tam Kamienica i 2400,2700: v556, chował się za spalonym domem i prześwitywał przez dach)
      },
      sciezkiDo: [],   // SPEC M1d: ręczne, idealnie wycelowane w schodki wejść tropy (Młyn SW + Chata SE) zamiast automatycznego środka bryły
      tropy: [
        { id: 'kopalnia', cel: { x: 905, y: 5950 }, przez: [{ x: 1180, y: 6048 }], kolor: 0x8a7a68, szer: 66 },   // v570 (B5): szlak górniczy od traktu na plac kopalni; kamień szlaku stoi na wzorcu
        // v690 (Sal: „nie widać naturalnego rozwidlenia”, „podłoża się gryzą”): jedna para kolein odchodzi z traktu łagodnym łukiem na plac młyna (place, brukWierzch)
        { id: 'mlyn', od: [[2430, 7195], [2520, 7122]], cel: { x: 3290, y: 6986 }, przez: [{ x: 2640, y: 7062 }, { x: 2800, y: 7040 }, { x: 2960, y: 7020 }, { x: 3130, y: 6996 }], kolor: 0x766c5e, szer: 64 },
        { id: 'straznica', od: [[7967, 2955], [7950, 2862]], cel: { x: 5849, y: 1840 }, przez: [{ x: 7900, y: 2811 }, { x: 7788, y: 2789 }, { x: 7690, y: 2726 }, { x: 7610, y: 2630 }, { x: 7476, y: 2547 }, { x: 7132, y: 2482 }, { x: 6412, y: 2266 }, { x: 6110, y: 2162 }, { x: 5908, y: 2089 }, { x: 5799, y: 2012 }, { x: 5776, y: 1925 }], kolor: 0x929296, szer: 50 },   // v566 (B6): na wzgórze wchodzi się tylko schodami od południowego zachodu; v582: od wejścia obozu 4, pod kamieniem milowym, aż na płyty przed schodami
        { id: 'cmentarz', cel: { x: 8667, y: 7118 }, przez: [{ x: 7695, y: 6573 }, { x: 8066, y: 6970 }, { x: 8267, y: 7246 }, { x: 8460, y: 7262 }, { x: 8602, y: 7203 }], kolor: 0x6e685e, szer: 46 },   // v582: aż w bramę
        { id: 'lodz', cel: { x: 5180, y: 7280 }, przez: [{ x: 5929, y: 5276 }, { x: 5831, y: 5427 }, { x: 5705, y: 5749 }, { x: 5400, y: 6698 }, { x: 5285, y: 7050 }], kolor: 0x6e6458, szer: 48 },   // SPEC M2b: wyraźny trop odbijający za mostkiem na południe wzdłuż strumyka do Łodzi
        { id: 'menhiry', cel: { x: 9838, y: 4568 }, przez: [{ x: 9678, y: 4632 }], kolor: 0x888074, szer: 46 },   // v569 (B8): ukryty trop od traktu do Kręgu Menhirów
        { id: 'wisielec', od: 'bramaNW', cel: { x: 1378, y: 2488 }, przez: [{ x: 1640, y: 2488 }], kolor: 0x888074, szer: 46 },   // A2: trakt z bramy NW (było: wokół muru od bramy SW, ucięty za murem)
      ],
      mostek: { x: 5589, y: 4956, szer: 420 },   // v563 (B2): kamienny mostek z wzorca b2_strumyk_mostek.jpeg (kurhan-wzorce.js, narzedzia/plac/mostek.py); tu środek pokładu
      drogaKepy: 66,                                  // v841: stojące kępy i krzaki tyle j. od osi traktu
      drogaBezKoron: [0.34, 0.85],                    // v897: [pół szerokości, wysokość] korony, która nie może leżeć na drodze
      drogaCzysta: 135,                               // v558: łaty z ziemi tyle j. od osi traktu
      bezDrogiPolnoc: true,
      strumyk: [
        // v563 (B2): od źródła do wzorca, pod łukiem mostka środkiem namalowanej rzeki i dalej do jeziora
        { x: 7577, y: 4088 }, { x: 7439, y: 4157 }, { x: 7170, y: 4300 }, { x: 6973, y: 4558 }, { x: 6814, y: 4777 }, { x: 6615, y: 4765 }, { x: 6424, y: 4823 }, { x: 6144, y: 4801 }, { x: 5975, y: 4869 }, { x: 5846, y: 4916 },
        { x: 5674, y: 4991 }, { x: 5545, y: 5085 }, { x: 5442, y: 5188 }, { x: 5294, y: 5316 }, { x: 5167, y: 5374 }, { x: 5014, y: 5421 }, { x: 4872, y: 5544 }, { x: 4841, y: 5792 }, { x: 4649, y: 5981 }, { x: 4618, y: 6229 }, { x: 4561, y: 6540 },
        { x: 4616, y: 6651 }, { x: 4635, y: 6881 }, { x: 4608, y: 7040 }, { x: 4640, y: 7160 }, { x: 4618, y: 7270 }, { x: 4640, y: 7410 },   // v564 (B3): ujście w zatoczce między pomostem a łodzią
      ],
      strumykPol: [[0, 58], [0.3, 104], [0.6, 106], [0.8, 82], [0.9, 68], [1, 74]],   // pół szerokości wody: [część długości, j.]
      progi: [],   // v553: nowe domy mają własne stopnie
      // 320 ręcznych detali w lesie (zero trzcin w suchym lesie; trzciny tylko ręcznie przy wodzie poniżej)
      detale: {
        rodzaje: [
          ['k-trawa', 74, 1, 5], ['k-ciernie', 84, 1, 4], ['k-krzak', 86, 1, 3],
          ['k-korzen', 102, 1, 3], ['k-kamienie', 90, 1, 2], ['k-plyta', 112, 0, 2], ['k-czaszka', 58, 0, 1],
        ],
        ile: 600, ziarno: 235, nieZaDrzewem: ['k-korzen', 'k-czaszka'],
      },
      grobKola: [],   // A3: stare schody Grobowca (5257, 3680) zastąpione tarasem ze schodami (grobA3.taras, bryła z podstawy)
      // A3 (v557): cały Grobowiec 1:1 z wzorca Sala a3_grobowiec.jpeg (kurhan-wzorce.js, narzedzia/plac/grobowiec.py). Tu zostaje tylko światło i opary z wrót,
      // strefa bez kęp i latarnia przy mostku. Dawny układ z osobnych klocków (v548–v550): kopia _backup_przed_grobowiec557.
      grobA3: {
        srodek: [7589, 5711], polE: 560, polN: 400, aleja: [150, 860],
// v903 (Sal: „biało-niebieska mgła z drzwi na schodach”): bez zimnego światła i oparów ze szpary wrót
        rekwizyty: [
          { rys: 'grob-latarnia', xy: [5826, 5294], szer: 82, h: 2.4, tint: 0x9a9ea6, kola: [[-4, -6, 12]] },   // v547 (Sal, F8): latarnia przy mostku; v563: na trawie przy filarze kamiennego mostka
        ],
      },
      strumykOdnogi: [{ p: 62, pkt: [[4684, 6010], [4477, 6492], [4395, 6563], [4310, 6604], [4250, 6630]] },   // v565 (B4): młynówka, odpływ ze strumienia do progu przy młynie; p: pół szerokości wody
        // v582 (Sal: „skąd ta woda w tym wodospadzie wypływa?”): potok ze szczeliny pod Strażnicą, brodem przez szlak, wzdłuż wschodniego muru miasta na próg wodospadu przy mostku
        { pkt: [[6775, 2020], [6820, 2045], [6882, 2058], [6940, 2082], [6972, 2124], [7004, 2170], [7066, 2194], [7138, 2202], [7198, 2232], [7238, 2276], [7298, 2304], [7364, 2322], [7420, 2362], [7437, 2418], [7412, 2474], [7386, 2534], [7332, 2660], [7162, 2827], [6941, 2999], [6674, 3083], [6453, 3122], [6251, 3207], [6070, 3340], [5905, 3463], [5782, 3548], [5629, 3626], [5485, 3717], [5369, 3828], [5253, 3936], [5211, 4086], [5291, 4308], [5418, 4545], [5398, 4626], [5404, 4684], [5452, 4738], [5536, 4782], [5610, 4822]],   // v908: do brodu potok idzie zakolami i raz się zwęża, raz rozlewa (narzedzia/plac/straznica-v908/potok.py), niżej bez zmian
          pol: [[0.0, 30.0], [0.0112, 19.0], [0.0249, 23.0], [0.0385, 16.0], [0.0499, 24.0], [0.0621, 18.0], [0.0765, 27.0], [0.0922, 20.0], [0.1067, 30.0], [0.1196, 20.0], [0.134, 28.0], [0.1488, 22.0], [0.1637, 32.0], [0.1764, 26.0], [0.1897, 36.0], [0.2039, 44.0], [0.2336, 29.1], [0.2852, 31.2], [0.3459, 33.7], [0.4066, 36.2], [0.4552, 38.5], [0.5027, 40.8], [0.5514, 43.1], [0.596, 45.3], [0.6284, 46.8], [0.6656, 48.8], [0.7025, 51.2], [0.7373, 53.4], [0.7717, 55.6], [0.8054, 57.8], [0.8566, 61.1], [0.9148, 65.3], [0.9329, 67.3], [0.9456, 68.5], [0.9612, 70.1], [0.9818, 72.2], [1.0, 74.0]], start: 26, koniec: 130, brzegi: true, lista: [[0,6845,2035,0.42,1],[2,6929,2063,0.4,-1],[4,6963,2078,0.42,1],[3,7009,2144,0.5,1],[6,7085,2171,0.55,-1],[5,7117,2180,0.5,1],[1,7185,2204,0.4,-1],[3,7238,2242,0.5,1],[6,7321,2281,0.5,1],[5,7359,2298,0.55,-1],[2,7408,2328,0.45,1],[0,7461,2386,0.5,-1],[0,7300,2733,0.79,-1],[5,7255,2797,0.38,1],[2,7219,2813,0.34,-1],[5,7193,2861,0.45,-1],[0,7148,2876,0.37,-1],[6,7107,2937,0.36,-1],[6,7075,2961,0.42,1],[4,7025,2976,0.41,-1],[0,6985,3004,0.36,1],[2,6941,3026,0.35,1],[4,6873,3057,0.3,1],[4,6811,3074,0.68,1],[1,6742,3093,0.26,1],[3,6698,3102,0.24,1],[1,6609,3120,0.26,-1],[3,6563,3128,0.37,1],[2,6509,3133,0.26,1],[2,6460,3149,0.28,1],[2,6408,3165,0.69,-1],[6,6367,3182,0.62,-1],[0,6310,3212,0.26,-1],[6,6261,3237,0.77,-1],[0,6184,3290,0.68,1],[5,6141,3329,0.74,-1],[6,6056,3394,0.57,1],[6,6019,3422,0.67,-1],[1,5940,3481,0.29,-1],[5,5901,3511,0.68,-1],[0,5853,3542,0.25,-1],[5,5815,3570,0.62,1],[2,5765,3599,0.66,-1],[2,5702,3629,0.38,-1],[0,5650,3653,0.36,-1],[5,5614,3677,0.56,1],[0,5549,3718,0.39,1],[3,5491,3765,0.32,-1],[5,5447,3813,0.62,1],[1,5403,3866,0.71,-1],[0,5334,3922,0.39,-1],[5,5295,3967,0.64,-1],[6,5272,4026,0.57,-1],[1,5272,4072,0.27,-1],[0,5269,4102,0.37,1],[5,5291,4161,0.75,-1],[0,5318,4228,0.32,-1],[2,5344,4261,0.39,-1],[5,5366,4327,0.68,-1],[3,5404,4381,0.33,-1],[3,5444,4448,0.37,1],[4,5464,4480,0.28,-1],[0,5493,4542,0.37,-1],[2,6804,2055,0.42,-1],[3,6863,2070,0.45,1],[1,6936,2111,0.45,1],[4,6956,2155,0.36,-1],[2,7009,2188,0.4,1],[3,7113,2213,0.5,-1],[0,7182,2255,0.46,1],[2,7245,2299,0.42,-1],[1,7300,2324,0.5,-1],[3,7373,2357,0.45,1],[2,7404,2410,0.5,1],[3,6999,2166,0.45,-1],[1,7229,2261,0.42,1],[2,7360,2324,0.36,1],[4,7238,2721,0.37,-1],[5,7195,2764,0.57,1],[4,7143,2806,0.26,-1],[1,7108,2836,0.36,-1],[5,7058,2883,0.65,-1],[4,7019,2912,0.32,-1],[1,6955,2960,0.41,1],[6,6919,2983,0.67,1],[4,6868,3003,0.27,1],[6,6815,3023,0.63,1],[4,6749,3042,0.31,-1],[6,6661,3061,0.73,1],[2,6568,3075,0.32,-1],[5,6510,3085,0.57,-1],[6,6461,3094,0.58,1],[6,6367,3123,0.67,-1],[5,6321,3140,0.62,-1],[1,6245,3177,0.34,1],[2,6176,3212,0.41,-1],[2,6130,3251,0.27,-1],[1,6090,3280,0.39,1],[6,6036,3323,0.72,1],[4,5983,3356,0.35,1],[1,5930,3400,0.32,1],[6,5878,3439,0.61,-1],[6,5821,3480,0.74,-1],[0,5769,3516,0.28,1],[0,5724,3542,0.37,-1],[4,5628,3586,0.36,-1],[4,5562,3619,0.32,-1],[3,5506,3658,0.34,1],[6,5463,3683,0.7,-1],[5,5406,3729,0.67,-1],[6,5364,3770,0.6,-1],[4,5305,3822,0.4,-1],[4,5265,3849,0.38,1],[3,5208,3900,0.35,1],[1,5169,3966,0.3,-1],[3,5152,4030,0.24,1],[5,5152,4087,0.78,-1],[0,5163,4142,0.71,-1],[1,5189,4212,0.4,1],[4,5196,4248,0.33,1],[5,5221,4295,0.74,-1],[4,5229,4331,0.38,1],[3,5263,4386,0.78,1],[0,5289,4445,0.29,1],[3,5331,4507,0.4,-1],[4,5347,4538,0.39,-1],[0,5948,4792,0.86,-1],[0,6010,4722,0.5,1],[3,6046,4712,0.55,-1],[1,6072,4700,0.5,1],[2,6026,4988,0.42,-1],[3,6062,4976,0.5,1],[1,6098,4962,0.44,-1],[3,6140,4906,0.5,1]],
          zasiew: { pkt: [[6775, 2020], [6883, 2095], [7087, 2236], [7327, 2298], [7438, 2429], [7386, 2534], [7332, 2660], [7162, 2827], [6941, 2999], [6674, 3083], [6453, 3122], [6251, 3207], [6070, 3340], [5905, 3463], [5782, 3548], [5629, 3626], [5485, 3717], [5369, 3828], [5253, 3936], [5211, 4086], [5291, 4308], [5418, 4545], [5398, 4626], [5404, 4684], [5452, 4738], [5536, 4782], [5610, 4822]], pol: [[0, 15], [0.05, 21], [0.18, 27], [0.4, 36], [0.65, 48], [0.9, 64], [1, 74]] } }],
      zrodlo: { id: 'zrodlo', x: 6611, y: 1852, kx: 1 / 3, ky: 1 / 3, tint: 0xb0b0b2, splywy: [[6748, 1998, 6778, 2002, 2012, 0.4]], kola: [[6642, 1950, 26], [6652, 1905, 26], [6690, 1885, 28], [6690, 1940, 34], [6690, 1990, 28], [6722, 2008, 20], [6738, 1935, 34], [6775, 1950, 28], [6800, 1972, 18]] },   // v680 (Sal: „ogromne w porównaniu do bohatera i widać, że wklejone”): cienka struga ze szczeliny w urwisku (narzedzia/plac/zrodlo.py)
      brod: [7391, 2526, 92],   // v680: trop do Strażnicy przechodzi przez potok brodem
      // v582: odcinki dróg kładzione na obrazach lokacji, żeby koleiny nie urywały się na ich brzegu: [droga albo trop, od, do, zanik na początku, zanik na końcu, siła]
      drzewaWzorcow: { mostek: [{ z: [5277.7], x: [4704, 5034], alfa: 0.42, w: [[4716, 4966], [4804, 4901], [4899, 4906], [5009, 5016], [5019, 5261], [4714, 5276]] },
        { z: [5028.6, 5010.4, 4994.8, 4989.4], x: [5064, 5139], alfa: 0.42, w: [[5049, 4846], [5174, 4846], [5174, 4986], [5114, 5011], [5049, 5026]] }] },   // v689 (Sal: bohater stał „na” wierzbie): z tła wycięta (narzedzia/plac/mostek-wierzba.py), a zasłona blednie w całości
      // v690 (Sal: „te dwa podłoża się strasznie gryzą”): plac młyna i lejek zjazdu na tym samym błocie co trakt, bez kolein (v691, Sal), na nim kamienie wycięte z malunku (narzedzia/plac/mlyn-bruk.py)
      brzegMostka: [[0, 5948, 4792, 0.86, -1], [0, 6010, 4722, 0.5, 1], [3, 6046, 4712, 0.55, -1], [1, 6072, 4700, 0.5, 1], [2, 6026, 4988, 0.42, -1], [3, 6062, 4976, 0.5, 1], [1, 6098, 4962, 0.44, -1], [3, 6140, 4906, 0.5, 1],
        [2, 7330, 2574, 0.5, 1], [1, 7436, 2594, 0.46, -1], [3, 7452, 2580, 0.5, 1], [2, 7361, 2487, 0.45, -1], [3, 7449, 2503, 0.55, 1]],   // v898: kamienie brodu na tropie do Strażnicy
          // v896: kamyki na brzegu przy moście: [nr w atlasie wz-mostek-glazy, x, y, skala, odbicie]
      place: [{ pkt: [[1075, 6022], [985, 5988], [905, 5948], [835, 5905], [770, 5870]], skala: 0.95, zanik: [120, 130] },   // v783: wjazd do kopalni
        { pkt: [[2985, 7016], [3130, 6994], [3260, 6982], [3380, 6988], [3490, 7006]], skala: 1.35, zanik: [110, 190] }],
      brukWierzch: [{ rys: 'wz-mlyn-bruk', x: 2857, y: 6813.9, kx: 0.78125, ky: 0.84821, tint: 0xb6b6b8 },
        { rys: 'wz-grobowiec-bruk', x: 6559.8, y: 5979.4, kx: 0.90774, ky: 0.98214, tint: 0xb6b6b8 }, { rys: 'wz-straznica-bruk', x: 5625.6, y: 1824.0, kx: 0.83333, ky: 0.90774, tint: 0xb6b7b8, lok: 'straznica' }, { rys: 'wz-straznica-brod', x: 7270, y: 2462, kx: 0.83333, ky: 0.90774, tint: 0xb6b7b8 }],   // v841: płyty i kamienie leżą na koleinach (narzedzia/plac/bruk-na-koleinach.py)
      stopy: [...stopy, ...skraj,
        ['k-trawa', 5729, 1640, 0.15, 0], ['k-trawa', 5752, 1664, 0.19, 1], ['k-kamienie', 5771, 1676, 0.11, 0], ['k-trawa', 5789, 1683, 0.17, 0], ['k-trawa', 5812, 1694, 0.14, 1]],   // v908: kępy pod lewą skarpą Strażnicy
      mglaMiejsc: { kopalnia: { mglaMoc: 0.1, oparyMoc: 0.1 }, karawana: { mglaMoc: 0 } },   // v866 (Sal: „w kopalni zmniejsz tę mgłę”)
      darn: [{ rys: 'wz-kopiec-darn', x: 8030, y: 2628, sk: 1 / 1.5, z: 2765, tint: 0xb6b6b8 },
        // v702 (runda 5 Groka): krzak w szparze między chatą a płotem (wyglądała na przejście), kępy i kamyki na równym brzegu płyt przed bramą SW
        { rys: 'k-krzak', x: 2276, y: 4731, sk: 0.200, z: 4796, tint: 0xaaa496 },
        { rys: 'k-trawa', x: 2334, y: 4773, sk: 0.130, z: 4822, tint: 0x8f8c80 },
        { rys: 'k-trawa', x: 2678, y: 3846, sk: 0.139, z: 3898, tint: 0x8f8c80 },
        { rys: 'k-kamienie', x: 2717, y: 3887, sk: 0.100, z: 3914, tint: 0x8f8c80 },
        { rys: 'k-krzak', x: 2664, y: 3868, sk: 0.130, z: 3910, tint: 0xaaa496 },
        { rys: 'k-kamienie', x: 2761, y: 3912, sk: 0.117, z: 3944, tint: 0x8f8c80 },
        { rys: 'k-trawa', x: 2798, y: 3914, sk: 0.121, z: 3960, tint: 0x8f8c80 },
        { rys: 'k-kamienie', x: 2709, y: 3854, sk: 0.082, z: 3876, tint: 0x8f8c80 },
        { rys: 'k-trawa', x: 2834, y: 3905, sk: 0.104, z: 3944, tint: 0x8f8c80 }],   // v693: trawa na uciętym dole malunku Kopca (narzedzia/plac/kopiec-skraj.py)
      drogiWierzch: [
        ['droga', [2400, 5055], [2541, 4754], 190, 60],   // v702: koleiny gasną na malowanym trakcie przed Samotną Chatą, a nie na brzegu obrazka
        ['droga', [8068, 3090], [8085, 2586], 60, 230], ['straznica', [7967, 2955], [7549, 2578], 110, 90], ['straznica', [5961, 2104], [5782, 1948], 90, 150],
        ['droga', [4752, 3889], [4900, 4020], 130, 60, 0.9], ['droga', [4900, 4020], [5150, 4800], 60, 130], ['droga', [2718, 4030], [2864, 3889], 60, 110, 0.9],
        ['droga', [5945, 5200], [6269, 5617], 130, 90], ['droga', [6461, 5833], [7367, 6477], 90, 90],
        ['droga', [7783, 6582], [8734, 5770], 90, 120], ['cmentarz', [8342, 7252], [8667, 7118], 80, 120], ['kopalnia', [1120, 6040], [905, 5950], 70, 90],
        ['lodz', [5934, 5276], [5756, 5595], 60, 80], ['lodz', [5285, 7020], [5180, 7280], 60, 190],
        ['droga', [2190, 7350], [2430, 7192], 110, 90], ['droga', [1557, 7829], [1950, 7543], 60, 230],   // v694: trakt wchodzi do obozu Karawany łagodnie
          // v679: malunek przy Karawanie gaśnie przed jeziorem (narzedzia/plac/karawana-trakt.py), dalej prowadzi zwykły trakt
      ],
      ciasneDrzewa: 170,   // v855 (Sal i Ati): dwa pnie bliżej niż tyle: mniejsze koła i bez koła za dolnym pniem, da się między nimi przejść
      luzBohatera: 6,   // v581: bohater (promień 14) trzyma od pni, murów i skał o 6 większy odstęp, bo postać z płaszczem jest szersza niż jej kółko; potwory bez zmian
      detaleKola: { 'k-korzen': 0.27, 'k-ciernie': 0.12, 'k-krzak': 0.12 },   // v581: pniaki z korzeniami, ciernie i suche krzaki w lesie: promień jako część szerokości obrazka
      brzegDodatki: [[4, 4422, 6866, 0.9, 1], [0, 4434, 6906, 0.62, 1], [2, 4404, 6940, 0.5, -1], [5, 4434, 6988, 0.8, 1], [1, 4412, 7016, 0.95, 1], [4, 4386, 7048, 0.85, -1],
        [2, 3424, 7428, 0.5, -1], [6, 3556, 7650, 0.72, 1], [4, 3604, 7824, 0.8, 1]],   // v580: brzeg przy trakcie obok karawany
        // v565: głazy i trzciny na prawym brzegu zatoki młyńskiej (numer w atlasie wz-jezioro-glazy, x, y, skala, odbicie)
      // A3: graty obozu przy pieczęci w nocy 3 (kociołek, drewno i kowadło na lewo od ogniska, schody grobowca czyste). kola: przesunięcia kół z obozKola po kolei.
      // v571 (A1): noc 1 według wzorca Karawany; kowadło przy stojaku i kuźni, pieniek obok, kociołek od północy, drewno przy dyszlach.
      obozWNocy: { 1: { lawki: [{ siad: [-122, 74], stoi: [-104, 52], tyl: true }, { siad: [38, 142], stoi: [24, 126], tyl: true, lustro: true }], kociolek: [-23, -137], kowadlo: [-248, 182], pien: [-264, 44], stos: [250, 52], kola: [[-268, 40], [-23, -138, 27], [-248, 176], [-248, 176], [-248, 176], [-248, 176]] },
        2: { lawki: [{ siad: [90, -32], stoi: [79, -6], lustro: true, kloda: [8, -10, 140, 0, 'bagno/kloda-ognisko.webp', 0.87] }], kociolek: [138, -116], kowadlo: [-130, 112], pien: [212, -44], stos: [0, -150], kola: [[212, -48], [138, -120], [-130, 106]] },   // v571: na placu miasta, nie za pręgierzem i dachem
        3: { lawki: [{ siad: [90, -32], stoi: [79, -6], lustro: true, kloda: [8, -10, 140, 0, 'bagno/kloda-ognisko.webp', 0.87] }], kociolek: [-95, -80], kowadlo: [-185, 50], stos: [105, -118], kola: [null, [-95, -84], [-185, 44]] },
        4: { lawki: [{ siad: [-128, 98], stoi: [-113, 80], tyl: true }, { siad: [135, 98], stoi: [120, 80], tyl: true, lustro: true }], kociolek: [46, -76], kowadlo: [-268, 62], stos: [292, 62], kola: [null, [46, -80], [-268, 56], [-268, 56], [-268, 56], [-268, 56]] } },   // v562: miejsca między ławami i skałami z wzorca A4
      romb: { W: { x: 1908, y: 3416 }, s: 1900 },   // A2 1:1: środek (2720, 2440), Brama SW (1808,3013), Brama SE (3632,3013)
      wzorce,   // v552: lokacje przeniesione wprost z „szikce map” (tło, zasłony, kolizje, światła)
      // v564 (B3 + B4): brzeg jeziora zgodnie z zegarem: brzeg z wzorca (pomost, łódź, skarpa), prawy i dolny brzeg, odpływ za mapę, kanał, zatoka młyńska
      jezioroNurt: { zrodla: [[4172, 6800, 1], [3924, 6900, 0.5], [4638, 7410, 1.3]], ujscieY: 8440 },   // v679: [x, y, ile wody]: próg młynówki, koło młyna, strumień; ujście: dolny skraj mapy
      jezioroBrzeg: [...wzorce.find(w => w.id === 'jezioro').tafla.brzeg,
        [5658, 7521], [5721, 7602], [5729, 7725], [5700, 7850], [5640, 7960], [5550, 8050], [5420, 8120], [5260, 8165], [5080, 8190], [4900, 8200], [4720, 8215], [4540, 8225], [4360, 8230], [4200, 8250], [4060, 8290], [3950, 8350], [3890, 8480],
        [3550, 8480], [3530, 8360], [3580, 8240], [3630, 8120], [3640, 8000], [3610, 7880], [3570, 7760], ...wzorce.find(w => w.id === 'mlyn').zatoka],   // v565 (B4): zatoka młyńska z progiem i kładką, z wzorca młyna
      swiece: [{ x: 8927, y: 6948, zx: 8882, zy: 6953 }, { x: 1952, y: 6970, zx: 1914, zy: 6924 }, { x: 7177, y: 5022, zx: 7139, zy: 4976 }],   // v602: cmentarz i dwie kapliczki
      zakatki: [
        { id: 'cmentarz', x: 9072, y: 6888, r: 720, wzorzec: true, kamienie: [] },   // v552: groby, płot, kaplica i chata grabarza 1:1 z wzorca Sala (kurhan-wzorce.js)
        { id: 'wieza', x: 6614, y: 1450, r: 300, wzorzec: true, kamienie: [] },
        { id: 'wisielec', x: 1045, y: 2240, r: 240, kamienie: [], wzorzec: true },
        { id: 'kopalnia', x: 520, y: 5450, r: 240, kamienie: [], wzorzec: true },
      ],
      budowle: [
        // Obóz 1 — Karawana: v571 (A1) wóz, koń, skrzynie, kłody i kuźnia polowa w lokacji z wzorca (kurhan-wzorce.js)
        // A2 1:1 (Sal + Neon): wszystkie 10 budynków z poprawnymi obrotami (drzwi na bruk!)
        // A2 wg wzorca (Sal 21 XII, a2_ruiny_miasta): zwarte miasto pod samymi murami, (u, v) rombu. N: Ratusz; NE: Kościół; E: Kuźnia i Zbrojownia
        // w rogu; SE: Kupiec; SW: Spalony; W: Stajnia przy bramie SW, Piekarnia w rogu, Karczma nad nią, Kamienica przy bramie NW.
        { dom: ['dom-ratusz', 0.8036, 0.1974, 530] },
        { dom: ['dom-kosciol', 0.8444, 0.4251, 640] },
        { dom: ['dom-kamienica', 0.5746, 0.1254, 430, true] },
        { dom: ['dom-karczma', 0.2834, 0.1219, 680, true] },
        { dom: ['dom-piekarnia', 0.1235, 0.1344, 455, true] },
        { dom: ['dom-stajnia', 0.17, 0.3406, 470, true] },
        { dom: ['dom-spalony', 0.2186, 0.6314, 415, true] },
        { dom: ['dom-kupiec', 0.4071, 0.7955, 450] },
        { dom: ['dom-kuznia', 0.8461, 0.6328, 550] },
        { dom: ['dom-zbrojownia', 0.9147, 0.8195, 410] },
        { podst: ['studnia', 4176, 3442, 175] },          // A2 1:1: Studnia na prawo od ogniska (wg schematu)
        'muryMiasta',
        // Czysty rynek 1:1 wokół Ogniska (2720, 2440): posąg na lewo, studnia na prawo, pręgierz SW, wóz SE
        { rys: 'posag-rozbity', x: 3513, y: 3351, szer: 190, h: 311 / 371, rzut: 1 },
        { rys: 'pregierz', x: 3488, y: 3511, szer: 145, h: 400 / 308, kola: [[0, -22, 38]], rzut: 1 },
        { rys: 'woz-przewrocony', x: 4473, y: 3566, szer: 185, h: 323 / 400, kola: [[0, -24, 44]], rzut: 1 },
        { rys: 'kowadlo', x: 4633, y: 3371, szer: 135, h: 400 / 347, kola: [[-22, -20, 28]] },
        // Zakątki
        // A3: grobowiec na tarasie dokłada swiat.js z grobA3.taras (stary: { podst: ['grobowiec', 5257, 3680, 460] })
        // Latarnie Rynku s=1900 (czyste narożniki placu, zero nakładania na studnię i pręgierz!)
        { rys: 'latarnia', x: 3592, y: 3172, rzut: 0.8, szer: 62, h: 400/127, kola: [[0, -6, 10]], swieci: true },
        { rys: 'latarnia', x: 4138, y: 3266, rzut: 0.8, szer: 62, h: 400/127, kola: [[0, -6, 10]], swieci: true },
        { rys: 'latarnia', x: 3363, y: 3566, rzut: 0.8, szer: 62, h: 400/127, kola: [[0, -6, 10]], swieci: true },
        { rys: 'latarnia', x: 4328, y: 3556, rzut: 0.8, szer: 62, h: 400/127, kola: [[0, -6, 10]], swieci: true },
        // Detale przy traktach i rozwidleniach (M2b: czysty układ bez tymczasowej barykady, gruzu i kamienia przy mostku — detale w osobnym etapie)
        { rys: 'drogowskaz', x: 2345, y: 4685, szer: 78, h: 400/212, kola: [[0, -6, 10]] },   // SPEC M1c: przesunięty zza kalenicy Chaty na pobocze drogi
        { rys: 'drogowskaz', x: 7855, y: 6429, szer: 72, h: 400/212, kola: [[0, -6, 9]] },
        // M1: usunięta kłoda (pien 4965, 4140) leżąca w poprzek podejścia Grobowca
        { rys: 'kapliczka', x: 8647, y: 5678, szer: 116, tint: 0xa8a294, h: 682/460, kola: [[0, -24, 36]] },
        { rys: 'pal-czaszki', x: 1890, y: 4480, szer: 58, h: 400/126, kola: [[0, -6, 9]] },
        { rys: 'kamien-milowy', x: 7802, y: 2758, szer: 76, tint: 0x9a988f, h: 636/400, kola: [[0, -14, 26, true]] },
        { rys: 'skaly', x: 320, y: 900, szer: 280, h: 583/640, bezPrzeswitu: true, kola: [[0, -45, 105]] },
        { rys: 'skaly', x: 10880, y: 5900, szer: 280, h: 583/640, bezPrzeswitu: true, kola: [[0, -45, 105]] },
        { rys: 'pien', x: 4265, y: 6550, szer: 210, h: 400/347, kola: LEZACY_PIEN },
        { rys: 'pien', x: 8836, y: 3112, szer: 210, h: 400/347, kola: LEZACY_PIEN },
        { rys: 'kaluza', x: 5871, y: 6163, szer: 190, h: 400/372, plaskie: true, kola: KAMIENNY_KRAG },
        { rys: 'kaluza', x: 1698, y: 6814, szer: 165, h: 400/372, plaskie: true, kola: KAMIENNY_KRAG },
        { rys: 'skaly', x: 7616, y: 4130, szer: 280, h: 583/640, bezPrzeswitu: true, kola: [[0, -45, 105]] },
        { rys: 'pobojowisko', x: 6424, y: 2118, szer: 146, h: 299/400, kola: POBOJOWISKO },
        { rys: 'pobojowisko', x: 3690, y: 1789, szer: 152, h: 299/400, kola: POBOJOWISKO },
        // Sekrety
        { rys: 'skrzynia-zamknieta', x: 3993, y: 2894, szer: 60, h: 360/329, kola: [[0, -12, 22, true]], sekret: 'skrzynia-1', rodzaj: 'skrzynia', otwarta: 'skrzynia-otwarta' },
        { rys: 'skrzynia-zamknieta', x: 6586, y: 1254, szer: 66, h: 360/329, lustro: true, kola: [[0, -12, 22, true]], sekret: 'skrzynia-2', rodzaj: 'skrzynia', otwarta: 'skrzynia-otwarta' },
        { rys: 'skrzynia-zamknieta', x: 1008, y: 5768, szer: 68, lustro: true, h: 360/329, kola: [[0, -12, 22, true]], sekret: 'skrzynia-3', rodzaj: 'skrzynia', otwarta: 'skrzynia-otwarta' },
        { rys: 'skrzynia-zamknieta', x: 5186, y: 7248, szer: 60, h: 360/329, kola: [[0, -12, 22, true]], sekret: 'skrzynia-4', rodzaj: 'skrzynia', otwarta: 'skrzynia-otwarta' },
        { rys: 'kapliczka', x: 2171, y: 6886, szer: 126, tint: 0xa8a294, h: 682/460, kola: [[0, -26, 40]], sekret: 'kapliczka-1', rodzaj: 'kapliczka' },
        { rys: 'kapliczka', x: 7161, y: 4953, szer: 126, tint: 0xa8a294, h: 682/460, kola: [[0, -26, 40]], sekret: 'kapliczka-2', rodzaj: 'kapliczka' },
        { rys: 'oltarz-wz', x: 10103, y: 4348, szer: 10, h: 1, sekret: 'oltarz', rodzaj: 'oltarz' },   // v569: ołtarz namalowany na wzorcu B8, tu tylko miejsce na „E”
        { rys: 'szkielet-wz', x: 6860, y: 1330, szer: 10, h: 1, sekret: 'szkielet', rodzaj: 'szkielet' },   // v566: strażnik namalowany na wzorcu B6 pod głazem, tu tylko miejsce na „E”
      ],
      obozy: [
        { x: 1800, y: 7320, nazwa: 'karawana' },
        { romb: [0.5, 0.5], nazwa: 'ruiny' },
        { x: 7589, y: 5711, nazwa: 'grobowiec' },   // A3: ognisko na pieczęci w środku zapadniętego placu
        { x: 8298, y: 2458, nazwa: 'kamień' },   // v562: ognisko obozu 4 z wzorca A4
      ],
      // v562 (wzorzec Sala a4_kopiec_kamien_znak): kopiec, portal, płaskowyż i obóz 4 są w kurhan-wzorce.js („kopiec”); tu tylko punkty, których szuka gra
      kopiec: { x: 9253, y: 1933, wz: true, boki: [], menhiry: [] },
      wejscieKopca: { x: 9238, y: 1953 },
      kamienRyt: { x: 8890, y: 2128, szer: 300, zderzenie: { x: 8888, y: 2132, rx: 88, ry: 32 } },
      stosDrewna: { przy: 'ognisko', dx: 215, dy: -32 },
      obozKola: [{ przy: 'ognisko', dx: 228, dy: 12, promien: 28, niski: true }, { przy: 'ognisko', dx: 118, dy: -62, promien: 27 }, { przy: 'ognisko', dx: -330, dy: 54, promien: 24 }, { przy: 'ognisko', dx: 56, dy: -54, promien: 14 }, { przy: 'ognisko', dx: 100, dy: -52, promien: 13 }, { przy: 'ognisko', dx: 136, dy: -28, promien: 14 }],
      handlarzPrzyObozie: true,
      noce: {
        miejsca: { woz: 1, mlyn: 1, kopalnia: 1, chata: 2, brama: 2, wisielec: 2, grobowiec: 3, cmentarz: 3, kamien: 4, kopiec: 4, wieza: 4 },
        zawszeOpcja: ['ognisko', 'stos', 'slup'],
        ognisko: [null, null, 'Ognisko pod murem. Ktoś tu siedział przed nami, kamienie jeszcze czarne od sadzy.', 'Ognisko na schodach grobowca. Jedyne miejsce, gdzie wiatr nie dmucha w ogień.', 'Ostatni obóz. Stąd widać kopiec, a kopiec widzi mnie.'],
        stos: [null, null, 'Belki z zawalonych domów. Suche, spalą się do rana.', 'Połamane krzyże i deski trumien. Wybaczą mi, oni już nie marzną.', 'Ostatnie drewno. Musi wystarczyć do świtu.'],
      },
      mgly: {
        zachod: { przy: 'ognisko', dx: -1000, dy: -100, r: 280 },
        wschod: { przy: 'ognisko', dx: 1000, dy: -250, r: 280 },
        poludnie: { przy: 'ognisko', dx: 150, dy: 700, r: 300 },
      },
      totemy: [{ mgla: 'zachod', rys: 'totem_czaszka', x: 801, y: 6772, wys: 175, promien: 30 }],
      droga: [
        { x: 1310, y: WYS + 60 }, { x: 1552, y: 8016 }, { x: 1545, y: 7850 }, { x: 1640, y: 7720 }, { x: 1805, y: 7618 }, { x: 1971, y: 7532 }, { x: 2095, y: 7435 }, { x: 2190, y: 7350 }, { x: 2300, y: 7270 }, { x: 2430, y: 7192 }, { x: 2538, y: 7108 }, { x: 2602, y: 7008 }, { x: 2618, y: 6894 }, { x: 2580, y: 6760 }, { x: 2524, y: 6670 }, { x: 2465, y: 6590 }, { x: 2405, y: 6430 }, { x: 2350, y: 6230 }, { x: 2139, y: 6046 }, { x: 1913, y: 5892 },   // v571 (A1): trakt jak na wzorcu Karawany, od południa pod ogniskiem i na wschód za wóz, dalej obok młyna na północ
        // v567 (B4): namalowany trakt przed Samotną Chatą, dalej łukiem pod bramę SW
        { x: 1873, y: 5622 }, { x: 1912, y: 5424 }, { x: 2030, y: 5260 }, { x: 2120, y: 5168 }, { x: 2258, y: 5092 }, { x: 2400, y: 5055 }, { x: 2505, y: 4980 }, { x: 2530, y: 4850 }, { x: 2486, y: 4711 }, { x: 2625, y: 4565 }, { x: 2690, y: 4400 }, { x: 2684, y: 4240 }, { x: 2692, y: 4100 }, { x: 2748, y: 3980 }, { x: 2864, y: 3889 }, { x: 3074, y: 3719 }, { x: 3336, y: 3652 }, { x: 3598, y: 3586 }, { x: 3808, y: 3416 }, { x: 4070, y: 3482 },
        { x: 4280, y: 3652 }, { x: 4490, y: 3822 }, { x: 4752, y: 3889 }, { x: 4838, y: 3941 }, { x: 4900, y: 4020 }, { x: 4922, y: 4130 }, { x: 4915, y: 4260 }, { x: 4922, y: 4440 }, { x: 4958, y: 4620 }, { x: 5050, y: 4738 },   // v582: z obu bram trakt wychodzi prosto z bruku i dopiero dalej skręca
        // v563 (B2): obok skał wodospadu na namalowany trakt i środkiem pokładu kamiennego mostka
        { x: 5204, y: 4824 }, { x: 5304, y: 4874 }, { x: 5425, y: 4897 }, { x: 5545, y: 4930 }, { x: 5648, y: 4982 }, { x: 5743, y: 5052 }, { x: 5829, y: 5118 }, { x: 5889, y: 5178 }, { x: 5939, y: 5276 }, { x: 6078, y: 5489 },
        // v557: za mostkiem trakt schodzi pod arkadami SW do Alei Procesyjnej, obchodzi Grobowiec od południa (między nim a cmentarzem) i wraca na północ za sarkofagiem
        { x: 6294, y: 5624 }, { x: 6431, y: 5772 }, { x: 6494, y: 5964 }, { x: 6748, y: 6152 }, { x: 6948, y: 6322 }, { x: 7220, y: 6437 }, { x: 7428, y: 6551 }, { x: 7664, y: 6568 }, { x: 7881, y: 6540 },
        { x: 8089, y: 6606 }, { x: 8298, y: 6403 }, { x: 8458, y: 6122 }, { x: 8653, y: 5895 }, { x: 8763, y: 5608 }, { x: 8864, y: 5406 }, { x: 8872, y: 5181 }, { x: 8914, y: 4951 }, { x: 9014, y: 4750 }, { x: 9171, y: 4577 }, { x: 9141, y: 4357 }, { x: 9022, y: 4170 }, { x: 8831, y: 4038 }, { x: 8690, y: 3866 },
        { x: 8597, y: 3654 }, { x: 8463, y: 3429 }, { x: 8247, y: 3281 }, { x: 7995, y: 3036 }, { x: 7956, y: 2882 }, { x: 7972, y: 2758 }, { x: 8002, y: 2670 }, { x: 8085, y: 2586 },   // v562: pod urwiskiem płaskowyżu do wejścia obozu 4 (A4); v582: koleiny gasną dopiero na ubitej ziemi obozu
      ],
      rzeczy: [
        { rys: 'drewno', przy: 'stos', szer: 78, promien: 22 },
        { rys: 'beczka', x: 838, y: 5722, szer: 36, promien: 15 },   // SPEC B5: beczka niedaleko Skrzyni-3, w v570 pod zawaloną sztolnią
      ],
      // v554: koła pod tym, co naprawdę stoi na rynku (dawne zostały w miejscach sprzed przebudowy: niewidzialna przeszkoda na trakcie do bramy SE,
      // dwie przed cmentarzem): gruz (gruzRynku), rozbity wóz (wozRynku), koksownik (2755,2115)
      miastoKola: [
        { x: 3890, y: 2901, promien: 38 }, { x: 3955, y: 2911, promien: 36 }, { x: 3496, y: 3093, promien: 22 }, { x: 3580, y: 3105, promien: 20 }, { x: 3843, y: 3091, promien: 16 },
        // v720 (runda 8 Groka): kieszeń między wozem a stosem drewna; zaułek za ostatnim filarem arkady przy słupku balustrady Grobowca (przejście pod łukiem zostaje)
        { x: 2072, y: 7340, promien: 16 }, { x: 7446, y: 5244, promien: 20 },
      ],
      // v622 (R3 §3): g = „Przyjrzyj się bliżej”. noc: tylko tej nocy; kartka: kładzie do ręki kartkę strażnika o tym numerze; serce: bicie serca (ECHA §4)
      miejsca: [
        { id: 'ognisko', nazwa: 'ognisko', przy: 'ognisko', dy: 20, mysl: 'Popiół jeszcze ciepły. Ktoś tu nocował, i to niedawno.', myslWedr: 'Jego ognisko. Rozpalił je, zanim przyszedłem.',
          g: { flaga: 'KU_ZWIAD', noc: 2, tekst: 'Na skraju kręgu ślady: koło po latarni i dwa odciski stóp, jeden but, jeden bosy. I odcisk dłoni w płótnie na ziemi, dwa kroki od latarni. Stali blisko siebie, kiedy mnie tu nie było.' } },
        { id: 'stos', nazwa: 'drewno', przy: 'stos', mysl: 'Połamane deski z wozu. Spalę je, wozu i tak nikt już nie naprawi.' },
        { id: 'kamien', nazwa: 'kamień ze znakiem', przy: 'kamien', dy: 85, mysl: 'Te runy układają się w ten sam znak co na mojej dłoni. To nie jest zwykła choroba. Znak i kamień pasują do siebie jak klucz i zamek.', wsk: 'Na północy, przed kopcem, stoi kamień ze znakiem.',
          g: { flaga: 'KU_KAMIEN', tekst: 'Runy kute z dwóch stron. Z zewnątrz ostre, nowe. Od środka wytarte setkami dłoni. Ktoś kładł tu rękę przez lata. Nie wiem, po co.' } },
        { id: 'kopiec', nazwa: 'kurhan', przy: 'kopiec', dy: 10, mysl: 'Wejście z trzech głazów. Z ciemności ciągnie chłodem i czymś starszym niż las.', wsk: 'Za kamieniem wznosi się wielki kopiec.',
          g: { flaga: 'KU_PROG', tekst: 'Na progu dwa wytarte zagłębienia, jak po kolanach. Ktoś klęczał tu latami. Nie żeby wejść. Żeby nie wpuścić.' } },
        { id: 'slup', nazwa: 'totem', przy: 'totem', dx: 30, dy: 20, mysl: 'Kość i pióra. Jak na Polanie i na Bagnie. Ktoś szedł dokładnie tą samą drogą co ja.',
          g: { flaga: 'KU_SLUP', tekst: 'Pióra związane szarym płótnem. Ten sam węzeł co na Polanie. W ziemi przy słupie odcisk dłoni, zawiniętej w szmatę. Świeży.' } },
        { id: 'woz', nazwa: 'wóz', x: 1899, y: 7287, mysl: 'Koło na plandece, złote na czerwonym. Kupcy z południa. Towar został, ludzie nie. Kto napada i nic nie bierze?', wsk: 'Przy ognisku stoi wóz. Nikt go nie odprowadził.',
          g: { flaga: 'KU_KAJET', tekst: 'Pod plandeką kajet woźnicy, pisany ołówkiem. „Dołączył stary. Prawa ręka w szmacie. Płaci srebrem bez znaku, nie je z nami, nie pije. Wozy skręcają tam, gdzie pokaże.” Ostatni wpis: „Mówi, że jutro ostatni dzień drogi. Na północ.”' } },
        { id: 'kupcy', opcja: true, noc: 1, po: 'woz', nazwa: 'plandekę', wybor: 'kupcy', x: 2100, y: 7275 },   // v625
        { id: 'brama', opcja: true, nazwa: 'bramę', wsk: 'Na zachód od obozu, w murach ruin, brama miasta.', nagroda: 8, romb: [0, 0.5], dx: -50, dy: 70, mysl: 'To miasto nie padło od wojny. Umarło w jedną noc, kiedy przebudził się Kopiec. Na bruku wciąż widać ślady czyjejś samotnej walki.',
          g: { flaga: 'KU_BRAMA', tekst: 'Nad bramą płyta z napisem DZWONÓW i znakiem: dzwon i otwarta dłoń. Pod nazwą ktoś wykuł drugi napis i zdrapał go dłutem do czysta. Została jedna końcówka: „…ętarz”.' } },
        { id: 'grobowiec', opcja: true, nazwa: 'grobowiec', wsk: 'Tuż za obozem kamienny grobowiec. Drzwi?', x: 7888, y: 5432, mysl: 'Drzwi grobowca uchylone. Kamień starty od środka, nie od zewnątrz.',
          g: { flaga: 'KU_GROB', wybor: 'grobowiec', tekst: 'W sarkofagu bez wieka wgłębienie na kształt człowieka. Pod nim kawałek szarego płótna, a od wewnątrz na wieku ślady paznokci. Ktoś leżał tu długo. I wychodził.' } },
        { id: 'cmentarz', opcja: true, nazwa: 'stary cmentarz', wsk: 'Na południowy wschód od grobowca leżą stare groby.', nagroda: 14, x: 8922, y: 6928, mysl: 'Na kamieniach te same daty. Wszyscy w jedną noc. Ziemia na grobach jest świeżo poruszona, od spodu.',
          g: { flaga: 'KU_OPASKI', tekst: 'Odkopana ręka. Na nadgarstku pasek szarego płótna, związany tak jak pióra na totemie. Ktoś ich podpisał. Wszyscy, którzy wstają, mają go na sobie.' } },
        { id: 'wieza', opcja: true, nazwa: 'ruiny wieży', wsk: 'Na zachód od kopca, na wzgórzu, stoi stara strażnica.', nagroda: 16, x: 6304, y: 1480, mysl: 'Strażnica była zwrócona do Kopca, nie od niego. Pilnowali, żeby nikt tam nie wszedł… albo żeby nic stamtąd nie wyszło.',
          g: { flaga: 'KU_KARTKA4', noc: 4, kartka: 4, tekst: 'Przy narożniku szkielet w resztkach kaftana, w ręku pusty kałamarz. Na ścianie węglem: „Nie dawać mu ręki”. Za kamieniem schowana ostatnia kartka.' } },
        { id: 'jezioro', opcja: true, nazwa: 'łódź nad rozlewiskiem', nagroda: 10, x: 5082, y: 7318, mysl: 'Stara łódź z resztką liny. Ktoś przepłynął tu wodą z zewnątrz, omijając Bagno. Przypłynął, ale łódź została. Z Kurhanu nikt nie odpływa.' },
        { id: 'wisielec', opcja: true, nazwa: 'wisielcze drzewo', wsk: 'Za murami ruin, daleko na zachodzie, samotne drzewo nad drogą.', nagroda: 12, x: 1138, y: 2366, mysl: 'Sznur przecięty, nie zerwany. Ktoś go zdjął. Albo sam zszedł.',
          g: { flaga: 'KU_WISIELEC', tekst: 'Na korze wyryte „ZA ZDRADĘ MIASTA”. Pod spodem, paznokciem, głęboko: „nie umarłem”.' } },
        { id: 'mlyn', opcja: true, nazwa: 'stary młyn', wsk: 'Na północny wschód od obozu, przy wodzie, stoi stary młyn.', nagroda: 10, x: 3600, y: 7000, mysl: 'To nie tylko lata zniszczyły ten młyn. Głębokie cięcia na belkach i ślad ognia. Dawno temu odbyła się tu walka… jakby przeklęci starli się w mroku.',
          g: { flaga: 'KU_MLYN', tekst: 'Dwa odciski dłoni w sadzy, jeden przy drugim, wypalone jednym ogniem. Jedna czarna jak moja. Druga owinięta w płótno.' } },
        { id: 'chata', opcja: true, nazwa: 'rozbitą chatę', wsk: 'Na południowy zachód od ruin, przy trakcie, stoi rozbita chata.', nagroda: 10, x: 2040, y: 4905, mysl: 'Rozbita chata przy trakcie. Na progu wyryty znajomy ślad. Ktoś z tym samym znakiem szukał tu drogi na północ, lata przede mną.',
          g: { flaga: 'KU_KOLYSKA', serce: 'kolyska', tekst: 'W kącie połamany wiklinowy kosz, wyścielony słomą i kawałkiem wełny. Mała kołyska podróżna. Pod nią zerwana klamra od pasa z herbem z beczek na Bagnie. Rycerz spał tu z dzieckiem.' } },
        { id: 'kopalnia', opcja: true, nazwa: 'zapadniętą kopalnię', wsk: 'Na północny zachód od obozu, za lasem, jest zapadnięta kopalnia.', nagroda: 12, x: 610, y: 5650, mysl: 'Znak na ręce pali mocniej, jakby klątwa sama ciągnęła mnie w ten szyb. Z ciemności bije chłód… tam pod ziemią czai się coś starszego niż umarli.' },
      ],
    };
  })(),
};
