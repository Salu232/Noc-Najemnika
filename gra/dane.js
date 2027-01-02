// Dane gry. Tu zmieniamy liczby bez dotykania silnika (decyzja 002, punkt 5).
// Czas jest w sekundach, odległości w jednostkach świata (bohater ma około 80 jednostek wzrostu).
import { NOC_KURHANU, ROZDZIAL } from './swiat.js';
import { ROZDZIALY as SPIS_ROZDZIALOW } from './rozdzialy/index.js';   // E0.3 (ROZDZIALY w dane.js to rozdziały księgi umiejętności)

export const BOHATER = {
  zycie: 100,
  sila: 100,               // wytrzymałość: ciosy, bloki i uniki ją zużywają
  szybkosc: 145,           // audyt_v348: ~12% wolniejszy, cięższy krok po błocie/ziemi (było 165)
  promien: 14,
  // 27 XI 19:33 (Przemek: „kondycja bardzo sprawnie to zabija”, Patryk: „lżej dla wszystkich, ciężar zostaje”): było 34 na sekundę i 0,6 s przerwy
  odnowaSily: 44,          // ile wytrzymałości wraca na sekundę
  opoznienieOdnowy: 0.35,  // po ilu sekundach od wysiłku zaczyna wracać

  // 27 XI (Patryk): uniki pod rząd męczą coraz bardziej. Każdy kolejny w ciągu `seriaCzas` s kosztuje o `seria` więcej (24, 35, 46…),
  // więc z pełnej wytrzymałości wychodzą dwa, trzeci już nie: zostaje blok.
  // 27 XI 19:33: było koszt 24, seria 0.45 (24, 35, 46…); teraz 20, 26, 32…, z pełnej trzy pod rząd
  unik: { koszt: 20, seria: 0.3, seriaCzas: 1.6, czas: 0.58, dystans: 152, nietykalny: 0.44, czasPion: 0.62, dystansPion: 144, nietykalnyPion: 0.46 },   // audyt_v348: ciężki, czytelny 8-klatkowy przewrót (0.58–0.62 s, łagodne ease-out, i-frames klatki 2–6)
  // 25 XI: 0,36, bo przewrót rusza wolniej z przysiadu; 24 XI: przewrót z filmu, więc trochę dłuższy niż dawny odskok (0,32 s)
  // 24 XI 15:17, Patryk: blok „bardziej efektywniejszy”. Było: koszt 14 (ciężki ×3), parowanie 0,18 s, spowolnienie 0,45, kąt 1,35 rad,
  // odrzut 160, ciężki cios przez blok 50% ran, odnowa siły w bloku 30%. Teraz blok obraca się sam do atakującego (bez myszki),
  // a zablokowany ghul odskakuje i musi się zebrać (odpoczynek), więc blok daje okazję do cięcia.
  // 24 XI 19:09, Patryk: w bloku „jeździ po mapie”. Było spowolnienie 0,55 płynnie; teraz 0,3 krótkimi krokami (2,2 na sekundę; 25 XI 1,4, żeby film cofania dwuręcznym nie biegł za szybko),
  // a zablokowany cios cofa go o pół kroku (cofniecie: prędkość odrzutu, ciężki ×2).
  // bieg: unik trzymany po przewrocie (27 XI, Przemek). szybciej: razy zwykła szybkość, koszt: kondycji na sekundę, min: ile trzeba mieć, żeby ruszyć
  bieg: { szybciej: 1.42, koszt: 20, min: 10 },
  // audyt_v348 (01_Polana Paczka 2 #1): idealny blok (parowanie) 0,24 s działa też na Kolosa/Bossa, ogłusza 1,15–1,35 s i otwiera okno kontry ×1,85
  // v482 (Sal 18 XII): parowanie 0,18 s przed ciosem i 0,06 s po nim (oknoPo: cios czeka na spóźniony blok)
  dobicie: { sila: 25, ciezki: 0.5 },   // v714: mocny cios w zachwianego kończy go; sila: ile kondycji wraca, ciezki: Kolosa dopiero od tej części życia
  blok: { riposta: { czas: 1.1, zamach: 0.4, ciecie: 0.8, powrot: 0.8 }, /* v714: tyle s po parowaniu pierwsze cięcie jest szybsze i przebija pancerz */ kosztNaCios: 10, mnoznikCiezki: 2.0, oknoParowania: 0.18, oknoPo: 0.06, kontraMnoznik: 1.85, ogluszParow: 1.35, ogluszParowBoss: 1.15, spowolnienie: 0.46, krokiNaSekunde: 1.9, cofniecie: 70, kat: 1.75, odrzut: 240, ranaCiezka: 0.25, odnowa: 0.5, obrot: 9, zasiegObrotu: 260 },

  // Ciosy idą na zmianę: w prawo, w lewo, w prawo… Każdy następny zadany od razu po poprzednim
  // ma rozpęd: krótszy zamach (ciężar miecza pracuje dla ciebie, jeśli nie dasz mu stanąć).
  rozped: { max: 2, skrocenie: 0.22 },   // do 2 stopni, każdy skraca zamach o 22%
  oknoSerii: 0.35,         // ile czasu po powrocie miecza można dołożyć następny cios z rozpędem

  // Pomysł „Krew za krew” (docs/walka.md, punkt 7.2)
  // 27 XI 13:25: raz na cios zamiast za każdego trafionego, i 5 zamiast 7
  krewZaKrew: { czas: 3, zaTrafienie: 5 },

  // Pomysł „Miecz, który waży” (docs/walka.md, punkt 7.3): ile trwa wyrywanie miecza z kolosa
  // i jak długo gra staje przy trafieniu
  miecz: { grzeznie: 0.32, zatrzymanie: 0.05, zatrzymanieGrzeznie: 0.13 },
};

// Broń: waga to gust (Patryk, 23 XI). Do 24 XI były trzy miecze; lekki wypadł (Patryk, 18:44: „ten mały miecz wgl bym nie
// zostawiał (…) lepiej już zwykły miecz i dwuręczny większy”). Zostają dwa: zwykły miecz i dwuręczny.
// zamach: ile trwa wzięcie miecza do ciosu; ciecie: jak szybko ostrze przechodzi łuk; powrot: ile trwa,
// zanim miecz znów jest gotowy. luk: połowa szerokości cięcia (w radianach), krok: ile bohater idzie za ciosem.
// ruch: jak szybko bohater chodzi w trakcie ciosu (część zwykłej szybkości). przerywa: czy cios przerywa zamach ghula.
// przecinaCiezkich: czy przechodzi przez kolosa zamiast w nim grzęznąć. ladowanie: ile trzymać, żeby cios był mocny.
export const BRONIE = {
  poltorareczny: {
    nazwa: 'Miecz', opis: 'Szybki i pewny. Ghul pada od jednego albo dwóch cięć, a w kolosie miecz grzęźnie.',
    dlugosc: 72, szerokosc: 3.8,
    zamach: 0.17, ciecie: 0.13, powrot: 0.2, zasieg: 110, luk: 1.05,   // 27 XI 19:33: powrót 0,26 → 0,2, koszt 13 → 10
    obrazenia: 2, odrzut: 260, koszt: 10, krok: 50, ruch: 0.35,
    przerywa: false, przecinaCiezkich: false, ladowanie: 0.6,
  },
  wielki: {
    nazwa: 'Dwuręczny', opis: 'Ciężki i wolny. Ghula zabija jedno cięcie, a miecz przechodzi nawet przez kolosa.',
    dlugosc: 92, szerokosc: 5.6,
    zamach: 0.3, ciecie: 0.17, powrot: 0.34, zasieg: 128, luk: 1.2,    // 27 XI 19:33: powrót 0,42 → 0,34, koszt 20 → 16
    obrazenia: 3, odrzut: 420, koszt: 16, krok: 70, ruch: 0.2,
    przerywa: false, przecinaCiezkich: true, ladowanie: 0.8,
  },
};
export const DOMYSLNA_BRON = 'poltorareczny';

// Mocny cios: przytrzymaj atak, aż miecz się naładuje, i puść. Szerszy łuk, większe rany, przechodzi przez wszystko.
// 11 XII (Patryk: „seria cięć za szybka, ciężki miecz jak sztylet”): czasy faz zwykłej serii 1-2-3 w sekundach, do strojenia tutaj.
// zamach = wzięcie miecza (początkowe klatki), ciecie = właściwe cięcie z hitboxem (środkowe), wyhamowanie = follow-through (końcowe).
// lancuch: ile wyhamowania gra, zanim zapamiętany klik przejdzie od razu w następny cios (bez idle). buforOd: od jakiej części
// trwającego ciosu klik ataku jest zapamiętywany (0,5 = druga połowa). hitstop: pauza przy pierwszym trafieniu zwykłego cięcia.
// smugaWygasanie: płynne wygaszanie smugi cięcia.
export const CIECIA = {
  zwykle: { zamach: 0.12, ciecie: 0.10, wyhamowanie: 0.24 },   // cios 1 i 2: 220 ms zamach+cięcie, 240 ms follow-through
  finisz: { zamach: 0.24, ciecie: 0.12, wyhamowanie: 0.27 },   // ostatni cios: v754 (uwaga Groka) 240 ms zamach (było 200, miecz dłużej wisi nad głową, zanim spadnie), 120 ms potężny finisz, 270 ms follow-through (Paczka 1, 11 XII)
  // v739 (Sal: „teraz mamy 3 cięcia, ale zrobimy, że razem ma 5”), v742 („taka seria z 6 cięć ma już sens”): seria 1 skos, 2 powrotne, 3 pchnięcie, 4 obrót, 5 od dołu w górę, 6 finisz znad głowy.
  // pchniecie: dalej (zasieg ×), wąsko (szer w pikselach od linii), najwyżej `ilu` wrogów; obrot: wszyscy dookoła. mnoznik: rany. Razem seria bije na sekundę tyle co dawne trzy cięcia (testy/seria5.mjs)
  pchniecie: { zamach: 0.13, ciecie: 0.10, wyhamowanie: 0.24, zasieg: 1.35, szer: 24, ilu: 2, mnoznik: 1.25, krok: 330 },
  obrot: { zamach: 0.09, ciecie: 0.22, wyhamowanie: 0.26, mnoznik: 1.1, krok: 90 },
  oddolu: { zamach: 0.12, ciecie: 0.11, wyhamowanie: 0.24, mnoznik: 1.1, krok: 170 },
  ile: 6, lancuch: 0.07, wyjscie: 0.45, buforOd: 0.15 /* v820 (Sal: „cięcia wydają się powolne”): było 0.5 i klik w pierwszej połowie ciosu przepadał */, hitstop: 0.04, smugaWygasanie: 0.18,
};
// v704 (pomysł 1 z POMYSLY_24_12, Sal: „możesz zacząć”): ostatnie cięcie serii, pchnięcie i mocny cios zatrzymują zwykłego wroga: chwieje się `finisz` / `mocny` s i odjeżdża (pchniecie ×).
// Finisz przerywa zamach tylko na jego początku (do `przerwie` zamachu); tego samego wroga najwyżej raz na `odstep` s. Kolos, bossowie, posągi i upiory się nie dają.
export const ZACHWIANIE = { finisz: 0.42, mocny: 0.6, przerwie: 0.5, odstep: 2, pchniecie: 1.35, zycie: 1.1 };   // zycie: tyle razy więcej życia mają wrogowie, którzy się chwieją (żeby nie zrobiło się łatwiej)
// v745 (Sal: „lepszy ten atak z ładowania, żeby miał dwa cięcia”, „jedno z szerokim zamachem, a drugie z góry”, „musi być ciężki, spadający atak, waga ciosu”): po puszczeniu przycisku idzie szeroki zamach (`szeroki`),
// potem bohater dźwiga miecz nad głowę (`dzwiga` s, wtedy wolno uniknąć i poprawić kierunek) i spada z nim na ziemię. obrazenia to teraz ten drugi cios. Razem ran na sekundę tyle co dawny jeden cios ×2,5 (testy/mocny2.mjs).
export const MOCNY = { luk: 0.7, zasieg: 1.15, raz: 2.5, /* doskok, szarża, Rozpłatanie, żelazna garda: jeden mocny cios jak dawniej */ obrazenia: 2.3, odrzut: 1.8, koszt: 0.8, ciecie: 1.25, ruchLadowania: 0.3, szeroki: { obrazenia: 1.5, odrzut: 0.35, krok: 90, czas: 0.2 }, dzwiga: 0.34, spada: 0.14, powrot: 0.42, krok: 210 };

// Telefon (30 XI, Jozz przez Patryka: „na telefonie ubicie jednego ghoula bez straty zdrowia to bardzo trudne wyzwanie”,
// „przejście pierwszej fazy bossów jest bez szans”). Kciuk zasłania ekran, potwór jest mały, a dotyk dochodzi później niż mysz,
// więc na ekranie dotykowym zapowiedź każdego ataku (zamach) trwa dłużej, a okno parowania jest szersze. Siła ciosów i życie
// potworów się nie zmieniają: walka ma być tak samo uczciwa, nie łatwiejsza. Na komputerze wszystko jak było.
export const TELEFON = { zamach: 1, parowanie: 1 };   // v167 (Patryk, 30 XI: „z wersji na telefon bym zrezygnował”): gra tylko na komputer, bez ułatwień; było 1,3 i 1,4

// Klątwa (R, na telefonie przycisk Klątwa): bohater unosi przeklętą prawą rękę i wali pięścią w ziemię.
// Wszystko wokół dostaje i odlatuje, ghule zwykle giną, kolos się chwieje. Przez cały czas nikt go nie zrani.
// Pasek klątwy napełnia się od trafień i zabitych; na początku nocy jest pełny, żeby dało się ją od razu wypróbować.
export const KLATWA = {
  // audyt_v348 (Paczka 1 — Specjal R): 0.44 s zamach (klatki 1–4), impakt dokładnie w klatce 5 (0.44 s), 0.32 s ciężkie wbicie (klatki 5–6), 0.28 s powstanie (klatki 7–8)
  ladowanie: 0.44, uderzenie: 0.32, wstawanie: 0.28,
  ogluszenie: 2, zasieg: 230, obrazenia: 3.5, odrzut: 620,   // v321: było 5   // 27 XI: było 3; po podniesieniu życia klątwa dalej rozbija ghule
  zaTrafienie: 0.04, zaZabicie: 0.1, start: 1,
};

// Chata (docs/chata.md): wchodzi się drzwiami, odpoczywa tylko w ciszy między etapami nocy (decyzja Patryka, 24 XI).
// W środku życie i wytrzymałość wracają, a cisza przed następnym etapem płynie wolniej, ale płynie:
// gdy przyjdą potwory, bohater sam wychodzi przed drzwi.
// W izbie życie wraca powoli, a na posłaniu (sen) szybko. W izbie bohater chodzi wolniej niż na polanie.
// Patryk, 24 XI 12:29: „za malo czasu żeby cokolwiek zobaczyć w tym domku (…) walka się rozpocznie jak wychodzi się z chaty”.
// W chacie cisza stoi (tempoCiszy 0); po wyjściu zostaje jej co najmniej ciszaPoWyjsciu sekund, żeby odejść od drzwi.
export const CHATA_ODPOCZYNEK = { zasiegDrzwi: 70, leczenie: 2, leczenieSen: 9, tempoCiszy: 0, ciszaPoWyjsciu: 3 };

