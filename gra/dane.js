// Dane gry. Tu zmieniamy liczby bez dotykania silnika (decyzja 002, punkt 5).
// Czas jest w sekundach, odległości w jednostkach świata (bohater ma około 80 jednostek wzrostu).
import { BAGNO, KURHAN, NOC_KURHANU } from './swiat.js';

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
  blok: { kosztNaCios: 10, mnoznikCiezki: 2.0, oknoParowania: 0.24, kontraMnoznik: 1.85, ogluszParow: 1.35, ogluszParowBoss: 1.15, spowolnienie: 0.46, krokiNaSekunde: 1.9, cofniecie: 70, kat: 1.75, odrzut: 240, ranaCiezka: 0.25, odnowa: 0.5, obrot: 9, zasiegObrotu: 260 },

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
  finisz: { zamach: 0.15, ciecie: 0.12, wyhamowanie: 0.32 },   // cios 3: 150 ms zamach, 120 ms potężny finisz, 320 ms follow-through (Paczka 1, 11 XII)
  lancuch: 0.07, buforOd: 0.5, hitstop: 0.04, smugaWygasanie: 0.18,
};
export const MOCNY = { luk: 0.7, zasieg: 1.15, obrazenia: 2.5, odrzut: 1.8, koszt: 0.8, ciecie: 1.25, ruchLadowania: 0.3 };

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
    zycie: [48, 52],       // audyt_v348 (01_Polana Paczka 2 #3): wzmocniona elita (było 30)
    szybkosc: [44, 50],
    promien: 30,
    skala: 2.3,
    zasiegAtaku: 105,
    zamach: 0.8,
    skok: 0.25,
    obrazenia: 34,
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
    wejscie: 'Polubiłem cię, chłopcze. Dlatego tak długo zwlekałem.',
    padl: 'Nie szukałeś lekarstwa pierwszy... Twój ojciec je znalazł. W kołysce.',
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
    odpoczynek: 1.1,
    ciezki: false,
    pocisk: { szybkosc: 255, promien: 13, zycie: 2.6 },
    przemiana: { prog: 0.5, czas: 2.6, szybkosc: 1.2, odpoczynek: 0.7, topielce: 2, tekst: 'Wrzeszczy. Woda wokół wyspy zaczyna wrzeć.' },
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
    przemiana: { prog: 0.5, czas: 5.2, szybkosc: 1.32, odpoczynek: 0.68, zycie2: 1.25 },   // audyt_v348: 2. faza wymagająca, ale z czytelniejszymi przerwami na unik i miksturę
    // v188: uderzenie płonącym pazurem w ziemię dookoła siebie (fala ognia 360°), karze stanie za plecami i obok. Ten sam film co wbicie.
    dookola1: { nazwa: 'uderzenie', zasieg: 140, cel: 0, strefa: 135, zamach: 0.9, skok: 0.3, odpoczynek: 1.4, obrazenia: 0.9, dookola: true },   // v189: to samo w 1. fazie, mieczem w ziemię
    dookola: { nazwa: 'wbicie', zasieg: 150, cel: 0, strefa: 150, zamach: 0.85, skok: 0.45, odpoczynek: 1.5, obrazenia: 1.0, dookola: true },
    // v217 (Ati, polana 6: rycerz nie karze ładowania ciosu z dystansu): gdy bohater ładuje cios 130–280 px od niego, doskakuje z cięciem
    pchniecie: { nazwa: 'ciecie', zasieg: 280, cel: 0, strefa: 75, zamach: 0.45, skok: 0.4, odpoczynek: 1.3, obrazenia: 1.1, leci: true, trafW: 0.85 },
    ataki: {
      1: [
        { nazwa: 'ciecie', zasieg: 105, cel: 55, strefa: 85, zamach: 0.75, skok: 0.55, odpoczynek: 1.4, obrazenia: 1 },      // szerokie cięcie przed sobą
        { nazwa: 'uderzenie', zasieg: 120, cel: 80, strefa: 70, zamach: 1.1, skok: 0.3, odpoczynek: 1.6, obrazenia: 1.35 },  // miecz w ziemię
      ],
      2: [
        { nazwa: 'pazur', zasieg: 165, cel: 110, strefa: 62, zamach: 0.5, skok: 0.45, odpoczynek: 1.0, obrazenia: 0.9 },     // długie pchnięcie pazurem
        { nazwa: 'wbicie', zasieg: 125, cel: 65, strefa: 105, zamach: 1.2, skok: 0.45, odpoczynek: 1.3, obrazenia: 1.3 },   // płonący pazur w ziemię (film Veo 4 s, 26 XI: sama łapa, miecz nieruchomy)
        { nazwa: 'miecz', zasieg: 135, cel: 70, strefa: 125, zamach: 1.5, skok: 0.45, odpoczynek: 1.6, obrazenia: 1.5 },   // ogień z łapy na ostrze, cios z góry i przyklęk (dawne wbicie; Patryk, 26 XI: „żeby z miecza uderzył”)
        { nazwa: 'doskok', zasieg: 330, cel: 0, strefa: 85, zamach: 0.75, skok: 0.7, odpoczynek: 1.5, obrazenia: 1.4, leci: true, trafW: 0.85 },   // skok z daleka tam, gdzie stoi bohater; ląduje pazurem
      ],
    },
  },
};

