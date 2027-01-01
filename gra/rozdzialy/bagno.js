// Rozdział 2: Bagno wiedźmy. Opis rozdziału jako dane (E0.3).
// Fale bagna (27 XI 22:35, Patryk: „nie dodawaj potworów z polany, co najwyżej wiedźmy, to nowy rozdział”).
// 22:35, Patryk: „robiliśmy już potwory na bagna”: topielce (z wody), pełzacze i wiedźmy (z portali), na końcu wiedźma bagna.
// Upiór (WROGOWIE.upior) jest w kodzie, ale w żadnej fali. Złość jak na polanie.
// Do 22:35 było tu: fale z polany (ghule, bestie, kolos, rycerz) i doklejone topielce 3, 5, 7, 4.
import { wybierzRzuty } from './rzuty.js';   // v789
import polana from './polana.js';
import wzorce from './bagno-wzorce.js';   // v590
const ETAPY = polana.fale.slice();   // E0.3b: fale bagna to fale polany z podmienionymi potworami, liczbami i tekstami
const W = ['zachod', 'wschod', 'poludnie'];
// v505 (R2_BAGNO §6a, §6; nagrania 16–17 XII): wFali = kwestie w trakcie fali (walka.js, kwestieWFali). Wiedźma z daleka: z pogłosem, jej portret.
// po: sekundy od startu fali; klatwa: po pierwszej klątwie; wrog: gdy się pojawi; bossZycie: gdy bossowi zostanie tyle życia. poFali: zaraz po odpartej fali.
ETAPY[0] = { ...ETAPY[0], nazwa: 'Coś w wodzie', mysl: 'Woda bulgocze. Coś pod nią idzie.',
  wFali: [{ po: 6, tekst: 'Widzę cię.', kto: 'wiedzma' }, { po: 8.5, tekst: 'Gdzieś z wody. Nie widzę jej.' }, { po: 40, tekst: 'Mgła mi mówi, że idziesz.', kto: 'wiedzma' }],
  // v221 (Patryk, bagno walka 7: fale 1–3 za łatwe, fala 1 trwała 30 s): było 1.0/1.05/0.9/0.95, 7 topielców i pełzacz
  // v222b (Patryk, 2 XII: „1 i 2 są słabe, dopiero od 3 coś lepiej”): więcej naraz i oskrzydlenie w drugim rzucie, zamiast dużo szybszych potworów (ciasno)
  // v610 (SKLEP_EKONOMIA §6): o jednego topielca więcej w każdej fali, życie i ciosy fal wyżej o ok. 20–30%, wiedźmy o ok. 5% (Zwykła). Same +15% z planu nie wystarczyło: Bagno wychodziło łatwiejsze od Polany
  srednia: { szybkosc: 1.16, odpoczynek: 0.72, zycie: 2.35, obrazenia: 1.95 },   // v830: jak na Polanie
  trudna: { zycie: 2.05, obrazenia: 1.75 },   // v575: nadpisuje też liczby Polany, z której fala jest skopiowana
  zlosc: { szybkosc: 1.1, odpoczynek: 0.9, zycie: 1.4, obrazenia: 1.5 },   // v221b 1.06/0.98/1.0/1.0; v221b (Patryk: na bagnie mało miejsca na uniki): było 1.12/0.9/1.05/1.05
  grupy: [{ typ: 'topielec', ile: 10, z: ['woda'], co: 0.8, od: 2 }, { typ: 'pelzacz', ile: 2, z: W, co: 3, od: 5 },
    { typ: 'topielec', ile: 8, z: ['woda'], co: 0.6, gdy: 6 }, { typ: 'pelzacz', ile: 3, z: W, co: 0.5, od: 2, gdy: 6 }, { typ: 'wiedzma', ile: 1, z: W, co: 0, od: 4, gdy: 6 }, { typ: 'topielec', ile: 1, z: ['woda'], co: 0, od: 6, flaga: 'BA_SAKWA' }] };   // v222b: było 8+2, potem 3+1   // v195d (Antigravity): 8, w tym jeden pancerny pełzacz (v195b: 7 co 2,4 s)   // 27 XI: sam topielec, żeby gracz nauczył się chwytu
ETAPY[1] = { ...ETAPY[1], nazwa: 'Wiedźmy', mysl: 'We mgle ktoś śpiewa. Kilka głosów naraz.',
  wFali: [{ po: 24, tekst: 'Ładnie tniesz. Jeszcze nie dość ładnie.', kto: 'wiedzma' }, { klatwa: true, tekst: 'Karm ją, karm. Ona jeszcze pamięta, kto ją niósł.', kto: 'wiedzma' }],
  przed: ['Bagno oddycha. Słyszę je pod deskami.', 'Topielce wracają do wody, ale nie odpływają.', 'Pochodnie. Póki płoną, woda jest spokojniejsza.'],
  srednia: { zycie: 2.5, obrazenia: 1.85 },   // v835 (Sal: „balans jest dalej słaby”, „za szybko kosisz potwory”): na Bagno wchodzi się już z ulepszeniami z Polany
  trudna: { zycie: 2.15, obrazenia: 1.75 },
  zlosc: { szybkosc: 1.19, odpoczynek: 0.69, zycie: 1.7, obrazenia: 1.5 },   // v222b: było 1.17/0.72/1.35/1.24; v221b: środek (v195d 1.15/0.74/1.3/1.22, v221 1.22/0.66/1.45/1.3); 17 potworów
  grupy: [{ typ: 'topielec', ile: 8, z: ['woda'], co: 1.1, od: 2 }, { typ: 'pelzacz', ile: 2, z: W, co: 4, od: 4 }, { typ: 'wiedzma', ile: 2, z: W, co: 7, od: 6 },
    { typ: 'topielec', ile: 6, z: ['woda'], co: 0.8, gdy: 3 }, { typ: 'pelzacz', ile: 1, z: W, co: 0, od: 2, gdy: 3 }, { typ: 'wiedzma', ile: 2, z: W, co: 3, od: 3, gdy: 3 }, { typ: 'topielec', ile: 1, z: ['woda'], co: 0, od: 6, flaga: 'BA_SAKWA' }] };   // v222b: fala wiedźm, 4 zamiast 2   // v195d: 14 w dwóch rzutach   // v195b: było 7 topielców co 2,6 s, 2 pełzacze