export const WROGOWIE = {
  ghul: {
    nazwa: 'ghul',
    zycie: [4, 5],       // 27 XI 13:06 (Patryk: „dalej za proste”): było 3–4, rano 2–3         // losowo od-do
    szybkosc: [80, 105],
    promien: 13,
    skala: 1.25,
    zasiegAtaku: 72,
    zamach: 0.45,          // jak długo zapowiada atak
    skok: 0.22,
    obrazenia: 14,        // 27 XI 13:06: było 12
    odpoczynek: 1.1,
    ciezki: false,
  },
  // Topielec (bagno, 27 XI, docs/bagno.md): wynurza się z głębokiej wody, chwyta i trzyma. Trzeba go ciąć, unik nie pomaga.
  // Własne klatki z filmów Patryka (27 XI 21:30, grafika/topielec.webp). Gdy obraz się nie wczyta, rysuje się jak ghul w kolorze mułu (kolor).
  // W płytkiej wodzie jest szybszy, na suchym wolniejszy.
  topielec: {
    nazwa: 'topielec', id: 'topielec', wodny: true, kolor: 0x8fae9c,
    zycie: [5, 6],
    szybkosc: [62, 78],
    promien: 14,
    skala: 1.3,
    zasiegAtaku: 70,
    zamach: 0.55,
    skok: 0.25,
    obrazenia: 13,        // v191: było 10
    odpoczynek: 1.3,
    ciezki: false,
    chwyt: 1.1,          // ile sekund trzyma bohatera (albo do pierwszego cięcia w niego)
    chwytRani: 9,        // v191 (Antigravity: „TRZYMA! TNIJ!” bolało ledwie 15%): w chwycie traci tyle życia na sekundę
  },
  // Utopiec, elita bagna (27 XI): stary topielec z filmów 26 XI (materialy/), większy, wolniejszy, twardszy, dłużej trzyma.
  // Wychodzi z wody jak topielec, rzadko i dopiero później w nocy. Śmierć kończy się kałużą błota.
  utopiec: {
    nazwa: 'utopiec', id: 'utopiec', wodny: true, kolor: 0x6f8f7c,
    zycie: [13, 15],
    szybkosc: [50, 60],
    promien: 19,
    skala: 1.6,
    zasiegAtaku: 88,
    zamach: 0.7,
    skok: 0.3,
    obrazenia: 19,        // v191: było 16
    odpoczynek: 1.6,
    ciezki: false,
    chwyt: 1.5,
    chwytRani: 12,
  },
  kolos: {
    nazwa: 'kolos',
    zycie: [29, 32],       // v610 (SKLEP_EKONOMIA §6): było 48–52, zabijało się go 20–30 s. Za to bije mocniej
    szybkosc: [44, 50],
    promien: 30,
    skala: 2.3,
    zasiegAtaku: 105,
    zamach: 0.8,
    skok: 0.25,
    obrazenia: 37,         // v610: było 34
    odpoczynek: 1.65,
    ciezki: true,          // miecz w nim grzęźnie (chyba że to wielki miecz albo mocny cios)
    poise: true,           // audyt_v348 (Paczka 2 #3): odporny na przerwanie ataku zwykłymi cięciami
    strefa: 78,            // promień zwykłego uderzenia
    // audyt_v348 (Paczka 2 #3): drugi atak — ciężkie uderzenie obszarowe w ziemię z ostrzeżeniem i falą uderzeniową
    falaZiemi: { nazwa: 'falaZiemi', cel: 0, strefa: 138, zamach: 1.05, skok: 0.3, odpoczynek: 1.85, obrazenia: 1.2, dookola: true, coIle: 7.5 },
  },
  // Wiedźma z bagien (Patryk, 25 XI 14:15, wybór z karty; obraz i filmy 14:45). Walczy z daleka: trzyma dystans,
  // zbiera klątwę na kosturze (zamach) i rzuca w bohatera fioletową kulę. Kulę można zablokować albo przeskoczyć unikiem.
  // Gdy bohater podejdzie, cofa się, ale wolno, więc warto do niej dobiec.
  wiedzma: {
    nazwa: 'wiedzma',
    zycie: [8, 9],       // 27 XI 13:06: było 6–7, rano 3–4
    szybkosc: [88, 104],   // 25 XI 15:09, Patryk: „musi się żywiej ruszać jak te nasze ghule” (było 52–62)
    promien: 14,
    skala: 1.3,
    zasiegAtaku: 380,      // z tej odległości zaczyna rzucać
    dystans: 220,          // bliżej tego cofa się; między rzutami krąży bokiem wokół bohatera
    zamach: 0.75,
    skok: 0.3,             // wyrzut kuli
    obrazenia: 15,        // 27 XI 13:06: było 13
    odpoczynek: 1.2,
    ciezki: false,
    pocisk: { szybkosc: 310, promien: 11, zycie: 2.1 },   // v217 (Ati: pociski omija się zwykłym chodem): było 250 i 2,4 s
  },
  // Bestia (Patryk, 26 XI: „4-nożny stwór, co doskakuje i musisz unikać”; filmy z Omni Flash). Biega szybko,
  // z daleka przysiada (zamach) i skacze tam, gdzie bohater stał w chwili skoku. Trzeba odskoczyć albo odbić tarczą.
  // Po pudle długo się zbiera: wtedy jest okazja do cięcia.
  bestia: {
    nazwa: 'bestia',
    zycie: [8, 9],       // 27 XI 13:06: było 6–7, rano 3–4
    szybkosc: [125, 145],
    promien: 16,
    skala: 1.3,
    zasiegAtaku: 230,      // z tej odległości przysiada do skoku
    zamach: 0.6,
    skok: 0.45,            // lot: przez tyle sekund leci do celu
    obrazenia: 18,        // 27 XI 13:06: było 16
    odpoczynek: 1.6,
    ciezki: false,
    doskok: true,
  },
  // Pełzacz (obraz i filmy Przemka 25–26 XI; na bagno 27 XI 22:37, Patryk: „on miał być na bagna”). Niski i szybki,
  // pancerz na grzbiecie odbija cięcie od przodu (kąt w radianach od kierunku, w który patrzy). Obraca się wolno, w ataku wcale,
  // a rzut niesie go za bohatera: po rzucie albo unikiem w bok widać jego boki. Klątwa i ogłuszenie omijają pancerz.
  // 28 XI 11:49 (Patryk: „trudny jest ten pełzacz”): było życie 6–7, szybkość 112–128, zamach 0,55 s, cios 15, odpoczynek 1,3 s,
  // pancerz ±60° (kat 1.05), obrót 2,4 rad/s, ogłuszenie 1,3 s. Teraz wolniejszy, dłużej zapowiada skok, dłużej odpoczywa i obraca się wolniej.
  pelzacz: {
    nazwa: 'pelzacz',
    zycie: [4, 5],
    szybkosc: [96, 110],
    promien: 18,
    skala: 1.2,
    zasiegAtaku: 110,
    zamach: 0.75,
    skok: 0.42,
    obrazenia: 12,
    odpoczynek: 1.8,
    ciezki: false,
    pancerz: { kat: 0.85, obrot: 1.6, rzut: 520, ogluszenie: 1.8 },
  },
  // Upiór (bagno, z listy Patryka 25 XI; docs/bagno.md „Nowe potwory”). Półprzezroczysty, przenika przez potwory, ściany i wodę.
  // Miecz go nie rani, póki nie zgęstnieje: od 35% zamachu, w czasie ciosu i przez okno (s) po nim. Klątwa rani zawsze.
  // Do filmów Patryka rysuje się z filmu ghula, blady i przezroczysty (zastępczo).
  upior: {
    nazwa: 'upior', duch: true, kolor: 0xb8cce0,
    zycie: [6, 7],
    szybkosc: [74, 88],
    promien: 14,
    skala: 1.35,
    zasiegAtaku: 78,
    zamach: 0.75,
    skok: 0.28,
    obrazenia: 16,
    odpoczynek: 1.3,
    okno: 0.9,
    ciezki: false,
  },
  // v232: potwory Kurhanu z filmów Patryka (2 XII). Umarlak: wolniejszy ghul, wstaje z ziemi. Posąg: ożywiony kamień, ciężki jak kolos.
  // Upadły Szermierz: elita, biega i doskakuje z mieczem jak bestia, twardszy. Upiór (wyżej) dostał własny film.
  umarlak: {
    nazwa: 'umarlak',
    zycie: [5, 6], szybkosc: [64, 82], promien: 13, skala: 1.25, zasiegAtaku: 70,
    zamach: 0.5, skok: 0.24, obrazenia: 14, odpoczynek: 1.2, ciezki: false,
  },
  posag: {
    nazwa: 'posag',
    zycie: [26, 28], szybkosc: [38, 44], promien: 28, skala: 2.1, zasiegAtaku: 96,
    zamach: 1.0, skok: 0.22, obrazenia: 32, odpoczynek: 1.8, ciezki: true, strefa: 74,
    odpAnim: 1.3,   // v252: nowy film ataku: miecz zostaje wbity w ziemię ok. 1,3 s, wtedy stoi w miejscu i można go bić (zamach był 0,85 s)
  },
  szermierz: {
    nazwa: 'szermierz',
    zycie: [12, 14], szybkosc: [112, 128], promien: 15, skala: 1.3, zasiegAtaku: 190,
    zamach: 0.55, skok: 0.4, obrazenia: 20, odpoczynek: 1.4, ciezki: false, doskok: true,
  },
  // Rozdział 4, Krypta (paski Atiego, 5 XII; pomysly/PLAN_ROZDZIAL_4_KOPIEC.md). Woskowy: powolny czołg, kałuże gorącego wosku za sobą,
  // po śmierci knoty świecą chwilę i wybucha. Całunnik: smaga z daleka płótnem, oplata (chwyt) i wysysa wytrzymałość, cofa się przed bohaterem.
  // Zębożer: szybki, grupami z sarkofagów, ugryzienie krwawi, po ciosie odskakuje w cień. Bosakowiec: na część 2 (strumień).
  woskowy: {
    nazwa: 'woskowy',
    zycie: [16, 18], szybkosc: [44, 54], promien: 20, skala: 1.5, zasiegAtaku: 84,
    zamach: 0.8, skok: 0.24, obrazenia: 20, odpoczynek: 1.6, ciezki: true, strefa: 70,
    wosk: { co: 1.5, r: 40, trwa: 6, rani: 10 }, wybuch: { za: 0.8, r: 105, rani: 22 }, swieci: 0x8cc8ff,
  },
  calunnik: {
    nazwa: 'calunnik',
    zycie: [8, 9], szybkosc: [66, 78], promien: 15, skala: 1.4, zasiegAtaku: 165,
    zamach: 0.7, skok: 0.3, obrazenia: 8, odpoczynek: 1.5, ciezki: false, strefa: 46,
    chwyt: 1.2, chwytRani: 0, chwytSila: 30, dystans: 130,
  },
  zebozer: {
    nazwa: 'zebozer',
    zycie: [4, 5], szybkosc: [118, 138], promien: 14, skala: 1.2, zasiegAtaku: 150,
    zamach: 0.4, skok: 0.32, obrazenia: 9, odpoczynek: 1.0, ciezki: false, doskok: true,
    krwawi: { t: 3, rani: 3 }, odskok: 1,
  },
  bosakowiec: {
    nazwa: 'bosakowiec',
    zycie: [14, 16], szybkosc: [70, 80], promien: 17, skala: 1.5, zasiegAtaku: 180,
    zamach: 0.75, skok: 0.3, obrazenia: 18, odpoczynek: 1.5, ciezki: false, strefa: 50,
  },
  // v240: wędrowiec (filmy Patryka z Flow, 2 XII). Trzy noce walczy u boku bohatera (WEDROWIEC niżej), w czwartej zdradza
  // i walczy „tymi samymi ruchami”: doskok z cięciem jak Szermierz, a część ciosów bohatera paruje szablą (paruje: szansa).
  wedrowiec: {
    nazwa: 'wedrowiec',
    boss: true, doskok: true, paruje: 0.4,   // v321 (Sal: „znacznie bardziej zaciekła”): paruje 0,3 → 0,4, życie 64 → 96, cios 22 → 26, odpoczynek 1,0 → 0,7
    zycie: [120, 120], szybkosc: [124, 136], promien: 16, skala: 1.3, zasiegAtaku: 200,
    zamach: 0.5, skok: 0.4, obrazenia: 26, odpoczynek: 0.7, ciezki: false,
    pojedynek: { krag: 122, blisko: 185, krazy: [0.25, 0.7], zmianaStrony: 0.6, cofa: null, odbijaKrazac: false, cykl: [2, 3, 2, 3], otwarty: 1.1, kontra: 1.4 },   // v595: krąży w odległości miecza (pojedynek.js)
    szermierka: { blisko: 165, skokCo: 4.5, zasieg: 92, wypad: 46, lot: 0.24, zna: 3, pamiecCiec: 5, szNisko: 0.32, szFinta: 0.45, fintaOd: 0.5,
      wysoko: { zamach: 0.5, obrazenia: 1.05, odpoczynek: 0.4 }, nisko: { zamach: 0.58, obrazenia: 1.1, odpoczynek: 0.6, nisko: true },
      finta: { zamach: 0.45, stop: 0.42, czeka: 0.18, krok: 62, obrazenia: 1.1, odpoczynek: 0.55 }, riposta: { zamach: 0.5, obrazenia: 0.95, odpoczynek: 0.45 } },
    wejscie: 'Polubiłem cię, chłopcze. Dlatego tak długo zwlekałem.',
    padl: 'Idź na dół. Zobacz, co twój ojciec tam zostawił. Wtedy pogadamy, który z nas był gorszy.',   // v631 (R3 §6), było o kołysce
  },
  // Wiedźma, boss bagna (Patryk, 27 XI 17:37: „boss tej lokalizacji i jak się ją pokona, wtedy będzie można z nią porozmawiać”).
  // Walczy z daleka jak wiedźmy z polany, ale ma czary: kula, wachlarz kul, topielce z wody i mgła (znika i staje gdzie indziej).
  // W połowie życia wrzeszczy (przemiana): woda wrze, wychodzą topielce, czary szybsze. Nie umiera: pada na kolana (poddaje).
  // Do filmów Patryka rysuje się z filmu wiedźmy z polany, większa i w kolorze mułu (zastępczo).
  czarownica: {
    nazwa: 'czarownica',
    boss: true, poddaje: true,
    zycie: [48, 48],      // razy 1,5 z ostatniej nocy: 72
    szybkosc: [70, 78],   // cofa się wolniej, niż bohater biegnie: da się ją dogonić
    promien: 18,
    skala: 1.6,
    zasiegAtaku: 400,
    dystans: 230,
    zamach: 0.8,
    skok: 0.3,
    obrazenia: 19,        // v190: było 16
    fala: { r: 110, zapowiedz: 1.05, sila: 0.9 },   // v837 (Sal: „jak się teleportuje, to atakuje wybuchem i nie możesz się obronić”): było r 125, 0,45 s i blok nie działał. Musi się zmieścić w znikaniu (1,1 s)
    odpoczynek: 1.1,
    ciezki: false,
    pocisk: { szybkosc: 255, promien: 13, zycie: 2.6 },
    przemiana: { prog: 0.5, czas: 6 /* v832: film Sala i Atiego, było 2.6 */, szybkosc: 1.2, odpoczynek: 0.7, topielce: 2, tekst: 'Wrzeszczy. Woda wokół wyspy zaczyna wrzeć.' },
    czary: {
      1: [
        { nazwa: 'kula', zamach: 0.8, ile: 1, rozrzut: 0 },
        { nazwa: 'wachlarz', zamach: 1.0, ile: 3, rozrzut: 0.3 },
        { nazwa: 'topielce', zamach: 1.2, ile: 2, max: 4 },
        { nazwa: 'kaluze', zamach: 0.8, ile: 2 },                          // v191: trujące kałuże pod nogami
      ],
      2: [
        { nazwa: 'wachlarz', zamach: 0.85, ile: 5, rozrzut: 0.24 },
        { nazwa: 'seria', zamach: 0.7, ile: 3, co: 0.28 },               // trzy kule jedna po drugiej, każda tam, gdzie bohater stoi teraz
        { nazwa: 'topielce', zamach: 1.0, ile: 3, max: 5 },
        { nazwa: 'mgla', zamach: 0.5, ile: 0 },
        { nazwa: 'kaluze', zamach: 0.65, ile: 3 },
      ],
    },
  },
  // Boss ostatniej nocy (Patryk, 25 XI: dwie fazy, „widzimy, kim możemy się stać”). Rycerz z kartek dziennika: czekał przy ogniu.
  // W połowie życia klątwa go bierze (przemiana, wtedy nietykalny), w drugiej fazie jest szybszy i bije pazurem.
  // Każdy atak ostrzega czerwonym kręgiem na ziemi, jak kolos: cel to punkt przed nim, strefa to promień trafienia.
  rycerz: {
    nazwa: 'rycerz',
    boss: true,
    poise: true,          // audyt_v348 (Paczka 2 #2/#4): odporny na przerwanie i odrzut z Szarży
    pojedynek: true,      // v594: przed przemianą walczy jak szermierz (pojedynek.js)
    furiaProg: 0.45,      // audyt_v348 (Paczka 2 #4): faza furii poniżej 45% HP (szybsze ataki, krótsze przerwy)
    zycie: [64, 64],      // audyt_v348 (Balans Polany): ~22% mniej HP (było 82), realne okna kontry i leczenia
    szybkosc: [56, 62],
    promien: 26,
    skala: 2.0,
    zasiegAtaku: 110,
    zamach: 0.95, skok: 0.4,
    obrazenia: 25,        // audyt_v348 (Balans Polany): było 32 — nadal groźny, ale nie karze śmiertelnie jednym błędem
    odpoczynek: 1.25,
    ciezki: true,
    strefa: 80,
    garda: { coIle: 7, telegraf: 0.35, okno: 0.65, ogluszenie: 0.9, kontra: { nazwa: 'kontra', zasieg: 200, cel: 0, strefa: 75, zamach: 0.2, skok: 0.35, odpoczynek: 1.2, obrazenia: 1.0, leci: true, trafW: 0.8 } },   // v475 (arkusz Sala), v478 (Pomysły pkt 7): garda po 2–3 lekkich ciosach (bez losowania), co 7 s, telegraf 0,35 s; lekki cios = parowanie + kontra, ciężki = pęknięcie i 0,9 s ogłuszenia
    przemiana: { prog: 0.5, czas: 8.2 /* v831: film Sala, było 5.2 */, szybkosc: 1.32, odpoczynek: 0.68, zycie2: 1.25 },   // audyt_v348: 2. faza wymagająca, ale z czytelniejszymi przerwami na unik i miksturę
    // v188: uderzenie płonącym pazurem w ziemię dookoła siebie (fala ognia 360°), karze stanie za plecami i obok. Ten sam film co wbicie.
    dookola1: { nazwa: 'uderzenie', zasieg: 140, cel: 0, strefa: 135, zamach: 0.9, skok: 0.3, odpoczynek: 1.4, obrazenia: 0.9, dookola: true },   // v189: to samo w 1. fazie, mieczem w ziemię
    dookola: { nazwa: 'wbicie', zasieg: 150, cel: 0, strefa: 150, zamach: 0.85, skok: 0.45, odpoczynek: 1.5, obrazenia: 1.0, dookola: true },
    // v217 (Ati, polana 6: rycerz nie karze ładowania ciosu z dystansu): gdy bohater ładuje cios 130–280 px od niego, doskakuje z cięciem
    pchniecie: { nazwa: 'ciecie', zasieg: 280, cel: 0, strefa: 75, zamach: 0.45, skok: 0.4, odpoczynek: 1.3, obrazenia: 1.1, leci: true, trafW: 0.85 },
    ataki: {
      1: [
        { nazwa: 'ciecie', zasieg: 105, cel: 55, strefa: 85, zamach: 0.75, skok: 0.55, odpoczynek: 1.4, obrazenia: 1 },      // szerokie cięcie przed sobą
        { nazwa: 'uderzenie', zasieg: 120, cel: 80, strefa: 70, zamach: 1.1, skok: 0.3, odpoczynek: 1.6, obrazenia: 1.35 },  // miecz w ziemię
        { nazwa: 'nisko', zasieg: 130, cel: 60, strefa: 86, zamach: 0.75, skok: 0.36, odpoczynek: 1.4, obrazenia: 1.1, trafW: 0.4, nisko: true },   // v594: miecz przy biodrze, cios od dołu: odskocz
        { nazwa: 'kombo', zasieg: 110, cel: 55, strefa: 80, zamach: 0.7, skok: 0.75, odpoczynek: 1.5, obrazenia: 0.75, ciosy: [0.2, 0.8] },   // v475 (arkusz Sala): dwa cięcia pod rząd, poziome i z góry
      ],
      2: [
        { nazwa: 'pazur', zasieg: 165, cel: 110, strefa: 62, zamach: 0.5, skok: 0.45, odpoczynek: 1.0, obrazenia: 0.9 },     // długie pchnięcie pazurem
        { nazwa: 'wbicie', zasieg: 125, cel: 65, strefa: 105, zamach: 1.2, skok: 0.45, odpoczynek: 1.3, obrazenia: 1.3 },   // płonący pazur w ziemię (film Veo 4 s, 26 XI: sama łapa, miecz nieruchomy)
        { nazwa: 'miecz', zasieg: 135, cel: 70, strefa: 125, zamach: 1.5, skok: 0.45, odpoczynek: 1.6, obrazenia: 1.5 },   // ogień z łapy na ostrze, cios z góry i przyklęk (dawne wbicie; Patryk, 26 XI: „żeby z miecza uderzył”)
        { nazwa: 'seria', zasieg: 120, cel: 60, strefa: 85, zamach: 0.6, skok: 0.95, odpoczynek: 1.7, obrazenia: 0.6, ciosy: [0.15, 0.5, 0.85] },   // v475 (arkusz Sala): seria trzech ciosów mieczem i pazurem
        { nazwa: 'doskok', zasieg: 330, cel: 0, strefa: 85, zamach: 0.75, skok: 0.7, odpoczynek: 1.5, obrazenia: 1.4, leci: true, trafW: 0.85 },   // skok z daleka tam, gdzie stoi bohater; ląduje pazurem
      ],
    },
  },
};