// Etapy nocy: wrogów przybywa stopniowo (Patryk, 23 XI).
// z: z których mgieł wychodzą, co: odstęp między kolejnymi w sekundach.
// Patryk, 24 XI 18:06: „z początku fali przeciętne, ale z każdą nową falą jest ich więcej i są bardziej agresywne”.
// zlosc: mnożnik szybkości i czasu odpoczynku po ataku (mniej odpoczynku to częstsze ataki).
// Do 24 XI etapy miały 1, 3, 16 i 1 + 8 potworów, wszystkie tak samo szybkie.
// 25 XI 13:12, Patryk: fale mocniejsze, potwory trudniejsze, od pierwszej fali więcej potworów.
// Było: 2, 5, 12, kolos + 14 ghuli; złość tylko szybkość i odpoczynek. Teraz 5, 9, 16, dwa kolosy + 18 ghuli,
// a złość dokłada też życie (mnożnik, zaokrąglony) i siłę ciosu.
export const ETAPY = [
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
// Fale bagna (27 XI 22:35, Patryk: „nie dodawaj potworów z polany, co najwyżej wiedźmy, to nowy rozdział”).
// 22:35, Patryk: „robiliśmy już potwory na bagna”: topielce (z wody), pełzacze i wiedźmy (z portali), na końcu wiedźma bagna.
// Upiór (WROGOWIE.upior) jest w kodzie, ale w żadnej fali. Złość jak na polanie.
// Do 22:35 było tu: fale z polany (ghule, bestie, kolos, rycerz) i doklejone topielce 3, 5, 7, 4.
if (BAGNO) {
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
}
// v231 (Patryk: „miało być etapowo, aż się dojdzie do kurhanu”): Kurhan to cztery noce, każda w innym obozie. Na razie potwory
// zastępcze z polany (ghul za umarlaka, wiedźma za upiora, kolos za ożywiony posąg), bo filmy potworów Kurhanu jeszcze nie przyszły.
// Fale wzięte z polany (sprawdzone w grze), krótsze noce: 2, 2, 2 i 3 fale; v240: trzecia fala nocy 4 to zdrada wędrowca (boss).
let NOCE_KURHANU = null;
if (KURHAN) {
  const [p1, p2, p3] = ETAPY.slice(0, 3).map(e => ({ ...e }));
  const kolosy = { ...p3, nazwa: 'Kamienie wstają', mysl: 'Ziemia drży. Coś ciężkiego idzie od kopca.', przerwa: 26,
    przed: ['Wszystko, co tu pochowano, wstaje.', 'Jeszcze jedna fala. Wytrzymaj do świtu.', 'Ręka płonie tak, że ledwo trzymam miecz.'],
    grupy: [{ typ: 'ghul', ile: 5, z: ['zachod', 'wschod'], co: 0.7 }, { typ: 'kolos', ile: 1, z: ['poludnie'], co: 0, od: 4 }, { typ: 'wiedzma', ile: 1, z: ['wschod'], co: 0, od: 8 },
      { typ: 'kolos', ile: 1, z: ['zachod'], co: 0, gdy: 2 }, { typ: 'ghul', ile: 6, z: ['poludnie', 'wschod'], co: 0.6, od: 1, gdy: 2 }, { typ: 'bestia', ile: 2, z: ['zachod', 'poludnie'], co: 2, od: 3, gdy: 2 }] };
  // v238: wszystkie myśli nocy Kurhanu własne (wcześniej część przechodziła z polany, np. o karczmarce), lista do nagrania: KURHAN_GLOSY_3.md
  // v251 (Ati i Claude, Patryk 3 XII: „miacie całkowitą racje”): mocniej, ale nie grubiej. Więcej słabych umarlaków naraz z 2–3 stron
  // (padają od 1–2 cięć: życie najwyżej ×1,15), mało ciężkich. Przyrost z nocą: ok. +20%, +30%, +40%. Typy już kurhanowe.
  const U = (ile, od = 0, co = 0.5, gdy) => ({ typ: 'umarlak', ile, z: ['zachod', 'wschod', 'poludnie'], co, od, ...(gdy != null ? { gdy } : {}) });
  const J = (typ, ile = 1, od = 0, co = 0, gdy) => ({ typ, ile, z: ['poludnie'], co, od, ...(gdy != null ? { gdy } : {}) });
  const N = (sz, odp, zy, ob) => ({ szybkosc: sz, odpoczynek: odp, zycie: zy, obrazenia: ob });
  // v252 (Patryk, 3 XII po teście: „te fale faktycznie słabe”): wszystko mocniej. Więcej umarlaków naraz (co 0,35 s),
  // szermierze wracają w każdej fali, szybsze i częstsze ciosy. Życie dalej najwyżej ×1,15 (1–2 cięcia).
  const S = (ile = 1, od = 0, co = 3, gdy) => J('szermierz', ile, od, co, gdy);
  const NOCE = [
    [{ ...p1, nazwa: 'Umarli z karawany', mysl: 'Pod plandeką coś się rusza. Kupcy nie odeszli daleko.', przed: [], zlosc: N(1.3, 0.7, 1.05, 1.3),
       grupy: [U(7, 0, 0.35), U(7, 0.2, 0.35), S(1, 6), U(7, 0, 0.4, 4), S(1, 2, 0, 4)] },
     { ...p2, nazwa: 'Więcej', mysl: 'Woźnice wstają spod wozu. Trzymaj się ognia.', przed: ['Kupcy. Woźnice. Wszyscy wrócili.', 'Ktoś ich tu zabił i zostawił, żeby wstali.', 'Drewno do ognia. Do świtu jeszcze daleko.'],
       zlosc: N(1.32, 0.66, 1.1, 1.35), grupy: [U(8, 0, 0.35), U(8, 0.2, 0.35), J('upior', 1, 4), S(1, 7), U(7, 0, 0.35, 5), S(2, 2, 3, 5)] }],
    [{ ...p2, nazwa: 'Ruiny', mysl: 'Między murami szura. Miasto nie śpi.', przed: [], zlosc: N(1.33, 0.64, 1.1, 1.38),
       grupy: [U(6, 0, 0.35), U(6, 0.2, 0.35), U(6, 0.4, 0.35), J('upior', 1, 4), S(1, 6), U(7, 0, 0.35, 5), J('upior', 1, 2, 0, 5), S(1, 4, 0, 5)] },
     { ...p3, nazwa: 'Miasto wstaje', mysl: 'Idą z każdej ulicy naraz.', przed: ['Tu mieszkały setki ludzi.', 'Wszyscy w jedną noc, jak na cmentarzu.', 'Dzwon w katedrze. Nikt go nie ciągnie.'],
       zlosc: N(1.35, 0.62, 1.12, 1.42), grupy: [U(7, 0, 0.35), U(7, 0.2, 0.35), U(7, 0.4, 0.35), J('upior', 2, 3, 3), S(1, 6), J('posag', 1, 0, 0, 5), S(1, 3, 0, 5), U(8, 1, 0.35, 5)] }],
    [{ ...p3, nazwa: 'Grobowiec', mysl: 'Drzwi grobowca zgrzytnęły. Same.', przed: [], zlosc: N(1.37, 0.6, 1.13, 1.45),
       grupy: [U(7, 0, 0.35), U(7, 0.2, 0.35), U(7, 0.4, 0.35), J('upior', 2, 4, 3), S(1, 6), U(8, 0, 0.35, 5), J('upior', 1, 2, 0, 5), S(1, 3, 0, 5)] },
     { ...kolosy, nazwa: 'Strażnicy', mysl: 'Posągi przy wejściu. Przed chwilą stały inaczej.', przed: ['Groby wokół rozkopane od środka.', 'Ręka pali. Czuję je w niej, zanim je zobaczę.', 'Jeszcze jedna fala. Wytrzymaj do świtu.'],
       zlosc: N(1.4, 0.58, 1.15, 1.5), grupy: [U(7, 0, 0.35), U(7, 0.2, 0.35), U(7, 0.4, 0.35), J('posag', 1, 3), J('posag', 1, 8), J('upior', 2, 5, 3), S(1, 10), U(8, 0, 0.35, 5), S(1, 3, 0, 5)] }],
    [{ ...p2, nazwa: 'Pod kopcem', mysl: 'Kamień ze znakiem świeci. Coś go woła.', przed: [], zlosc: N(1.37, 0.6, 1.13, 1.45),
       grupy: [U(6, 0, 0.35), U(6, 0.2, 0.35), U(6, 0.4, 0.35), J('upior', 1, 4), S(1, 6), U(7, 0, 0.35, 4), S(1, 2, 0, 4)] },
     { ...p3, nazwa: 'Z kopca', mysl: 'Kopiec otwiera się od środka.', przed: ['Kopiec oddycha. Czuję to w ręce.', 'Ostatnia noc. Potem do środka.', 'Nie oglądaj się. Tnij.'],
       zlosc: N(1.42, 0.56, 1.15, 1.52), grupy: [U(7, 0, 0.35), U(7, 0.2, 0.35), U(7, 0.4, 0.35), J('posag', 1, 3), J('upior', 2, 5, 3), S(1, 8), U(8, 0, 0.35, 5), J('posag', 1, 0, 0, 5), S(2, 3, 3, 5)] },
     // v240: trzecia fala czwartej nocy to zdrada wędrowca (boss); v251: czysty pojedynek, umarli cofają się w ciemność (walka.js)
     { ...kolosy, nazwa: 'Zdrada', mysl: 'Wędrowiec wstaje od ognia. Nie patrzy na umarłych. Patrzy na mnie.',
       przed: ['Trzy noce za mną. Ta jest najgorsza.', 'Wędrowiec od dawna nic nie mówi.', 'Ręka płonie, kiedy on jest blisko.'],
       grupy: [{ typ: 'wedrowiec', ile: 1, z: ['boss'], co: 0, od: 2 }] }],
  ];
  // v321 (Sal i Ati 5 XII: „mniej potworów naraz, ale mądrzej dobrane”, gra cięła): umarlaków ok. 40% mniej, za to w każdej fali
  // dochodzi szermierz i upiór, więc trzeba bić się z mieszanką, a nie kosić tłum
  for (const noc of NOCE) for (const e of noc) if (e.grupy && !e.grupy.some(g => g.typ === 'wedrowiec')) {
    e.grupy = e.grupy.map(g => g.typ === 'umarlak' ? { ...g, ile: Math.max(3, Math.round(g.ile * 0.6)), co: 0.5 } : g);
    e.grupy.push(S(1, 4), J('upior', 1, 9));
  }
  // v232: filmy potworów Kurhanu przyszły (2 XII): podmiana zastępczych z polany
  const KURHAN_TYP = { ghul: 'umarlak', kolos: 'posag', wiedzma: 'upior', bestia: 'szermierz' };
  for (const noc of NOCE) for (const e of noc) if (e.grupy) e.grupy = e.grupy.map(g => ({ ...g, typ: KURHAN_TYP[g.typ] || g.typ }));
  NOCE_KURHANU = NOCE;
  ETAPY.length = 0; ETAPY.push(...NOCE[NOC_KURHANU - 1]);
}
// v241: kolejna noc Kurhanu bez przeładowania strony (swiat.js, ustawNocKurhanu)
export function ustawEtapyKurhanu(n) { if (NOCE_KURHANU) { ETAPY.length = 0; ETAPY.push(...NOCE_KURHANU[n - 1]); } }

// Rozmowa z pokonaną wiedźmą (Patryk, 27 XI 17:37: „coś o klątwie zdradzi, (…) o jakimś specjalnym ataku”).
// Treść to propozycja Claude'a, do zmiany. Ostatnia kwestia daje dar.
export const ROZMOWA_WIEDZMY = [
  'Dość. Dość, najemniku. Nie wyszłam cię zabić. Chciałam zobaczyć, ile w tobie jeszcze człowieka.',
  'Ten znak na ręce to nie moja robota. Ja go tylko czuję, jak burzę w kościach. Rycerz też go nosił. Przyszedł do mnie jak ty, po radę.',
  'Powiem ci to, co jemu. Klątwa siedzi w tobie dłużej, niż pamiętasz. Nie urodziła się z tobą. Ktoś ci ją dał, kiedy nie umiałeś jeszcze krzyczeć. Każdy potwór, którego zabijesz, trochę ją karmi.',   // v206 (Patryk 1 XII: klątwa JEST w bohaterze; zapowiedź ojca z kurhanu)
  'Za bagnem, na północy, stoi stary kurhan. Tam to się zaczęło. Rycerz tam nie doszedł. Ty może dojdziesz.',
  'Weź to, zanim zmienię zdanie. Bagno słucha tych, którzy je przeżyli.',
];
export const DARY = {
  wir: { nazwa: 'Wir z bagna', opis: 'Klawisz 1: wbijasz miecz w ziemię, wir z bagna wciąga potwory i wybucha.', zasieg: 1.9 },
  doskok: { nazwa: 'Doskok wędrowca', opis: 'Dar po wędrowcu: skok do najbliższego wroga i obrót z mieczem (księga, klawisze 1–3).' },
};
// v252 (Patryk, 3 XII 0:37: „osobny atak pod klawiszem 1 (…) wbija miecz w ziemię, wir z bagna wciąga potwory i wybucha”).
// Sekundy: wbija miecz, wir wciąga, wybuch, wyrywa ostrze. Odnowa w sekundach, nie zużywa paska klątwy.
export const WIR = { wbija: 0.28, wciaga: 0.72, wybuch: 0.14, wstaje: 0.28, trwa: 4.2, odnowa: 22, zasieg: 340, zasiegWybuchu: 150, obrazenia: 4,   // audyt_v348: 8-klatkowy cios pięścią w ziemię (impakt na klatce 4 = 0.28 s) + aktywny wir bagienny (4.2 s)
  odrzut: 560, ogluszenie: 1.6 };

export const NOC = {
  ostrzezenie: 5,          // tyle sekund przed falą słychać róg i bohater mówi, co idzie (27 XI)
  przerwa: 9,              // sekundy ciszy przed etapem, gdy widać myśl bohatera (do 24 XI 18:06 było 4; Patryk: „lekko mieć więcej czasu”)
  mroczek: 0.8,            // jak ciemna jest noc (0 to dzień)
  swit: 5,                 // jak długo wstaje świt po ostatnim etapie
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
export const GROSZE = { ghul: 2, topielec: 2, bestia: 3, wiedzma: 4, kolos: 9, rycerz: 28, czarownica: 32, upior: 3, pelzacz: 3, utopiec: 4, umarlak: 2, posag: 7, szermierz: 5, wedrowiec: 35, zaFale: [7, 10, 14, 0] };   // audyt_v348 (korekta ekonomii): przycięte złoto o ~35–40%, nagroda z bossa nadal konkretna bez fontanny monet
// Bagno (27 XI 20:54): zioła na wyspach i pochodnie na palach (docs/bagno.md, punkt 8).
// ZIOLA: ile wyrasta przed każdą falą, najwięcej naraz na ziemi, ile wiązek na miksturę w kotle.
// LATARNIA: zasięg światła, ile sekund płonie w walce i w ciszy, w jakiej odległości od płonącej topielce nie wychodzą z wody.
export const ZIOLA = { naFale: 4, max: 7, naMiksture: 3 };
export const LATARNIA = { zasieg: 300, plonieWalka: 140, plonieCisza: 420, bezTopielcow: 340 };
export const LUP = { picie: 0.8, piciePowoli: 0.4, szansaGhul: 0.10, szansaKolos: 0.60, leczy: 40, max: 3, start: 1, zasiegPodniesienia: 38, znika: 35, naZiemiMax: 3 };   // audyt_v348 (korekta ekonomii): wyważony drop mikstur (10% zwykły, 60% kolos) + 1 gwarantowana z bossa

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
export const WEDROWIEC = { szybkosc: 150, zasieg: 80, zamach: 0.45, ciecie: 0.35, odpoczynek: 1.15, obrazenia: 3,   // v252: odpoczynek był 0,8 (Ati i Patryk: noce za lekkie przez wędrowca)
  szuka: 430, przyBohaterze: 130, siedzi: { dx: -78, dy: -12 },
  // v250 (Patryk, 3 XII: „jego też muszą atakować i musi się bronić”): towarzysz z życiem. Część potworów idzie na niego (naNiego) i ci, których rani.
  // Paruje (szansa paruje) i odskakuje (odskok); reszta ciosów rani go (przyjmuje: część obrażeń). Przy zerze przyklęka na kleczy s, potem wstaje z połową życia.
  zycie: 70, promien: 16, naNiego: 0.3, paruje: 0.4, odskok: 0.2, przyjmuje: 0.45, kleczy: 9, leczy: 5,
  // co mówi przy ognisku, kiedy podejdziesz (raz na noc); w drugiej i trzeciej nocy wskazówki przed zdradą (docs/kurhan.md)
  kwestie: ['Dobrze, że jesteś. Sam bym ich nie odpędził. Siadaj, ogień starczy dla dwóch.',
    'Znałem kiedyś człowieka z takim samym znakiem na ręce. Dawno temu.',
    'Umarli mnie nie ruszają. Za długo chodzę po tej ziemi. Pokaż jeszcze raz tę rękę.',
    'Jutro będzie po wszystkim. Położysz dłoń na kamieniu i klątwa zejdzie. Zaufaj mi.'],
  // v252 (Patryk, 3 XII: „musi być też jakaś rozmowa między nimi, jak się kończy fala”): po pierwszej fali każdej nocy
  // krótka rozmowa przy ogniu ('w' wędrowiec, 'b' bohater). Z każdą nocą wędrowiec mówi mniej, a wskazówki są wyraźniejsze.
  rozmowy: {
    1: [['w', 'Dobrze tniesz. Kto cię tego uczył?'], ['b', 'Nikt. Sam się nauczyłem, kiedy trzeba było przeżyć.'], ['w', 'Widać. Bijesz jak ktoś, kto nie ma nic do stracenia.']],
    2: [['b', 'Znasz tę drogę. Tu nikt nie chodzi od lat.'], ['w', 'Kiedyś chodzili tu wszyscy. Szedłem nią, zanim to miasto umarło.'], ['b', 'To miasto umarło sto lat temu.'], ['w', 'Pilnuj lewej strony. Idą znowu.']],
    3: [['b', 'Nic nie jesz. Od trzech dni.'], ['w', 'Jem, kiedy śpisz. Nie lubię, jak ktoś patrzy.'], ['b', 'Ja prawie nie śpię.']],
    4: [['w', 'Jeszcze jedna fala. Potem kamień i będzie po wszystkim.'], ['b', 'Dla mnie czy dla ciebie?'], ['w', 'Dla nas obu, chłopcze.']],
  } };

// Ulepszenia: po każdej fali (poza ostatnią) wybór jednego z trzech. Działają do końca nocy.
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

// Kartki z dziennika rycerza (25 XI, historia Patryka): przeklęty najemnik szuka w przeklętym domku sposobu
// na własną klątwę. Przed nim był tu rycerz, który jej uległ (boss ostatniej nocy). Jedna kartka na każdą falę;
// leży na polanie od początku fali, aż ją podniesiesz. Gra stoi, póki czytasz.
const KARTKI_POLANY = [
  // pierwsza leży w chacie: bohater przeszukuje ją, bo w wiosce słyszał, że tu można zdjąć klątwę (Patryk, 25 XI 20:35)
  { gdzie: { izba: true, x: 1700, y: 975 }, tekst: 'Dotarłem. W wiosce mówili, że w tej chacie klątwa schodzi z człowieka. Chata stoi pusta, ale w palenisku jeszcze żar, a na posłaniu odcisk czyjegoś ciała. Ktokolwiek tu mieszkał, wyszedł w pośpiechu. Zostanę na noc i poszukam, jak on to zrobił.' },
  { gdzie: { dx: 290, dy: -40 }, tekst: 'Wychodzą z mgły, kiedy ogień przygasa. Za dnia przeszukuję chatę: zioła, znaki, cokolwiek. Znalazłem tylko imiona wyryte w belce nad drzwiami. Pięć imion, każde inną ręką. Ostatnie jest świeże.' },
  { gdzie: { dx: 130, dy: 250 }, tekst: 'Klątwa daje siłę, kiedy jej się poddaję. Wczoraj rozbiłem nią trzy bestie naraz i przez chwilę nie czułem bólu. Nie czułem też dłoni. Wiedźma z bagien się śmiała: ta chata nie zdejmuje klątwy, tylko szuka następcy.' },
  { gdzie: { dx: -320, dy: -10 }, tekst: 'Jeśli to czytasz, jesteś tu, bo ja przestałem być sobą. Nie sięgaj po klątwę, choćby było ciężko. Każde uderzenie nią to krok bliżej mnie. Będę czekał przy ogniu ostatniej nocy. Wybacz, jeśli cię nie poznam.' },
];
// v191 (Antigravity, bagno 3 0:56: w izbie wiedźmy leżała kartka z polany „Dotarłem. W wiosce mówili…”): bagno ma własne kartki.
// Ten sam dziennik rycerza, z czasu, gdy był u wiedźmy (beczki z jego herbem leżą w błocie). Pierwsza leży w izbie przy stole
// (KARTKA_START), kolejne przy ognisku na wyspie. Teksty do poprawy przez Patryka.
const KARTKI_BAGNA = [
  { gdzie: { izba: true }, tekst: 'Wiedźma z bagna przyjmuje każdego, kto przyniesie ziele. Mnie przyjęła o zmierzchu. Powiedziała, że klątwę da się wypić, tylko nie mnie. Ktoś musi ją wziąć za mnie. Zostawiła mnie przy kotle i zeszła do wody. Do rana nie wróciła.' },
  { gdzie: { dx: 170, dy: 70 }, tekst: 'Po zmroku z wody wychodzą topielcy. Nie gonią, czekają, aż podejdę do brzegu. Jeden złapał mnie za kostkę i ciągnął, dopóki nie odciąłem mu ręki. Pochodnie na palach trzymają ich z daleka, póki się palą.' },
  { gdzie: { dx: -210, dy: 50 }, tekst: 'Starzec z latarnią handluje na kładkach. Mówi, że widział już takich jak ja. Spytałem, co się z nimi stało. Pokazał wodę. Nocami wiedźma śpiewa, a woda odpowiada jej wieloma głosami.' },
  { gdzie: { dx: 60, dy: 170 }, tekst: 'Wiedźma wróciła. Klątwy nie zdejmie, ale może ją uśpić, jeśli przyniosę jej to, co we mnie rośnie. Nie wiem, czy mówiła o bestii, czy o mnie. Wracam na polanę, do chaty z imionami w belce.' },
];
export const KARTKI = BAGNO ? KARTKI_BAGNA : KARTKI_POLANY;
export const KARTKI_ROZDZIALOW = { polana: KARTKI_POLANY, bagno: KARTKI_BAGNA, kurhan: [] };   // v295 (plan 2.6): strony dziennika w księdze
export const KARTKA = { zasieg: 42 };

// Klątwa ma cenę (25 XI): każde jej użycie przybliża bohatera do przemiany. Widać to po żarze na nim,
// a o świcie decyduje o zakończeniu (przemiana od progu w górę: żar już nie gaśnie).
export const PRZEMIANA = { zaKlatwe: 0.15, prog: 0.5 };

// Wstęp (Patryk, 26 XI 12:06: „wstęp taki nijaki”, „lepiej tę mechanikę odkrywania zrobić”).
// Prolog: kilka zdań na czarnym tle, potem bohater przychodzi drogą o zmierzchu. Noc zapada dopiero,
// gdy obejrzy polanę i chatę (E przy błysku) i przeczyta pierwszą kartkę.
export const WSTEP = {
  prolog: [
    'Od trzech tygodni prawa ręka nie jest moja. Czernieje od palców w górę i pali, kiedy nie walczę.',
    'Najemnik bez ręki to trup. Szukałem kapłanów, zielarzy, nawet wiedźmy z bagien.',
    'We wsi pod lasem karczmarka powiedziała mi o chacie na polanie we mgle. Kto przetrwa tam noc, wychodzi czysty.',
    'Nikt nie chciał mnie zaprowadzić. Doszedłem sam, o zmierzchu.',
  ],
  zmierzch: 0.3,          // jak ciemno przy przyjściu (noc to NOC.mroczek)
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
    'Wiedźma mówiła, że klątwę ktoś mi dał, kiedy nie umiałem jeszcze krzyczeć. I że zaczęło się w kurhanie.',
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
  pazur: { nazwa: 'Pazur ghula', opis: 'Czarny, zakrzywiony, wyrwany z korzeniem. Handlarz da za niego parę monet.', kolor: '#3a3430', z: 'ghul', szansa: 0.18, cena: 3 },
  kiel: { nazwa: 'Kieł kolosa', opis: 'Pożółkły i pęknięty. Waży tyle, co sztylet.', kolor: '#c9b98a', z: 'kolos', szansa: 1, cena: 8 },
  krew: { nazwa: 'Krew wiedźmy', opis: 'Mętna, fioletowa, ciepła mimo chłodu. Fiolka lekko świeci.', kolor: '#7a3cc0', z: 'wiedzma', szansa: 0.5, cena: 6 },
  // v281 (plan 1.5, Patryk: „założoną przyłbicę da się sprzedać i zostaje na głowie”): z rycerza spadają dwie rzeczy: przyłbica do noszenia
  // (EKWIPUNEK) i ten okruch. Okruch nazywa się inaczej i nie idzie na sprzedaż: to składnik dla kowala i stołu.
  helm: { nazwa: 'Rogi z przyłbicy rycerza', opis: 'Odłamane od przyłbicy, którą zdjąłeś z rycerza. W pęknięciach jeszcze tli się żar.', kolor: '#8a2a18', z: 'rycerz', szansa: 1, skladnik: 'Kowal hartuje w ich żarze ostrze, a stół w izbie robi z nich wyściółkę (mikstura więcej na noc).' },
  piolun: { nazwa: 'Czarny piołun', opis: 'Srebrne, gorzkie łodygi. Wypalony w żarze ogniska ucisza klątwę: usiądź przy ogniu i wciśnij E.', kolor: '#8a8098' },   // v311: rytuał piołunu
  ziele: { nazwa: 'Ziele z bagna', opis: 'Gorzkie, pachnie mułem i miodem. Trzy wiązki w kotle wiedźmy dają miksturę.', kolor: '#6a8a3a', z: 'topielec', szansa: 0.3, cena: 3 },   // rośnie też w włosach topielców   // 27 XI: rośnie na wyspach bagna, nie wypada z potworów
  amulet: { nazwa: 'Amulet rycerza', opis: 'Srebro na zerwanym łańcuszku. Wyryte trzciny i półksiężyc: znak bagien. Pierwszy ślad.', kolor: '#b8b8c8', z: 'rycerz', szansa: 1, wazny: true },
  // v254: trofea Kurhanu (ikony z arkusza ikonki-kurhan od Atiego): starzec je skupuje
  kosc: { nazwa: 'Kość umarlaka', opis: 'Sucha, poznaczona zębami. Czymś ją ogryzano, zanim wstała.', kolor: '#d8d0b8', z: 'umarlak', szansa: 0.06, cena: 3 },
  mgla: { nazwa: 'Mgła upiora', opis: 'Zamknięta w fiolce. Kłębi się, choć nikt nią nie potrząsa. Zimna jak lód.', kolor: '#a8c0d8', z: 'upior', szansa: 0.3, cena: 6 },
  runa: { nazwa: 'Odłamek runy', opis: 'Kawałek kamienia z posągu, z resztką świecącego znaku. Ręka mrowi, kiedy go trzymasz.', kolor: '#8a7aa8', z: 'posag', szansa: 1, cena: 10 },
  medalion: { nazwa: 'Medalion karawany', opis: 'Złote koło na czerwonym, pęknięte. Znak kupców z południa, którzy już nie wrócą.', kolor: '#c8a040', z: 'szermierz', szansa: 0.6, cena: 8 },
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
export const STOL = [
  { id: 'klinga', nazwa: 'Klinga szlifowana pazurami', opis: 'Cięcie i powrót miecza o 7% szybsze.', koszt: { pazur: 4 }, max: 3 },
  { id: 'talizman', nazwa: 'Talizman z kła', opis: 'Rany od potworów o 10% lżejsze.', koszt: { kiel: 1 }, max: 3 },
  { id: 'wywar', nazwa: 'Wywar z krwi wiedźmy', opis: 'Pasek klątwy napełnia się o 25% szybciej.', koszt: { krew: 1 }, max: 3 },
  { id: 'helm', nazwa: 'Wyściółka z przyłbicy', opis: 'Zaczynasz noc z jedną miksturą więcej.', koszt: { helm: 1, kiel: 1 }, max: 2 },
];

// Handlarz (Patryk, 26 XI: „kupić mikstury, sprzedać łup”): stary wędrowiec staje przy drodze po pierwszej fali
// i odchodzi we mgłę, kiedy wracają potwory. Kupuje rzeczy z potworów (cena w groszach w PRZEDMIOTY), sprzedaje mikstury.
// Sprzedany łup nie pójdzie już na stół: albo mikstura teraz, albo ulepszenie na zawsze.
// plan naprawczy 3.4: łup ze sprzedaży wart więcej (było: ziele 1, pazur i kość 2, krew i mgła 4, kieł 5, medalion 6, runa 8)
export const HANDLARZ = {
  zasieg: 62,          // jak blisko podejść, żeby handlować (E)
  pokaz: 170,          // z tej odległości wyjmuje fiolkę
  mikstura: 11,        // audyt_v348 (korekta ekonomii): realna po 1–2 falach lub bossie, ale wymaga liczenia grosza
  // Patryk, 27 XI 12:00: „nic oprócz potów na życie nie kupisz, a możesz mieć tylko 3”. Wywary działają do końca następnej fali.
  towary: [
    { id: 'sila', nazwa: 'Wywar z wilczej jagody', cena: 12, opis: 'Do końca następnej fali cięcia ranią o ćwierć mocniej.', napoj: true },
    { id: 'oddech', nazwa: 'Napar z kory dębu', cena: 10, opis: 'Do końca następnej fali siły wracają o 30% szybciej: więcej uników i bloków.', napoj: true },
    // v196 (krok 5, Antigravity): olej na ostrze przed bossem, za monety i łup. Na bagnie z ziela, na polanie z pazurów.
    // v255: Kurhan (ikony Atiego): woda święcona na upiory i posągi
    ...(KURHAN ? [{ id: 'woda', nazwa: 'Woda święcona', cena: 12, opis: 'Do końca następnej fali cięcia ranią upiory, posągi i szermierza o 40% mocniej.', napoj: true }] : []),
    { id: 'olej', nazwa: 'Olej na ostrze', cena: 10, lup: KURHAN ? { kosc: 2 } : BAGNO ? { ziele: 2 } : { pazur: 2 }, opis: 'Do końca następnej fali cięcia ranią bossów i ciężkich o 30% mocniej.', napoj: true },
  ],
  // v196 (krok 5): odtrutka z bandażem pod F (na telefonie przycisk). Zmywa truciznę, wyrywa z chwytu topielca, leczy trochę
  // i przez chwilę chroni przed kałużami. Nosisz najwyżej dwie.
  odtrutka: { cena: 8, max: 2, leczy: 15, chroni: 4 },
  // v262 (ikony Atiego z arkusza Kurhanu, Patryk 19:06: „działaj dalej z innymi rzeczami”): rzucane u starca w Kurhanie.
  // Bomba (2): leci łukiem do najbliższego wroga przed tobą (albo kilka kroków przed siebie), po chwili wybucha: rani i ogłusza wokół.
  // Noże (3): lecą prosto do najbliższego wroga przed tobą, wbijają się w pierwszego na drodze. Kupuje się pęk trzech.
  rzuty: KURHAN ? {
    bomba: { nazwa: 'Bomba z prochem', klawisz: '4', cena: 15, paczka: 1, max: 2, opis: 'Rzucasz ją łukiem pod nogi najbliższego wroga. Po chwili wybucha: rani wszystko wokół i ogłusza.', zasieg: 260, lot: 0.55, lont: 0.35, promien: 140, obrazenia: 6, odrzut: 460, ogluszenie: 1.8 },
    noze: { nazwa: 'Noże do rzucania', klawisz: '5', cena: 12, paczka: 3, max: 6, opis: 'Pęk trzech. Każdy leci prosto i wbija się w pierwszego, którego spotka.', zasieg: 560, szybkosc: 1150, obrazenia: 3, odrzut: 160 },
    // v267 (Ati 19:03: „trucizna na ostrze, zielonkawa poświata, kamienne posągi odporne”): smarujesz miecz na 30 s, każdy cios zatruwa:
    // 1 rany co sekundę przez 3 s (kolejny cios odświeża, nie sumuje). Posągi z kamienia nie czują trucizny.
    napar: { nazwa: 'Gorzki napar', cena: 12, paczka: 1, max: 2, opis: 'Pijesz jednym haustem w walce: żar klątwy spada o połowę.' },   // v311: awaryjnie, z paska
    trucizna: { nazwa: 'Trucizna na ostrze', klawisz: '6', cena: 14, paczka: 1, max: 2, naOstrze: true, opis: 'Smarujesz miecz na pół minuty. Każde cięcie zatruwa: rana co sekundę przez 3 s. Kamień jej nie czuje.', czas: 30, obrazenia: 1, co: 1, trwa: 3 },
  } : {},
  powitania: [
    'Nie bój się, synu. Mnie one nie ruszają. Za stary jestem, za gorzki.',
    'Znowu żyjesz? To dobrze. Martwi nie płacą.',
    'Pazury, kły, krew. Wszystko się komuś przyda. Pokaż, co masz.',
    'Rycerz też tu u mnie kupował. Dużo kupował. Pod koniec już tylko krew.',
  ],
  zobaczyl: BAGNO ? 'Starzec z latarnią. Na bagnie, w środku nocy. Jak on tu przeszedł przez wodę?' : 'Starzec z latarnią. Przy drodze, w środku nocy. Jak on tu przeszedł przez mgłę?',
};

// Portale klątwy (27 XI, druga wersja): otwarcie trwa 1,6 s, potem wypuszczają grupkę i zarastają w 1,2 s.
// Grupka: najwyżej 4 potwory, kolejny najdalej 3 s po poprzednim, cała najdalej 9 s. Otwierają się 280–420 od bohatera.
// v195d (Antigravity): grupka 3–4 potworów co ~0,65 s, potem portal od razu zapada się w 0,45 s (było 1,2 s; v195b: odstep 1,8, najdluzej 5)
export const PORTAL = { otwarcie: 1.6, zamykanie: 0.45, naraz: 4, odstep: 0.9, najdluzej: 2.6, od: 280, do: 420 };

// ---------- v196: sprzęt u starca, karty z paktami, talizmany (dokument „ocena polany 4 i bagna 4”, kroki 4–8) ----------
// Sprzęt (krok 4): trzy linie po trzy poziomy, monety plus łup. Zostaje do końca gry i przechodzi z polany na bagno.
// Pancerz według Antigravity: najpierw +25 życia, bo to czuć od razu.
export const SPRZET = {
  ostrze: { nazwa: 'Ostrze', poziomy: [
    { cena: 20, opis: 'Naostrzone osełką: cięcia ranią o 15% mocniej.' },
    // v204 (Antigravity i Claude): na bagnie nie ma ghuli ani rycerza, więc te same poziomy robi się z bagiennego łupu za więcej monet
    KURHAN ? { cena: 40, lup: { kosc: 4 }, opis: 'Szlifowane kośćmi umarlaków: cięcia o 30% mocniejsze, zamach o 8% szybszy.' }   // v255: w Kurhanie z jego łupu
      : BAGNO ? { cena: 50, lup: { ziele: 4 }, opis: 'Szlifowane gorzkim zielem z bagna: cięcia o 30% mocniejsze, zamach o 8% szybszy.' }
      : { cena: 40, lup: { pazur: 4 }, opis: 'Szlifowane pazurami: cięcia o 30% mocniejsze, zamach o 8% szybszy.' },
    KURHAN ? { cena: 70, lup: { runa: 1, kosc: 2 }, opis: 'Hartowane w odłamku runy z posągu: cięcia o 45% mocniejsze, mocny cios przebija pancerz pełzacza.' }
      : BAGNO ? { cena: 85, lup: { krew: 1, ziele: 3 }, opis: 'Hartowane we krwi wiedźmy: cięcia o 45% mocniejsze, mocny cios przebija pancerz pełzacza.' }
      : { cena: 70, lup: { helm: 1 }, opis: 'Hartowane w żarze przyłbicy: cięcia o 45% mocniejsze, mocny cios przebija pancerz pełzacza.' },
  ] },
  pancerz: { nazwa: 'Pancerz', poziomy: [
    { cena: 20, opis: 'Skórzane naramienniki: +25 życia.' },
    KURHAN ? { cena: 40, lup: { mgla: 2 }, opis: 'Kolczuga hartowana mgłą upiora: rany o 15% lżejsze, trucizna z kałuż rani o połowę słabiej.' }
      : BAGNO ? { cena: 50, lup: { ziele: 3 }, opis: 'Kolczuga przeplatana zielem: rany o 15% lżejsze, trucizna z kałuż rani o połowę słabiej.' }
      : { cena: 40, lup: { kiel: 2 }, opis: 'Kolczuga: rany o 15% lżejsze, trucizna z kałuż rani o połowę słabiej.' },
    KURHAN ? { cena: 70, lup: { medalion: 1, mgla: 1 }, opis: 'Kolczuga z płytkami z medalionów karawany: +25 życia, chwyt topielca trwa o połowę krócej.' }
      : { cena: 70, lup: { krew: 1 }, opis: 'Kolczuga natarta krwią wiedźmy: +25 życia, chwyt topielca trwa o połowę krócej.' },
  ] },
  pas: { nazwa: 'Pas', poziomy: [
    { cena: 15, opis: 'Pas na fiolki: uniesiesz jedną miksturę więcej.' },
    { cena: 30, opis: 'Fiolki pod ręką: pijesz w 0,5 s zamiast 0,8 s.' },
    { cena: 50, opis: 'Drugi rząd fiolek: jeszcze jedna mikstura więcej, każda leczy o 25% więcej.' },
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
  plaszcz: { nazwa: 'Płaszcz wędrowca', opis: 'Szary, postrzępiony, pachnie dymem. Przez 1 s po uniku potwory tracą cię z oczu: ich ciosy chybiają.', boss: 'wedrowiec' },   // v280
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
// Trzy atrybuty, każdy do 10 punktów. Liczby na punkt.
export const ATRYBUTY = {
  sila: { nazwa: 'Siła', ikona: 'atr-sila', cios: 0.04, zycie: 3, opis: 'Każdy punkt: cięcia mocniejsze o 4% i 3 życia więcej.' },
  zwinnosc: { nazwa: 'Zwinność', ikona: 'atr-zwinnosc', koszt: 0.03, zamach: 0.015, opis: 'Każdy punkt: unik i bieg tańsze o 3%, zamach i powrót miecza szybsze o 1,5%.' },
  intelekt: { nazwa: 'Intelekt', ikona: 'atr-intelekt', klatwa: 0.05, wir: 0.03, opis: 'Każdy punkt: klątwa ładuje się o 5% szybciej, Wir wraca o 3% prędzej.' },
};
export const ATRYBUT_MAX = 10;

// v274 (plan postaci, „Sprzęt i łup”): 8 miejsc wokół sylwetki. Lewa kolumna: hełm, napierśnik, rękawice, buty.
// Prawa: broń, pas (kowal) i dwa talizmany. Kowal dalej działa: Ostrze 1–3 na każdy miecz, Pancerz 1–3 na każdy napierśnik.
export const RZADKOSC = {
  zwykly: { nazwa: 'Zwykły', kolor: '#c8c0b4', szansa: 60, cena: 30 },
  dobry: { nazwa: 'Dobry', kolor: '#7cd060', szansa: 28, cena: 45 },
  rzadki: { nazwa: 'Rzadki', kolor: '#5a9cf0', szansa: 10, cena: 70 },
  przeklety: { nazwa: 'Przeklęty', kolor: '#b868f8', szansa: 2, cena: 80 },
  boss: { nazwa: 'Z bossa', kolor: '#f0c040', szansa: 0, cena: 0 },
};
export const SLOTY = { helm: 'Hełm', napiersnik: 'Napierśnik', rekawice: 'Rękawice', buty: 'Buty', bron: 'Broń' };
// cechy: ciecie (+ran), zycie, rany (lżejsze), blok (tańszy), zamach (krótszy), ladowanie (mocny cios szybciej), unik (tańszy),
// unikCzas (dłużej chroni), bieg (szybszy), klatwa (szybciej się ładuje), kat (zwykły potwór poniżej 20% pada), widmo (finisz puszcza ostrze)
export const EKWIPUNEK = {
  'miecz-kupca': { slot: 'bron', rodzaj: 'poltorareczny', nazwa: 'Miecz kupca', rz: 'dobry', ikona: 'miecz-kupca', cechy: { ciecie: 0.10 }, opis: 'Porządna kuźnia, choć rękojeść owinięta tanią skórą.' },
  'miecz-rycerza': { slot: 'bron', rodzaj: 'poltorareczny', nazwa: 'Miecz rycerza', rz: 'rzadki', ikona: 'miecz-rycerza', cechy: { ciecie: 0.20, ladowanie: 0.20 }, wymaga: { sila: 3 }, opis: 'Kowal osadził starą rękojeść na nowej klindze.' },
  'dwureczny-kata': { slot: 'bron', rodzaj: 'wielki', nazwa: 'Dwuręczny kata', rz: 'rzadki', ikona: 'dwureczny-kata', cechy: { ciecie: 0.20, kat: 0.20 }, wymaga: { sila: 5 }, opis: 'Szeroki, ciężki, bez szpica. Nie do pojedynków.' },
  'klinga-z-kopca': { slot: 'bron', rodzaj: 'poltorareczny', nazwa: 'Klinga z kopca', rz: 'przeklety', ikona: 'klinga-z-kopca', cechy: { ciecie: 0.40 }, opis: 'Fioletowy żar pod rdzą. Co noc dokłada 5% żaru klątwy.' },
  'miecz-wedrowca': { slot: 'bron', rodzaj: 'poltorareczny', nazwa: 'Miecz wędrowca', rz: 'boss', ikona: 'miecz-wedrowca', cechy: { ciecie: 0.30, widmo: 1 }, opis: 'Co trzecie cięcie serii puszcza przed siebie widmowe ostrze na 200 kroków.' },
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
export const UMIEJETNOSCI = {
  szarza: { rozdzial: 'sila', prog: 0, aktywna: true, odnowa: 19, kosztSily: 28, nazwa: 'Szarża', ikona: 'um-szarza', opis: 'Krótki, ciężki wypad naprzód (165 kroków) zakończony cięciem. Odrzuca zwykłych wrogów, ale Kolos i Boss zatrzymują szarżę.', pchniecie: 1320, czas: 0.30, dl: 165, szer: 44, obrazenia: 1.0, odrzut: 300 },   // audyt_v348 (01_Polana Paczka 2 #2): nerf dystansu, CD 19 s, koszt kondycji 28, Kolos/Boss odporni na odrzut
  rozplatanie: { rozdzial: 'sila', prog: 3, aktywna: true, odnowa: 10, nazwa: 'Rozpłatanie', ikona: 'um-rozplatanie', opis: 'Mocny cios od razu, bez ładowania. Ogłusza na 1,5 s, a w kamień posągu wchodzi podwójnie.', ogluszenie: 1.5 },
  garda: { rozdzial: 'sila', prog: 6, aktywna: false, nazwa: 'Żelazna garda', ikona: 'um-garda', opis: 'Stała. Po udanym parowaniu następne cięcie jest mocnym ciosem.' },
  grad: { rozdzial: 'zwinnosc', prog: 0, aktywna: true, odnowa: 12, nazwa: 'Grad noży', ikona: 'um-grad', opis: 'Wachlarz trzech widmowych noży. Nie zużywa noży z plecaka.', ile: 3, rozrzut: 0.22, obrazenia: 1.5 },
  cien: { rozdzial: 'zwinnosc', prog: 3, aktywna: false, nazwa: 'Cień', ikona: 'um-cien', opis: 'Stała. Unik w ostatniej chwili, gdy cios już leci, zwalnia czas i oddaje 15 kondycji.', kondycja: 15 },
  taniec: { rozdzial: 'zwinnosc', prog: 6, aktywna: true, odnowa: 13, nazwa: 'Taniec ostrzy', ikona: 'um-taniec', opis: 'Trzy szybkie cięcia jedno po drugim, każde z krokiem naprzód.', ciecia: 3 },
  reka: { rozdzial: 'intelekt', prog: 0, aktywna: true, odnowa: 17, nazwa: 'Ręka umarłych', ikona: 'um-reka', opis: 'Z ziemi wyrastają ręce i trzymają każdego zwykłego potwora w promieniu 200 przez 2 s.', zasieg: 200, czas: 2 },
  opanowanie: { rozdzial: 'intelekt', prog: 3, aktywna: false, nazwa: 'Opanowanie', ikona: 'um-opanowanie', opis: 'Stała. Klątwa przybliża przemianę o połowę mniej.' },
  lancuch: { rozdzial: 'intelekt', prog: 6, aktywna: true, odnowa: 8, nazwa: 'Łańcuch klątwy', ikona: 'um-lancuch', opis: 'Fioletowa błyskawica skacze po 4 wrogach, 2 rany każdemu. Kosztuje pół paska klątwy.', skoki: 4, obrazenia: 2, zasieg: 320, skok: 260, koszt: 0.5 },
  // v280: dar po wędrowcu (film Patryka z Flow): skok do najbliższego wroga i obrót 360°, każdy w kręgu dostaje i chwieje się
  doskok: { dar: true, aktywna: true, odnowa: 15, nazwa: 'Doskok wędrowca', ikona: 'um-doskok', opis: 'Dar wędrowca. Niski skok do najbliższego wroga i obrót z mieczem: każdy w kręgu dostaje ranę, zwykłe potwory chwieją się 1,2 s.', zasieg: 320, przysiad: 0.16, lot: 0.24, obrot: 0.36, wstaje: 0.32, krag: 150, obrazenia: 1.2, ogluszenie: 1.2, odrzut: 260 },
  wir: { dar: true, aktywna: true, nazwa: 'Wir z bagna', ikona: 'um-wir', opis: 'Dar wiedźmy. Wbijasz miecz w ziemię, wir wciąga potwory z daleka i wybucha pod tobą.' },
};
export const MIEJSCA_KSIEGI = 6;   // v305: sześć pól paska (1–3 na start puste, 4–6 bomba, noże, trucizna)
export const RZUTY_NA_PASKU = ['bomba', 'noze', 'trucizna', 'napar'];   // v311: gorzki napar (rytuał piołunu)
// v311 (Sal, Ati 5 XII 01:13, Patryk 02:19: „tak może być”): wysoki żar klątwy kusi i boli; piołun wypalony przy ognisku go ucisza.
// Powyżej progu cięcia ranią mocniej, ale w walce klątwa wysysa życie (nie niżej niż minZycia). Siedząc przy ogniu z piołunem w plecaku: E wypala.
export const PIOLUN = { prog: 0.75, cios: 1.15, ubytek: 1, minZycia: 15, wypalDo: 0.25, wypalCzas: 2.2, cena: 15, max: 3, szansa: 0.5, naZiemiMax: 2 };