ETAPY[2] = { ...ETAPY[2], nazwa: 'Bagno wstaje', mysl: 'Wszystko, co tu utonęło, idzie po mnie.',
  wFali: [{ po: 20, tekst: 'Nie broń się za bardzo. Chcę zobaczyć, co w tobie siedzi.', kto: 'wiedzma' }, { wrog: 'utopiec', tekst: 'Duży, wolny i uparty. Takie rzeczy ktoś tu hoduje.' }],
  poFali: [{ tekst: 'Chodź do chaty, najemniku. Kocioł stygnie.', kto: 'wiedzma' }],
  przed: ['Cisza. Za cicha.', 'Ręka pali. Czuję je w wodzie, zanim wyjdą.', 'Z chaty patrzy światło. Ona na to czeka.'],
  srednia: { szybkosc: 1.25, odpoczynek: 0.58, zycie: 2.6, obrazenia: 2.0 },
  trudna: { zycie: 2.2, obrazenia: 1.85 },
  zlosc: { szybkosc: 1.22, odpoczynek: 0.64, zycie: 1.8, obrazenia: 1.6 },   // v221b: łagodniej niż 3. fala polany (ciasno); 17 potworów (v195d 15, v221 20)
  grupy: [{ typ: 'topielec', ile: 8, z: ['woda'], co: 1.1, od: 2 }, { typ: 'pelzacz', ile: 2, z: W, co: 4, od: 4 }, { typ: 'wiedzma', ile: 2, z: W, co: 6, od: 7 },
    { typ: 'utopiec', ile: 1, z: ['woda'], co: 0, gdy: 5, slabszy: { BA_SAKWA_ZOSTAWIONA: 0.8 } }, { typ: 'topielec', ile: 5, z: ['woda'], co: 0.9, od: 1, gdy: 5 }, { typ: 'pelzacz', ile: 2, z: W, co: 3, od: 3, gdy: 5 }, { typ: 'wiedzma', ile: 1, z: W, co: 4, od: 4, gdy: 5 }, { typ: 'topielec', ile: 1, z: ['woda'], co: 0, od: 6, flaga: 'BA_SAKWA' }] };   // v195d: mini-boss utopiec z obstawą w drugim rzucie
ETAPY[3] = {
  nazwa: 'Wiedźma',
  mysl: 'Mgła przed chatą gęstnieje. Ktoś w niej stoi.',
  wFali: [{ po: 8, tekst: 'Jesteś ostatni. Przeżyj, a pogadamy.', kto: 'wiedzma' }, { bossZycie: 0.5, tekst: 'Ręka cię pali, prawda? Rośnie, kiedy walczysz.', kto: 'wiedzma' }],
  przerwa: 30,
  przed: ['Cicho. Nawet żaby przestały.', 'W chacie pali się światło. Wcześniej go nie było.', 'Ona tam jest. Czeka, aż przyjdą wszystkie.'],
  zlosc: { szybkosc: 1.28, odpoczynek: 0.55, zycie: 1.57, obrazenia: 1.5 },
  srednia: { zycie: 2.15, obrazenia: 1.55 },
  trudna: { zycie: 1.9, obrazenia: 1.55 },
  grupy: [
    { typ: 'czarownica', ile: 1, z: ['boss'], co: 0, od: 3 },
    { typ: 'topielec', ile: 7, z: ['woda'], co: 3.2, od: 8 },
    { typ: 'pelzacz', ile: 2, z: W, co: 10, od: 12 },
    { typ: 'utopiec', ile: 1, z: ['woda'], co: 0, od: 25 },
    { typ: 'topielec', ile: 1, z: ['woda'], co: 0, od: 15, flaga: 'BA_SAKWA' },   // v625: sakwa z zatopionej łodzi: w każdej fali jeden więcej
  ],
};

// v191 (Antigravity, bagno 3 0:56: w izbie wiedźmy leżała kartka z polany „Dotarłem. W wiosce mówili…”): bagno ma własne kartki.
// Ten sam dziennik rycerza, z czasu, gdy był u wiedźmy (beczki z jego herbem leżą w błocie). Pierwsza leży w izbie przy stole
// (KARTKA_START), kolejne przy ognisku na wyspie. Teksty do poprawy przez Patryka.
const KARTKI = [
  { gdzie: { izba: true }, tekst: 'Wiedźma z bagna przyjmuje każdego, kto przyniesie ziele. Mnie przyjęła o zmierzchu. Powiedziała, że klątwę da się wypić, tylko nie mnie. Ktoś musi ją wziąć za mnie. Zostawiła mnie przy kotle i zeszła do wody. Do rana nie wróciła.' },
  { gdzie: { dx: 170, dy: 70 }, tekst: 'Po zmroku z wody wychodzą topielcy. Nie gonią, czekają, aż podejdę do brzegu. Jeden złapał mnie za kostkę i ciągnął, dopóki nie odciąłem mu ręki. Pochodnie na palach trzymają ich z daleka, póki się palą.' },
  { gdzie: { dx: -210, dy: 50 }, tekst: 'Starzec z latarnią handluje na kładkach. Mówi, że widział już takich jak ja. Spytałem, co się z nimi stało. Pokazał wodę. Nocami wiedźma śpiewa, a woda odpowiada jej wieloma głosami. Spytał, czy mam kogoś, kto na mnie czeka. Powiedziałem, że nie. Skłamałem pierwszy raz od lat.', potem: 'Ten sam starzec. Rycerz też go spotkał.' },   // v505 (R2 §4): nowa kartka 3
  { gdzie: { dx: 60, dy: 170 }, tekst: 'Wiedźma wróciła. Klątwy nie zdejmie, ale może ją uśpić, jeśli przyniosę jej to, co we mnie rośnie. Nie wiem, czy mówiła o bestii, czy o mnie. Wracam na polanę, do chaty z imionami w belce.' },
];