// E0.3b: fale nocy są w plikach rozdziałów (gra/rozdzialy/): `fale` albo `noceFal` (Kurhan: osobna lista fal na każdą noc).
export const ETAPY = (ROZDZIAL.noceFal ? ROZDZIAL.noceFal[NOC_KURHANU - 1] : ROZDZIAL.fale).slice();
// v241: kolejna noc Kurhanu bez przeładowania strony (swiat.js, ustawNocKurhanu)
export function ustawEtapyKurhanu(n) { if (ROZDZIAL.noceFal) ulozEtapy(ROZDZIAL.noceFal[n - 1]); }

// v575 (Sal, 22 XII: „nie czuję w tych walkach wyzwania”, wybór na karcie): dwie trudności. Zwykła = liczby z pliku rozdziału. v611 (SKLEP_EKONOMIA §6): Średnia = dokładnie w połowie między Zwykłą a Trudną, liczona sama (SILA_TRUDNOSCI).
// Trudna: fala ma w pliku rozdziału pole `trudna` (nadpisuje liczby z `zlosc`), a Rycerz inne progi faz i gardę (niżej). Liczby zmierzone automatem: narzedzia/balans.
// Wybór stoi w menu startu i w pauzie, idzie z postacią z mapy na mapę i do zapisu (stanDoPrzeniesienia: trudnosc).
export const TRUDNOSCI = {
  zwykla: { nazwa: 'Zwykła', opis: 'Dla tych, którzy chcą poznać historię i nauczyć się walki. Po przegranej z bossem wracasz od razu do tej walki.' },
  srednia: { nazwa: 'Średnia', opis: 'W połowie drogi między Zwykłą a Trudną. Po przegranej z bossem wracasz od razu do tej walki.' },
  trudna: { nazwa: 'Trudna', opis: 'Potwory są szybsze i biją mocniej, a bossowie walczą dłużej. Bez bloku i uniku nie przeżyjesz. Przegrana cofa całą noc, tylko z bossem masz jedną powtórkę.' },
};
const RYCERZ_TRUDNOSC = {
  zwykla: { furiaProg: WROGOWIE.rycerz.furiaProg, garda: WROGOWIE.rycerz.garda, przemiana: WROGOWIE.rycerz.przemiana, ogluszPoParowaniu: null, natarcie: { krazy: [0.8, 1.7], seria: 0, druga: 0, przerwa: 0.48, zamach: 1, odwet: 0, otwarty: 1.35, krok: 30, seria2: 0.55, druga2: 0.3, przerwa2: 0.44, zamach2: 1, naMiksture: 0, dorzuca: 2, sledzi: 0.55 } },   // v728: natarcie: jak bije przed przemianą (krazy: ile sekund krąży między atakami, seria: szansa na drugi atak od razu, druga: i na trzeci, przerwa: sekundy między ciosami serii, zamach: mnożnik zapowiedzi, odwet: szansa, że po sparowaniu od razu bije znowu, otwarty: ile stoi odsłonięty po ostatniej wymianie). v738 (nagranie Sala v26: wystarczał krok w tył i Rycerz bił w puste miejsce): krok: o tyle pikseli może dopaść cofającego się w chwili ciosu; seria2, druga2, przerwa2: to samo co wyżej, ale po przemianie; zamach2: skraca tylko długie zapowiedzi drugiej fazy; naMiksture: szansa na doskok do pijącego; dorzuca: w serii po przemianie idą tylko ciosy o zapowiedzi do tylu sekund (pazur i seria), bo wolne łatwo przeczekać; sledzi: przez jaką część zapowiedzi krąg idzie za bohaterem
  trudna: { furiaProg: 0.6, garda: { ...WROGOWIE.rycerz.garda, coIle: 5 }, przemiana: { ...WROGOWIE.rycerz.przemiana, prog: 0.6, odpoczynek: 0.58 }, ogluszPoParowaniu: 0.75, natarcie: { krazy: [0.05, 0.35], seria: 0.75, druga: 0.5, przerwa: 0.2, zamach: 0.88, odwet: 0.7, otwarty: 1.0, krok: 95, seria2: 0.85, druga2: 0.6, przerwa2: 0.22, zamach2: 0.84, naMiksture: 0.8, dorzuca: 0.7, sledzi: 0.72 } },   // v727: było 0,85
    // ogluszPoParowaniu: sekundy po idealnym bloku (zwykle BOHATER.blok.ogluszParowBoss)
};
{ const R = RYCERZ_TRUDNOSC, a = R.zwykla, c = R.trudna, pol = (x, y) => (x + y) / 2;   // v611: Rycerz na Średniej
  R.srednia = { furiaProg: pol(a.furiaProg, c.furiaProg), garda: { ...a.garda, coIle: pol(a.garda.coIle, c.garda.coIle) }, przemiana: { ...a.przemiana, prog: pol(a.przemiana.prog, c.przemiana.prog), odpoczynek: pol(a.przemiana.odpoczynek, c.przemiana.odpoczynek) }, ogluszPoParowaniu: pol(BOHATER.blok.ogluszParowBoss, c.ogluszPoParowaniu), natarcie: Object.fromEntries(Object.keys(a.natarcie).map(k => [k, k === 'krazy' ? a.natarcie.krazy.map((q, i) => pol(q, c.natarcie.krazy[i])) : pol(a.natarcie[k], c.natarcie[k])])) }; }
// v805 (Sal, 28.12: „na trudnym… trudne walki muszą być, myślę o 50% cięższe”): dodatkowe mnożniki samej Trudnej, na każdej mapie. Średnia i Zwykła bez zmian
// Zmierzone automatem (narzedzia/balans, 8–12 przebiegów na falę, bohater bez końca życia): Polana +50% ran, Bagno +55%, Kurhan ok. +45%. Cios nie rośnie o 50%, bo zabijałby na dwa razy: reszta to krótsze przerwy, szybkość i życie
export const TRUDNA_MOC = ({
  polana: { zycie: 1.1, obrazenia: 1.2, szybkosc: 1.04, odpoczynek: 0.85 },
  bagno: { zycie: 1.15, obrazenia: 1.32, szybkosc: 1.06, odpoczynek: 0.75 },
  kurhan: { zycie: 1.2, obrazenia: 1.22, szybkosc: 1.08, odpoczynek: 0.72 },
})[ROZDZIAL.id] || { zycie: 1.15, obrazenia: 1.22, szybkosc: 1.06, odpoczynek: 0.78 };
const SILA_TRUDNOSCI = { zwykla: 0, srednia: 0.5, trudna: 1 };   // ile z różnicy między `zlosc` a `trudna` dostaje fala
let trudnoscTeraz = 'zwykla';
export const trudnosc = () => trudnoscTeraz;
function ulozEtapy(fale) { const s = SILA_TRUDNOSCI[trudnoscTeraz], l = fale.map(e => { if (!s || !e.trudna) return e; const z = { ...e.zlosc }; for (const k in e.trudna) z[k] = (z[k] ?? 1) + (e.trudna[k] - (z[k] ?? 1)) * s; if (trudnoscTeraz === 'srednia') Object.assign(z, e.srednia); if (trudnoscTeraz === 'trudna') for (const k in TRUDNA_MOC) z[k] = (z[k] ?? 1) * TRUDNA_MOC[k]; return { ...e, zlosc: z }; }); ETAPY.length = 0; ETAPY.push(...l); }
export function ustawTrudnosc(id) {   // działa od razu na potwory, które dopiero przyjdą
  trudnoscTeraz = TRUDNOSCI[id] ? id : 'zwykla';
  ulozEtapy(ROZDZIAL.noceFal ? ROZDZIAL.noceFal[NOC_KURHANU - 1] : ROZDZIAL.fale); Object.assign(WROGOWIE.rycerz, RYCERZ_TRUDNOSC[trudnoscTeraz]);
}

