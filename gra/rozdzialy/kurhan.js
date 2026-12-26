// Rozdział 3: Kurhan, 4 noce w 4 obozach. Opis rozdziału jako dane (E0.3).
// v535 (poprawiona, zbalansowana przebudowa Kurhanu 8000×6000):
// - Rozmiar 8000×6000 (+56% powierzchni, sladyRT 4000×3000 poniżej limitu 4096 px GPU).
// - Zwarte, proporcjonalne Miasto (s = 1620, środek 2720, 2550): koniec z pustym placem i rozjechanymi dojściami,
//   bramy 206 px idealnie dopasowane do grafiki brama-miasta (345 px), baszta: 0.080 bez szpar, spójny rynek z detalami.
// - Skorygowana paleta uwzględniająca warstwę plamy (0.62) + zmierzch + OBROBKA_GLSL (koniec z czarną smołą!):
//   ziemia 0xb4afa4, trakt 0xb0a696, błoto 0xa49c8e (zero niebieskiego, czytelny mokry kamień i ziemia w nocy).
// - Kopalnia (520, 3850) wbudowana w masyw skalny (6 brył skał/grzbietu z twardą blokadą tyłu i bezPrzeswitu).
// - Rozbudowany Cmentarz (20 grobów, 21 przęseł płotu rombu, r = 720), 460 drzew, zero trzcin w suchym lesie.
import polana from './polana.js';
import wzorce from './kurhan-wzorce.js';
const ETAPY = polana.fale;
// v581: kolizje rzeczy, których obrazek leży wyżej niż punkt podstawy albo które kolizji nie miały [dx, dy, promień, niski]
const LEZACY_PIEN = [[-62, -52, 26, true], [-22, -68, 28, true], [18, -88, 26, true], [55, -110, 24, true], [85, -128, 16, true]], POBOJOWISKO = [[-55, -48, 26, true], [-15, -44, 30, true], [28, -44, 30, true], [60, -50, 22, true]];
const KAMIENNY_KRAG = [[-58, -56, 28, true], [-22, -70, 32, true], [22, -72, 32, true], [60, -62, 26, true], [-24, -44, 24, true], [26, -44, 24, true]];
const noceFal = (() => {
  const [p1, p2, p3] = ETAPY.slice(0, 3).map(e => ({ ...e }));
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

const RZUTY = {
  bomba: { nazwa: 'Bomba z prochem', klawisz: '4', cena: 15, paczka: 1, max: 2, opis: 'Rzucasz ją łukiem pod nogi najbliższego wroga. Po chwili wybucha: rani wszystko wokół i ogłusza.', zasieg: 260, lot: 0.55, lont: 0.35, promien: 140, obrazenia: 6, odrzut: 460, ogluszenie: 1.8 },
  noze: { nazwa: 'Noże do rzucania', klawisz: '5', cena: 12, paczka: 3, max: 6, opis: 'Pęk trzech. Każdy leci prosto i wbija się w pierwszego, którego spotka.', zasieg: 560, szybkosc: 1150, obrazenia: 3, odrzut: 160 },
  napar: { nazwa: 'Gorzki napar', cena: 12, paczka: 1, max: 2, opis: 'Pijesz jednym haustem w walce: żar klątwy spada o połowę.' },
  trucizna: { nazwa: 'Trucizna na ostrze', klawisz: '6', cena: 14, paczka: 1, max: 2, naOstrze: true, opis: 'Smarujesz miecz na pół minuty. Każde cięcie zatruwa: rana co sekundę przez 3 s. Kamień jej nie czuje.', czas: 30, obrazenia: 1, co: 1, trwa: 3 },
};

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
  rysunek: {
    // v722 (pomysł 17): przyłbica Rycerza oparta o kłodę i wiązka ziół z kością po Wiedźmie; [dx, dy] od ogniska, osobno na każdą noc
    pamiatki: { 1: { przylbica: [-75, 118], wiedzma: [82, 42] }, 2: { przylbica: [192, -24], wiedzma: [84, 36] }, 3: { przylbica: [-126, 4], wiedzma: [84, 38] }, 4: { przylbica: [-176, 10], wiedzma: [84, 38] } },
    krok1Czysty: false,                             // SPEC M1: pełne warstwy aktywne z nową drogą droga-k3a.png i paletą bez smoły
    drogaPoszarpana: true,
    grunt: { laka: 'laka', las: 'poszycie', ognisko: 170, droga: 70, barwa: [0.60, 0.59, 0.55, 0.55], cechy: [0.60, 0.13] },   // v680 (Sal: „musisz ładnie dobrać podłoże do kurhanu, jak zrobiłeś w polanie i bagnie”): trawa jak na malunkach miejsc, ściółka pod drzewami
    ziemiaTint: 0xb4afa4,                           // paleta Kurhanu (na stałe)
    ozdobyTint: 0x9e9a88,                           // zeschła, czytelna trawa bez jaskrawej zieleni z Polany
    droga: { tint: 0xe2e6ee, alfaLatki: 0.92, pas: { rys: 'koleiny', tint: 0xffffff, mal: { rys: 'bloto-droga', kafel: [610, 655], tint: 0xb6cee6, niebo: [0.185, 0.20, 0.196], kaluza: true },   // v679: malowane błoto jak na Polanie, w barwie błota z wzorca Karawany
      objazd: [[[1776, 2913], [1698, 2964], [1690, 3030], [1742, 3105]]] } },   // v679: trakt wychodzi z bramy SW prosto z bruku i dopiero dalej skręca (tylko rysunek; tak samo jak przy bramie SE)
        // paleta Kurhanu (na stałe): drogaTint = 0xe2e6ee
    bloto: 0xa49c8e,
    ogien: { dx: 36, tint: 0xff9e48, blask: 530, alfa: 0.65, swiatloDx: 24, swiatlo: 480 },
    oboz: { pien: { dx: 228, dy: 16, tint: 0xa0988e }, kowadlo: { dx: -330, dy: 60, szer: 88 } },
    drewno: 0x9e968a,
    trup: 0xb2,
    kruk: 0xa8aaae,
    portal: polana.rysunek.portal,
    sladyButow: { bloto: { czas: 40, alfa: 0.9, ile: 170, droga: 62 },   // v679 (Sal: „ślady na błocie tu nic nie ma albo słabo”): głębokie odciski na traktach i na błocie lokacji
      krok: 30, ile: 34, czas: 3.2, alfa: 0.30, kolor: 0x100e0a, wielkosc: 1.0 },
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
  grafika: { ziemia: 'kurhan/ziemia-2.webp', drogaKafel: 'kurhan/droga-k3a.png', obrazyRekwizytow: ['polana/laka', 'polana/poszycie'], paralaksa: 'kurhan', portal: 'portal-ziemia', trawaWysoka: 'trawa-wysoka',
    // v562: dawne obrazy kopca (kurhan, kamien-zgaszony, kamien-swiecacy, kopiec-otwarty) zastąpił wzorzec A4
    obrazyKurhanu: ['koleiny', 'bloto-droga', 'dom-kuznia-spod', 'las-dab', 'las-suchy', 'las-mech', 'las-wierzba', 'las-olcha', 'las-swierk', 'las-zlamany', 'las-osmalony', 'las-kikut', 'las-podloze', 'las-mgla', 'drzewa-oliwka', 'grobowiec', 'plac-miasto', 'filar-grob', 'filar-niski', 'murek-grob', 'nisza-grob', 'kosz-grob', 'grob-latarnia', 'bruk-ruin-izo', 'bruk-uliczka',
        'studnia', 'mur_prosty_nowy', 'mur_popekany_nowy', 'mur_wylom_nowy', 'baszta_cala_nowa', 'baszta_ruina_nowa', 'naroznik_ruina_nowy', 'naroznik_caly_nowy', 'naroznik_N_nowy', 'naroznik_W_nowy', 'naroznik_E_nowy', 'brama_miasto_nowa', 'wozek', 'beczki', 'skrzynie', 'szyld', 'gruz', 'belki', 'posag-rozbity',
        'lodz', 'kamien-rysy', 'kamien-dlon', 'k-trawa', 'k-ciernie', 'k-krzak', 'k-kamienie', 'k-plyta', 'k-czaszka', 'k-trzciny', 'k-korzen',
        ...wzorce.flatMap(w => ['wz-' + w.id, 'wz-' + w.id + '-zaslony', ...[...(w.runa ? ['runa', 'runak', 'plyta'] : []), ...(w.poklad || w.tafla ? ['woda', 'nurt', 'kafel', 'glazy'] : []), ...(w.kolo ? ['woda', 'nurt', 'kolo'] : []), ...(w.zar ? ['zar', 'zark'] : [])].map(n => 'wz-' + w.id + '-' + n)]),
        'sciezka-lesna', 'mgla-warstwa', 'wz-zrodlo', 'wz-zrodlo-woda', 'wz-zrodlo-nurt', 'wz-mlyn-bruk', 'wz-kopiec-darn',
        'brama-miasta', 'latarnia', 'drogowskaz', 'pal-czaszki', 'kamien-milowy', 'skrzynia-zamknieta', 'skrzynia-otwarta', 'kapliczka', 'szkielet', 'pobojowisko',
        'stragan', 'woz-przewrocony', 'beczki-karczma', 'pregierz', 'kowadlo', 'zgliszcza', 'skaly', 'grzbiet', 'pien', 'kaluza',
        'strumyk', 'woda-staw', 'dno-jeziora', 'prog-lewy', 'prog-prawy', 'bloto-rozwidlenie', 'cien-prop',
        ...['kupiec', 'mlyn', 'spalony', 'stajnia', 'zbrojownia', 'kamienica', 'karczma', 'kosciol', 'ratusz', 'kuznia', 'piekarnia'].map(n => 'dom-' + n)],
    potwory: { umarlak: 'umarlak', posag: 'posag', upior: 'upior', szermierz: 'szermierz', wedrowiec: 'wedrowiec', calunnik: 'kopiec-calunnik' },
  },
  prolog: { tekst: 'prologKurhan', glos: 'kurhan-prolog-', tlo: 'kurhan' },
  dzwiek: { zestaw: 'kurhan', ambient: 'polana-ambient', odglosy: ['szczur-pisk', 'szubienica-skrzyp'], wilk: true,
    nocZapada: { n: 'kurhan-noc-zapada', glos: 0.6 },
    muzyka: { walka: { wrog: ['wedrowiec', 'wedrowiec'], odNocy: [2, 'kurhan3'], inaczej: 'kurhan' }, spokoj: 'zmierzchKurhan', dzien: 'dzienKurhan', swit: 'kurhanSwit',   /* v636: własny świt Kurhanu */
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
    olejLup: { kosc: 2 }, rzuty: RZUTY, zobaczyl: 'Starzec z latarnią. Przy drodze, w środku nocy. Jak on tu przeszedł przez mgłę?',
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
    { id: 'mlyn', noc: 1, x: 2010, y: 4562, mysl: 'Nie bali się. Nie zdążyli.' },
    { id: 'jezioro', noc: 1, x: 3530, y: 5052, mysl: 'Łódź dopłynęła. Pusta.' },
    { id: 'brama', noc: 2, x: 2150, y: 2704, mysl: 'Stał sam. Nikt nie podszedł.', okna: [[2293, 2817, 21, 43, 0.58], [2287, 2695, 24, 43, 0.58], [2367, 2860, 21, 42, 0.58], [2360, 2740, 28, 45, 0.58]] },
    { id: 'kosciol', noc: 2, x: 2985, y: 2236, mysl: 'Puścił linę. Dzwon nie przestał.' },
    { id: 'rynek', noc: 3, x: 2720, y: 2430, mysl: 'Jeden został na nogach.' },
    { id: 'chata', noc: 3, x: 1316, y: 3580, serce: 'echo-chata' },   // bez słowa: tylko dwa uderzenia serca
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
    { plik: 'kurhan/skrzynia-otwarta.webp', x: 1774, y: 5010, szer: 42, tint: 0xb8b0a8, noc: 1, bez: ['KU_SREBRO'] }, { plik: 'kurhan/skrzynia-zamknieta.webp', x: 1774, y: 5010, szer: 42, tint: 0xb8b0a8, noc: 1, gdy: ['KU_SREBRO'] },
    ...[[1766, 4876], [1818, 4850], [1870, 4824]].map(([x, y]) => ({ plik: 'kurhan/kopczyk.webp', x, y, z: y - 14, szer: 74, tint: 0xc8c2ba, kotwica: [0.5, 0.75], noc: 1, gdy: ['KU_POCHOWANI'] }))],
  podpowiedzi: { poczatek: 'Droga prowadzi na północ, ku kopcowi. Tam, gdzie coś błyszczy, warto się zatrzymać (E).' },
  wstep: { przyjscie: 'przyjscieKurhan', przyjscieNoce: 'przyjscieKurhanNoce', noc: 'nocKurhan' },
  napisy: { spanieWObozie: ['Śpisz przy ognisku.', 'Rany się goją. Noc poczeka, aż wstaniesz.'],
    nazwyNocy: ['Karawana', 'Ruiny miasta', 'Grobowiec', 'Kamień pod kopcem'], ogienPrzygasa: 'Ogień przygasa. Drewno leży na stosie przy ognisku.',
    drogaDo: ['', 'ruin', 'grobowca', 'kopca'], wejscieKopca: 'Świt · wejście do kurhanu' },
  pomrukKopca: { noc: 4, pierwszyPo: 6, co: 16, rozrzut: 10, wstrzas: 3 },
  sprzetWbity: { kto: 'wedrowiec', id: 'miecz-wedrowca', dx: 215, dy: 70 },
  straznikKopalni: { x: 640, y: 4110, widzi: 620, smycz: 640, zlosc: { szybkosc: 1.12, odpoczynek: 0.75, zycie: 7, obrazenia: 1.5 }, skrzynia: 'skrzynia-3' },
  posagiObozu: {
    2: { straz: [[1586, 2886, 1], [1826, 3004, -1], [3617, 2991, 1], [3858, 2877, -1]] },   // v699 (Sal: „porozstawiane przypadkowo”): po dwa przy obu bramach miasta, po bokach bruku pod łukiem, równolegle do muru; [x, y, strona]
    3: { odX: 5421, punkty: wzorce.find(w => w.id === 'grobowiec').cokoly.map(([x, y]) => [x - 5421, y]), cokoly: 63 },   // v557: 4 posągi Gwardii na cokołach z wzorca A3; cokoly: o ile wyżej stoją
    4: { odX: 6350, punkty: [[-232, 1500], [232, 1500]] },   // v562: dwa posągi po bokach kamienia ze znakiem (A4); v699: równo po obu stronach, przodem do kamienia
  },
  bezPortali: true,
  poslanieBohatera: { dx: 150, dy: 64, obrot: -1.05, szer: 110, r: 78 },
  wedrowiecPrzyOgnisku: true,
  daryOdStartu: { wir: true },
  wedrowiecPoslanie: { doNocy: 3 },
  startNaDrodze: { odDolu: 260 },
  mapa: (() => {
    const WYS = 6000;
    const ALEJA = 0.06;
    return {
      rozmiar: [8000, WYS],
      ogniskoObozu: { promien: 28 },
      // M1 (Krok 1): zupełnie nowy rozkład lasu (ziarno 7319), zero drzew na drogach (odDrogi 2.35), przy młynie, mostku i na placu Grobowca
      las: {
        ziarno: 7319,
        ile: 440, prob: 38000, kepy: [0.62, 275, 130], odDrogi: 2.35,
        obozy: 560, zakatki: 85, budowle: 80, miasto: 120, ulice: 90,
        kloda: { t: [0.15, 0.45, 0.75, 0.92], promien: 12, niski: true },
        wolne: [
          { x: 7220, y: 3100, r: 380, sy: 1.3 },               // krąg menhirów
          { przy: 'totem', r: 245 },                           // czysty pas wokół Totemu
          { x: 520, y: 3850, r: 300 },                         // czysty plac przed kopalnią
          { x: 1615, y: 3545, r: 270 },                        // SPEC M1d (B4): Samotna Chata lekko na NE (z dala od skał Kopalni z lewej!)
          { x: 2520, y: 4340, r: 370 },                        // SPEC M1b (B4): Stary Młyn + zatoka przesunięte 180 px na północ (bez Karawany i pomostu Jeziora w kadrze)
        ],
        zdejmij: [
          { x: 4803, y: 1989, r: 30 },                         // v582: dąb zasłaniał źródło i bród na szlaku do Strażnicy
          { x: 5450, pol: 900, y0: 3420, y1: 4660 },   // A3: powiększony dziedziniec Grobowca z tarasem, niszą Mnicha i sarkofagami
          { x: 4161, pol: 340, y0: 3300, y1: 3920 },   // M1 (v547: nowy mostek): czysty mostek i oba przyczółki
          { x: 4870, pol: 190, y0: 4280, y1: 4580 }, { x: 4930, pol: 150, y0: 4570, y1: 4720 },   // A3 (v548): Aleja Procesyjna za traktem
          { x: 4760, pol: 220, y0: 3740, y1: 4220 },   // M1: czyste podejście od mostka pod Grobowiec
          { x: 1808, pol: 260, y0: 2800, y1: 3250 },   // A2 1:1: czysty wjazd SW (1808, 3013)
          { x: 3632, pol: 260, y0: 2800, y1: 3250 },   // A2 1:1: czysty wyjazd SE (3632, 3013)
          { x: 593, pol: 30, y0: 2030, y1: 2100 },   // v568: złamany pień zasłaniał krąg pali przy Wisielcu
          { x: 1702, pol: 30, y0: 4020, y1: 4080 },   // v567: kopczyk z kamieni przy trakcie ma być widoczny
          { x: 6070, pol: 230, y0: 5250, y1: 5620 }, { x: 6990, pol: 190, y0: 5080, y1: 5360 },   // v552: droga pod bramę Cmentarza
          { x: 2440, pol: 340, y0: 4140, y1: 4580 },   // SPEC M1b: czyste podejście i front Młyna (zero wielkiego ułamanego pnia przed schodkami!)
        ],
        // SPEC M1d + M2: gęsta zasłona między Kopalnią a Chatą + 2 drzewa zasłaniające dach Chaty z kadru Bramy SW
        // v547 (Sal, raport F8): 2 drzewa przestawione ręcznie (nr z losowania)
        // v548: las losuje się względem zamrożonej listy budowli [x, y, szer] z v546 (na niej Sal układał w F8), więc przesunięcie budowli nie przetasowuje już całego lasu
        budowleLosowania: [[1730,4930,380],[1840,5095,200],[920,4910,175],[2702,1987,610],[3195,2193,590],[2218,2040,370],[1582,2426,470],[1295,2601,410],[1649,2791,430],[2473,3229,380],[2996,3215,400],[3651,2347,440],[4117,2583,420],[2520,4489,410],[1615,3638,410],[2925,2533,175],[2714,3380,447],[1133,2708,441],[1428,2851,441],[2171,3174,441],[2377,3274,441],[809,2540,391],[3062,3275,441],[3267,3176,441],[4011,2852,441],[4342,2690,439],[4634,2525,363],[1025,2354,441],[1329,2206,439],[1693,2047,543],[2051,1857,439],[2360,1710,441],[4342,2331,441],[4030,2178,439],[3711,2022,441],[3398,1869,439],[3080,1712,441],[2720,1551,482],[2530,2450,140],[2590,2580,145],[2835,2595,185],[3545,2395,135],[25,3880,310],[140,3960,320],[255,3825,245],[130,3760,340],[290,3610,340],[530,3550,390],[770,3650,310],[840,3820,260],[520,3850,420],[4750,1090,440],[760,1600,480],[3785,4865,220],[7050,4902,270],[7360,5040,250],[7040,3000,80],[7220,2930,74],[7400,3000,78],[7410,3160,80],[7030,3170,74],[7230,3240,125],[1800,3034,542],[3639,3030,542],[2475,2325,62],[2965,2325,62],[2475,2585,62],[2985,2585,62],[1745,3325,78],[5633,4752,72],[5704,4587,98],[5830,4780,58],[1290,3120,58],[1020,4220,72],[5460,1290,72],[4520,920,280],[320,780,280],[7680,4200,280],[5760,1960,320],[3150,4160,210],[6040,2480,210],[4060,4240,190],[1520,4680,165],[4240,3713,330],[5540,2820,280],[4380,1860,210],[2540,820,220],[2795,1895,60],[4780,820,60],[345,3865,60],[3885,4775,60],[1450,4620,110],[5082,3538,110],[7220,3100,140],[5180,1260,150],[5860,3985,760],[5421,4196,280],[5145,3752,170],[4792,3957,170],[6050,4277,170],[5697,4482,170],[4834,4105,170],[5442,4457,170],[4947,4141,140],[4664,3985,90],[6174,4179,84],[5258,3768,130],[5994,4194,130],[4848,4006,130],[5584,4432,130],[4845,3766,215],[4869,3743,118],[4841,3804,170],[4732,3823,140],[6057,4358,150],[5817,4481,120],[5538,3871,78],[5884,3982,78],[4922,4208,74],[5198,4368,74],[996,2432,94],[1119,2379,85],[1216,2312,70],[1265,2265,103],[2057,1839,104],[2096,1777,164],[2206,1754,94],[2263,1685,106],[2432,1616,96],[2481,1570,71],[2554,1547,116],[2616,1482,114],[2766,1452,182],[2876,1532,97],[2978,1605,109],[3072,1624,97],[3194,1705,70],[3235,1757,92],[3353,1801,79],[3407,1839,201],[3496,1879,79],[3569,1941,98],[3650,1989,109],[3780,2038,171],[3832,2100,80],[3937,2161,204],[4084,2224,204],[4183,2270,127],[4278,2324,159],[4338,2387,157],[4431,2433,121],[2753,3425,109],[2827,3385,173],[2904,3338,122],[2988,3308,94],[3026,3244,92],[3146,3178,91],[3234,3123,186],[3852,2791,101],[3937,2736,105],[4027,2700,95],[4105,2656,175],[4159,2626,118],[4260,2542,97],[4372,2497,196],[1014,2442,89],[1217,2581,172],[1443,2686,121],[1503,2731,110],[1626,2796,93],[2228,3144,105],[2313,3208,88],[2470,3291,192],[2565,3355,94],[2678,3409,129],[1751,2818,156],[1987,2910,96],[3193,2781,143],[3429,2699,70],[2206,2089,112],[2069,2009,65],[1888,2308,97],[1732,2453,72],[1890,2615,77],[2664,2930,140],[2789,2689,83],[2789,3018,156],[2649,2645,88],[3566,2366,70],[3422,2329,158],[3291,2609,85],[3728,2751,95]],
        przestaw: [{ nr: 121, x: 4526, y: 4277, h: 243 }, { nr: 244, x: 5215, y: 4975, h: 303 }],
        poFiltrach: [[790, 3490], [905, 3395], [1110, 3265], [1640, 3215], [1735, 3390], [2065, 3590], [1262, 4262],   // v567: drzewa wokół podwórza Samotnej Chaty, jak na wzorze
          [84, 1606], [368, 1290], [520, 1212], [985, 1236], [1118, 1296], [1366, 1452], [96, 1790],   // v568: krąg martwych drzew wokół Wisielca
          [7440, 2715], [7150, 2690], [6930, 2740], [6655, 2985], [7790, 3010], [7745, 3330], [7670, 3500], [6945, 3630]],   // v569: bór wokół Kręgu Menhirów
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
        ile: 1650, prob: 38000, krzakiBezKolizji: true,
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
          wieze: { W: [681, 2427], S: [2714, 3371], E: [4740, 2448], N: [2720, 1462] },
          sw: { brama: 1795, przed: ['mur_prosty_nowy'], za: ['mur_prosty_nowy'] },
          se: { brama: 3644, przed: ['mur_prosty_nowy'], za: ['mur_popekany_nowy'] },
          nw: { brama: 1693, przed: ['mur_popekany_nowy'], za: ['mur_prosty_nowy'] },
          ne: { przed: ['mur_prosty_nowy', 'mur_popekany_nowy', 'mur_prosty_nowy'] },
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
          rynek: [[3150, 2440], [3117, 2536], [3024, 2617], [2885, 2671], [2720, 2690], [2555, 2671], [2416, 2617], [2323, 2536], [2290, 2440], [2323, 2344], [2416, 2263], [2555, 2209], [2720, 2190], [2885, 2209], [3024, 2263], [3117, 2344]],   // v551: okrągły rynek 430 × 250 wokół ogniska
          aleje: [[[1690, 2965], [1776, 2913], [2720, 2440]], [[2720, 2440], [3664, 2913], [3750, 2965]]],
          alejaNW: [60, 160],   // od rynku pod bramę NW i 160 za mur
          szerAlei: 132, szerDrozki: 74, odProgu: 70,
          przez: { 'dom-kupiec': [[0.2869, 0.7815], [0.3239, 0.705]], 'dom-karczma': [[0.333, 0.3149]], 'dom-piekarnia': [[0.1584, 0.231], [0.263, 0.2739], [0.333, 0.3149]], 'dom-kuznia': [[0.6701, 0.651]], 'dom-zbrojownia': [[0.7426, 0.8152]] },
          podloze: { rys: 'plac-miasto', x: 640, y: 1180, sk: 0.7, tint: 0xa8a8a6 },   // v551: wypieczone podłoże miasta (narzedzia/plac/miasto.py)
        },
        // krzaki, gruz, beczki i plamy błota przy wewnętrznej podstawie murów i na brzegach bruku (bez zderzeń)
        ozdobyMurow: {
          ziarno: 421, odMuru: 0.045, krok: 0.05, krokBruku: 200, szansaBruku: 0.55,
          bramy: [['sw', 0.3, 0.72], ['se', 0.28, 0.7], ['nw', 0.25, 0.67]],
          // [rysunek, waga, szer od, szer do, wysokość/szerokość, płaskie, odcień]
          rodzaje: [['k-krzak', 34, 90, 130, 360 / 461], ['k-ciernie', 12, 80, 110, 347 / 461], ['k-kamienie', 14, 70, 100, 300 / 461], ['gruz', 14, 150, 210, 344 / 461, false, 0x7d705a],
            ['beczki', 7, 100, 125, 338 / 461], ['k-trawa', 10, 70, 100, 419 / 461]],
          rodzajeBruku: [['k-krzak', 1, 70, 100, 360 / 461], ['k-kamienie', 1, 55, 80, 300 / 461], ['k-trawa', 1, 60, 85, 419 / 461]],
        },
        wozRynku: [2450, 2125],   // v554: poza kręgiem walki (270 j. od ognia)
        gruzRynku: [[2835, 1935, 290, 1]],   // gruz przy rynku (było też 2045,1835: dziś tam Kamienica i 2400,2700: v556, chował się za spalonym domem i prześwitywał przez dach)
      },
      sciezkiDo: [],   // SPEC M1d: ręczne, idealnie wycelowane w schodki wejść tropy (Młyn SW + Chata SE) zamiast automatycznego środka bryły
      tropy: [
        { id: 'kopalnia', cel: { x: 905, y: 4350 }, przez: [{ x: 1180, y: 4448 }], kolor: 0x8a7a68, szer: 66 },   // v570 (B5): szlak górniczy od traktu na plac kopalni; kamień szlaku stoi na wzorcu
        // v690 (Sal: „nie widać naturalnego rozwidlenia”, „podłoża się gryzą”): jedna para kolein odchodzi z traktu łagodnym łukiem na plac młyna (place, brukWierzch)
        { id: 'mlyn', bezSpodu: true, od: [[1812, 4764], [1748, 4705]], cel: { x: 1990, y: 4586 }, przez: [{ x: 1722, y: 4660 }, { x: 1762, y: 4626 }, { x: 1850, y: 4600 }], kolor: 0x766c5e, szer: 64 },
        { id: 'straznica', od: [[5505, 2305], [5440, 2240]], cel: { x: 3985, y: 1440 }, przez: [{ x: 5368, y: 2200 }, { x: 5250, y: 2180 }, { x: 5150, y: 2118 }, { x: 5070, y: 2022 }, { x: 4965, y: 1938 }, { x: 4860, y: 1888 }, { x: 4560, y: 1800 }, { x: 4260, y: 1745 }, { x: 4045, y: 1688 }, { x: 3935, y: 1612 }, { x: 3912, y: 1525 }], kolor: 0x929296, szer: 50 },   // v566 (B6): na wzgórze wchodzi się tylko schodami od południowego zachodu; v582: od wejścia obozu 4, pod kamieniem milowym, aż na płyty przed schodami
        { id: 'cmentarz', cel: { x: 6075, y: 5150 }, przez: [{ x: 5420, y: 4830 }, { x: 5540, y: 5040 }, { x: 5700, y: 5290 }, { x: 5880, y: 5300 }, { x: 6010, y: 5235 }], kolor: 0x6e685e, szer: 46 },   // v582: aż w bramę
        { id: 'lodz', cel: { x: 3880, y: 4880 }, przez: [{ x: 4325, y: 3850 }, { x: 4225, y: 4000 }, { x: 4085, y: 4210 }, { x: 4020, y: 4460 }, { x: 3985, y: 4650 }], kolor: 0x6e6458, szer: 48 },   // SPEC M2b: wyraźny trop odbijający za mostkiem na południe wzdłuż strumyka do Łodzi
        { id: 'menhiry', cel: { x: 6950, y: 3332 }, przez: [{ x: 6790, y: 3396 }], kolor: 0x888074, szer: 46 },   // v569 (B8): ukryty trop od traktu do Kręgu Menhirów
        { id: 'wisielec', od: 'bramaNW', cel: { x: 1078, y: 1838 }, przez: [{ x: 1340, y: 1838 }], kolor: 0x888074, szer: 46 },   // A2: trakt z bramy NW (było: wokół muru od bramy SW, ucięty za murem)
      ],
      mostek: { x: 3985, y: 3530, szer: 420 },   // v563 (B2): kamienny mostek z wzorca b2_strumyk_mostek.jpeg (kurhan-wzorce.js, narzedzia/plac/mostek.py); tu środek pokładu
      drogaCzysta: 135,                               // v558: łaty z ziemi tyle j. od osi traktu
      bezDrogiPolnoc: true,
      strumyk: [
        // v563 (B2): od źródła do wzorca, pod łukiem mostka środkiem namalowanej rzeki i dalej do jeziora
        { x: 5516, y: 2806 }, { x: 5430, y: 2850 }, { x: 5240, y: 2950 }, { x: 5020, y: 3090 }, { x: 4820, y: 3230 }, { x: 4640, y: 3335 }, { x: 4540, y: 3375 }, { x: 4371, y: 3443 }, { x: 4242, y: 3490 },
        { x: 4070, y: 3565 }, { x: 3941, y: 3659 }, { x: 3838, y: 3762 }, { x: 3690, y: 3890 }, { x: 3563, y: 3948 }, { x: 3410, y: 3995 }, { x: 3290, y: 4055 }, { x: 3228, y: 4140 }, { x: 3232, y: 4260 },
        { x: 3288, y: 4390 }, { x: 3330, y: 4510 }, { x: 3308, y: 4640 }, { x: 3340, y: 4760 }, { x: 3318, y: 4870 }, { x: 3340, y: 5010 },   // v564 (B3): ujście w zatoczce między pomostem a łodzią
      ],
      strumykPol: [[0, 58], [0.3, 104], [0.6, 106], [0.8, 82], [0.9, 68], [1, 74]],   // pół szerokości wody: [część długości, j.]
      progi: [],   // v553: nowe domy mają własne stopnie
      // 320 ręcznych detali w lesie (zero trzcin w suchym lesie; trzciny tylko ręcznie przy wodzie poniżej)
      detale: {
        rodzaje: [
          ['k-trawa', 74, 1, 5], ['k-ciernie', 84, 1, 4], ['k-krzak', 86, 1, 3],
          ['k-korzen', 102, 0, 3], ['k-kamienie', 90, 1, 2], ['k-plyta', 112, 0, 2], ['k-czaszka', 58, 0, 1],
        ],
        ile: 320, ziarno: 235,
      },
      grobKola: [],   // A3: stare schody Grobowca (5257, 3680) zastąpione tarasem ze schodami (grobA3.taras, bryła z podstawy)
      // A3 (v557): cały Grobowiec 1:1 z wzorca Sala a3_grobowiec.jpeg (kurhan-wzorce.js, narzedzia/plac/grobowiec.py). Tu zostaje tylko światło i opary z wrót,
      // strefa bez kęp i latarnia przy mostku. Dawny układ z osobnych klocków (v548–v550): kopia _backup_przed_grobowiec557.
      grobA3: {
        srodek: [5421, 4079], polE: 560, polN: 400, aleja: [150, 860],
        drzwi: [5790, 3694], drzwiSkala: 1.45,          // szpara wrót: zimne światło i opary spływające po schodach (rysowanie.js)
        rekwizyty: [
          { rys: 'grob-latarnia', xy: [4222, 3868], szer: 82, h: 2.4, tint: 0x9a9ea6, kola: [[-4, -6, 12]] },   // v547 (Sal, F8): latarnia przy mostku; v563: na trawie przy filarze kamiennego mostka
        ],
      },
      strumykOdnogi: [{ p: 62, pkt: [[3236, 4106], [3165, 4134], [3095, 4163], [3010, 4204], [2950, 4230]] },   // v565 (B4): młynówka, odpływ ze strumienia do progu przy młynie; p: pół szerokości wody
        // v582 (Sal: „skąd ta woda w tym wodospadzie wypływa?”): potok ze szczeliny pod Strażnicą, brodem przez szlak, wzdłuż wschodniego muru miasta na próg wodospadu przy mostku
        { pkt: [[4911, 1620], [4930, 1665], [4956, 1735], [4958, 1830], [4930, 1925], [4922, 2030], [4932, 2140], [4926, 2260], [4893, 2380], [4815, 2487], [4690, 2572], [4540, 2650], [4395, 2740], [4270, 2845], [4140, 2940], [4030, 3030], [3935, 3098], [3850, 3150], [3792, 3205], [3772, 3240]],
          pol: [[0, 15], [0.05, 21], [0.18, 27], [0.4, 36], [0.65, 48], [0.9, 64], [1, 74]], start: 26, koniec: 26, brzegi: true }],
      zrodlo: { id: 'zrodlo', x: 4824, y: 1494, kx: 1 / 3, ky: 1 / 3, tint: 0xb6b6b8, splywy: [[4896, 1602, 4920, 1604, 1614, 0.4]], kola: [] },   // v680 (Sal: „ogromne w porównaniu do bohatera i widać, że wklejone”): cienka struga ze szczeliny w urwisku (narzedzia/plac/zrodlo.py)
      brod: [4932, 1918, 92],   // v680: trop do Strażnicy przechodzi przez potok brodem
      // v582: odcinki dróg kładzione na obrazach lokacji, żeby koleiny nie urywały się na ich brzegu: [droga albo trop, od, do, zanik na początku, zanik na końcu, siła]
      drzewaWzorcow: { mostek: [{ z: [3851.7], x: [3100, 3430], alfa: 0.42, w: [[3112, 3540], [3200, 3475], [3295, 3480], [3405, 3590], [3415, 3835], [3110, 3850]] },
        { z: [3602.6, 3584.4, 3568.8, 3563.4], x: [3460, 3535], alfa: 0.42, w: [[3445, 3420], [3570, 3420], [3570, 3560], [3510, 3585], [3445, 3600]] }] },   // v689 (Sal: bohater stał „na” wierzbie): z tła wycięta (narzedzia/plac/mostek-wierzba.py), a zasłona blednie w całości
      // v690 (Sal: „te dwa podłoża się strasznie gryzą”): plac młyna i lejek zjazdu na tym samym błocie co trakt, bez kolein (v691, Sal), na nim kamienie wycięte z malunku (narzedzia/plac/mlyn-bruk.py)
      place: [{ pkt: [[1742, 4690], [1772, 4640], [1850, 4606], [1960, 4590]], skala: 0.9, zanik: [90, 60] }, { pkt: [[1652, 4566], [1710, 4594], [1790, 4602], [1900, 4592]], skala: 0.9, zanik: [90, 60] },
        { pkt: [[1735, 4612], [1830, 4594], [1960, 4582], [2080, 4588], [2190, 4606]], skala: 1.35, zanik: [110, 190] }],
      brukWierzch: [{ rys: 'wz-mlyn-bruk', x: 1557, y: 4413.9, kx: 0.78125, ky: 0.84821, tint: 0xb6b6b8 }],
      darn: [{ rys: 'wz-kopiec-darn', x: 5490, y: 2060, sk: 1 / 1.5, z: 2157, tint: 0xb6b6b8 },
        // v702 (runda 5 Groka): krzak w szparze między chatą a płotem (wyglądała na przejście), kępy i kamyki na równym brzegu płyt przed bramą SW
        { rys: 'k-krzak', x: 1676, y: 3371, sk: 0.200, z: 3436, tint: 0x7a786a },
        { rys: 'k-trawa', x: 1734, y: 3413, sk: 0.130, z: 3462, tint: 0x8f8c80 },
        { rys: 'k-trawa', x: 1590, y: 2870, sk: 0.139, z: 2922, tint: 0x8f8c80 },
        { rys: 'k-kamienie', x: 1629, y: 2911, sk: 0.100, z: 2938, tint: 0x8f8c80 },
        { rys: 'k-krzak', x: 1576, y: 2892, sk: 0.130, z: 2934, tint: 0x7a786a },
        { rys: 'k-kamienie', x: 1673, y: 2936, sk: 0.117, z: 2968, tint: 0x8f8c80 },
        { rys: 'k-trawa', x: 1710, y: 2938, sk: 0.121, z: 2984, tint: 0x8f8c80 },
        { rys: 'k-kamienie', x: 1621, y: 2878, sk: 0.082, z: 2900, tint: 0x8f8c80 },
        { rys: 'k-trawa', x: 1746, y: 2929, sk: 0.104, z: 2968, tint: 0x8f8c80 }],   // v693: trawa na uciętym dole malunku Kopca (narzedzia/plac/kopiec-skraj.py)
      drogiWierzch: [
        ['droga', [1800, 3695], [1925, 3400], 190, 60],   // v702: koleiny gasną na malowanym trakcie przed Samotną Chatą, a nie na brzegu obrazka
        ['droga', [5640, 2395], [5545, 1978], 60, 230], ['straznica', [5505, 2305], [5010, 1970], 110, 90], ['straznica', [4100, 1702], [3985, 1440], 90, 190],
        ['droga', [3664, 2913], [3655, 3088], 130, 60, 0.9], ['droga', [3655, 3088], [3640, 3415], 60, 150], ['droga', [1690, 3030], [1776, 2913], 60, 110, 0.9],
        ['droga', [4200, 3672], [4345, 4060], 110, 90], ['droga', [4390, 4200], [4680, 4610], 90, 150], ['droga', [4900, 4735], [5200, 4812], 130, 90],
        ['droga', [5480, 4826], [6520, 4120], 90, 120], ['cmentarz', [5790, 5304], [6075, 5150], 80, 120], ['kopalnia', [1120, 4440], [905, 4350], 70, 150],
        ['lodz', [4330, 3850], [4130, 4130], 60, 80], ['lodz', [3985, 4620], [3880, 4880], 60, 190],
        ['droga', [1868, 4990], [1770, 4722], 110, 60], ['droga', [1195, 5535], [1600, 5243], 60, 230],   // v694: trakt wchodzi do obozu Karawany łagodnie
          // v679: malunek przy Karawanie gaśnie przed jeziorem (narzedzia/plac/karawana-trakt.py), dalej prowadzi zwykły trakt
      ],
      luzBohatera: 6,   // v581: bohater (promień 14) trzyma od pni, murów i skał o 6 większy odstęp, bo postać z płaszczem jest szersza niż jej kółko; potwory bez zmian
      detaleKola: { 'k-korzen': 0.27, 'k-ciernie': 0.12, 'k-krzak': 0.12 },   // v581: pniaki z korzeniami, ciernie i suche krzaki w lesie: promień jako część szerokości obrazka
      brzegDodatki: [[4, 3122, 4466, 0.9, 1], [0, 3134, 4506, 0.62, 1], [2, 3104, 4540, 0.5, -1], [5, 3134, 4588, 0.8, 1], [1, 3112, 4616, 0.95, 1], [4, 3086, 4648, 0.85, -1],
        [2, 2124, 5028, 0.5, -1], [6, 2256, 5250, 0.72, 1], [4, 2304, 5424, 0.8, 1]],   // v580: brzeg przy trakcie obok karawany
        // v565: głazy i trzciny na prawym brzegu zatoki młyńskiej (numer w atlasie wz-jezioro-glazy, x, y, skala, odbicie)
      // A3: graty obozu przy pieczęci w nocy 3 (kociołek, drewno i kowadło na lewo od ogniska, schody grobowca czyste). kola: przesunięcia kół z obozKola po kolei.
      // v571 (A1): noc 1 według wzorca Karawany; kowadło przy stojaku i kuźni, pieniek obok, kociołek od północy, drewno przy dyszlach.
      obozWNocy: { 1: { lawki: [{ siad: [-122, 74], stoi: [-104, 52], tyl: true }, { siad: [38, 142], stoi: [24, 126], tyl: true, lustro: true }], kociolek: [-48, -92], kowadlo: [-248, 182], pien: [-205, 60], stos: [250, 52], kola: [[-205, 56], [-48, -96], [-248, 176], [-248, 176], [-248, 176], [-248, 176]] },
        2: { lawki: [{ siad: [90, -32], stoi: [79, -6], lustro: true, kloda: [6, -9, 128, 0.32] }], kociolek: [138, -116], kowadlo: [-130, 112], pien: [212, -44], stos: [0, -150], kola: [[212, -48], [138, -120], [-130, 106]] },   // v571: na placu miasta, nie za pręgierzem i dachem
        3: { lawki: [{ siad: [90, -32], stoi: [79, -6], lustro: true, kloda: [6, -9, 128, 0.32] }], kociolek: [-95, -80], kowadlo: [-185, 50], stos: [105, -118], kola: [null, [-95, -84], [-185, 44]] },
        4: { lawki: [{ siad: [-128, 98], stoi: [-113, 80], tyl: true }, { siad: [135, 98], stoi: [120, 80], tyl: true, lustro: true }], kociolek: [84, -78], kowadlo: [-268, 62], stos: [292, 62], kola: [null, [84, -82], [-268, 56], [-268, 56], [-268, 56], [-268, 56]] } },   // v562: miejsca między ławami i skałami z wzorca A4
      romb: { W: { x: 820, y: 2440 }, s: 1900 },   // A2 1:1: środek (2720, 2440), Brama SW (1808,3013), Brama SE (3632,3013)
      wzorce,   // v552: lokacje przeniesione wprost z „szikce map” (tło, zasłony, kolizje, światła)
      // v564 (B3 + B4): brzeg jeziora zgodnie z zegarem: brzeg z wzorca (pomost, łódź, skarpa), prawy i dolny brzeg, odpływ za mapę, kanał, zatoka młyńska
      jezioroNurt: { zrodla: [[2872, 4400, 1], [2624, 4500, 0.5], [3338, 5010, 1.3]], ujscieY: 6040 },   // v679: [x, y, ile wody]: próg młynówki, koło młyna, strumień; ujście: dolny skraj mapy
      jezioroBrzeg: [...wzorce.find(w => w.id === 'jezioro').tafla.brzeg,
        [4350, 5130], [4405, 5220], [4425, 5330], [4400, 5450], [4340, 5560], [4250, 5650], [4120, 5720], [3960, 5765], [3780, 5790], [3600, 5800], [3420, 5815], [3240, 5825], [3060, 5830], [2900, 5850], [2760, 5890], [2650, 5950], [2590, 6080],
        [2250, 6080], [2230, 5960], [2280, 5840], [2330, 5720], [2340, 5600], [2310, 5480], [2270, 5360], ...wzorce.find(w => w.id === 'mlyn').zatoka],   // v565 (B4): zatoka młyńska z progiem i kładką, z wzorca młyna
      swiece: [{ x: 6335, y: 4980, zx: 6290, zy: 4985 }, { x: 1450, y: 4680, zx: 1412, zy: 4634 }, { x: 5010, y: 3390, zx: 4972, zy: 3344 }],   // v602: cmentarz i dwie kapliczki
      zakatki: [
        { id: 'cmentarz', x: 6480, y: 4920, r: 720, wzorzec: true, kamienie: [] },   // v552: groby, płot, kaplica i chata grabarza 1:1 z wzorca Sala (kurhan-wzorce.js)
        { id: 'wieza', x: 4750, y: 1050, r: 300, wzorzec: true, kamienie: [] },
        { id: 'wisielec', x: 745, y: 1590, r: 240, kamienie: [], wzorzec: true },
        { id: 'kopalnia', x: 520, y: 3850, r: 240, kamienie: [], wzorzec: true },
      ],
      budowle: [
        // Obóz 1 — Karawana: v571 (A1) wóz, koń, skrzynie, kłody i kuźnia polowa w lokacji z wzorca (kurhan-wzorce.js)
        // A2 1:1 (Sal + Neon): wszystkie 10 budynków z poprawnymi obrotami (drzwi na bruk!)
        // A2 wg wzorca (Sal 21 XII, a2_ruiny_miasta): zwarte miasto pod samymi murami, (u, v) rombu. N: Ratusz; NE: Kościół; E: Kuźnia i Zbrojownia
        // w rogu; SE: Kupiec; SW: Spalony; W: Stajnia przy bramie SW, Piekarnia w rogu, Karczma nad nią, Kamienica przy bramie NW.
        { dom: ['dom-ratusz', 0.8036, 0.1974, 530] },
        { dom: ['dom-kosciol', 0.8444, 0.4251, 640] },
        { dom: ['dom-kamienica', 0.5746, 0.1254, 430, true] },
        { dom: ['dom-karczma', 0.2834, 0.1219, 590, true] },
        { dom: ['dom-piekarnia', 0.1235, 0.1344, 455, true] },
        { dom: ['dom-stajnia', 0.17, 0.3406, 470, true] },
        { dom: ['dom-spalony', 0.2186, 0.6314, 415, true] },
        { dom: ['dom-kupiec', 0.4071, 0.7955, 450] },
        { dom: ['dom-kuznia', 0.8461, 0.6328, 550] },
        { dom: ['dom-zbrojownia', 0.9147, 0.8195, 410] },
        { podst: ['studnia', 3088, 2466, 175] },          // A2 1:1: Studnia na prawo od ogniska (wg schematu)
        'muryMiasta',
        // Czysty rynek 1:1 wokół Ogniska (2720, 2440): posąg na lewo, studnia na prawo, pręgierz SW, wóz SE
        { rys: 'posag-rozbity', x: 2425, y: 2375, szer: 190, h: 271 / 371, rzut: 1 },
        { rys: 'pregierz', x: 2400, y: 2535, szer: 145, h: 400 / 308, kola: [[0, -22, 38]], rzut: 1 },
        { rys: 'woz-przewrocony', x: 3385, y: 2590, szer: 185, h: 323 / 400, kola: [[0, -24, 44]], rzut: 1 },
        { rys: 'kowadlo', x: 3545, y: 2395, szer: 135, h: 400 / 347, kola: [[-22, -20, 28]] },
        // Zakątki
        // A3: grobowiec na tarasie dokłada swiat.js z grobA3.taras (stary: { podst: ['grobowiec', 5257, 3680, 460] })
        // Latarnie Rynku s=1900 (czyste narożniki placu, zero nakładania na studnię i pręgierz!)
        { rys: 'latarnia', x: 2395, y: 2290, rzut: 0.8, szer: 62, h: 400/127, kola: [[0, -6, 10]], swieci: true },
        { rys: 'latarnia', x: 3050, y: 2290, rzut: 0.8, szer: 62, h: 400/127, kola: [[0, -6, 10]], swieci: true },
        { rys: 'latarnia', x: 2275, y: 2590, rzut: 0.8, szer: 62, h: 400/127, kola: [[0, -6, 10]], swieci: true },
        { rys: 'latarnia', x: 3240, y: 2580, rzut: 0.8, szer: 62, h: 400/127, kola: [[0, -6, 10]], swieci: true },
        // Detale przy traktach i rozwidleniach (M2b: czysty układ bez tymczasowej barykady, gruzu i kamienia przy mostku — detale w osobnym etapie)
        { rys: 'drogowskaz', x: 1745, y: 3325, szer: 78, h: 400/212, kola: [[0, -6, 10]] },   // SPEC M1c: przesunięty zza kalenicy Chaty na pobocze drogi
        { rys: 'drogowskaz', x: 5633, y: 4752, szer: 72, h: 400/212, kola: [[0, -6, 9]] },
        // M1: usunięta kłoda (pien 4965, 4140) leżąca w poprzek podejścia Grobowca
        { rys: 'kapliczka', x: 6471, y: 4045, szer: 98, tint: 0xa99e83, h: 400/239, kola: [[0, -14, 28]] },
        { rys: 'pal-czaszki', x: 1290, y: 3120, szer: 58, h: 400/126, kola: [[0, -6, 9]] },
        { rys: 'kamien-milowy', x: 5262, y: 2150, szer: 72, tint: 0x8f8e88, h: 400/244, kola: [[0, -14, 26, true]] },
        { rys: 'skaly', x: 320, y: 780, szer: 280, h: 400/369, bezPrzeswitu: true, kola: [[0, -45, 105]] },
        { rys: 'skaly', x: 7680, y: 4200, szer: 280, h: 400/369, bezPrzeswitu: true, kola: [[0, -45, 105]] },
        { rys: 'pien', x: 2965, y: 4150, szer: 210, h: 400/347, kola: LEZACY_PIEN },
        { rys: 'pien', x: 6330, y: 2400, szer: 210, h: 400/347, kola: LEZACY_PIEN },
        { rys: 'kaluza', x: 4215, y: 4330, szer: 190, h: 400/372, plaskie: true, kola: KAMIENNY_KRAG },
        { rys: 'kaluza', x: 1300, y: 4650, szer: 165, h: 400/372, plaskie: true, kola: KAMIENNY_KRAG },
        { rys: 'skaly', x: 5540, y: 2820, szer: 280, h: 400/369, bezPrzeswitu: true, kola: [[0, -45, 105]] },
        { rys: 'pobojowisko', x: 4560, y: 1712, szer: 210, h: 299/400, kola: POBOJOWISKO },
        { rys: 'pobojowisko', x: 2540, y: 820, szer: 220, h: 299/400, kola: POBOJOWISKO },
        // Sekrety
        { rys: 'skrzynia-zamknieta', x: 2905, y: 1918, szer: 60, h: 360/329, kola: [[0, -12, 22, true]], sekret: 'skrzynia-1', rodzaj: 'skrzynia', otwarta: 'skrzynia-otwarta' },
        { rys: 'skrzynia-zamknieta', x: 4722, y: 806, szer: 66, h: 360/329, lustro: true, kola: [[0, -12, 22, true]], sekret: 'skrzynia-2', rodzaj: 'skrzynia', otwarta: 'skrzynia-otwarta' },
        { rys: 'skrzynia-zamknieta', x: 1008, y: 4168, szer: 68, lustro: true, h: 360/329, kola: [[0, -12, 22, true]], sekret: 'skrzynia-3', rodzaj: 'skrzynia', otwarta: 'skrzynia-otwarta' },
        { rys: 'skrzynia-zamknieta', x: 3886, y: 4848, szer: 60, h: 360/329, kola: [[0, -12, 22, true]], sekret: 'skrzynia-4', rodzaj: 'skrzynia', otwarta: 'skrzynia-otwarta' },
        { rys: 'kapliczka', x: 1450, y: 4620, szer: 110, h: 400/239, kola: [[0, -16, 34]], sekret: 'kapliczka-1', rodzaj: 'kapliczka' },
        { rys: 'kapliczka', x: 5010, y: 3330, szer: 110, h: 400/239, kola: [[0, -16, 34]], sekret: 'kapliczka-2', rodzaj: 'kapliczka' },
        { rys: 'oltarz-wz', x: 7215, y: 3112, szer: 10, h: 1, sekret: 'oltarz', rodzaj: 'oltarz' },   // v569: ołtarz namalowany na wzorcu B8, tu tylko miejsce na „E”
        { rys: 'szkielet-wz', x: 4996, y: 930, szer: 10, h: 1, sekret: 'szkielet', rodzaj: 'szkielet' },   // v566: strażnik namalowany na wzorcu B6 pod głazem, tu tylko miejsce na „E”
      ],
      obozy: [
        { x: 1450, y: 5020, nazwa: 'karawana' },
        { romb: [0.5, 0.5], nazwa: 'ruiny' },
        { x: 5421, y: 4079, nazwa: 'grobowiec' },   // A3: ognisko na pieczęci w środku zapadniętego placu
        { x: 5758, y: 1850, nazwa: 'kamień' },   // v562: ognisko obozu 4 z wzorca A4
      ],
      // v562 (wzorzec Sala a4_kopiec_kamien_znak): kopiec, portal, płaskowyż i obóz 4 są w kurhan-wzorce.js („kopiec”); tu tylko punkty, których szuka gra
      kopiec: { x: 6713, y: 1325, wz: true, boki: [], menhiry: [] },
      wejscieKopca: { x: 6698, y: 1345 },
      kamienRyt: { x: 6350, y: 1520, szer: 300, zderzenie: { x: 6348, y: 1524, rx: 88, ry: 32 } },
      stosDrewna: { przy: 'ognisko', dx: 215, dy: -32 },
      obozKola: [{ przy: 'ognisko', dx: 228, dy: 12, promien: 28, niski: true }, { przy: 'ognisko', dx: 118, dy: -62, promien: 27 }, { przy: 'ognisko', dx: -330, dy: 54, promien: 24 }, { przy: 'ognisko', dx: 56, dy: -54, promien: 14 }, { przy: 'ognisko', dx: 100, dy: -52, promien: 13 }, { przy: 'ognisko', dx: 136, dy: -28, promien: 14 }],
      handlarzPrzyObozie: true,
      noce: {
        miejsca: { woz: 1, mlyn: 1, chata: 1, brama: 2, wisielec: 2, grobowiec: 3, cmentarz: 3, kamien: 4, kopiec: 4, wieza: 4 },
        zawszeOpcja: ['ognisko', 'stos', 'slup'],
        ognisko: [null, null, 'Ognisko pod murem. Ktoś tu siedział przed nami, kamienie jeszcze czarne od sadzy.', 'Ognisko na schodach grobowca. Jedyne miejsce, gdzie wiatr nie dmucha w ogień.', 'Ostatni obóz. Stąd widać kopiec, a kopiec widzi mnie.'],
        stos: [null, null, 'Belki z zawalonych domów. Suche, spalą się do rana.', 'Połamane krzyże i deski trumien. Wybaczą mi, oni już nie marzną.', 'Ostatnie drewno. Musi wystarczyć do świtu.'],
      },
      mgly: {
        zachod: { przy: 'ognisko', dx: -1000, dy: -100, r: 280 },
        wschod: { przy: 'ognisko', dx: 1000, dy: -250, r: 280 },
        poludnie: { przy: 'ognisko', dx: 150, dy: 700, r: 300 },
      },
      totemy: [{ mgla: 'zachod', rys: 'totem_czaszka', x: 480, y: 4900, wys: 175, promien: 30 }],
      droga: [
        { x: 960, y: WYS + 60 }, { x: 1060, y: 5790 }, { x: 1175, y: 5560 }, { x: 1290, y: 5420 }, { x: 1455, y: 5318 }, { x: 1621, y: 5232 }, { x: 1745, y: 5135 }, { x: 1830, y: 5050 }, { x: 1880, y: 4965 }, { x: 1886, y: 4880 }, { x: 1825, y: 4775 }, { x: 1720, y: 4675 }, { x: 1590, y: 4540 }, { x: 1460, y: 4320 },   // v571 (A1): trakt jak na wzorcu Karawany, od południa pod ogniskiem i na wschód za wóz, dalej obok młyna na północ
        // v567 (B4): namalowany trakt przed Samotną Chatą, dalej łukiem pod bramę SW
        { x: 1410, y: 4080 }, { x: 1430, y: 3900 }, { x: 1520, y: 3808 }, { x: 1658, y: 3732 }, { x: 1800, y: 3695 }, { x: 1905, y: 3620 }, { x: 1930, y: 3490 }, { x: 1868, y: 3360 }, { x: 1806, y: 3225 }, { x: 1742, y: 3105 }, { x: 1728, y: 3010 }, { x: 1776, y: 2913 }, { x: 2248, y: 2676 }, { x: 2720, y: 2440 },
        { x: 3192, y: 2676 }, { x: 3664, y: 2913 }, { x: 3742, y: 2964 }, { x: 3738, y: 3032 }, { x: 3655, y: 3088 }, { x: 3562, y: 3155 }, { x: 3515, y: 3245 },   // v582: z obu bram trakt wychodzi prosto z bruku i dopiero dalej skręca
        // v563 (B2): obok skał wodospadu na namalowany trakt i środkiem pokładu kamiennego mostka
        { x: 3530, y: 3345 }, { x: 3600, y: 3398 }, { x: 3700, y: 3448 }, { x: 3821, y: 3471 }, { x: 3941, y: 3504 }, { x: 4044, y: 3556 }, { x: 4139, y: 3626 }, { x: 4225, y: 3692 }, { x: 4285, y: 3752 }, { x: 4335, y: 3850 },
        // v557: za mostkiem trakt schodzi pod arkadami SW do Alei Procesyjnej, obchodzi Grobowiec od południa (między nim a cmentarzem) i wraca na północ za sarkofagiem
        { x: 4350, y: 4060 }, { x: 4430, y: 4300 }, { x: 4580, y: 4520 }, { x: 4780, y: 4690 }, { x: 5060, y: 4795 }, { x: 5400, y: 4830 },
        { x: 5700, y: 4796 }, { x: 5990, y: 4660 }, { x: 6290, y: 4490 }, { x: 6480, y: 4260 }, { x: 6550, y: 3980 }, { x: 6540, y: 3640 }, { x: 6500, y: 3240 }, { x: 6440, y: 2880 },
        { x: 6200, y: 2620 }, { x: 5860, y: 2480 }, { x: 5560, y: 2360 }, { x: 5458, y: 2255 }, { x: 5432, y: 2150 }, { x: 5462, y: 2062 }, { x: 5545, y: 1978 },   // v562: pod urwiskiem płaskowyżu do wejścia obozu 4 (A4); v582: koleiny gasną dopiero na ubitej ziemi obozu
      ],
      rzeczy: [
        { rys: 'drewno', przy: 'stos', szer: 78, promien: 22 },
        { rys: 'beczka', x: 838, y: 4122, szer: 36, promien: 15 },   // SPEC B5: beczka niedaleko Skrzyni-3, w v570 pod zawaloną sztolnią
      ],
      // v554: koła pod tym, co naprawdę stoi na rynku (dawne zostały w miejscach sprzed przebudowy: niewidzialna przeszkoda na trakcie do bramy SE,
      // dwie przed cmentarzem): gruz (gruzRynku), rozbity wóz (wozRynku), koksownik (2755,2115)
      miastoKola: [
        { x: 2802, y: 1925, promien: 38 }, { x: 2867, y: 1935, promien: 36 }, { x: 2408, y: 2117, promien: 22 }, { x: 2492, y: 2129, promien: 20 }, { x: 2755, y: 2115, promien: 16 },
        // v720 (runda 8 Groka): kieszeń między wozem a stosem drewna; zaułek za ostatnim filarem arkady przy słupku balustrady Grobowca (przejście pod łukiem zostaje)
        { x: 1722, y: 5040, promien: 16 }, { x: 5278, y: 3612, promien: 20 },
      ],
      // v622 (R3 §3): g = „Przyjrzyj się bliżej”. noc: tylko tej nocy; kartka: kładzie do ręki kartkę strażnika o tym numerze; serce: bicie serca (ECHA §4)
      miejsca: [
        { id: 'ognisko', nazwa: 'ognisko', przy: 'ognisko', dy: 20, mysl: 'Popiół jeszcze ciepły. Ktoś tu nocował, i to niedawno.', myslWedr: 'Jego ognisko. Rozpalił je, zanim przyszedłem.',
          g: { flaga: 'KU_ZWIAD', noc: 2, tekst: 'Na skraju kręgu ślady: koło po latarni i dwa odciski stóp, jeden but, jeden bosy. I odcisk dłoni w płótnie na ziemi, dwa kroki od latarni. Stali blisko siebie, kiedy mnie tu nie było.' } },
        { id: 'stos', nazwa: 'drewno', przy: 'stos', mysl: 'Połamane deski z wozu. Spalę je, wozu i tak nikt już nie naprawi.' },
        { id: 'kamien', nazwa: 'kamień ze znakiem', przy: 'kamien', dy: 85, mysl: 'Te runy układają się w ten sam znak co na mojej dłoni. To nie jest zwykła choroba. Znak i kamień pasują do siebie jak klucz i zamek.', wsk: 'Na północy, przed kopcem, leży płaski kamień.',
          g: { flaga: 'KU_KAMIEN', tekst: 'Runy kute z dwóch stron. Z zewnątrz ostre, nowe. Od środka wytarte setkami dłoni. Ktoś kładł tu rękę przez lata. Nie wiem, po co.' } },
        { id: 'kopiec', nazwa: 'kurhan', przy: 'kopiec', dy: 10, mysl: 'Wejście z trzech głazów. Z ciemności ciągnie chłodem i czymś starszym niż las.', wsk: 'Za kamieniem wznosi się wielki kopiec.',
          g: { flaga: 'KU_PROG', tekst: 'Na progu dwa wytarte zagłębienia, jak po kolanach. Ktoś klęczał tu latami. Nie żeby wejść. Żeby nie wpuścić.' } },
        { id: 'slup', nazwa: 'totem', przy: 'totem', dx: 30, dy: 20, mysl: 'Kość i pióra. Jak na Polanie i na Bagnie. Ktoś szedł dokładnie tą samą drogą co ja.',
          g: { flaga: 'KU_SLUP', tekst: 'Pióra związane szarym płótnem. Ten sam węzeł co na Polanie. W ziemi przy słupie odcisk dłoni, zawiniętej w szmatę. Świeży.' } },
        { id: 'woz', nazwa: 'wóz', x: 1549, y: 4987, mysl: 'Koło na plandece, złote na czerwonym. Kupcy z południa. Towar został, ludzie nie. Kto napada i nic nie bierze?', wsk: 'Przy ognisku leży przewrócony wóz.',
          g: { flaga: 'KU_KAJET', tekst: 'Pod plandeką kajet woźnicy, pisany ołówkiem. „Dołączył stary. Prawa ręka w szmacie. Płaci srebrem bez znaku, nie je z nami, nie pije. Wozy skręcają tam, gdzie pokaże.” Ostatni wpis: „Mówi, że jutro ostatni dzień drogi. Na północ.”' } },
        { id: 'kupcy', opcja: true, noc: 1, po: 'woz', nazwa: 'plandekę', wybor: 'kupcy', x: 1750, y: 4975 },   // v625
        { id: 'brama', opcja: true, nazwa: 'bramę', wsk: 'Na zachód od obozu, w murach ruin, brama miasta.', nagroda: 8, romb: [0, 0.5], dx: -50, dy: 70, mysl: 'To miasto nie padło od wojny. Umarło w jedną noc, kiedy przebudził się Kopiec. Na bruku wciąż widać ślady czyjejś samotnej walki.',
          g: { flaga: 'KU_BRAMA', tekst: 'Nad bramą płyta z napisem DZWONÓW i znakiem: dzwon i otwarta dłoń. Pod nazwą ktoś wykuł drugi napis i zdrapał go dłutem do czysta. Została jedna końcówka: „…ętarz”.' } },
        { id: 'grobowiec', opcja: true, nazwa: 'grobowiec', wsk: 'Tuż za obozem kamienny grobowiec. Drzwi?', x: 5720, y: 3800, mysl: 'Drzwi grobowca uchylone. Kamień starty od środka, nie od zewnątrz.',
          g: { flaga: 'KU_GROB', wybor: 'grobowiec', tekst: 'W sarkofagu bez wieka wgłębienie na kształt człowieka. Pod nim kawałek szarego płótna, a od wewnątrz na wieku ślady paznokci. Ktoś leżał tu długo. I wychodził.' } },
        { id: 'cmentarz', opcja: true, nazwa: 'stary cmentarz', wsk: 'Na południowy wschód od grobowca leżą stare groby.', nagroda: 14, x: 6330, y: 4960, mysl: 'Na kamieniach te same daty. Wszyscy w jedną noc. Ziemia na grobach jest świeżo poruszona, od spodu.',
          g: { flaga: 'KU_OPASKI', tekst: 'Odkopana ręka. Na nadgarstku pasek szarego płótna, związany tak jak pióra na totemie. Ktoś ich podpisał. Wszyscy, którzy wstają, mają go na sobie.' } },
        { id: 'wieza', opcja: true, nazwa: 'ruiny wieży', wsk: 'Na zachód od kopca, na wzgórzu, stoi stara strażnica.', nagroda: 16, x: 4440, y: 1080, mysl: 'Strażnica była zwrócona do Kopca, nie od niego. Pilnowali, żeby nikt tam nie wszedł… albo żeby nic stamtąd nie wyszło.',
          g: { flaga: 'KU_KARTKA4', noc: 4, kartka: 4, tekst: 'Przy narożniku szkielet w resztkach kaftana, w ręku pusty kałamarz. Na ścianie węglem: „Nie dawać mu ręki”. Za kamieniem schowana ostatnia kartka.' } },
        { id: 'jezioro', opcja: true, nazwa: 'łódź nad rozlewiskiem', nagroda: 10, x: 3782, y: 4918, mysl: 'Stara łódź z resztką liny. Ktoś przepłynął tu wodą z zewnątrz, omijając Bagno. Przypłynął, ale łódź została. Z Kurhanu nikt nie odpływa.' },
        { id: 'wisielec', opcja: true, nazwa: 'wisielcze drzewo', wsk: 'Za murami ruin, daleko na zachodzie, samotne drzewo nad drogą.', nagroda: 12, x: 838, y: 1716, mysl: 'Sznur przecięty, nie zerwany. Ktoś go zdjął. Albo sam zszedł.',
          g: { flaga: 'KU_WISIELEC', tekst: 'Na korze wyryte „ZA ZDRADĘ MIASTA”. Pod spodem, paznokciem, głęboko: „nie umarłem”.' } },
        { id: 'mlyn', opcja: true, nazwa: 'stary młyn', wsk: 'Na północny wschód od obozu, przy wodzie, stoi stary młyn.', nagroda: 10, x: 2300, y: 4600, mysl: 'To nie tylko lata zniszczyły ten młyn. Głębokie cięcia na belkach i ślad ognia. Dawno temu odbyła się tu walka… jakby przeklęci starli się w mroku.',
          g: { flaga: 'KU_MLYN', tekst: 'Dwa odciski dłoni w sadzy, jeden przy drugim, wypalone jednym ogniem. Jedna czarna jak moja. Druga owinięta w płótno.' } },
        { id: 'chata', opcja: true, nazwa: 'rozbitą chatę', wsk: 'Na północ od obozu, przy trakcie, stoi rozbita chata.', nagroda: 10, x: 1440, y: 3545, mysl: 'Rozbita chata przy trakcie. Na progu wyryty znajomy ślad. Ktoś z tym samym znakiem szukał tu drogi na północ, lata przede mną.',
          g: { flaga: 'KU_KOLYSKA', serce: 'kolyska', tekst: 'W kącie połamany wiklinowy kosz, wyścielony słomą i kawałkiem wełny. Mała kołyska podróżna. Pod nią zerwana klamra od pasa z herbem z beczek na Bagnie. Rycerz spał tu z dzieckiem.' } },
        { id: 'kopalnia', opcja: true, nazwa: 'zapadniętą kopalnię', nagroda: 12, x: 610, y: 4050, mysl: 'Znak na ręce pali mocniej, jakby klątwa sama ciągnęła mnie w ten szyb. Z ciemności bije chłód… tam pod ziemią czai się coś starszego niż umarli.' },
      ],
    };
  })(),
};