export default {
  id: 'bagno', numer: 2, akt: 1,
  nazwa: 'Bagno wiedźmy',
  naglowek: 'Rozdział II · Bagno wiedźmy',   // E0.3ay: nagłówek dziennika (L)
  wejscie: {                             // E0.3ba: wejście z polany z rzeczami z plecaka (main.js)
    stanNaProbe: { grosze: 25, mikstury: 3, sprzet: { pas: 1 }, plecak: { amulet: 1, helm: 1 }, trwale: {}, dary: {} },   // bez stanu od razu na bagnie: rzeczy jak po polanie (też przycisk „od bagna”)
    ekranStartu: {
      tytulStrony: 'Noc najemnika: bagno wiedźmy', naglowek: 'Bagno wiedźmy', klasaPrologu: 'bagno',   // v212: tło przejścia na bagno
      opis: 'Rozdział drugi. Przyszedłeś z polany z tym, co zostało w plecaku. Woda, martwy las i topielce, które chwytają: tnij, żeby puściły.',
      opisProby: 'Rozdział drugi, na czas testów od razu tutaj, z rzeczami jak po polanie (25 monet, pas, 3 mikstury, amulet i przyłbica). Topielce chwytają: tnij, żeby puściły. Pełzacza bij z boku albo w plecy.',
    },
    opisChaty: {   // na bagnie nie ma posłania (28 XI): opis chaty z polany mylił; przed pc gra dopisuje klawisz akcji
      pc: 'drzwi chaty na pomoście, zapalanie pochodni, kocioł (z trzech wiązek ziela mikstura)',
      tel: 'Drzwi chaty, pochodnie i kocioł: napis na dole ekranu, gdy stoisz obok',
    },
  },
  noce: 1,
  rano: { dalej: 'kurhan', warunki: ['boss', 'rozmowa'] },   // po wiedźmie i rozmowie z nią
  swit: {   // E0.3bc (było w main.js): ekran świtu, opis pól w polana.js
    tytul: 'Świt na bagnie',
    teksty: {
      rozmowa: 'Woda się uspokaja, mgła siada na trzcinach. Wiedźma wróciła do chaty, a Ty wiesz, dokąd iść: groblą na południe, a stamtąd traktem do Kurhanu, gdzie zaczęła się klątwa.',
      inaczej: 'Woda się uspokaja, mgła siada na trzcinach. Przetrwałeś noc na bagnie. Wiedźma jeszcze nie wróciła.',
    },
    ruszaj: 'Ruszaj do Kurhanu',
    dalej: 'Wiedźma uśpiła klątwę, ale jej nie zdjęła. Mówiła o kopcach, gdzie to wszystko się zaczęło. Droga wiedzie groblą na południe.',
  },
  // v845 (Sal 30.12: „podobny pakiet głębi na Bagna”): opis pól w klimat.js i klimat-woda.js
  klimat: {
    nocJakWalka: true,   // v897 (Sal 1.01 o nocy i dniu z Polany: „to samo na bagnie”)
    ramka: 'bagno', mgly: 0.3, mrok: 0.72, szarosc: 0.3, kreska: 0.42, walka: { mrok: 0.94, winieta: 0.46, kreska: 0.22 },
    dzien: { jasnosc: 2.5, cienie: 1.1, miekko: 0.12, swiatla: 0.26, nasycenie: 0.8, bezMroku: 0.8, barwa: [1.02, 1.0, 0.96], od: 0.36, do: 0.5 },   // v897: dzień jasny jak świt aż do zachodu   // v885: równe światło pochmurnego dnia, matowe barwy; v883: noc dopiero na fale
    swiatla: [[1757, 725, 215, 0.75], [2520, 1010, 300, 0.85]],   // zielony kocioł na tarasie, kamień ze znakiem
    cienie: [   // ślady na ziemi względem ogniska: powalona kłoda, pniak z kowadłem, kociołek na kamieniach, stos drewna
      { a: [48, -52], b: [165, -30], r: 16, h: 36, max: 120 }, { a: [288, -108], b: [308, -106], r: 24, h: 46 },
      { a: [188, -138], b: [202, -138], r: 24, h: 40 }, { a: [-268, -142], b: [-212, -136], r: 20, h: 40 },
    ],
    woda: { olej: 1, mgla: 1, odbicia: [
      { x: 1306, y: 842, dl: 84, szer: 19, moc: 1.2, faza: 0.4, barwy: [0xffc878, 0xd06c28] },    // świece na lewym rogu tarasu
      { x: 1898, y: 842, dl: 74, szer: 18, moc: 1.15, faza: 2.1, barwy: [0xffc878, 0xd06c28] },   // świece przy skrzyni
      { x: 1778, y: 862, dl: 70, szer: 32, moc: 1.5, faza: 3.7, barwy: [0xb4e08a, 0x4f8f4a] },    // kocioł
      { x: 2408, y: 1272, dl: 140, szer: 38, moc: 1.7, faza: 5.2, barwy: [0xb4bcd8, 0x565f88] },  // runy na kamieniu
    ] },
  },
  rysunek: { ...polana.rysunek, pamiatki: { 0: { przylbica: [31, 118] } },   // v722: przyłbica Rycerza oparta o głaz
    drogaPoszarpana: false,   // E0.3be: grobla bez poszarpanych brzegów
    // v584: żywa woda (mokradlo.js), wyspy z torfu i mchu z mokrym brzegiem (grunt.js), po grobli błotnista droga z koleinami jak na Polanie, tylko węższa
    mokradlo: { kafel: 'wz-jezioro-kafel', rzesa: 'rzesa', tint: [0.82, 0.88, 0.72],
      szuwary: [   // wycinki z arkuszy głazów i trzcin z wzorców jeziora i mostka: [x, y, w, h, dno, głaz]
        [[0, 0, 176, 102, 0.92, 1], [178, 0, 91, 44, 0.845, 1], [453, 0, 110, 67, 0.91, 1], [565, 0, 110, 148, 1.0, 0], [677, 0, 263, 167, 0.959, 0], [0, 169, 159, 145, 1.0, 0]],
        [[188, 0, 129, 68, 0.862, 1], [501, 0, 127, 95, 0.894, 1], [630, 0, 201, 202, 0.927, 0], [0, 204, 196, 222, 0.92, 0]]] },
    grunt: { laka: 'torf', las: 'poszycie', ognisko: 150, droga: 46, barwa: [0.90, 0.92, 0.84, 0.85] },
    droga: { tint: 0xffffff, alfaLatki: 0.92, pas: { rys: 'koleiny', tint: 0xb0ac9c, skala: 0.40, zanik: 170 } },
    wsiaka: { zwykle: 20, przy: 'czarownica', wtedy: 9 },   // v781: po ilu sekundach ciało zaczyna tonąć (gdzie indziej 40)
    oboz: { pien: { dx: -362, dy: -84, tint: 0x8a9286 }, kowadlo: { dx: 288, dy: -112 }, kociolek: [188, -146] }, drewno: 0x868e82,   /* v502 (Sal: „pniak i drewno źle wtopione”): chłodna, mokra paleta jak drzewa */   /* v484: ciemniejszy stos, nie świeci na tle bagna */ trup: 0x9a,   // E0.3ag/ah: jak na Polanie, tylko stos drewna i ciała ciemniejsze (jak dotąd)
    portal: { rana: true, krag: true, wir: true, odmiana: '-ziel', ziemia: 0xa8b09a, szczelina: null, obwodka: 0x4cff6a, blask: 0x50e070, dym: 0x182016, dymFilm: 0x2a3826, dymZar: 0x42a45a, zamkniecie: 0xa0ffb0, kol: 0x2a6a30, jasny: 0x90ff90, drobiny: 0x8aff60, iskra: 0xd0ffc8, blysk: 0xe0ffd8 },   // E0.3ai: zielony wir w wodzie
    zycie: { iskry: true, szubienica: false, dzikie: true, nietoperze: false, miasto: false, lis: false, zaby: true, wazki: true, ogniki: true, liscie: false, mgla: true, mokryDeszcz: true, kregi: true, pioruny: false, wilk: false, wilkMysl: true },   // E0.3aj
    cienie: { ...polana.rysunek.cienie, podDrzewem: [[2, 3, 6.2, 2.1], [1, 1, 3.5, 1.2]], podRzecza: [[2, 3, 1.38, 0.44, 1], [1, 1, 0.92, 0.28, 1], [0, 2, 0.65, 0.18, 1]] },   // E0.3ak: mocniejsze cienie przy pniach i rzeczach
    przod: { ...polana.rysunek.przod, mgla: 0xa8b8a8, gestosc: 0.55 },   // E0.3am: zielonkawa mgła; audyt_v348 (02_Bagno 2.6 #2): 2 kruki na dachu chaty wiedźmy i martwym dębie
    kruki: { naBeczce: false, stale: [[1545, 775, 245, 1], [1915, 1020, 155, -1]] },
    // E0.3an (było w rysowanie.js): audyt_v348 (02_Bagno 2.5 #3) 4 ogniki nad wodą; dym klątwy od początku; v281 złote błyski na końcu grobli; bez blasku z drzwi
    ognikiStale: [[1070, 1245, 0x8cffc0], [2120, 1265, 0x80e8ff], [1345, 1515, 0x98ffa8], [1945, 860, 0x88f0d8]], dymKlatwyOdRazu: true, blyskiWyjscia: { x: 1490 }, swiatloDrzwi: 0,
    // E0.3at (było w rysowanie.js): audyt_v348 (02_Bagno Paczka 1 #2–3) mokra ziemia, przygaszone drzewa i 3 drzewa bagienne
    mokraZiemia: { ziemiaObraz: 0x7c8274,   /* v525 (Sal): grunt wysp ~30% ciemniej, mokry torf/oliwka (v523: 0x8c8a6e) */ ziemia: 0x93a184, plamy: 0x6a7460, droga: 0x464a3c, drogaAlfa: 0.52, drogaRozmycie: 3.5 }, ciemneDrzewa: { martwe: 0.72, inne: 0.84, nowe: 0.76 },   /* v500: nowe drzewa ciemniejsze, wtopione w noc */
    // v586: pięć podtopionych drzew z obrazka Sala bagno_drzewa_wzor.jpeg (narzedzia/bagno/drzewa.py), bo stare cztery stoją też na Kurhanie (las-*).
    // wys: wysokość względem miejsca z losowania; woda: chętniej przy brzegu
    swieczki: [[1402.5, 764.8], [1413.3, 773.7], [1819.4, 680.6], [1826.8, 682.6]],   // v887: knoty świec na pieńkach przy chacie
    noweDrzewa: [{ plik: 'bagno/drz-olcha-lad3.webp', ax: 0.474, ay: 0.757, wys: 0.999, woda: true, cien: 0.3 }, { plik: 'bagno/drz-brzoza-lad3.webp', ax: 0.343, ay: 0.870, wys: 1.020, cien: 0.4 }, { plik: 'bagno/drz-wierzba-lad3.webp', ax: 0.453, ay: 0.829, wys: 0.920, woda: true, cien: 0.4 }, { plik: 'bagno/drz-splecione-lad3.webp', ax: 0.501, ay: 0.867, wys: 1.000, cien: 0.4 }, { plik: 'bagno/drz-prochno-lad3.webp', ax: 0.503, ay: 0.825, wys: 0.700, cien: 0.4 }],   // v663/v665 (Sal: „te drzewa nie są dalej wtopione”): pliki *-lad z zapadniętymi korzeniami i kępami przed nimi (narzedzia/bagno/wtop.py), cien: ile czerni pod drzewem
    kapliczka: false, wiedzmaGuslarz: false,   // E0.3au: bez kapliczki i guślarza (jak dotąd)
    // E0.3av (było w rysowanie.js): audyt_v348 (02_Bagno Paczka 2.5–2.6) rekwizyty. zanurzenie: [x, y, rx, ry] cienie pod palami chaty i kładką;
    // latarnie: [x, y, strona]; tatarak: [x, y, skala, strona]; pniaki: [x, y, szer, strona]; rzesa: [x, y, skala, strona, obrót];
    // czolno: { x, y, szer }; totem: { x, y, wys } przy schodach chaty; zaby: [x, y, celX, celY] skok do wody; odbiciaPali: [x, y, długość] falujące w wodzie
    rekwizyty: {
      zanurzenie: [[1253, 803, 22, 8], [1315, 832, 22, 8], [1384, 869, 22, 8], [1463, 895, 22, 8], [1609, 951, 22, 8], [1685, 919, 22, 8], [1718, 921, 22, 8], [1822, 872, 22, 8], [1906, 827, 22, 8]],   // v591: pale nowej chaty (wzorzec chataw)
      latarnie: [[1505, 1405, 1], [1615, 1400, -1]],   // v483 (do poprawy #35): po obu stronach wejścia grobli na wyspę z ogniskiem (było 1218,1095 i 1470,1325)
      tatarak: [[1365, 905, 0.92, 1], [1418, 938, 1.05, -1], [1862, 912, 0.98, 1], [1958, 962, 1.08, -1], [1192, 1182, 0.96, 1], [1238, 1272, 1.12, -1], [1368, 1378, 0.90, 1], [1758, 1396, 1.04, -1], [1936, 1312, 0.95, 1], [2016, 1192, 0.88, -1]],
      pniaki: [[1285, 1255, 96, 1], [1905, 1250, 92, -1]],
      rzesa: [[1130, 1295, 0.94, 1, -0.07], [1265, 1445, 1.12, -1, 0.05], [1662, 1512, 1.04, 1, -0.05], [1845, 1465, 0.92, -1, 0.08], [2095, 1265, 1.16, 1, -0.04], [2065, 985, 0.88, -1, 0.06], [1195, 925, 1.00, 1, -0.06], [1035, 1145, 1.15, -1, 0.05], [1890, 865, 0.86, 1, -0.08]],
      czolno: { x: 1995, y: 1345, szer: 138 }, lodki: [{ x: 1080, y: 1150, szer: 118, odbij: true, tint: 0x8f9a90, obrot: 0.1 }],   /* v653: łódka przy zachodniej kładce: myśl i poszlaka o niej były od v506, a w wodzie nic nie leżało */ totem: { x: 1948, y: 1212, wys: 136 },   /* v498 (Sal 18 XII: „ten totem w innym miejscu”): wschodni skraj placu, z dala od ogniska i kotła (było 1648,1074) */   // v483: obok stóp schodów na ziemi, nie w stopniach (było 1665,950)
      zaby: [],   // v712: trzy żaby z kółek zdjęte, na brzegach siedzą prawdziwe (vfx zaba-skok)
      odbiciaPali: [[1463, 900, 30], [1609, 956, 34], [1718, 926, 34], [1822, 877, 34]],
    } },
  // E0.3ae (było w walka.js): rano bohater wychodzi groblą na południe. v281: podpowiedź pierwszy raz po `co` s, potem co `potem` s,
  // i tylko z daleka (wyżej niż `zDala` px nad dolnym brzegiem mapy)
  wyjscieRano: { strona: 'poludnie', zdarzenie: 'do-kurhanu', podpowiedz: 'Grobla prowadzi na południe, na suchy ląd. Stamtąd trakt do Kurhanu.', co: 22, potem: 60, zDala: 500,
    wyruszenie: 'Wiedźma mówiła o kurhanie. Groblą na południe wrócę na suchy ląd, stamtąd trakt prowadzi do Kurhanu.' },   // v505 (R2 §2, §8): nowe nagrania   // E0.3bb (było w walka.js): myśl po „Ruszaj do Kurhanu”
  // E0.3bb (było w main.js): przyciski prób; Patryk, 28 XI 11:49: „ani razu nie przeszedłem do wiedźmy”: skok do ciszy przed ostatnią nocą (etap 3)
  proby: { przeskok: { cel: 'polana', napis: 'Próba: wróć na polanę' }, skokDoKonca: { etap: 3 } },
  // E0.3ac (było w walka.js): myśli bohatera o świcie po wiedźmie (czas w s, tekst albo [przy żarze, bez żaru]); po rozmowie z nią już ich nie ma
  switPoBossie: { bezPoRozmowie: true, kwestie: [
    [4.5, 'Świt. Mgła schodzi z wody.'],
    [9, 'Wiedźma klęczy w błocie. Nie ucieka.'],
    [13.5, ['Ręka dalej pali. Ona coś o tym wie.', 'Żar w ręce przygasa. Ona coś o tym wie.']],
    [18, 'Podejdę do niej.'],
  ] },
  grafika: { okna: { stol: 'stol-okno-bagno', oselka: 'oselka-okno-bagno' }, bezWrogow: ['ghul', 'kolos', 'bestia', 'rycerz'], ziemia: 'ziemia-bagno.webp', drogaKafel: 'polana/droga.webp', nowePliki: { 'bagno/wz-chataw': 'bagno/wz-chataw4', 'bagno/wz-chataw-zaslony': 'bagno/wz-chataw-zaslony4', 'bagno/wz-chataw-izba': 'bagno/wz-chataw-izba4', 'bagno/wz-chataw-zamk': 'bagno/wz-chataw-zamk4', 'bagno/wz-chataw-otw': 'bagno/wz-chataw-drzwi' },   // v884: taras bez starego, malowanego kotła
    obrazyRekwizytow: ['bagno/kociol-bagno', 'kurhan/koleiny', 'kurhan/wz-jezioro-kafel', 'kurhan/wz-jezioro-glazy', 'kurhan/wz-mostek-glazy', 'bagno/kolki', 'bagno/torf', 'bagno/rzesa', 'polana/poszycie', ...wzorce.flatMap(w => ['bagno/wz-' + w.id, 'bagno/wz-' + w.id + '-zaslony', ...(w.zar ? ['bagno/wz-' + w.id + '-zar', 'bagno/wz-' + w.id + '-zark'] : []), ...Object.keys(w.osobne || {}).map(n => 'bagno/wz-' + w.id + '-' + n)])], paralaksa: 'bagno', portal: 'portal-wir',
    obrazyWiedzmy: {   // E0.3ba: bagno z Gemini (Patryk, 27 XI 16:55), wczytywane w main.js
      woda: 'woda-bagno', topielec: 'topielec', kladka: 'kladka',
      czarownica: 'czarownica', pelzacz: 'pelzacz', utopiec: 'utopiec',
    } },
  prolog: { tekst: 'prologBagno', glos: 'bagno-', tlo: null },
  dzwiek: { zestaw: 'bagno', ambient: 'bagno-ambient', odglosy: ['wiedzma-wrzask-film', 'wiedzma-kleka', 'zaba-kumkanie', 'kociol-bulgot', 'szept-borut-1', 'szept-borut-2', 'szept-borut-3'], wilk: false,
    muzyka: { walka: { odEtapu: [3, 'wiedzma'], inaczej: 'bagno' }, spokoj: 'bagnoZmierzch', swit: 'bagnoSwit' } },   // v512: nowa muzyka Sala   // E0.3bd: ostatnia noc „Starcie z Wiedźmą” (opis pól w polana.js)
  dziennik: {   // E0.3bf (było w dziennik.js, opis pól w polana.js)
    izba: { miejsca: ['chata'], tekst: 'W izbie na palach: drzwi są na pomoście, otwórz je ({E}) i wejdź.' },
    pierwszaKartka: 'Leży w izbie wiedźmy, przy stole. Otwórz drzwi na pomoście ({E}), wejdź i podejdź do niej, a podniesie się sama.',
    obejrzane: 'Wszystko obejrzane. Zaraz zapadnie noc: trzymaj się ognia.',
    poslanie: false, starzec: 'Stoi niedaleko ogniska', wiedzmaKleczy: true, kociolIPochodnie: true,
    rano: { tytul: 'Ranek na bagnie', cel: 'Wróć groblą na południe, na suchy ląd. Stamtąd trakt prowadzi do Kurhanu.', zadanie: 'Wróć groblą na południe',   // v281 (plan 1.1)
      opis: 'Grobla zaczyna się przy ognisku i biegnie w dół, do dolnego skraju mapy. Na jej końcu ruszysz do Kurhanu.', dokad: 'koniecGrobli' },
  },
  mapaM: { tytul: 'Bagno wiedźmy', woda: true },
  portalOtwarcie: 2.9, portalKlab: { czas: 1.25, ciezki: 1.6, od: 40, do: 88 },   // v815: Krąg Topielców (gra/krag.js) wstaje z wody, zanim pęknie źrenica; potwory wychodzą z niej jako czarna sylwetka
  fale: ETAPY,
  handel: { sidla: true, latarnia: true, napoje: [], olejLup: { ziele: 2 }, rzuty: wybierzRzuty('bomba', 'noze', 'trucizna', 'pochodnia', 'sol'), podszewka: true, zobaczyl: 'Starzec z latarnią. Na bagnie, w środku nocy. Jak on tu przeszedł przez wodę?',
    nicNaSprzedaz: 'Nie masz nic, co by go zainteresowało. Pazury, kły i krew z potworów kupi chętnie.' },   // E0.3be (opis pól w polana.js)
  kowal: { styl: true,                   // v606: styl miecza. v204: na bagnie nie ma ghuli ani rycerza, więc te same poziomy z bagiennego łupu za więcej monet
    ostrze: [{ cena: 50, lup: { ziele: 4 }, opis: 'Szlifowane gorzkim zielem z bagna: cięcia o 30% mocniejsze, zamach o 8% szybszy.' },
      { cena: 85, lup: { krew: 1, ziele: 3 }, opis: 'Hartowane we krwi wiedźmy: cięcia o 45% mocniejsze, mocny cios przebija pancerz pełzacza.' }],
    pancerz: [{ cena: 50, lup: { ziele: 3 }, opis: 'Kolczuga przeplatana zielem: rany o 15% lżejsze, trucizna z kałuż rani o połowę słabiej.' },
      { cena: 70, lup: { krew: 1 }, opis: 'Kolczuga natarta krwią wiedźmy: +25 życia, chwyt topielca trwa o połowę krócej.' }],
  },
  kartki: KARTKI,
  // E0.3r: podpowiedzi wstępu (było w walka.js)
  podpowiedzi: { poczatek: 'Kładki prowadzą między wyspami. Tam, gdzie coś błyszczy, warto się zatrzymać (E).', kartka: 'Na stole w izbie coś leży. Kartka?' },   // v505 (R2 §3.2)
  // v506 (R2_BAGNO §3.2): wybór przy księdze w izbie (main.js, ekran decyzji). flaga do poszlak, mysl: odpowiedź bohatera (nagrana).
  wybory: { ksiega: { serce: 'ksiega', tytul: 'Księga Wiedźmy', tekst: 'W księdze imiona jedno pod drugim, przy każdym data i jedno słowo. Cztery razy „wzięła”. Przy piątym „oddał”. Imię rozmyte, jakby ktoś płakał na kartę. Pod spodem puste miejsce na szóste.',
    opcje: [{ napis: 'Zostaw księgę', flaga: 'BA_STRONA_NIE', mysl: 'Nie moje.' }, { napis: 'Wyrwij stronę', flaga: 'BA_STRONA', mysl: 'Wyrywam. Lepiej mieć to przy sobie.' }] },
    // v625 (ECHA_SNY_WYBORY §2). Skutki w falach (flaga BA_SAKWA, slabszy BA_SAKWA_ZOSTAWIONA)
    czolno: { tytul: 'Zatopiona łódź', tekst: 'Na dnie łodzi ktoś siedzi. Jedną ręką trzyma burtę, jakby mógł jeszcze dopłynąć. Drugą trzyma sakwę.',
      opcje: [{ napis: 'Zostaw mu ją', flaga: 'BA_SAKWA_ZOSTAWIONA', mysl: 'Śpij. Ja idę dalej.' }, { napis: 'Zabierz sakwę', flaga: 'BA_SAKWA', mysl: 'Puścił. Dopiero teraz.', monety: 30 }] } },
  sny: [{ id: 'prog', grafika: 'sny/sen-2.webp', dzwiek: 'skrobanie', tekst: 'Nóż skrobie belkę, litera po literze. Ktoś stoi na progu tyłem do mnie. Płacze tak, żeby nikt nie słyszał.' }],   // v626 (ECHA_SNY_WYBORY §3): pierwszy sen w obozie
  rekwizytyWyborow: [   // nakładka na bagno-czolno.png: to samo miejsce, skala i kotwica co czółno (mapa.czolno)
    { plik: 'bagno/czolno-czlowiek.webp', x: 1995, y: 1345, z: 1345.1, szer: 138, kotwica: [0.5, 0.72], bez: ['BA_SAKWA'] }, { plik: 'bagno/czolno-czlowiek-pusto.webp', x: 1995, y: 1345, z: 1345.1, szer: 138, kotwica: [0.5, 0.72], gdy: ['BA_SAKWA'] }],
  // v506 (R2_BAGNO §5): Starzec po falach 1–3 (klucz = numer odpartej fali). Rozmowa jak z Wiedźmą (walka.js), potem sklep.
  // Wizyta 1: kwestie 1b/1c według odpowiedzi z Polany (v637, STARZEC_NIKT / STARZEC_ZAMKNIETY).
  starzecSlad: 'BA_STARZEC',
  wizytyStarca: {
    1: { baza: [{ t: 'Przeżyłeś. Mówiłem, że na bagnach będę.', g: 'starzec-bagno-1a' }, { gdy: { flagi: ['STARZEC_NIKT'] }, t: 'Mówiłeś, że nikt. Ja bym sprawdził.', g: 'starzec-bagno-1b' }, { gdy: { flagi: ['STARZEC_ZAMKNIETY'] }, t: 'Nie moja sprawa, pamiętam. Pamiętam wszystkie.', g: 'starzec-bagno-1c' }],
      pytania: [{ id: 's1', pyt: 'Znasz Wiedźmę?', odp: [{ t: 'Znam jej ceny.', g: 'starzec-r2-s1' }] }] },
    2: { baza: [{ t: 'Woda kłamie nocą. Ale nigdy do końca.', g: 'starzec-bagno-2a' }],
      pytania: [{ id: 's2', gdy: { kartki: 3 }, pyt: 'Rycerz też cię pytał o drogę.', odp: [{ t: 'Pytał, czy ktoś na niego czeka. Powiedział, że nie. Nie uwierzyłem.', g: 'starzec-r2-s2' }] },
        { id: 's3', gdy: { ojciec: 3 }, pyt: 'Ten w żelazie nosił coś na plecach?', odp: [{ t: 'Raz. Przyszedł z czymś na plecach. Nie pytałem.', g: 'starzec-r2-s3' }] },
        { id: 's4', gdy: { flagi: ['BA_LODZ'] }, pyt: 'Ktoś wyrąbał dno łodzi.', odp: [{ t: 'Wiedźma lubi wiedzieć, kto idzie. Ja jej mówię, co widzę. Nie pytaj mnie więcej.', g: 'starzec-r2-s4' }] }] },
    3: { baza: [{ t: 'Idź do niej teraz, albo nie idź wcale. Woda nie czeka.', g: 'starzec-bagno-3a' }, { t: 'Za nią droga dalej. Ja tam nie handluję. Nikt tam nie płaci.', g: 'starzec-bagno-3b' }], pytania: [] },
  },
  poStarcu: 'Kładka pusta. Latarnia nie zostawia śladu.',   // v506: myśl po rozmowie z Wiedźmą, gdy Starzec był (R2 §5)
  poddanie: 'Dość. Dość, najemniku.', poRozmowie: 'Nie zdjęła. Obiecała tylko, że będzie bolało później.',   // v505 (R2 §6, §8): walka.js
  // E0.3s (było w walka.js): myśl przy przyjściu i gdy zapada noc (klucze tekstów w WSTEP, dane.js, jak prolog.tekst)
  wstep: { przyjscie: 'przyjscieBagno', noc: 'nocBagno' },
  napisy: { tytulNocy: 'Noc na bagnie', ogienPrzygasa: 'Ogień przygasa. Drewno leży na stosie przy ognisku.', wRanek: 'Ranek · groblą na południe' },   // E0.3s
  poslanieBohatera: { dx: 95, dy: 48, obrot: -1.05, szer: 110, r: 82 },   // E0.3t: miejsce posłania bohatera przy ognisku (audyt_v348, było w walka.js)
  startNaDrodze: { ulamek: 0.2 },        // E0.3u (było w walka.js): jak na Polanie, 20% długości drogi
  // E0.3ab (było w walka.js): wiedźma (boss) nie wychodzi z portalu, tylko staje od razu na wyspie przed chatą
  // (Jozz, 28 XI 01:03: „nie powinna respić się w domku, tylko odrazu na polanie przed nim”), z myślą bohatera i swoim głosem
  wejscieBossa: { x: 1700, y: 1060, mysl: 'To ona. Gospodyni tego bagna.', glos: { n: 'wiedzma-wejscie', wiedzma: true } },
  // E0.3d: układ mapy Bagna (liczby przeniesione ze swiat.js bez zmian). swiat.js bierze je stąd przez ROZDZIAL.mapa.
  mapa: (() => {
    const WYS = 2400;   // wysokość mapy, jak WYS w swiat.js
    return {
      rozmiar: [3200, WYS],                          // E0.3n: szerokość i wysokość mapy (jak Polana)
      ognisko: { x: 1600, y: 1120, promien: 30 },
      mgly: polana.mapa.mgly,                       // E0.3e: mgły jak na Polanie
      stosDrewna: { x: 1360, y: 982 },
      lawki: [{ siad: [1690, 1088], stoi: [1679, 1114], lustro: true, kloda: [8, -10, 158, 0, 'bagno/kloda-ognisko.webp', 0.87] }],   // v834: omszały pień z Bagna; v743: kłoda za ogniem, bohater siedzi przodem do nas
      drogaDoOgniska: { dx: 4, dy: 62 },            // E0.3l: rysowana droga kończy się pod ogniskiem (koniec grobli → ognisko)
      bezDrogiPolnoc: true,                          // E0.3l: drogi na północ (jak na Polanie) tu nie ma
      // v667 (Sal: „te przedmioty przeszkadzają przy ognisku, ciężko z przewrotami, mało miejsca, bo wyspa”): pień, stos, kociołek i kowadło stoją pod północnym brzegiem, środek wyspy pusty
      obozKola: [{ przy: 'ognisko', dx: -362, dy: -84, promien: 22, niski: true }, { przy: 'ognisko', dx: 188, dy: -150, promien: 27 }, { przy: 'ognisko', dx: 288, dy: -118, promien: 20 }, { przy: 'ognisko', dx: 56, dy: -54, promien: 14 }, { przy: 'ognisko', dx: 100, dy: -52, promien: 13 }, { przy: 'ognisko', dx: 136, dy: -28, promien: 14 }],   // E0.3k: pień z siekierą, kociołek i kowadło przy ognisku (v587: własna lista, Polana ma je teraz gdzie indziej)
      topielecNie: { x0: 1180, x1: 1950, y0: 370, y1: 1080 },   // E0.3k: topielec nie wynurza się spod chaty ani spod pomostu (28 XI 02:45)
      // v591: chata wiedźmy na palach 1:1 z wzorca Sala (bagno-wzorce.js, lokacja „chataw”: tam obrysy izby, pomostu, ścian, pali i kotła).
      // Stoi nad wodą przy północnym brzegu środkowej wyspy. Chodzi się tylko po podłodze izby, po pomoście i po kładce.
      chataWiedzmy: {
        strefa: { x0: 1170, y0: 540, x1: 1955, y1: 965 },                  // pod chatą i za nią woda; tu nie rosną drzewa ani trzciny
        bryla: { x0: 1230, y0: 350, x1: 1935, y1: 950 },
      },
      totemy: [
        { mgla: 'wschod', wzorzec: true, x: 2520, y: 1046, wys: 200, promien: 44 },   // v590: kamień ze znakiem 1:1 z wzorca Sala (bagno-wzorce.js, lokacja „kamien”); rysunek i kolizja są we wzorcu
      ],
      wzorce,   // v590: lokacje 1:1 z wzorców Sala (narzedzia/bagno)
      // Woda jest wszędzie, ląd to wyspy (elipsy), grobla od południa (droga) i kładki między wyspami.
      wyspy: [
        { x: 1600, y: 1150, rx: 430, ry: 260 },      // środkowa: ognisko; chata wiedźmy stoi nad wodą przy jej północnym brzegu
        { x: 720, y: 980, rx: 300, ry: 190 },        // zachodnia: wóz rycerza
        { x: 2530, y: 1080, rx: 335, ry: 205 },      // wschodnia: kamień ze znakiem (v590: było 300 × 190, krąg z wzorca potrzebuje miejsca)
        { x: 760, y: 1790, rx: 260, ry: 160 },       // południowo-zachodnia
        { x: 2400, y: 1820, rx: 280, ry: 170 },      // południowo-wschodnia
        { x: 1650, y: 380, rx: 340, ry: 150 },       // północna
        { x: 380, y: 420, rx: 200, ry: 130 },
        { x: 2880, y: 430, rx: 210, ry: 130 },
        { x: 2050, y: 2200, rx: 170, ry: 90 },
      ],
      // Pochodnie na palach (27 XI 20:54): po jednej na zewnętrznych wyspach.
      latarnie: [{ x: 820, y: 900 }, { x: 2278, y: 1022 }, { x: 700, y: 1740 }, { x: 2470, y: 1770 }, { x: 1520, y: 360 }],
      ganekWiedzmy: [1290, 1470, 670, 780],   // v703: zadaszony róg ganku [x od, do, y od, do]
      kladki: [
        { a: { x: 1185, y: 1120 }, b: { x: 1005, y: 1010 }, szer: 24 },   // środek – zachód
        { a: { x: 2020, y: 1130 }, b: { x: 2215, y: 1090 }, szer: 24 },   // środek – wschód
        { a: { x: 1945, y: 398 }, b: { x: 2710, y: 426 }, szer: 22 },    // północ – północny wschód. v822 (Sal, zrzut 29 XII): dawna kładka obok chaty (środek – północ) psuła widok, więc na północ idzie się przez wyspę z kamieniem
        { a: { x: 720, y: 1165 }, b: { x: 760, y: 1635 }, szer: 22 },     // zachód – południowy zachód
        { a: { x: 2500, y: 1265 }, b: { x: 2420, y: 1655 }, szer: 22 },   // wschód – południowy wschód
        { a: { x: 430, y: 500 }, b: { x: 620, y: 840 }, szer: 22 },      // 28 XI: wysepka na północnym zachodzie wyglądała na ląd, a nie było na nią wejścia
        { a: { x: 2830, y: 520 }, b: { x: 2640, y: 930 }, szer: 22 },     // 28 XI: tak samo wysepka na północnym wschodzie
      ],
      // grobla: od południowego brzegu mapy na środkową wyspę, do kotła
      droga: [{ x: 1500, y: WYS + 60 }, { x: 1450, y: 2150 }, { x: 1540, y: 1850 }, { x: 1500, y: 1600 }, { x: 1560, y: 1420 }, { x: 1600, y: 1250 }],
      groblaPol: 54,                                 // v584: pół szerokości suchego grzbietu grobli w j. świata (było 33: droga szła samym skrajem wody)
      drogaZanik: 170,                               // ostatnie jednostki rysunku drogi gasną w ubitej ziemi przy ognisku (28 XI 11:33)
      koniecGrobli: { x: 1490, y: WYS - 120 },       // v281: rano wyjście na dolnym końcu grobli
      handlarz: { x: 1505, y: 1268 },
      // 28 XI 02:50: stos to rysunek drewna; wozu nie ma w żadnym arkuszu, więc stoi beczka z tym samym herbem
      rzeczy: [
        { rys: 'drewno', x: 1360, y: 982, szer: 78, promien: 22 },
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
        zdejmij: [{ x: 1342, y: 1310, r: 20 }, { x: 1458, y: 1355, r: 20 }, { x: 1657, y: 1378, r: 20 }, { x: 1816, y: 1335, r: 20 },
          { x: 1400, y: 1450, r: 48 }, { x: 1700, y: 1450, r: 48 }],   // v488: oczyść miejsca pod dwa drzewa wskazane po bokach wejścia na wyspę
        poFiltrach: [[1318, 1376, 1], [1800, 1376, 1],
          // v834 (Sal: „czemu nie ma żadnych drzew?”): północna wyspa za chatą, brzegi dużych wysp i drzewa stojące w wodzie wokół nich; wolne zostają kładki, pochodnie i środki wysp
          [1372, 352, 1], [1470, 268, 1], [1858, 276, 1], [1958, 318, 1], [1150, 300, 1], [2120, 262, 1], [2330, 300, 1], [2560, 300, 1], [1060, 640, 1], [2150, 760, 1], [2330, 960, 1], [2560, 905, 1], [2150, 1420, 1], [1080, 1420, 1]],   // v667: szerzej i na samym brzegu (trzecia liczba: nie przesuwaj w głąb wyspy), korony nie zasłaniają placu;   // v490: dwa drzewa na suchym brzegu przy wejściu, różne gatunki
        naWyspie: 0.9, chataWiedzmy: [40, 60, 195], latarnie: [140, 90, 280], glebia: 0.15, kladki: 60,
        rysunki: [['swierk_b', 8], ['martwe_a', 24], ['martwe_b', 24], ['zlamane', 16], ['mszyste', 12], ['pien', 8], ['kloda', 8]],   // v182–v184 (Patryk): martwy las
        nasada: [16, 19, 0.065], tylPnia: 0,   // v663 (Sal: „za duża kolizja i nie przejdę”): koło tylko u nasady pnia (było [26, 34, 0.13] i drugie koło za pniem)
        przestaw: [{ nr: 38, x: 1200, y: 1200 }],   // v663: to drzewo stało tuż przy pniaku z obozu i nie było między nimi przejścia
        obejscie: 46,   // v663 (Sal: „żeby można było okrążyć to drzewo”): tyle ziemi musi być z każdej strony pnia; drzewo stojące za blisko wody przesuwa się w głąb wyspy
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
        glebia: 0.2, chataWiedzmy: [20, 40, 20], krzakiBezKolizji: true,   // v483 (do poprawy #35): kępy (np. przy wejściu na kładkę) nie blokują przejścia, jak na Polanie
        przyPniach: { trawy: ['mech_c', 'mech_d', 'trawa_c', 'trawa_d', 'trawa_f', 'trawa_g'], odDrogi: 0 },   // v493: niskie kępy nachodzą na korzenie drzew i łączą je z błotem
        przyObozie: ['mech_d', 'trawa_c', 'trawa_d', 'trawa_f'],   // v504: błoto, mech i niskie kępy pod pniem z siekierą i stosem drewna
        przyPalach: [   // v193 (Antigravity); v195 (Antigravity, bagno 4): kępy nachodzące na sam dolny stopień i brzeg kładki
          { slup: 0, dx: 6, dy: 8, rys: 'trawa_c' }, { slup: 1, dx: -8, dy: 9, rys: 'trawa_d' }, { slup: 2, dx: 9, dy: 7, rys: 'trawa_f' },
          { slup: 6, dx: -7, dy: 8, rys: 'trawa_c' }, { slup: 8, dx: 8, dy: 6, rys: 'trawa_d' },
          { kladka: true, dx: -34, dy: 14, rys: 'trawa_f' }, { kladka: true, dx: 30, dy: 10, rys: 'trawa_c' },
          { kladka: true, dx: -8, dy: 5, rys: 'trawa_d' }, { kladka: true, dx: 14, dy: 3, rys: 'trawa_f' }, { kladka: 0.88, dx: -30, dy: 6, rys: 'trawa_c' },
        ],
        trzciny: { ile: 260, prob: 20000, glebia: [0.05, 0.85], podChata: 220, odst: 46, rysunki: ['trawa_c', 'trawa_d', 'trawa_f', 'trawa_c', 'trawa_d'] },
      },
      // audyt_v348 (02_Bagno Paczka 2.5 #1 + 2.6 #1): collidery 2 latarni, 2 omszałych pniaków, totemu wiedźmy i brzegu zatopionego czółna
      kola: [
        { x: 1505, y: 1405, promien: 16 },
        { x: 1615, y: 1400, promien: 16 },
        { x: 1285, y: 1255, promien: 24 },
        { x: 1311, y: 1259, promien: 16 },
        { x: 1905, y: 1250, promien: 24 },
        { x: 1879, y: 1254, promien: 16 },
        { x: 1948, y: 1212, promien: 18 },
        { x: 1985, y: 1325, promien: 22 },
      ],
      luzBohatera: 6,                                // v584: jak na Kurhanie i Polanie: większy odstęp od pni i ścian, bez drżenia w kątach
      bezZiol: [{ x: 235, y: 370, r: 85 }, { x: 2706, y: 465, r: 55 }],   // v653: skrawki lądu odcięte drzewami, bohater tam nie dojdzie
      progBohatera: 0.02,                            // bohater nie wchodzi do wody wcale (27 XI 23:34)
      kartkaStart: { x: 1627, y: 661 },              // pierwsza kartka: w izbie wiedźmy, przy stole
      // Miejsca do obejrzenia. przy: punkt liczony w swiat.js (ognisko, stos, kociol), dx/dy: przesunięcie od niego.
      miejsca: [
        { id: 'ognisko', opcja: true, nazwa: 'ognisko', przy: 'ognisko', dy: 20, mysl: 'Ognisko na wyspie, kamienie mokre od mgły. Jedyne suche miejsce w okolicy.', wsk: 'Na wyspie ktoś ułożył kamienie pod ogień.' },
        { id: 'kociol', nazwa: 'kocioł', przy: 'kociol', dy: 12, mysl: 'Kocioł nad żarem. W środku coś gęstego, jeszcze ciepłe. Pachnie ziołami i krwią.', wsk: 'Na pomoście przed chatą coś bulgocze. Ktoś tu gotował.' },
        { id: 'chata', wSrodku: true, nazwa: 'izbę wiedźmy', x: 1544, y: 666, mysl: 'Słoje, zioła, czaszki na półkach. Na stole otwarta księga. Świeca jeszcze się pali, a wiedźmy nie ma.', wsk: 'Chata na palach, drzwi zamknięte. Ktoś w niej mieszka?',
          g: { flaga: 'BA_KSIEGA', wybor: 'ksiega', tekst: 'W księdze imiona jedno pod drugim, przy każdym data i jedno słowo. Cztery razy „wzięła”. Przy piątym „oddał”. Imię rozmyte, jakby ktoś płakał na kartę. Pod spodem puste miejsce na szóste.' } },   // v506 (R2 §3.2)
        { id: 'stos', opcja: true, nazwa: 'drewno', przy: 'stos', mysl: 'Suche polana złożone na wyspie. Tutaj suche jest cenniejsze od złota.', wsk: 'Ogień pod kotłem trzeba czymś karmić.' },
        { id: 'kladka', nazwa: 'łódkę w trzcinach', nagroda: 8, x: 1100, y: 1068, mysl: 'Zatopiona łódka w trzcinach. Ktoś próbował ominąć groblę i chatę Wiedźmy bokiem. Bagno nie puszcza nikogo.', wsk: 'Na zachód prowadzą deski nad wodą.',
          g: { flaga: 'BA_LODZ', tekst: 'Dno łódki wyrąbane od środka siekierą. Nie zatonęła. Ktoś ją zatopił, żeby nikt nie ominął chaty.' } },   // v506 (R2 §3.3)
        { id: 'czolno', opcja: true, nazwa: 'zatopioną łódź', wybor: 'czolno', x: 1955, y: 1335 },   // v625
        { id: 'woz', serce: 'beczki', nazwa: 'beczki', nagroda: 10, x: 752, y: 1072, mysl: 'Beczki w błocie, rozbite. Na denku wypalony herb: ten sam, co na pancerzu rycerza. Był tu przede mną.', wsk: 'Na zachodniej wyspie coś leży w błocie.',
          g: { flaga: 'BA_BECZKI', piolun: 2, tekst: 'W jednej beczce piołun w woskowanych wiązkach, pieczęć z herbem rycerza. Na boku wypalone: dwadzieścia dwa. Co jesień jedna beczka.' } },   // v506 (R2 §3.4)
        { id: 'totem', nazwa: 'kamień ze znakiem', x: 2496, y: 1096, mysl: 'Półksiężyc i trzcina wyryte w kamieniu. Znak z amuletu. Ręka płonie, woda wokół się burzy.', wsk: 'Na wschodniej wyspie stoi kamień. Amulet ciąży w dłoni.',
          g: { flaga: 'BA_AMULET', tekst: 'Amulet pasuje w wyżłobienie jak klucz w zamek. Ten sam kamień, ta sama ręka. Obwód za mały na dorosłą szyję. Robiono go dla kogoś bardzo małego.' } },   // v506 (R2 §3.5)
      ],
    };
  })(),
};