// Rozmowa z pokonaną wiedźmą (Patryk, 27 XI 17:37: „coś o klątwie zdradzi, (…) o jakimś specjalnym ataku”).
// Treść to propozycja Claude'a, do zmiany. Ostatnia kwestia daje dar.
// v505 (R2_BAGNO §7, nagrania Patryka głosem Gacrux z 16 XII): baza → pytania (każde raz, w dowolnej kolejności) → zakończenie z darem.
// v506 (R2_BAGNO §3.7, WDROZENIE §4): poszlaki, które liczy licznik OJCIEC. Polana (PO_*) dojdzie z warstwami G rozdziału 1.
export const POSZLAKI_OJCA = ['PO_STRAZ', 'PO_PIOLUN', 'PO_IMIE', 'PO_SKRAWEK', 'PO_ZAB', 'PO_KON', 'BA_KSIEGA', 'BA_BECZKI', 'BA_AMULET', 'KU_KOLYSKA'];   // v511: + Polana (R1 §3.9); v622: + kołyska (R3)
// v622 (R3 §3, WDROZENIE §5): co bohater wie o Wędrowcu. Progi: 2 (pytanie Starca), 3 (odmowa przy kamieniu), 4 („Kłamiesz od pierwszej nocy”)
export const POSZLAKI_WEDROWCA = ['PO_SZARY', 'KU_KAJET', 'KU_SLUP', 'KU_MLYN', 'KU_BRAMA', 'KU_WISIELEC', 'KU_GROB', 'KU_OPASKI', 'KU_KARTKA4', 'KU_ZWIAD'];
export const ROZMOWA_WIEDZMY = {
  baza: [
    { t: 'Dość. Dość, najemniku. Nie wyszłam cię zabić. Chciałam zobaczyć, ile w tobie jeszcze człowieka.', g: 'wiedzma-1' },
    { t: 'Ten znak na ręce to nie moja robota. Ja go tylko czuję, jak burzę w kościach. Rycerz też go nosił. Przychodził do mnie jak ty, po radę.', g: 'wi-rozmowa-2' },
    { t: 'Starsza jest od ciebie. I ode mnie. Wiele rąk ją niosło, zanim trafiła do twojej. Żadna nie odeszła z niej czysta.', g: 'wi-rozmowa-3' },
    { t: 'Za każdym razem, kiedy sięgasz po nią w walce, trochę ją karmisz. Pamiętaj o tym, kiedy ręka będzie cię świerzbić do miecza.', g: 'wi-rozmowa-4' },
  ],
  pytania: [
    { id: 'p1', pyt: 'Da się to zdjąć?', odp: [{ t: 'Nie. Uśpić, na chwilę. To, co się budzi potem, bierze więcej, niż się uśpiło.', g: 'wi-p1' }] },
    { id: 'p2', pyt: 'Kim był Rycerz?', odp: [{ t: 'Kimś, kto płacił z góry. Za zioła i za milczenie.', g: 'wi-p2' }] },
    // v506: pytania zależne od poszlak (gdy: flagi / jednaZ / bez / ojciec); warianty: inna odpowiedź przy warunku; dopisz: dalszy ciąg przy warunku
    { id: 'p3', gdy: { jednaZ: ['BA_AMULET', 'PO_ZAB', 'PO_KON'] }, pyt: 'Ten amulet. Twoja robota?', odp: [
      { t: 'Moja. Odlewałam go raz, na zamówienie. Na miarę kogoś bardzo małego. Zapłacono mi, żebym zapomniała, komu.', g: 'wi-p3a' },
      { b: 'Rycerz miał dziecko?', t: 'Pytasz, jakbym miała odpowiedzieć.', g: 'wi-p3b' }],
      dopisz: [{ gdy: { flagi: ['PO_KON'] }, odp: [{ t: 'Skąd to masz?', g: 'wi-p3c' }, { b: 'Z chaty.', t: 'Zostaw to przy sobie. Jest cięższe, niż wygląda.', g: 'wi-p3d' }] }] },
    { id: 'p4', gdy: { flagi: ['BA_BECZKI'] }, pyt: 'Na beczkach jego herb. Po co tu wracał?', odp: [{ t: 'Po piołun. Co jesień, dwadzieścia lat. Żaden człowiek nie pali tyle dla siebie.', g: 'wi-p4' }] },
    { id: 'p5', gdy: { flagi: ['BA_KSIEGA'] }, pyt: 'W księdze są imiona. Piąte rozmyte.', odp: [{ t: 'Nie ruszaj tego, czego nie rozumiesz. Ale piąty różnił się od reszty. Oddał, zamiast umrzeć. Za to płaci się inaczej.', g: 'wi-p5' }],
      warianty: [{ gdy: { flagi: ['BA_STRONA'] }, odp: [{ t: 'Wyrwałeś stronę z mojej księgi. Tego pytania już nie dostaniesz.', g: 'wi-p5b' }] }] },
    { id: 'p6', gdy: { flagi: ['BA_LODZ'] }, pyt: 'Zatopiłaś łódź.', odp: [{ t: 'Każdy idzie przeze mnie. Takie moje prawo. Inaczej nie wiem, kto idzie na północ.', g: 'wi-p6' }] },
    { id: 'p7', pyt: 'Co mnie czeka w kurhanie?', odp: [{ t: 'Umarli. To najmniejsza z twoich trosk.', g: 'wi-p7a' }],
      warianty: [{ gdy: { ojciec: 4 }, odp: [{ t: 'Ktoś ci tam poda rękę. Zanim ją weźmiesz, spójrz, czy je. I czy umarli go ruszają.', g: 'wi-p7b' },
        { b: 'Czemu mi to mówisz?', t: 'Bo ostatniemu, któremu nie powiedziałam, wyszło gorzej.', g: 'wi-p7c', mysl: '„Czy je.” Zapamiętam.' }] }] },
    { id: 'p8', gdy: { flagi: ['BA_STARZEC'] }, pyt: 'Starzec na kładce. Twój?', odp: [{ t: 'Mój. Roznosi, co sprzedaję, i niesie, co usłyszy. Nie pytaj go o mnie. To on pyta o ciebie.', g: 'wi-p8' }] },
  ],
  koniec: [
    { t: 'Za bagnem stoi stary kurhan. Tam to się zaczęło. Rycerz doszedł tylko do progu i zawrócił. Ty może pójdziesz dalej.', g: 'wi-rozmowa-5' },
    { t: 'Weź to, zanim zmienię zdanie. Bagno słucha tych, którzy je przeżyli.', g: 'wiedzma-5' },
    { t: 'Woda pamięta, kto ją przeżył. Nie wołaj jej na próżno. Każdy wir, który wyciągniesz z bagna, ktoś kiedyś zapłacił.', g: 'wi-bagno-wir', dar: true },
  ],
};
export const DARY = {
  wir: { nazwa: 'Wir z bagna', opis: 'Klawisz 1: wbijasz miecz w ziemię, wir z bagna wciąga potwory i wybucha.', zasieg: 1.9 },
  doskok: { nazwa: 'Doskok wędrowca', opis: 'Dar po wędrowcu: skok do najbliższego wroga i obrót z mieczem (księga, klawisze 1–3).' },
};
// v252 (Patryk, 3 XII 0:37: „osobny atak pod klawiszem 1 (…) wbija miecz w ziemię, wir z bagna wciąga potwory i wybucha”).
// Sekundy: wbija miecz, wir wciąga, wybuch, wyrywa ostrze. Odnowa w sekundach, nie zużywa paska klątwy.
export const WIR = { wbija: 0.28, wciaga: 0.72, wybuch: 0.14, wstaje: 0.28, trwa: 1.3,   /* v731 (Sal: „powinien od razu znikać”): było 4,2; po wybuchu gaśnie w pół sekundy i już nie ściąga */
  odnowa: 22, zasieg: 340, zasiegWybuchu: 150, obrazenia: 4,   // audyt_v348: 8-klatkowy cios pięścią w ziemię (impakt na klatce 4 = 0.28 s) + aktywny wir bagienny (4.2 s)
  odrzut: 560, ogluszenie: 1.6 };

export const NOC = {
  ostrzezenie: 5,          // tyle sekund przed falą słychać róg i bohater mówi, co idzie (27 XI)
  przerwa: 9,              // sekundy ciszy przed etapem, gdy widać myśl bohatera (do 24 XI 18:06 było 4; Patryk: „lekko mieć więcej czasu”)
  mroczek: 0.8,            // jak ciemna jest noc (0 to dzień)
  // v700 (Sal 24 XII: „nie może być to tak etapowo, jak się zaczyna fala?”): o zmroku ciemnieje tylko do `zmrok`, a do pełnej nocy dochodzi z falami, przy trzeciej
  zmrok: 0.46, pelnaOdFali: 3, zachod: 9, tempo: 0.004, szarowka: 0.14,   // zachod: s zapadania zmroku; tempo: o ile ciemnieje na sekundę w fali; szarowka: o ile szarzeje za dnia po obejrzeniu wszystkich miejsc
  swit: 8,                 // jak długo wstaje świt po ostatnim etapie
  switBoss: 23,            // świt po rycerzu: wschód słońca, klątwa schodzi z polany, trzy myśli bohatera
  powrot: 1.8,             // ile trwa powrót przy ognisku po upadku (27 XI 19:33: było 2,6; Przemek: „patrzenie się, jak twoja postać umiera”)
};

// ---------- Cele nocy (propozycje Claude'a, Patryk 24 XI 18:41: „każdy pomysł … można je spróbować dodać”) ----------
// Totemy: można je rozbić mieczem albo klątwą. Rozbity totem ucisza swoją stronę: potwory z niej już nie przychodzą
// (do końca nocy). Południe ma dwa totemy, więc cichnie dopiero po obu.
export const TOTEM = { zycie: 24, zaKlatwe: 6 };

// Łup: z potwora czasem wypada mikstura (z kolosa zawsze). Mikstura leczy od razu; Q albo przycisk na telefonie.
// Grosze z potworów (27 XI, Patryk: „przy pierwszej i drugiej fali nie masz kasy”): wpadają od razu do sakiewki.
// 27 XI 13:06 (Patryk: „trochę mniej tego złota”): było ghul 2, bestia 3, wiedźma 4, kolos 8.
// zaFale: monety za odpartą falę (27 XI 17:28, Patryk: „przy polanie zwiększyć te monety, bo ciężko przy 3 fali”).
// Tylko po pierwszej i drugiej fali, żeby przed rycerzem nie było znów stać na wszystko (Patryk, 27 XI rano).
export const GROSZE = { ghul: 2, topielec: 2, bestia: 3, wiedzma: 4, kolos: 9, rycerz: 36, czarownica: 45, upior: 3, pelzacz: 3, utopiec: 4, umarlak: 2, posag: 7, szermierz: 5, wedrowiec: 50,
  // v830 (Sal, 29.12: „trzeba ten system dobrze przemyśleć, bo to później w dalszej grze będzie ważne”): ok. połowa zarobku to pewna zapłata za odpartą falę. Rośnie z falą i z mapą tak jak ceny,
  // więc wszędzie jedna, dwie fale starczają na jedną większą rzecz. Potwory dorzucają resztę.
  zaFale: ROZDZIAL.id === 'bagno' ? [20, 30, 40, 0] : ROZDZIAL.id === 'kurhan' ? [[26, 34], [28, 36, 44], [26, 32, 38, 46], [28, 34, 40, 48, 0]][NOC_KURHANU - 1] : [14, 22, 30, 0],
  // v823 (Sal 29 XII: „wydaje mi się za dużo teraz golda coś”): odkąd fale urosły (v669 i dalej), noc płaciła o 26–56% więcej niż przy ustalonych cenach. Zwykły potwór płaci więc tyle razy mniej
  // (ułamek to szansa na monetę), a cała noc daje znów mniej więcej tyle co przed powiększeniem fal. Bossowie, nagrody za falę i ceny łupu bez zmian.
  razy: { polana: 0.45, bagno: 0.6, kurhan: 0.5 } };   // audyt_v348 (korekta ekonomii): przycięte złoto o ~35–40%, nagroda z bossa nadal konkretna bez fontanny monet
// Bagno (27 XI 20:54): zioła na wyspach i pochodnie na palach (docs/bagno.md, punkt 8).
// ZIOLA: ile wyrasta przed każdą falą, najwięcej naraz na ziemi, ile wiązek na miksturę w kotle.
// LATARNIA: zasięg światła, ile sekund płonie w walce i w ciszy, w jakiej odległości od płonącej topielce nie wychodzą z wody.
export const ZIOLA = { naFale: 4, max: 7, naMiksture: 3 };
export const LATARNIA = { zasieg: 300, plonieWalka: 140, plonieCisza: 420, bezTopielcow: 340 };
export const LUP = { picie: 0.8, piciePowoli: 0.4, szansaGhul: 0.10, szansaKolos: 0.60, leczy: 40, udzial: 0.35, leczyPas: 50, udzialPas: 0.45, /* v893 (Sal 1 I, ekonomia 3.1): 35% największego życia, nie mniej niż 40; z pasem 3: 45%, nie mniej niż 50 */ max: 4, start: 2, zasiegPodniesienia: 38, znika: 35, naZiemiMax: 3 };   // audyt_v348 (korekta ekonomii): wyważony drop mikstur (10% zwykły, 60% kolos) + 1 gwarantowana z bossa. v789 (Sal): nosisz 5 (z pasem 6 i 7), zaczynasz z 2. v796 (Sal: „niech będzie 5, a nie 6”): 4, z pasem 5

// Ognisko gaśnie: pełne starcza na czas sekund, światło kurczy się do minimum. Drewno bierze się ze stosu pod ścianą
// chaty (E) i dorzuca przy ognisku (E). Jedno polano dokłada polano.
export const OGIEN = { czas: 140, minimum: 0.15, polano: 0.55, przygasa: 0.3 };
// v219 (Patryk z Ati, 2 XII: zamiast leczenia z v218 „ogień ich trochę osłabia, więc trzymają się z dala”, ale bez kampienia).
// Krąg blasku: promień od min (ogień przygasły) do max (pełny). Słabe potwory (slabe) w kręgu są wolniejsze i biją lżej o slabsze × siła ognia.
// Na skraju się wahają i krążą, aż zbierze się ich gromada albo minie waha s; wtedy wpadają razem i przez odwaga s nie zważają na ogień.
// Wiedźmy, wilki, kolos i rycerz się nie boją. Walka w kręgu zjada paliwo: cios potwora (cios), ciało (cialo), ciężkie uderzenie (ciezki).
export const OSLONA_OGNIA = { min: 120, max: 225, slabsze: 0.35, odpoczynek: 0.4, parzy: 0.5,   // v221 (Patryk: „nie pomogło mi w walce”): było slabsze 0.22, min 110, max 215; doszło dłuższe zbieranie się po ataku i odskok przy wejściu w blask
  gromada: 3, waha: 2.6, odwaga: 8, cios: 0.025, cialo: 0.035, ciezki: 0.15,
  slabe: ['ghul', 'topielec', 'utopiec', 'pelzacz', 'umarlak'] };

// v240: wędrowiec jako towarzysz (noce Kurhanu 1–3 i początek 4.). Siedzi przy ognisku, w walce biegnie do najbliższego potwora
// koło bohatera i tnie szablą (zamach, cięcie, chwila oddechu). Potwory go nie biorą na cel. Rani słabo, żeby walka była dalej twoja.
export const SIAD_WEDR = { 1: [-100, -26], 4: [-95, -14], reszta: [-78, -12] };   // v706: gdzie siedzi względem ogniska. Obóz 1 i 4: na kłodzie i ławie z mapy, pozostałe: na własnej, stałej kłodzie (rysowanie.js klodyObozow)
export const WEDROWIEC = { szybkosc: 150, zasieg: 80, zamach: 0.45, ciecie: 0.35, odpoczynek: 1.15, obrazenia: 3,   // v252: odpoczynek był 0,8 (Ati i Patryk: noce za lekkie przez wędrowca)
  szuka: 430, przyBohaterze: 130, siedzi: { get dx() { return (SIAD_WEDR[NOC_KURHANU] || SIAD_WEDR.reszta)[0]; }, get dy() { return (SIAD_WEDR[NOC_KURHANU] || SIAD_WEDR.reszta)[1]; } },
  // v250 (Patryk, 3 XII: „jego też muszą atakować i musi się bronić”): towarzysz z życiem. Część potworów idzie na niego (naNiego) i ci, których rani.
  // Paruje (szansa paruje) i odskakuje (odskok); reszta ciosów rani go (przyjmuje: część obrażeń). Przy zerze przyklęka na kleczy s, potem wstaje z połową życia.
  zycie: 70, promien: 16, naNiego: 0.3, paruje: 0.4, odskok: 0.2, przyjmuje: 0.45, kleczy: 9, leczy: 5,
  // co mówi o zmierzchu, kiedy podejdziesz (tylko pierwszej nocy). v628: reszta jest w rozmowach przy ogniu, rozdzialy/kurhan.js, rozmowyWedrowca
  kwestie: ['Dobrze, że jesteś. Sam bym ich nie odpędził. Siadaj, ogień starczy dla dwóch.'] };

// Ulepszenia (Dary Nocy): wybór jednej z kart. Działają do końca nocy (nowa noc = nowa gra, także w Kurhanie).
// E0.6a (do poprawy #34): jedna reguła we wszystkich rozdziałach zamiast „Polana po bossie, reszta po każdej fali”.
//   przedFinalem: jeden dar na noc, po przedostatniej fali (przed finałem), i nigdy po 1. fali (noc z 2 falami nie ma daru).
//   poBossie: tylko po pokonaniu bossa (jak Polana do v542). odDrugiej: po każdej fali od 2., poza ostatnią.
export const DARY_NOCY = { regula: 'przedFinalem', odFali: 2 };
export const ULEPSZENIA = [
  // v196 (krok 6, „zwykłe, ale mocniejsze”): było 7 / 8 / 18 / 20 / 30 / 12%
  { id: 'zasieg', nazwa: 'Dłuższe ostrze', opis: 'Miecz sięga o 10% dalej.' },
  { id: 'szybkosc', nazwa: 'Szybsza ręka', opis: 'Zamach i powrót miecza są o 12% krótsze.' },
  { id: 'garda', nazwa: 'Twarda garda', opis: 'Blok zużywa o 25% mniej sił.' },
  { id: 'oddech', nazwa: 'Drugi oddech', opis: 'Siły wracają o 30% szybciej.' },
  { id: 'klatwa', nazwa: 'Głodna klątwa', opis: 'Pasek klątwy napełnia się o 40% szybciej.' },
  { id: 'mikstura', nazwa: 'Zapas na noc', opis: 'Jedna mikstura więcej i 30 życia teraz.' },
  { id: 'cialo', nazwa: 'Twarda skóra', opis: 'Rany od potworów są o 15% lżejsze.' },
  // mechaniki od Antigravity (1 XII)
  { id: 'kontra', nazwa: 'Krwawa kontra', opis: 'Udane parowanie leczy 6 życia i ładuje klątwę o 10%.' },
  { id: 'doskok', nazwa: 'Ciężki doskok', opis: 'Cios zaraz po uniku rani o 50% mocniej i odrzuca dalej.' },
  { id: 'zar', nazwa: 'Żar ogniska', opis: 'Przy ognisku cięcia są o 25% mocniejsze i siły wracają szybciej. Pilnuj ognia.' },
  { id: 'glod', nazwa: 'Głód klątwy', opis: 'Uderzenie klątwą leczy 4 życia za każdego trafionego potwora.' },
  { id: 'dobicie', nazwa: 'Dobicie', opis: 'Zwykły potwór poniżej ćwierci życia pada od jednego cięcia. Boss bierze wtedy o 25% więcej.' },
];

// E0.3c: kartki dziennika rycerza są w plikach rozdziałów (gra/rozdzialy/: `kartki`). Na mapie leżą kartki bieżącego rozdziału,
// a rozdział bez własnych (`kartkiNaMapie`) bierze je z innego, jak dotąd Kurhan i Krypta z Polany.
export const KARTKI = SPIS_ROZDZIALOW[ROZDZIAL.kartkiNaMapie || ROZDZIAL.id].kartki;
export const KARTKI_ROZDZIALOW = Object.fromEntries(Object.values(SPIS_ROZDZIALOW).filter(r => r.kartki).map(r => [r.id, r.kartki]));   // v295 (plan 2.6): strony dziennika w księdze
export const KARTKA = { zasieg: 42 };

// Klątwa ma cenę (25 XI): każde jej użycie przybliża bohatera do przemiany. Widać to po żarze na nim,
// a o świcie decyduje o zakończeniu (przemiana od progu w górę: żar już nie gaśnie).
export const PRZEMIANA = { zaKlatwe: 0.10, prog: 0.5 };   // v577 (Sal, 22 XII, karta balansu: lżejsza Skaza): było 0,15

// Wstęp (Patryk, 26 XI 12:06: „wstęp taki nijaki”, „lepiej tę mechanikę odkrywania zrobić”).
// Prolog: kilka zdań na czarnym tle, potem bohater przychodzi drogą o zmierzchu. Noc zapada dopiero,
// gdy obejrzy polanę i chatę (E przy błysku) i przeczyta pierwszą kartkę.
export const WSTEP = {
  prolog: [
    'Od trzech tygodni prawa ręka nie jest moja. Czernieje od palców w górę i pali, kiedy nie walczę.',
    'Najemnik bez ręki to trup. Szukałem kapłanów, zielarzy, nawet wiedźmy z bagien.',
    'We wsi pod lasem karczmarka powiedziała mi o chacie na polanie we mgle. Kto przetrwa tam noc, wychodzi czysty. Spytałem, od kogo to wie. Odwróciła wzrok.',   // v511 (R1 §2)
    'Nikt nie chciał mnie zaprowadzić. Doszedłem sam, o zmierzchu.',
  ],
  zmierzch: 0.2,          // jak ciemno przy przyjściu (noc to NOC.mroczek); v517 (spec. Atiego K1.6): jaśniej, było 0,3, żeby zmierzch wyraźnie odcinał się od nocy
  zasieg: 70,             // jak blisko podejść, żeby obejrzeć
  przyjscie: 'Polana. Chata, ognisko i nikogo. Rozejrzę się, zanim zajdzie słońce.',
  przyjscieKurhan: 'Rozbita karawana i ciepłe jeszcze ognisko. Droga idzie na północ, do kopca. Ale wokół jest więcej, niż widać z drogi.',
  przyjscieKurhanNoce: [null, null, 'Ruiny. Rozbiję obóz między murami, zanim zajdzie słońce.', 'Grobowiec. Nie tu chciałem spać, ale nie ma gdzie indziej.', 'Kamień ze znakiem, a za nim kopiec. Dalej nie ma już drogi.'],   // v231
  nocKurhan: ['Słońce zaszło. Pod plandeką coś skrzypi. Trzymaj się ognia.', 'Ciemno. Mury rzucają cienie, które się ruszają.', 'Noc. Drzwi grobowca stoją szerzej niż za dnia.', 'Ostatnia noc. Kamień świeci, kopiec czeka.'],   // v231   // v222, propozycja Claude'a
  noc: 'Słońce zaszło. Z lasu coś patrzy. Trzymaj się ognia.',
  // bagno (27 XI): drugi rozdział, ten sam bohater dzień po polanie
  prologBagno: [
    'Rycerz leżał w trawie, a ja trzymałem jego amulet. Trzciny i półksiężyc.',
    'Ręka przestała palić na jeden dzień. Potem znowu zaczęła.',
    'Szedłem cały dzień, aż las zrobił się martwy, a droga zamieniła się w groblę.',
    'Wiedźma z bagien. Rycerz pisał, że ona wie, co dalej.',
  ],
  // v243 (Patryk, 3 XII 0:17): Kurhan ma własny prolog (tło grafika/prolog-kurhan.webp, głos dzwiek/glos/kurhan-prolog-N.mp3)
  prologKrypta: [   // Rozdział 4 (5 XII): propozycja Claude'a, do zmiany przez Patryka; głosy krypta-prolog-N, gdy będą nagrane
    'Płyta zjechała w ziemię, a pod nią schody. Stare, wydeptane, jakby ktoś chodził tędy co noc.',
    'Na każdym stopniu zastygły wosk. Ktoś palił tu świece latami.',
    'Znak na ręce przestał palić. Teraz ciąży. Jakby wracał do domu.',
  ],
  prologKurhan: [
    'Wiedźma mówiła, że klątwa jest starsza ode mnie i że zaczęło się w kurhanie. Że wiele rąk ją niosło, zanim trafiła do mojej.',   // v505 (R2 §2): nowe nagranie kurhan-prolog-1
    'Za bagnem droga szła na północ przez martwe wsie. Nikt nie chciał mówić o kopcu.',
    'Ręka paliła tym mocniej, im dalej szedłem. Jakby wiedziała, dokąd idę.',
    'Trzeciego dnia, o zmierzchu, zobaczyłem dym nad drogą. Rozbita karawana, a przy niej ogień.',
  ],
  przyjscieBagno: 'Bagno. Chata na palach, kocioł jeszcze ciepły. Wiedźmy nie ma. Rozejrzę się, zanim zrobi się ciemno.',
  nocBagno: 'Ciemno. Woda się rusza, choć nie ma wiatru. Nie schodź z wysp.',
  // Patryk, 26 XI 12:28: „nie takie zbyt proste … jak cię samo prowadzi, to żadna frajda”: rzadko i zagadką, bez wskazywania palcem.
  pierwszaPodpowiedz: 35, kolejnaPodpowiedz: 45,   // sekundy bez odkrycia
  wskazowki: {
    ognisko: 'Ogień płonie, a nikogo przy nim. Kto go pilnował?',
    totem: 'Na skraju polany coś stoi. To nie jest drzewo.',
    stos: 'Ktoś tu rąbał drewno. Dużo drewna.',
    belka: 'Drzwi tej chaty widziały wielu gości. Każdy coś zostawił.',
    palenisko: 'Z komina nie dymi, a w izbie czuć dym.',
    poslanie: 'Gdzie spał ten, kto tu mieszkał?',
  },

};

// Plecak (26 XI): rzeczy z potworów i łup z rycerza. Rzeczy zostają między grami (w tej przeglądarce),
// później pójdą do kupca albo na ulepszenia. kolor: zastępcza ikona, dopóki nie ma grafik z Gemini (grafika/przedmioty/).
export const PRZEDMIOTY = {
  pazur: { nazwa: 'Pazur ghula', opis: 'Czarny, zakrzywiony, wyrwany z korzeniem. Handlarz da za niego parę monet.', kolor: '#3a3430', z: 'ghul', szansa: 0.18, cena: 3, zam: 'pazury ghuli' },
  // v790 (ekonomia, krok 2, Sal 27 XII): rzeczy tylko na sprzedaż (naHandel). zam: jak Starzec nazywa je w zamówieniu
  siersc: { nazwa: 'Czarna sierść', opis: 'Kępa wyrwana razem ze skórą. Sztywna jak drut.', kolor: '#2a2628', z: 'bestia', szansa: 0.35, cena: 4, naHandel: true, zam: 'czarną sierść' },
  plyta: { nazwa: 'Płyta z grzbietu', opis: 'Kawał pancerza Pełzacza. Twardy jak kora.', kolor: '#8a8a6a', z: 'pelzacz', szansa: 0.3, cena: 5, naHandel: true, zam: 'płyty z grzbietu Pełzacza' },
  sprzaczka: { nazwa: 'Zardzewiała sprzączka', opis: 'Od czyjegoś pasa. Długo leżała w wodzie.', kolor: '#a0643c', z: 'topielec', szansa: 0.15, cena: 3, naHandel: true, zam: 'zardzewiałe sprzączki' },
  'sakiewka-topielca': { nazwa: 'Sakiewka topielca', opis: 'Mokra i ciężka. Sznurek wciąż zaciśnięty.', kolor: '#3a5a48', z: 'utopiec', szansa: 0.4, cena: 9, naHandel: true },   // Utopców jest mało, więc nie trafia do zamówienia (trzech by nie zebrał)
  kiel: { nazwa: 'Kieł kolosa', opis: 'Pożółkły i pęknięty. Waży tyle, co sztylet.', kolor: '#c9b98a', z: 'kolos', szansa: 1, cena: 8, trofeum: true },
  krew: { nazwa: 'Krew wiedźmy', opis: 'Mętna, fioletowa, ciepła mimo chłodu. Fiolka lekko świeci.', kolor: '#7a3cc0', z: 'wiedzma', szansa: 0.5, cena: 6, trofeum: true },
  // v281 (plan 1.5, Patryk: „założoną przyłbicę da się sprzedać i zostaje na głowie”): z rycerza spadają dwie rzeczy: przyłbica do noszenia
  // (EKWIPUNEK) i ten okruch. Okruch nazywa się inaczej i nie idzie na sprzedaż: to składnik dla kowala i stołu.
  helm: { trofeum: true, nazwa: 'Rogi z przyłbicy rycerza', opis: 'Odłamane od przyłbicy, którą zdjąłeś z rycerza. W pęknięciach jeszcze tli się żar.', kolor: '#8a2a18', z: 'rycerz', szansa: 1, skladnik: 'Kowal hartuje w ich żarze ostrze, a stół w izbie robi z nich wyściółkę (mikstura więcej na noc).' },
  piolun: { nazwa: 'Czarny piołun', opis: 'Srebrne, gorzkie łodygi. Wypalony w żarze ogniska ucisza klątwę: usiądź przy ogniu i wciśnij E.', kolor: '#8a8098' },   // v311: rytuał piołunu
  masc: { nazwa: 'Maść z żywicy', opis: 'Leczy 25 życia. Tylko w ciszy między falami, najwyżej dwa razy na noc.', kolor: '#c98a3a' },   // v600
  ziele: { nazwa: 'Ziele z bagna', opis: 'Gorzkie, pachnie mułem i miodem. Trzy wiązki w kotle wiedźmy dają miksturę.', kolor: '#6a8a3a', z: 'topielec', szansa: 0.3, cena: 3 },   // rośnie też w włosach topielców   // 27 XI: rośnie na wyspach bagna, nie wypada z potworów
  dzwonek: { nazwa: 'Dzwonek na sznurku', opis: 'Dzwoni po tej stronie, z której idzie następna grupa, dwie sekundy wcześniej.', kolor: '#c9a24a', wazny: true },   // v603 (SKLEP_EKONOMIA §4)
  'latarnia-ogien': { nazwa: 'Latarnia z błędnym ogniem', opis: 'Potwory pod wodą widać, zanim wyjdą na brzeg.', kolor: '#8fe0a8', wazny: true },   // v605
  'pekniety-talizman': { nazwa: 'Pęknięty talizman', opis: 'Raz ratuje przed śmiertelnym ciosem: zostajesz z 1 życia, a on rozpada się w proch.', kolor: '#c9b8ff', wazny: true },   // v608 (SKLEP_EKONOMIA §4)
  sidla: { nazwa: 'Sidła', opis: 'Pierwszy potwór, który w nie wejdzie, stoi 2 sekundy i krwawi. Trafiony w nich umiejętnością krwawi dwa razy mocniej. Bossa tylko spowalniają.', kolor: '#8a8f96' },   // v604
  kon: { nazwa: 'Drewniany koń', opis: 'Obgryziony po uszach, wygładzony od trzymania. Leżał pod słomą przy posłaniu w chacie.', kolor: '#9a7a52', wazny: true },   // v511 (R1 §3.8): przedmiot fabularny, bez statystyk
  amulet: { nazwa: 'Amulet rycerza', opis: 'Mały. Na wytartym sznurku, który ledwo trzymał. Półksiężyc i trzcina. Taki amulet nosi się na dziecięcej szyi, nie pod zbroją dorosłego.', kolor: '#b8b8c8', z: 'rycerz', szansa: 1, wazny: true },
  // v499 (paczka 3, E0.7, Sal 18 XII: „bossowie i elity”): trofeum: true = łup z bossa lub elity (kieł kolosa, krew wiedźmy, odłamek runy,
  // rogi z przyłbicy). Nie idzie na sprzedaż (kłódka w Sklepie), to klucz do Kowala i Stołu. Reszta to części: sprzedawalne.
  // v254: trofea Kurhanu (ikony z arkusza ikonki-kurhan od Atiego): starzec je skupuje
  kosc: { nazwa: 'Kość umarlaka', opis: 'Sucha, poznaczona zębami. Czymś ją ogryzano, zanim wstała.', kolor: '#d8d0b8', z: 'umarlak', szansa: 0.06, cena: 3, zam: 'kości umarlaków' },
  mgla: { nazwa: 'Mgła upiora', opis: 'Zamknięta w fiolce. Kłębi się, choć nikt nią nie potrząsa. Zimna jak lód.', kolor: '#a8c0d8', z: 'upior', szansa: 0.3, cena: 6, zam: 'mgłę upiorów' },
  runa: { nazwa: 'Odłamek runy', opis: 'Kawałek kamienia z posągu, z resztką świecącego znaku. Ręka mrowi, kiedy go trzymasz.', kolor: '#8a7aa8', z: 'posag', szansa: 1, cena: 10, trofeum: true },
  medalion: { nazwa: 'Medalion karawany', opis: 'Złote koło na czerwonym, pęknięte. Znak kupców z południa, którzy już nie wrócą.', kolor: '#c8a040', z: 'szermierz', szansa: 0.6, cena: 8, zam: 'medaliony karawany' },
  // v260: skarby ze schowanych skrzyń (po jednym w każdej, ikony z arkusza ikonek Atiego): starzec je skupuje
  tabliczka: { nazwa: 'Czarna tabliczka', opis: 'Kamień z wyrytą ośmioramienną gwiazdą. Schowana za kościołem, jakby ksiądz bał się jej trzymać w środku.', kolor: '#8a8a90', cena: 15 },
  rekojesc: { nazwa: 'Rękojeść rycerskiego miecza', opis: 'Klinga dawno odpadła. Skórzany owijacz wytarty dłonią, która ściskała go do końca.', kolor: '#8a3a30', skladnik: 'Kowal u starca przekuje ją w Miecz rycerza. Jedyna taka, nie sprzedawaj.' },   // v281 (plan 1.5)
  naszyjnik: { nazwa: 'Naszyjnik z kłem', opis: 'Kieł wilka na rzemieniu. Górnicy nosili takie, żeby ziemia ich nie zasypała. Temu nie pomógł.', kolor: '#d8ccb0', cena: 10 },
  sygnet: { nazwa: 'Sygnet kupiecki', opis: 'Złoty, z wielbłądem na czerwonym laku. Ten sam znak co na medalionach karawany.', kolor: '#c8a040', cena: 18 },
};

// Stół w izbie (26 XI, Patryk: „teraz je wykorzystać”): między falami przerabiasz rzeczy z plecaka na trwałe ulepszenia.
// Zostają między grami (w tej przeglądarce). koszt rośnie z każdym poziomem (koszt × poziom). Amulet rycerza się nie zużywa.
// 27 XI (Patryk: „tak”): stołu nie ma już na polanie, bo z łupu korzysta handlarz. Przerabianie wróci na bagnie jako kocioł wiedźmy.
export const STOL_NA_POLANIE = false;
// v501 (paczka 3, E0.8, Sal 18 XII, karta: „przy ognisku w obozie”): Stół polowy przy pniu z siekierą obok ogniska, poza walką.
// Handel ze Skazą: świadomie bierzesz +10% długiej Skazy za mocny wywar do świtu (jeden naraz). v658 (karta, Sal 23 XII): było +4%, a samo ognisko zbija 5% na noc, więc wywar był za darmo.
export const STOL_OBOZ = { r: 70 };
// v602 (SKLEP_EKONOMIA §2B, Sal 22 XII): przed zmrokiem zdążysz zrobić dwie rzeczy na noc. swieca: Skaza rośnie razy tyle; opal: poniżej tej siły ognisko do świtu nie spadnie
export const PRZED_ZMROKIEM = { ile: 2, swieca: 0.6, opal: 0.6, nazwy: { opal: 'opał', swieca: 'świeca', olej: 'olej', wywar: 'wywar', sidla: 'sidła' } };
export const WYWARY_SKAZY = [
  { id: 'wywar-oddech', nazwa: 'Wywar z czarnego bzu', skaza: 0.10, oddech: 1.4, opis: 'Do świtu siły wracają o 40% szybciej: więcej uników i bloków.' },
  { id: 'wywar-parowanie', nazwa: 'Wywar z wilczego łyka', skaza: 0.10, kontra: 1.3, opis: 'Do świtu kontra po idealnym bloku rani o 30% mocniej.' },
];
export const STOL = [
  // v509 (paczka 3 cz. 2, Sal 18 XII): kowal: true = robi to Kowal (obóz Karawany w Kurhanie), nie Stół. cena: monety.
  { id: 'klinga', nazwa: 'Klinga szlifowana pazurami', opis: 'Cięcie i powrót miecza o 7% szybsze.', koszt: { pazur: 4 }, max: 3, kowal: true },
  { id: 'talizman', nazwa: 'Talizman z kła', opis: 'Rany od potworów o 10% lżejsze.', koszt: { kiel: 1 }, max: 3, kowal: true },
  { id: 'wywar', nazwa: 'Wywar z krwi wiedźmy', opis: 'Pasek klątwy napełnia się o 25% szybciej.', koszt: { krew: 1 }, max: 3 },
  { id: 'helm', nazwa: 'Wyściółka z przyłbicy', opis: 'Zaczynasz noc z jedną miksturą więcej.', koszt: { helm: 1, kiel: 1 }, max: 2 },
  // v509: przełomy u Kowala za trofea bossów (ETAP0, Kowal i Stół 13 XII): odczuwalna zmiana w walce, po jednym za trofeum. Liczby robocze.
  { id: 'przelom-kiel', nazwa: 'Przełom: wyważenie na kle', opis: 'Mocny cios ładuje się o 25% szybciej.', koszt: { kiel: 1 }, cena: 30, max: 1, kowal: true, przelom: true },
  { id: 'przelom-helm', wycofany: true, nazwa: 'Przełom: grot z rogów przyłbicy', opis: 'Mocny cios łamie gardę na dłużej: wróg stoi ogłuszony o połowę dłużej.', koszt: { helm: 1 }, cena: 30, max: 1, kowal: true, przelom: true },
  { id: 'przelom-runa', nazwa: 'Przełom: runa w jelcu', opis: 'Blok zabiera o 30% mniej sił.', koszt: { runa: 1 }, cena: 30, max: 1, kowal: true, przelom: true },
  { id: 'przelom-krew', wycofany: true, nazwa: 'Przełom: ostrze hartowane krwią wiedźmy', opis: 'Okno parowania o 30% szersze.', koszt: { krew: 1 }, cena: 30, max: 1, kowal: true, przelom: true },
];
// v606 (SKLEP_EKONOMIA §5): styl miecza, jeden z dwóch na zawsze, od Bagna przy kowadle. Zastąpił przełomy z rogów przyłbicy i z krwi wiedźmy (wycofany: kto je ma, zachowuje)
export const STYL_MIECZA = { cena: 60, trofea: ['krew', 'helm'], zabki: { ile: 6, czas: 4, boss: 0.5 }, jelec: { blok: 1.5, garda: 1.5, otwarcie: 1.35 }, opcje: [
  { id: 'styl-zabki', nazwa: 'Ząbkowane ostrze', opis: 'Ciężkie ciosy puszczają krew: 6 życia w 4 sekundy, bossom połowę.' },
  { id: 'styl-jelec', nazwa: 'Ciężki jelec', opis: 'Idealny blok ogłusza o połowę dłużej, a ciężki cios od razu rozbija gardę.' }] };
// v607 (SKLEP_EKONOMIA §5): srebrna okuwka u Kowala, od trzeciej nocy na Kurhanie. Każde wtopienie: +cios dla potworów z grobów i dla Wędrowca (posągi są z kamienia, więc nie)
export const OKUWKA = { ceny: [40, 60, 90, 130], cios: 0.04, odNocy: 3, wrogowie: ['umarlak', 'upior', 'szermierz', 'woskowy', 'calunnik', 'zebozer', 'bosakowiec', 'wedrowiec'] };
export const PRZELOM = { ladowanie: 0.75, ogluszenie: 1.5, blok: 0.7, parowanie: 1.3 };   // v509: mnożniki przełomów

// Handlarz (Patryk, 26 XI: „kupić mikstury, sprzedać łup”): stary wędrowiec staje przy drodze po pierwszej fali
// i odchodzi we mgłę, kiedy wracają potwory. Kupuje rzeczy z potworów (cena w groszach w PRZEDMIOTY), sprzedaje mikstury.
// Sprzedany łup nie pójdzie już na stół: albo mikstura teraz, albo ulepszenie na zawsze.
// plan naprawczy 3.4: łup ze sprzedaży wart więcej (było: ziele 1, pazur i kość 2, krew i mgła 4, kieł 5, medalion 6, runa 8)
export const OLEJE = {
  hart: { mnoznik: 1.3 },
  kosci: { mnoznik: 1.3, wrogowie: ['ghul', 'umarlak', 'upior', 'topielec', 'utopiec', 'calunnik', 'woskowy', 'zebozer', 'bosakowiec'] },
  krwi: { czas: 3, rani: 0.67 },   // życia na sekundę (ok. 2 w 3 s)
};
export const HANDLARZ = {
  zasieg: 62,          // jak blisko podejść, żeby handlować (E)
  pokaz: 170,          // z tej odległości wyjmuje fiolkę
  mikstura: 11,        // audyt_v348 (korekta ekonomii): realna po 1–2 falach lub bossie, ale wymaga liczenia grosza
  mikstury: [11, 14, 18, 23],   // v599 (SKLEP_EKONOMIA §2C, Sal 22 XII): kolejne kupione tej samej nocy; dalej już po ostatniej cenie
  nocDrozej: 4 / 3,            // v600 (SKLEP_EKONOMIA §2C): w ciszy między falami Starzec bierze o jedną trzecią więcej (mikstury mają własną drabinkę wyżej)
  dzwonek: { cena: 30, wczesniej: 2 },   // v603 (§4): jedna sztuka, tylko na Polanie; wczesniej: sekundy przed grupą
  latarnia: { cena: 45, wczesniej: 3.2 },   // v605 (§4): jedna sztuka, tylko na Bagnie; wczesniej: tyle sekund przed wyjściem widać cień pod wodą
  talizman: { cena: 100, chwila: 1.2 },   // v608 (§4): jedna sztuka, tylko na Kurhanie, nie wraca po przegranej; chwila: tyle sekund po ocaleniu nic go nie rani
  zastaw: { kwota: 25, rzeczDo: 30 },   // v609 (§4): przed nocą zostawiasz `kwota`; po nocy bez upadku wraca i jedna rzecz z wozu warta najwyżej `rzeczDo`
  zamowienie: { razy: 2, ile: 3 },   // v790: co noc jedna rzecz z potworów tej nocy, podwójnie, najwyżej trzy sztuki
  podszewka: { cena: 35, lzej: 0.5 },   // v791: do końca rozdziału pierwszy cios w każdej fali rani o połowę lżej
  skupSprzetu: 1 / 3,   // v790: zbędny sprzęt za trzecią część ceny (Zwykły 10, Dobry 15, Rzadki 23, Przeklęty 27); rzeczy z bossów nie kupuje
  skup: { kurhan: { ziele: 2 } },   // v608 (§4): na Kurhanie Starzec skupuje ziele po 2
  sidla: { cena: 14, max: 2, stoi: 2, rani: 1, krwawi: 3, promien: 20, odstep: 60, odOgnia: 120, boss: { wolniej: 0.5, czas: 3 } },   // v604 (§4): od Bagna, najwyżej 2 rozstawione; rani: życia na sekundę przez `krwawi` sekund
  masc: { cena: 6, leczy: 25, max: 2, naNoc: 2, ziele: 3 },   // v600 (§4): tylko w ciszy między falami, najwyżej 2 na noc; zamiast monet 3 wiązki ziela
  // Patryk, 27 XI 12:00: „nic oprócz potów na życie nie kupisz, a możesz mieć tylko 3”. Wywary działają do końca następnej fali.
  towary: [
    { id: 'sila', nazwa: 'Wywar z wilczej jagody', cena: 12, opis: 'Do końca następnej fali cięcia ranią o ćwierć mocniej.', napoj: true },
    { id: 'oddech', nazwa: 'Napar z kory dębu', cena: 10, opis: 'Do końca następnej fali siły wracają o 30% szybciej: więcej uników i bloków.', napoj: true },
    // v196 (krok 5, Antigravity): olej na ostrze przed bossem, za monety i łup. E0.3c: napoje rozdziału i łup na olej w pliku rozdziału (handel).
    ...ROZDZIAL.handel.napoje,
    // v499 (paczka 3, E0.7: oleje na 1 noc zamiast napraw): trzy smary pod typy wrogów, na ostrzu jeden naraz, działa do świtu.
    // Kupno innego zmywa poprzedni. Wartości do strojenia po teście Sala.
    { id: 'olej-hart', olej: true, nazwa: 'Olej hartowniczy', cena: 14, lup: ROZDZIAL.handel.olejLup, opis: 'Do świtu cięcia ranią bossów i opancerzonych (rycerz, szermierz, kolos, posąg) o 30% mocniej.' },
    { id: 'olej-kosci', olej: true, nazwa: 'Olej z popiołu kości', cena: 12, opis: 'Do świtu cięcia ranią nieumarłych i topielców (ghul, umarlak, upiór, topielec i potwory kopca) o 30% mocniej.' },
    { id: 'olej-krwi', olej: true, nazwa: 'Olej z wilczej krwi', cena: 12, opis: 'Do świtu każde cięcie puszcza krew: trafiony przez 3 s traci jeszcze około 2 życia.' },
  ],
  // v196 (krok 5): odtrutka z bandażem pod F (na telefonie przycisk). Zmywa truciznę, wyrywa z chwytu topielca, leczy trochę
  // i przez chwilę chroni przed kałużami. Nosisz najwyżej dwie.
  odtrutka: { cena: 8, max: 2, leczy: 15, chroni: 4 },
  // v262 (ikony Atiego z arkusza Kurhanu, Patryk 19:06: „działaj dalej z innymi rzeczami”): rzucane u starca w Kurhanie.
  // Bomba (2): leci łukiem do najbliższego wroga przed tobą (albo kilka kroków przed siebie), po chwili wybucha: rani i ogłusza wokół.
  // Noże (3): lecą prosto do najbliższego wroga przed tobą, wbijają się w pierwszego na drodze. Kupuje się pęk trzech.
  rzuty: ROZDZIAL.handel.rzuty,   // E0.3c: rzucane u starca w pliku rozdziału (v789: opisy w rozdzialy/rzuty.js)
  powitania: [
    'Nie bój się, synu. Mnie one nie ruszają. Za stary jestem, za gorzki.',
    'Znowu żyjesz? To dobrze. Martwi nie płacą.',
    'Pazury, kły, krew. Wszystko się komuś przyda. Pokaż, co masz.',
    'Rycerz też tu u mnie kupował. Dużo kupował. Pod koniec już tylko krew.',
  ],
  zobaczyl: ROZDZIAL.handel.zobaczyl,
};

// Portale klątwy (27 XI, druga wersja): otwarcie trwa 1,6 s, potem wypuszczają grupkę i zarastają w 1,2 s.
// Grupka: najwyżej 4 potwory, kolejny najdalej 3 s po poprzednim, cała najdalej 9 s. Otwierają się 280–420 od bohatera.
// v195d (Antigravity): grupka 3–4 potworów co ~0,65 s, potem portal od razu zapada się w 0,45 s (było 1,2 s; v195b: odstep 1,8, najdluzej 5)
export const PORTAL = { otwarcie: ROZDZIAL.portalOtwarcie ?? 1.6, zamykanie: 0.45, naraz: 4, odstep: 0.9, najdluzej: 2.6, od: 280, do: 420,
  klab: ROZDZIAL.portalKlab ?? null };   // v810 (Rana Sala): potwór wypada z portalu w kłębie śluzu i kości i dopiero się z niego składa; { czas, od, do }: ile wstaje i jak daleko od rany upada

// ---------- v196: sprzęt u starca, karty z paktami, talizmany (dokument „ocena polany 4 i bagna 4”, kroki 4–8) ----------
// Sprzęt (krok 4): trzy linie po trzy poziomy (v576: na Kurhanie ostrze i pancerz do piątego), monety plus łup. Zostaje do końca gry i przechodzi z polany na bagno.
// Pancerz według Antigravity: najpierw +25 życia, bo to czuć od razu.
export const SPRZET = {
  ostrze: { nazwa: 'Ostrze', poziomy: [
    { cena: 20, opis: 'Naostrzone osełką: cięcia ranią o 15% mocniej.' },
    ...ROZDZIAL.kowal.ostrze,   // E0.3c: poziomy 2–3 z łupu rozdziału, w pliku rozdziału (v204: na bagnie z bagiennego łupu, v255: w Kurhanie z jego)
  ] },
  pancerz: { nazwa: 'Pancerz', poziomy: [
    { cena: 20, opis: 'Skórzane naramienniki: +25 życia.' },
    ...ROZDZIAL.kowal.pancerz,
  ] },
  pas: { nazwa: 'Pas', poziomy: [
    { cena: 15, opis: 'Pas na fiolki: uniesiesz jedną miksturę więcej.' },
    { cena: 30, opis: 'Fiolki pod ręką: pijesz w 0,5 s zamiast 0,8 s.' },
    { cena: 50, opis: 'Mocniejsze fiolki: każda mikstura leczy 45% życia zamiast 35%.' },
  ] },
};

// Karty po fali (krok 6): dwie zwykłe i jeden fioletowy pakt. Pakt jest mocniejszy, ale przybliża przemianę.
// Zwykłe to dawne karty (mocniejsze niż były) i pięć mechanik od Antigravity.
export const PAKT = { przemiana: 0.1 };
export const PAKTY = [
  { id: 'krewZaKrew', nazwa: 'Krew za krew', opis: 'Każde zabicie leczy 3 życia.' },
  { id: 'reka', nazwa: 'Ręka bestii', opis: 'Mocny cios rani o 35% mocniej i odrzuca dalej.' },
  { id: 'skora', nazwa: 'Skóra bestii', opis: 'Rany od potworów są o 25% lżejsze.' },
  { id: 'wilk', nazwa: 'Wilczy bieg', opis: 'Chodzisz o 12% szybciej, siły wracają o 40% szybciej.' },
];
// Żar ogniska: zasięg od ognia i wzmocnienie ciosu.
export const ZAR_OGNISKA = { zasieg: 330, cios: 1.25, oddech: 1.25 };

// Talizmany (krok 8): pokonany boss zostawia talizman, który zostaje w tej przeglądarce między grami. Dwa miejsca.
export const TALIZMANY = {
  rycerz: { nazwa: 'Talizman rycerza', opis: 'Srebrny półksiężyc z trzciną. Ognisko gaśnie o 30% wolniej, pochodnie płoną o połowę dłużej.', boss: 'rycerz' },
  plaszcz: { nazwa: 'Płaszcz wędrowca', opis: 'Szary, wytarty, pachnie ziemią. Nosiło go się sto lat, bo ziemia nikogo innego nie chciała. Przez 1 s po uniku potwory tracą cię z oczu: ich ciosy chybiają.', boss: 'wedrowiec' },   // v280
  wiedzma: { nazwa: 'Kieł wiedźmy', opis: 'Kieł w oplocie z fioletowym kamieniem. Chwyt topielca o 40% krótszy, trucizna rani o 30% słabiej.', boss: 'czarownica' },
};
// v255: talizmany do kupienia u starca w Kurhanie (ikony od Atiego): zostają jak te z bossów, dwa miejsca na wszystkie
export const TALIZMANY_KURHANU = {
  pierscien: { nazwa: 'Żelazny pierścień', opis: 'Ciężki, zimny, z rysą na obręczy. +20 życia.', cena: 45, lup: { kosc: 3 } },
  pioro: { nazwa: 'Pióro kruka', opis: 'Czarne, lśniące, przewiązane rzemykiem. Unik kosztuje o 25% mniej sił.', cena: 40, lup: { mgla: 1 } },
  serce: { nazwa: 'Kamienne serce', opis: 'Pęknięty kamień ciepły jak żywy. Rany od potworów o 12% lżejsze.', cena: 55, lup: { runa: 1 } },
  krzyz: { nazwa: 'Srebrny medalion z krzyżem', opis: 'Stary, wytarty od palców. Klątwa ładuje się o 30% szybciej.', cena: 50, lup: { medalion: 1 } },
};
for (const id in TALIZMANY_KURHANU) TALIZMANY[id] = TALIZMANY_KURHANU[id];
// v327 (Sal i Ati, 5 XII 13:02): amulet ze skrzyni przy kopalni, której pilnuje strażnik (walka.js, straznikKopalni)
TALIZMANY.kurhan = { nazwa: 'Amulet Kurhanu', opis: 'Fioletowy kamień w srebrze, ciepły jak żywy. Pilnował go strażnik kopalni. +15 życia.' };
export const MIEJSCA_TALIZMANOW = 2;

// v273 (plan postaci, Patryk 4 XII 10:31: „tak rób”): doświadczenie za zabite potwory i odparte fale.
// Pełny pasek daje 2 punkty atrybutów (v281, wcześniej 3) (i 1 do księgi umiejętności, która przyjdzie w v275). Każdy kolejny pasek jest dłuższy.
export const DOSWIADCZENIE = {
  za: { ghul: 1, topielec: 1, umarlak: 1, bestia: 2, pelzacz: 2, upior: 3, wiedzma: 3, szermierz: 4, utopiec: 4, kolos: 5, posag: 5, rycerz: 30, czarownica: 30, wedrowiec: 30 },
  zaFale: 10, prog: 50, przyrost: 22, punkty: 2, punktyKsiegi: 1,   // v281 (Patryk 4 XII 18:11: „cięzej napełnić, pełny pasek 2 punkty”): było prog 35, przyrost 15, punkty 3
};
// Trzy atrybuty bez sufitu (E0.6a; do v542 każdy do 10 punktów). Liczby na punkt w pierwszej dziesiątce, dalej malejący zysk (KRZYWA_MOCY.atrybuty).
export const ATRYBUTY = {
  sila: { nazwa: 'Siła', ikona: 'atr-sila', cios: 0.04, zycie: 3, opis: 'Każdy punkt: cięcia, klątwa, Wir, Łańcuch i Grad noży mocniejsze o 4% i 3 życia więcej.' },
  zwinnosc: { nazwa: 'Zwinność', ikona: 'atr-zwinnosc', koszt: 0.03, zamach: 0.015, opis: 'Każdy punkt: unik i bieg tańsze o 3%, zamach i powrót miecza szybsze o 1,5%.' },
  intelekt: { nazwa: 'Intelekt', ikona: 'atr-intelekt', klatwa: 0.05, wir: 0.03, opis: 'Każdy punkt: klątwa ładuje się o 5% szybciej, Wir wraca o 3% prędzej.' },
};
// E0.6a (decyzja Sala 12 XII: bez twardych sufitów, łagodnie i schodkowo per akt, bez koksa na starcie i bez gąbek w 3. akcie).
// atrybuty: punkty 1–10 działają w pełni, 11–20 w 60%, 21–30 w 35%, 31–40 w 20%, dalej po 10%. Pierwsza dziesiątka bez zmian (balans aktu 1 zostaje).
// akty: mnożniki życia i ran wszystkich potworów (z bossami) za akt rozdziału (`akt` w gra/rozdzialy/*.js). Akt 1 = 1, więc dzisiejsze rozdziały bez zmian.
// wzorzec: przeciętny bohater pod koniec aktu (zgadnięty, do sprawdzenia pomiarem w B8; ostrze 4–9 czeka na Kowala z poziomami per akt).
//   Z nim zwykły potwór ma paść najwyżej od `ciosowNaZwyklego` zwykłych cięć (bez gąbek). Liczy to ciosyNaZabicie() poniżej.
export const KRZYWA_MOCY = {
  atrybuty: { co: 10, wagi: [1, 0.6, 0.35, 0.2], dalej: 0.1 },
  akty: { 1: { zycie: 1, rany: 1 }, 2: { zycie: 1.45, rany: 1.25 }, 3: { zycie: 2, rany: 1.5 } },
  wzorzec: { 1: { ostrze: 3, sila: 5, ciecie: 0.2 }, 2: { ostrze: 6, sila: 10, ciecie: 0.3 }, 3: { ostrze: 9, sila: 16, ciecie: 0.4 } },
  ciosowNaZwyklego: 5,
};
// ile „pełnych” punktów daje n rozdanych (malejący zysk zamiast limitu)
export function efektPunktow(n) {
  const A = KRZYWA_MOCY.atrybuty; let e = 0;
  for (let i = 0; i < (n | 0); i++) { const w = A.wagi[Math.floor(i / A.co)]; e += w == null ? A.dalej : w; }
  return Math.round(e * 1000) / 1000;
}
export const skalaAktu = akt => KRZYWA_MOCY.akty[akt] || KRZYWA_MOCY.akty[Math.max(...Object.keys(KRZYWA_MOCY.akty).map(Number))];
// kotwica „bez gąbek”: ile zwykłych cięć domyślnym mieczem potrzebuje wzorcowy bohater aktu na potwora o najwyższym życiu (×1,15 złości fali)
export function ciosyNaZabicie(akt, typ, zlosc = 1.15) {
  const W = KRZYWA_MOCY.wzorzec[akt], T = WROGOWIE[typ]; if (!W || !T) return 0;
  const cios = BRONIE[DOMYSLNA_BRON].obrazenia * (1 + 0.15 * W.ostrze) * (1 + ATRYBUTY.sila.cios * efektPunktow(W.sila)) * (1 + W.ciecie);
  return Math.ceil(T.zycie[1] * zlosc * skalaAktu(akt).zycie / cios);
}

// v274 (plan postaci, „Sprzęt i łup”): 8 miejsc wokół sylwetki. Lewa kolumna: hełm, napierśnik, rękawice, buty.
// Prawa: broń, pas (kowal) i dwa talizmany. Kowal dalej działa: Ostrze 1–3 na każdy miecz, Pancerz 1–3 na każdy napierśnik.
export const RZADKOSC = {
  zwykly: { nazwa: 'Zwykły', kolor: '#c8c0b4', szansa: 60, cena: 30 },
  dobry: { nazwa: 'Dobry', kolor: '#7cd060', szansa: 28, cena: 45 },
  rzadki: { nazwa: 'Rzadki', kolor: '#5a9cf0', szansa: 10, cena: 70 },
  przeklety: { nazwa: 'Przeklęty', kolor: '#b868f8', szansa: 2, cena: 80 },
  boss: { nazwa: 'Z bossa', kolor: '#f0c040', szansa: 0, cena: 0 },
};
// v839 (uwaga Atiego z nagrania): rzadkość odmienia się z nazwą rzeczy („Rękawice woźnicy (zwykłe)”, „Zbroja strażnika grobu (rzadka)”)
const RZ_ODMIANA = { zwykly: ['Zwykły', 'Zwykła', 'Zwykłe'], dobry: ['Dobry', 'Dobra', 'Dobre'], rzadki: ['Rzadki', 'Rzadka', 'Rzadkie'], przeklety: ['Przeklęty', 'Przeklęta', 'Przeklęte'] };
export const nazwaRzadkosci = E => RZ_ODMIANA[E.rz] ? RZ_ODMIANA[E.rz][E.slot === 'rekawice' || E.slot === 'buty' ? 2 : /^(Klinga|Przyłbica|Kolczuga|Zbroja)/.test(E.nazwa) ? 1 : 0] : RZADKOSC[E.rz].nazwa;
export const SLOTY = { helm: 'Hełm', napiersnik: 'Napierśnik', rekawice: 'Rękawice', buty: 'Buty', bron: 'Broń' };
// cechy: ciecie (+ran), zycie, rany (lżejsze), blok (tańszy), zamach (krótszy), ladowanie (mocny cios szybciej), unik (tańszy),
// unikCzas (dłużej chroni), bieg (szybszy), klatwa (szybciej się ładuje), kat (zwykły potwór poniżej 20% pada), widmo (finisz puszcza ostrze)
export const EKWIPUNEK = {
  'miecz-kupca': { slot: 'bron', rodzaj: 'poltorareczny', nazwa: 'Miecz kupca', rz: 'dobry', ikona: 'miecz-kupca', cechy: { ciecie: 0.10 }, opis: 'Porządna kuźnia, choć rękojeść owinięta tanią skórą.' },
  'miecz-rycerza': { slot: 'bron', rodzaj: 'poltorareczny', nazwa: 'Miecz rycerza', rz: 'rzadki', ikona: 'miecz-rycerza', cechy: { ciecie: 0.20, ladowanie: 0.20 }, wymaga: { sila: 3 }, opis: 'Kowal osadził starą rękojeść na nowej klindze.' },
  'dwureczny-kata': { slot: 'bron', rodzaj: 'wielki', nazwa: 'Dwuręczny kata', rz: 'rzadki', ikona: 'dwureczny-kata', cechy: { ciecie: 0.20, kat: 0.20 }, wymaga: { sila: 5 }, opis: 'Szeroki, ciężki, bez szpica. Nie do pojedynków.' },
  'klinga-z-kopca': { slot: 'bron', rodzaj: 'poltorareczny', nazwa: 'Klinga z kopca', rz: 'przeklety', ikona: 'klinga-z-kopca', cechy: { ciecie: 0.40 }, opis: 'Fioletowy żar pod rdzą. Co noc dokłada 5% żaru klątwy.' },
  'miecz-wedrowca': { slot: 'bron', rodzaj: 'poltorareczny', nazwa: 'Miecz wędrowca', rz: 'boss', ikona: 'miecz-wedrowca', cechy: { ciecie: 0.30, widmo: 1 }, opis: 'Pchnięcie i ostatni cios serii puszczają przed siebie widmowe ostrze na 200 kroków.' },
  'kaptur-woznicy': { slot: 'helm', nazwa: 'Kaptur woźnicy', rz: 'zwykly', ikona: 'kaptur-woznicy', cechy: { zycie: 8 }, opis: 'Gruby filc, pachnie końmi.' },
  'przylbica-rycerza': { slot: 'helm', nazwa: 'Przyłbica rycerza', rz: 'rzadki', ikona: 'przylbica-rycerza', cechy: { zycie: 15, klatwa: 0.10 }, opis: 'W szczelinach jeszcze tli się jego klątwa.' },
  'kolczuga-z-karawany': { slot: 'napiersnik', nazwa: 'Kolczuga z karawany', rz: 'dobry', ikona: 'kolczuga-z-karawany', cechy: { rany: 0.08 }, opis: 'Kilka ogniw załatanych drutem.' },
  'zbroja-straznika': { slot: 'napiersnik', nazwa: 'Zbroja strażnika grobu', rz: 'rzadki', ikona: 'zbroja-straznika', cechy: { rany: 0.12, zycie: 10 }, wymaga: { sila: 4 }, opis: 'Kamienny pył w każdym zgięciu.' },
  'rekawice-woznicy': { slot: 'rekawice', nazwa: 'Rękawice woźnicy', rz: 'zwykly', ikona: 'rekawice-woznicy', cechy: { blok: 0.08 }, opis: 'Twarda skóra na wnętrzu dłoni.' },
  'karwasze-szermierza': { slot: 'rekawice', nazwa: 'Karwasze szermierza', rz: 'dobry', ikona: 'karwasze-szermierza', cechy: { zamach: 0.06 }, opis: 'Lekkie, nie krępują nadgarstka.' },
  'buty-kuriera': { slot: 'buty', nazwa: 'Buty kuriera', rz: 'dobry', ikona: 'buty-kuriera', cechy: { unik: 0.10 }, opis: 'Miękka podeszwa, zdarte obcasy.' },
  'buty-upiora': { slot: 'buty', nazwa: 'Buty upiora', rz: 'rzadki', ikona: 'buty-upiora', cechy: { unikCzas: 0.06, bieg: 0.10 }, wymaga: { zwinnosc: 4 }, opis: 'Mgła snuje się przy kostkach.' },
};
// szansa na przedmiot z potwora i z czego może być; bossowie zawsze swój unikat
export const LUP_SPRZETU = {
  szansa: { umarlak: 0.01, upior: 0.06, szermierz: 0.10, posag: 0.25 },
  z: {
    umarlak: ['kaptur-woznicy', 'rekawice-woznicy'],
    upior: ['buty-kuriera', 'buty-upiora', 'kaptur-woznicy'],
    szermierz: ['miecz-kupca', 'kolczuga-z-karawany', 'karwasze-szermierza', 'rekawice-woznicy'],
    posag: ['zbroja-straznika', 'dwureczny-kata', 'kolczuga-z-karawany', 'klinga-z-kopca'],
  },
  boss: { wedrowiec: 'miecz-wedrowca', rycerz: 'przylbica-rycerza' },
  starzecNaNoc: 2, przekuj: { lup: 'rekojesc', cena: 40, w: 'miecz-rycerza' },
  przemianaZaNoc: 0.05,
};

// v275 (plan postaci, „Księga umiejętności”): trzy rozdziały po trzy umiejętności. Każda kosztuje 1 punkt księgi (z pełnego paska),
// druga i trzecia wymagają 3 i 6 punktów w atrybucie rozdziału. Aktywne wkłada się pod klawisze 1, 2 i 3; rzuty przeszły na 4, 5 i 6.
export const ROZDZIALY = { sila: 'Miecz', zwinnosc: 'Ruch', intelekt: 'Klątwa' };
// v638 (UMIEJETNOSCI_PROPOZYCJA, decyzja Sala 23 XII „Przed Kopcem tylko balans”): kosztSily to cały koszt umiejętności (cięcia w środku już nic nie dokładają), koszt: ułamek paska klątwy
export const UMIEJETNOSCI = {
  szarza: { rozdzial: 'sila', prog: 0, aktywna: true, odnowa: 16, kosztSily: 28, nazwa: 'Szarża', ikona: 'um-szarza', opis: 'Krótki, ciężki wypad naprzód, zakończony cięciem. Działa też na bossa i sięga na 165 kroków. Odrzuca zwykłych wrogów, a Kolos zatrzymuje szarżę.', pchniecie: 1320, czas: 0.30, dl: 165, szer: 44, obrazenia: 1.0, odrzut: 300 },   // audyt_v348 (01_Polana Paczka 2 #2): nerf dystansu, CD 19 s, koszt kondycji 28, Kolos/Boss odporni na odrzut
  rozplatanie: { rozdzial: 'sila', prog: 3, aktywna: true, odnowa: 12, kosztSily: 20, nazwa: 'Rozpłatanie', ikona: 'um-rozplatanie', opis: 'Mocny cios od razu, bez ładowania. Ogłusza na 1,5 s, a w kamień posągu wchodzi podwójnie.', ogluszenie: 1.5 },
  garda: { rozdzial: 'sila', prog: 6, aktywna: false, nazwa: 'Żelazna garda', ikona: 'um-garda', opis: 'Stała. Po udanym parowaniu następne cięcie jest mocnym ciosem.' },
  grad: { rozdzial: 'zwinnosc', prog: 0, aktywna: true, odnowa: 12, kosztSily: 15, nazwa: 'Grad noży', ikona: 'um-grad', opis: 'Wachlarz trzech widmowych noży. Nie zużywa noży z plecaka. Z trucizną na ostrzu noże też zatruwają.', ile: 3, rozrzut: 0.22, obrazenia: 1.5, lot: { zasieg: 560, szybkosc: 1150, odrzut: 160 } },   // v574: lot widmowych noży tutaj (było brane z noży ze sklepu, a te są tylko na Kurhanie)
  cien: { rozdzial: 'zwinnosc', prog: 3, aktywna: false, nazwa: 'Cień', ikona: 'um-cien', opis: 'Stała. Unik w ostatniej chwili, gdy cios już leci, zwalnia czas i oddaje 15 kondycji.', kondycja: 15 },
  taniec: { rozdzial: 'zwinnosc', prog: 6, aktywna: true, odnowa: 13, kosztSily: 25, nazwa: 'Taniec ostrzy', ikona: 'um-taniec', opis: 'Trzy szybkie cięcia jedno po drugim, każde z krokiem naprzód i o 25% mocniejsze. W trakcie nie można Cię zranić.', ciecia: 3, mnoznik: 1.25 },
  reka: { rozdzial: 'intelekt', prog: 0, aktywna: true, odnowa: 17, nazwa: 'Ręka umarłych', ikona: 'um-reka', opis: 'Z ziemi wyrastają ręce i trzymają każdego zwykłego potwora w promieniu 200 przez 2 s. Boss chodzi w tym czasie o 40% wolniej. Bomba rani trzymanych o połowę mocniej.', zasieg: 200, czas: 2, koszt: 0.25, boss: 0.6 },
  opanowanie: { rozdzial: 'intelekt', prog: 3, aktywna: false, nazwa: 'Opanowanie', ikona: 'um-opanowanie', opis: 'Stała. Klątwa przybliża przemianę o połowę mniej.' },
  lancuch: { rozdzial: 'intelekt', prog: 6, aktywna: true, odnowa: 8, nazwa: 'Łańcuch klątwy', ikona: 'um-lancuch', opis: 'Fioletowa błyskawica skacze po 4 wrogach, 2 rany każdemu (więcej z ostrzem i siłą). Gdy brakuje celów, wraca do tych samych za połowę rany. W wodzie skacze dalej i po dwóch wrogach więcej.', skoki: 4, powrot: 0.5, obrazenia: 2, zasieg: 320, skok: 260, koszt: 0.5 },
  // v280: dar po wędrowcu (film Patryka z Flow): skok do najbliższego wroga i obrót 360°, każdy w kręgu dostaje i chwieje się
  doskok: { dar: true, aktywna: true, odnowa: 15, nazwa: 'Doskok wędrowca', ikona: 'um-doskok', opis: 'Dar wędrowca. Niski skok do najbliższego wroga i obrót z mieczem: każdy w kręgu dostaje ranę, zwykłe potwory chwieją się 1,2 s.', zasieg: 320, przysiad: 0.16, lot: 0.24, obrot: 0.36, wstaje: 0.32, krag: 150, obrazenia: 1.2, ogluszenie: 1.2, odrzut: 260 },
  wir: { dar: true, aktywna: true, nazwa: 'Wir z bagna', ikona: 'um-wir', opis: 'Dar wiedźmy. Wbijasz miecz w ziemię, wir wciąga potwory z daleka i wybucha pod tobą.' },
};
// v715 (pomysł 9): łączenie umiejętności z narzędziami. sidla: rana potwora w sidłach po trafieniu umiejętnością (zwykłe sidła: 1 na s przez 3 s); woda: Łańcuch klątwy puszczony z wody albo przez wodę;
// rece: mnożnik bomby w potworze trzymanym przez Rękę umarłych; Grad noży z trucizną na ostrzu zatruwa jak miecz
export const LACZENIA = { sidla: { krwawi: 5, rani: 2 }, woda: { dalej: 1.6, skoki: 2 }, rece: { bomba: 1.5 } };
// v719 (pomysł 12, teksty zatwierdzone przez Sala 25 XII): bestiariusz w Księdze. ile: po tylu zabitych opis i premia BESTIA_CIOS do cięć w ten rodzaj
export const BESTIA_CIOS = 1.08;
export const BESTIARIUSZ = {
  ghul: { nazwa: 'Ghul', ile: 15, opis: 'Sam jest tchórzem i krąży. W trójkę wpada w szał. Zabij jednego, a reszta odskoczy.' },
  bestia: { nazwa: 'Bestia', ile: 8, opis: 'Skacze z daleka. Kiedy chybi, pazury grzęzną jej w ziemi. Wtedy tnij.' },
  wiedzma: { nazwa: 'Guślarz', ile: 6, opis: 'Wiąże nicią najsilniejszego i osłania go. Zrań Guślarza, a nić pęknie.' },
  kolos: { nazwa: 'Kolos', ile: 3, opis: 'Z przodu twardy jak skała. Po uderzeniu pięści tkwią w ziemi i nie zdąży się zasłonić.' },
  topielec: { nazwa: 'Topielec', ile: 12, opis: 'W wodzie szybki, na suchym powolny. Omija światło latarni. Złapanego ciągnie do siebie.' },
  utopiec: { nazwa: 'Utopiec', ile: 3, opis: 'Stary topielec. Wolniejszy, twardszy i trzyma dłużej.' },
  pelzacz: { nazwa: 'Pełzacz', ile: 8, opis: 'Pancerz ma tylko z przodu. Drugie cięcie w to samo miejsce go rozłupuje.' },
  upior: { nazwa: 'Upiór', ile: 6, opis: 'Miecz przechodzi przez niego jak przez mgłę. Gęstnieje, dopiero gdy sam uderza.' },
  umarlak: { nazwa: 'Umarlak', ile: 15, opis: 'Wstaje z ziemi tam, gdzie stoisz. Powolny, ale rzadko przychodzi sam.' },
  posag: { nazwa: 'Posąg', ile: 3, opis: 'Śpi, dopóki nie podejdziesz. Kamień pęka od Rozpłatania.' },
  szermierz: { nazwa: 'Upadły Szermierz', ile: 5, opis: 'Czeka za plecami innych, aż się odsłonisz. Po ciosie miecz zostaje mu w ziemi.' },
  calunnik: { nazwa: 'Całunnik', ile: 3, opis: 'Smaga z daleka i trzyma się na dystans. Oplecionemu zabiera siły.' },
};
// v721 (pomysł 14, liczby zatwierdzone przez Sala 25 XII): przy ognisku przed nocą jedno z trzech, do świtu
export const NASTAWIENIA = {
  czujnosc: { nazwa: 'Czujność', opis: 'Okno parowania dłuższe o 25%. Cięcia słabsze o 8%.', parowanie: 1.25, ciecie: 0.92 },
  zawzietosc: { nazwa: 'Zawziętość', opis: 'Cięcia mocniejsze o 12%. Mikstury leczą o 20% mniej.', ciecie: 1.12, mikstury: 0.8 },
  wytrwalosc: { nazwa: 'Wytrwałość', opis: '20 życia więcej. Kondycja wraca o 10% wolniej.', zycie: 20, oddech: 0.9 },
};
export const MIEJSCA_KSIEGI = 8;   // v542 (E0.9b, Sal 20 XII): osiem pól paska, 1–5 umiejętności, 6–8 przedmioty (było 6: v305)
export const RZUTY_NA_PASKU = ['bomba', 'noze', 'trucizna', 'napar', 'pochodnia', 'sol'];   // v311: gorzki napar (rytuał piołunu)
// v615: ślady w Księdze to gotowe teksty z plików rozdziałów (warstwa „Przyjrzyj się bliżej”, R1 §3 i R2 §3), nic dopisanego
export const SLADY = Object.values(SPIS_ROZDZIALOW).flatMap(r => ((r.mapa && r.mapa.miejsca) || []).filter(m => m.g && m.g.flaga && m.g.tekst).map(m => ({ flaga: m.g.flaga, mapa: r.id, nazwa: m.nazwa, tekst: m.g.tekst })));
export const NA_PASEK = [...RZUTY_NA_PASKU, 'mikstura', 'odtrutka', 'piolun', 'masc', 'sidla'];   // v614: wszystko, co wolno położyć na polach 6–8 (E0.9b)
// v311 (Sal, Ati 5 XII 01:13, Patryk 02:19: „tak może być”): wysoki żar klątwy kusi i boli; piołun wypalony przy ognisku go ucisza.
// Powyżej progu cięcia ranią mocniej, ale w walce klątwa wysysa życie (nie niżej niż minZycia). Siedząc przy ogniu z piołunem w plecaku: E wypala.
// v539 (E0.8a, Sal 20 XII): długa Skaza (gra.przemiana, 0–1, zostaje w zapisie kampanii) ma progi 0/1/2/3; 100% to wypalenie.
// Żar klątwy (pasek R, bohater.klatwa) to osobna, chwilowa warstwa, gaśnie o świcie. Liczby do strojenia po teście Sala.
//  próg 1 (od 25%): żar ładuje się szybciej; próg 2 (od 50%): cięcia mocniejsze, mikstury słabsze;
//  próg 3 (od 75%, jak PIOLUN.prog): cięcia jeszcze mocniejsze (PIOLUN.cios) i życie ucieka w walce (PIOLUN.ubytek).
export const SKAZA_PROGI = { progi: [0.25, 0.5, 0.75], zar: 1.15, ciecie2: 1.08, mikstury: 0.8,
  // v540 (E0.8b, decyzje Sala 20 XII): Skaza rośnie tylko od świadomego ryzyka (klątwa, wywary, przeklęte rzeczy, pakty) i od śmierci w nocy.
  // smierc: +5–8% przy powtórce nocy (bez zabierania monet). Wypalenie (100%): „Klątwa Cię pochłonęła”, powtórka nocy, Skaza cofnięta do wypalenieDo.
  // v577 (Sal, 22 XII): piołun −10% (było −6%), po wypaleniu Skaza 70% (było 85%, przez co jedna klątwa od razu wypalała drugi raz).
  // Zbijanie: piołun −10%, odpoczynek przy ognisku −5% (raz na noc, po odpoczynekPo s siedzenia albo snu), rytuał na Stole za 1 dowolne trofeum −30%.
  smierc: [0.05, 0.08], wypalenieDo: 0.70, piolun: 0.10, ognisko: 0.05, odpoczynekPo: 3, rytual: 0.3 };
// v599 (SKLEP_EKONOMIA §2A, Sal 22 XII): fala płaci raz. Ile z monet daje potwór albo fala, za które w tej nocy już zapłacono.
// v667 (Sal 23 XII: „nic praktycznie nie wypada po 2 padnięciu, nie masz zbytnio co kupić”): połowa monet na każdej trudności (było: Średnia 1/4, Trudna nic),
// a rzeczy i sprzęt wypadają w powtórce normalnie. Na Trudnej wraca cała noc, więc bez tego druga próba była zawsze biedniejsza od pierwszej.
export const POWTORKA_PLACI = { zwykla: 0.5, srednia: 0.5, trudna: 0.5 };
// v667: ostatni potwór każdej zwykłej fali zawsze coś zostawia: miksturę, gdy bohater ma ich mniej niż `mikstur`, a inaczej `ile` sztuk zwykłego łupu z potworów tej fali (bez trofeów).
// v669 (PLAN_FALE_POLANA §4, Sal 23 XII): fala z `uczy` pokazuje znaki „Blok” i „Odskocz!” nad bohaterem. zamach: tak szybko płynie zapowiedź ataku potwora z grupy z `nauka` (tyle pierwszych ataków)
export const NAUKA = { zamach: 0.62, ile: 3 };
// v671 (PLAN_FALE_POLANA §2): moc Ghula. promien: w tej odległości od bohatera liczą się do szału (ile: MOCE_TRUDNOSC.szalOd); zasieg: kogo obejmuje na starcie; szybciej: zapowiedź ataku i odpoczynek;
// cofka: tyle sekund odskakują po śmierci jednego; przerwa: do następnego szału; wyrwanie: tyle sekund trzeba utrzymać dystans, żeby sam zgasł.
// sam: ghul bez drugiego w `druh` krąży na odległość `krag` przez `krazy` sekund, zanim się odważy
export const WATAHA = { promien: 210, zasieg: 330, szybciej: 1.45, cofka: 0.45, przerwa: 1.6, wyrwanie: 1.4, sam: { druh: 420, krag: 150, krazy: [0.4, 0.9] } };
// v673: moc Bestii. przerwa: tyle sekund po lądowaniu jednej, zanim skoczy następna; krag: w tej odległości krąży ta, która czeka na kolej;
// grzeznie: tyle sekund trzymają ją pazury po chybionym skoku; odslonieta: mnożnik ran w tym czasie; powala: tyle sekund bohater dochodzi do siebie po skoku bez bloku (wtedy nic go nie bije)
export const SKOK_BESTII = { przerwa: 0.2, krag: 190, grzeznie: 0.85, odslonieta: 1.2, powala: 0.7 };
// v674: moc Guślarza. zasieg: tak daleko sięga nić do najsilniejszego potwora; snuje: tyle sekund się zawiązuje; oslona: mnożnik ran potwora pod nicią;
// chwieje: tyle sekund chwieje się osłaniany, gdy bohater przetnie nić, raniąc Guślarza; nastepna: przerwa, gdy osłaniany padł;
// kula: odbita doskonałym blokiem wraca do niego (szybciej: mnożnik prędkości, rani: obrażenia)
export const NIC = { zasieg: 430, snuje: 0.7, oslona: 0.5, chwieje: 0.5, nastepna: 1.5, kula: { szybciej: 1.5, rani: 2 } };
// v675: moc Kolosa. przod: mnożnik ran od zwykłych cięć z przodu (mocny cios bije w całości), kat: szerokość przodu w radianach;
// fala po uderzeniu w ziemię: biegnie `szybkosc` na sekundę aż do `zasieg`, co: tyle sekund między uderzeniami; drugi: zamach drugiego uderzenia (Trudna); odsloniety: mnożnik ran, gdy pięści tkwią w ziemi
export const GORA = { przod: 0.4, kat: 1.15, co: 5, zasieg: 270, szybkosc: 390, obrazenia: 1, drugi: 0.55, odsloniety: 1.35 };
// v677 (PLAN_FALE_POLANA §5): na wyższych trudnościach te same potwory zachowują się inaczej. szalOd: od ilu ghuli szał; szalGasnie: tyle sekund trwa jeszcze po śmierci jednego;
// drugiSkok: szansa, że Bestia po pudle skoczy od razu drugi raz; nici: ile naraz snuje Guślarz (jedna rana przecina jedną); nicWraca: po ilu sekundach wiąże nową (0: już nie);
// tkwi: tyle sekund pięści Kolosa tkwią w ziemi; drugaFala: zaraz po pierwszej fali bije drugi raz
// piesc: przez tę część zapowiedzi krąg zwykłego ciosu Kolosa idzie za bohaterem (v741, Sal i Gork: „gracz wychodzi z koła zwykłym chodem i wraca”), dalej stoi i trzeba zrobić unik
export const MOCE_TRUDNOSC = {
  zwykla: { szalOd: 3, szalGasnie: 0, drugiSkok: 0, nici: 1, nicWraca: 8, tkwi: 1.2, drugaFala: false, piesc: 0 },
  srednia: { szalOd: 3, szalGasnie: 2.5, drugiSkok: 0.4, nici: 1, nicWraca: 5, tkwi: 1, drugaFala: false, piesc: 0.5 },
  trudna: { szalOd: 2, szalGasnie: 0, drugiSkok: 1, nici: 2, nicWraca: 6, tkwi: 1, drugaFala: true, piesc: 0.65 },
};
export const LUP_FALI = { mikstur: 2, ile: 2 };
export const powtorkaPlaci = () => POWTORKA_PLACI[trudnosc()] ?? 0.5;
export const PIOLUN = { prog: 0.75, cios: 1.15, ubytek: 1, minZycia: 15, wypalDo: 0.25, wypalCzas: 2.2, cena: 15, max: 3, szansa: 0.5, naZiemiMax: 2 };
