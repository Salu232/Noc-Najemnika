// Świat polany: las, chata, ognisko, mgły i wszystko, o co można się zderzyć.
// Mapa jest ustawiona ręcznie, a losowe są tylko drzewa w lesie (zawsze te same dzięki ziarnu).
import { KOLA_BUDOWLI, SZER_KOL } from './kola-budowli.js';


// Która mapa (27 XI, początek bagna): ?mapa=bagno w adresie. Bez tego zawsze polana, tak jak dotąd.
// Bagno to na razie polana przerobiona kodem (martwy las, woda płytka i głęboka); obrazy z Gemini przyjdą później (docs/bagno.md).
// W artefakcie adresu nie da się zmienić, więc przycisk na ekranie startu zapisuje wybór w przeglądarce (noc-mapa) i przeładowuje grę.
// Patryk, 27 XI 14:57: na telefonie w artefakcie przycisk nie działał (pamięć przeglądarki albo zmiana adresu tam nie przechodzi).
// Dlatego najpierw window.name: zostaje w tej samej ramce po przeładowaniu, także w zamkniętej ramce artefaktu.
// jednorazowo (27 XI): pamięć przeglądarki niesie mapę tylko przez jedno przeładowanie, więc nowe otwarcie gry zaczyna się na polanie
// stary klucz noc-mapa (trwały, do v106) tylko się usuwa, żeby nie wrzucił na bagno ostatni raz
const zPamieci = () => { try { const m = localStorage.getItem('noc-przejscie'); localStorage.removeItem('noc-przejscie'); localStorage.removeItem('noc-mapa'); return m; } catch (e) { return null; } };
// też jednorazowo: po odczycie nazwa ramki jest czyszczona, więc odświeżenie albo nowe otwarcie gry zaczyna od polany (Patryk, 27 XI 16:51)
const zNazwy = () => { try { const m = /noc-mapa=(\w+)/.exec(window.name || ''); if (m) window.__nocStan = window.name; window.name = ''; return m && m[1]; } catch (e) { return null; } };
// Na czas testów (Patryk, 27 XI 23:09: „daj odrazu mape z bagien”, „jak wszytko bedzie grało to wtedy to zmienimy”): gra otwiera się na bagnie.
// Polana jest w menu pauzy („Próba: wróć na polanę”). Po testach: false.
export const START_NA_BAGNIE = false;
export const MAPA = ((m) => ['bagno', 'kurhan'].includes(m) ? m : 'polana')((globalThis.MAPA_NOCY || (typeof location !== 'undefined' && new URLSearchParams(location.search).get('mapa')) || ((n, p) => n || p)(typeof window !== 'undefined' && zNazwy(), zPamieci()) || (START_NA_BAGNIE ? 'bagno' : 'polana')));
export const BAGNO = MAPA === 'bagno';
// Kurhan (rozdział 3, Patryk 2 XII: „o wiele większa mapa”; docs/kurhan.md): 4× polana, droga z bagna od południa na północ do kurhanu,
// każda noc w innym obozie. Etap 1: mapa do chodzenia (ziemia, droga, kurhan, kamień rytualny, ognisko pierwszego obozu).
export const KURHAN = MAPA === 'kurhan';
// v231 (Patryk: „miało być etapowo, aż się dojdzie do kurhanu”): która noc Kurhanu (1–4), każda w innym obozie. Niesie ją stan
// przejścia (window.name / pamięć, jak przejście z polany na bagno); do prób ?noc=N w adresie.
export let NOC_KURHANU = KURHAN ? (() => {
  let n = 0;
  try { n = +new URLSearchParams(location.search).get('noc') || 0; } catch (e) { /* */ }
  if (!n) try { const m = /noc-stan=([^;]*)/.exec(globalThis.__nocStan || ''); if (m) n = +JSON.parse(decodeURIComponent(m[1])).nocKurhanu || 0; } catch (e) { /* */ }
  if (!n) try { const z = localStorage.getItem('noc-stan'); if (z) n = +JSON.parse(z).nocKurhanu || 0; } catch (e) { /* */ }
  return Math.max(1, Math.min(4, n || 1));
})() : 0;
export const SZER = KURHAN ? 6400 : 3200, WYS = KURHAN ? 4800 : 2400;

// Chata z Gemini (grafika/chata.webp, 951×951) w skali świata.
export const CHATA = { obrazSzer: 951, obrazWys: 951, skala: 0.62 };
CHATA.x = 1600 - (CHATA.obrazSzer * CHATA.skala) / 2;
CHATA.y = 1020 - 690 * CHATA.skala;               // podstawa ścian (690 w obrazie) leży na y = 1020
// Na bagnie chaty z polany nie ma: odsuwamy ją daleko poza mapę, więc jej obraz, ściany, drzwi i izba nikomu nie przeszkadzają.
if (BAGNO || KURHAN) { CHATA.x = -6000; CHATA.y = -6000; }
const zObrazu = (sx, sy) => ({ x: CHATA.x + sx * CHATA.skala, y: CHATA.y + sy * CHATA.skala });
CHATA.podstawa = zObrazu(0, 690).y;
CHATA.okno = zObrazu(597, 567);
CHATA.drzwi = zObrazu(462, 712);                  // przed drzwiami, na ziemi: tu się wchodzi i stąd wychodzi
// Bryła chaty na ziemi: od przedniej ściany (692) w głąb do 380 piksela obrazu, razem z kominem i prawą ścianą.
// Do 24 XI był tu tylko pas przy przedniej ścianie (585–692) i dało się wejść „w dach” (docs/chata.md).
CHATA.sciana = { a: zObrazu(165, 380), b: zObrazu(855, 692) };
// Chata od środka, jak w Tibii (Patryk, 24 XI 13:14; obraz bez dachu: grafika/chata-bez-dachu.webp, ten sam kadr).
// Izba to podłoga między ścianami; drzwi to przejście w przedniej ścianie. Ściany to prostokąty wokół izby,
// sprzęty to prostokąty w izbie. Liczby to piksele obrazu chaty, odczytane z obrazu bez dachu (Claude, 24 XI).
const prost = (x0, y0, x1, y1) => { const a = zObrazu(x0, y0), b = zObrazu(x1, y1); return { x0: a.x, y0: a.y, x1: b.x, y1: b.y }; };
CHATA.izba = prost(215, 432, 748, 670);
CHATA.przejscie = prost(427, 670, 503, 692);      // drzwi: w walce zamknięte
CHATA.prog = zObrazu(465, 681);                   // środek progu: stąd liczy się „przy drzwiach”, z obu stron
CHATA.skrzydlo = prost(429, 540, 505, 663);      // skrzydło drzwi na obrazie chaty z dachem (zawiasy po lewej)
CHATA.sciany = [
  prost(165, 380, 855, 432),                       // tylna, z kominem
  prost(165, 432, 215, 692),                       // lewa
  prost(748, 432, 855, 692),                       // prawa, kamienna
  prost(215, 670, 427, 692),                       // przednia, na lewo od drzwi
  prost(503, 670, 748, 692),                       // przednia, na prawo od drzwi
];
CHATA.sprzety = [
  prost(215, 432, 402, 535),                       // posłanie z wilczą skórą
  prost(450, 432, 590, 452),                       // palenisko
  prost(637, 445, 727, 566),                       // ława i stół
];
CHATA.poslanie = { ...zObrazu(330, 560), r: 42 }; // tu kładzie się spać
CHATA.palenisko = zObrazu(518, 410);              // ogień w izbie: tu świeci
CHATA.stol = { ...zObrazu(682, 592), r: 48 };     // stół przy ławie: przerabianie łupów (26 XI)
CHATA.drzwiOtwarte = false;                       // ustawia walka.js: drzwi otwiera E, w walce są zamknięte
CHATA.ploty = [
  // v178: odcinki leżą tam, gdzie płot dotyka ziemi na obrazie (wcześniej wzdłuż góry płotu i po skosie przez podwórko,
  // więc dało się stanąć w płocie): boczny od chaty do narożnika, narożnik w dół, oba przednie poziomo
  // v182 (Patryk: „stoisz w połowie płotu”, z lewej strony chaty): boczny płot liczony po jego podstawie na obrazie,
  // od rogu chaty (170, 690) skosem do (50, 790); wąski pas między płotem a ścianą chaty jest pełny i w dół do przedniego narożnika; wcześniej szedł przez podwórko
  // o 50–60 px za nisko, więc z zewnątrz wchodziło się w plecionkę
  [[170, 690], [80, 735]], [[80, 735], [50, 790]], [[50, 790], [100, 893]],
  [[100, 893], [385, 899]], [[532, 898], [705, 900]],   // v188 (Antigravity, nagranie polany 0:55–1:15: zahaczał o furtkę): przejście szersze o ~20 j.
].map(([p, q]) => [zObrazu(p[0], p[1]), zObrazu(q[0], q[1])]);
// v182: boczny płot widać z ukosa, więc zasłania pas ziemi na lewo i za sobą (wysokość plecionki ~120 px obrazu).
// Ten pas jest pełny: z zewnątrz nie da się stanąć „w plecionce”, a z podwórka trzyma podstawa płotu.
CHATA.plotBok = [[170, 690], [80, 735], [50, 790], [100, 893], [60, 900], [15, 820], [15, 640], [100, 500], [168, 470]].map(([x, y]) => zObrazu(x, y));

// Na bagnie „ognisko” to żar pod kotłem wiedźmy przed jej chatą: ten sam ogień do pilnowania, inne miejsce.
// v197 (Patryk, 1 XII: „za blisko furtki chaty”): na polanie ognisko z kręgiem 140 niżej, na otwartym placyku
// Kurhan: cztery obozy na cztery noce, coraz bliżej kurhanu (docs/kurhan.md). Na razie ognisko stoi w pierwszym.
export const OBOZY = KURHAN ? [{ x: 3300, y: 3900, nazwa: 'karawana' }, { x: 2250, y: 2600, nazwa: 'ruiny' }, { x: 4700, y: 2420, nazwa: 'grobowiec' }, { x: 3450, y: 1660, nazwa: 'kamień' }] : [];   // v231: grobowiec i kamień: ognisko odsunięte od ściany i z drogi
// Kopiec kurhanu (grafika/kurhan/kurhan.webp 1600×1100, podstawa wejścia w ~0,9 wysokości) i kamień rytualny przed nim.
// v222 (Patryk, 2 XII: „żeby zobaczyć coś mapy, a nie tylko skupiać się na drodze… trochę eksploracji”): zakątki z dala od drogi.
// Nic do nich nie prowadzi i nic ich nie wskazuje z daleka; złote błyski widać dopiero z bliska. Kształty rysowane kodem, do czasu grafik Ati.
// kamienie: stojące bryły (nagrobki, gruz), dx/dy od środka, w/h w jednostkach świata; zderzają się jak pnie (niskie: przewrót je przeskakuje).
export const ZAKATKI = KURHAN ? (() => {
  let z = 7; const l = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
  const cmentarz = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) if (l() < 0.85) cmentarz.push({ dx: (c - 1.5) * 95 + (l() - 0.5) * 24, dy: (r - 1) * 80 + (l() - 0.5) * 16, w: 30 + l() * 14, h: 38 + l() * 26, krzywy: (l() - 0.5) * 0.5, krzyz: l() < 0.35 });
  const wieza = [];
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; if (i % 5 === 3) continue; wieza.push({ dx: Math.cos(a) * 120, dy: Math.sin(a) * 70, w: 46 + l() * 20, h: i % 3 ? 30 + l() * 40 : 90 + l() * 70, mur: true }); }
  for (let i = 0; i < 7; i++) wieza.push({ dx: 150 + l() * 120, dy: (l() - 0.5) * 160, w: 24 + l() * 16, h: 14 + l() * 10, mur: true });
  return [
    { id: 'cmentarz', x: 1000, y: 3960, r: 260, kamienie: cmentarz },   // v239: za odsuniętym murem,
    { id: 'wieza', x: 5550, y: 3750, r: 260, kamienie: [] },   // v235: wieża z grafiki (BUDOWLE wieza-ruina)
    { id: 'jezioro', x: 1150, y: 1350, r: 420, kamienie: [] },
    { id: 'wisielec', x: 5450, y: 1150, r: 200, kamienie: [] },
    { id: 'kopalnia', x: 480, y: 2350, r: 200, kamienie: [] },   // v235: kopalnia z grafiki (BUDOWLE)
  ];
})() : [];
// v224 (grafiki Ati, 2 XII 12:20): budowle obozów. x, y: środek podstawy (dół obrazu), szer w jednostkach świata, h: wysokość obrazu
// względem szerokości. kola: zderzenia [dx, dy, promień, niski] od podstawy; elipsa: zderzenie całej bryły. Sortowanie po y (głębia 2,5D),
// a gdy bohater stoi za budowlą, ta przygasa jak drzewo.
export const BUDOWLE = KURHAN ? [
  { rys: 'karawana', x: 3570, y: 3820, szer: 380, h: 673 / 1168, kola: [[40, -40, 55], [125, -50, 48], [-45, -30, 40], [-130, -10, 22]] },
  { rys: 'karawana-skrzynie', x: 3660, y: 3975, szer: 200, h: 521 / 768, kola: [[-35, -28, 38], [40, -28, 38]] },
  { rys: 'karawana-kon', lezy: true, x: 2880, y: 3870, szer: 240, h: 467 / 704, kola: [[0, -28, 45, true]] },   // v229 (Patryk: „stoję na głowie konia”): zderzenie całego ciała z kola-budowli.js
  // v239 (Patryk: „rozplanować, jakby te budynki stały, gdyby to miasto nie zostało opuszczone, i tak rozłożyć z drogami”):
  // trzy rzędy domów, każdy frontem (drzwi na lewej ścianie) do swojej ulicy, a między rzędami tyle miejsca, żeby ulicy nie zasłaniał dom przed nią.
  // Rząd północny przy ulicy Północnej (y 2395): kamienica, katedra, ratusz naprzeciw rynku. Rząd środkowy przy trakcie (y 2910): karczma,
  // piekarnia, a na wschodzie rynek z obozem i studnią. Rząd południowy przy ulicy Południowej (y 3420): kuźnie i domy rzemieślników.
  // Ulica Kościelna (x 1340) łączy wszystkie trzy i wychodzi wyrwą w murze do kościoła i cmentarza. Karczma stoi za bramą, przy drodze.
  { rys: 'ruiny-kamienica', x: 1060, y: 2330, szer: 330, h: 1152 / 874 },
  { rys: 'ruiny-katedra', x: 1700, y: 2330, szer: 500, h: 958 / 1104 },
  { rys: 'ruiny-ratusz', x: 2250, y: 2335, szer: 460, h: 1086 / 1104 },
  { rys: 'ruiny-karczma-duza', x: 1075, y: 2850, szer: 440, h: 1081 / 1104 },
  { rys: 'ruiny-piekarnia', x: 1600, y: 2850, szer: 380, h: 1037 / 1104, lustro: true },
  { rys: 'ruiny-kuznia-duza', x: 1080, y: 3360, szer: 400, h: 1078 / 1104 },
  { rys: 'ruiny-dom-spalony', x: 1580, y: 3360, szer: 340, h: 948 / 922 },
  { rys: 'ruiny-dom', x: 1950, y: 3360, szer: 340, h: 948 / 922, lustro: true },
  { rys: 'ruiny-dom-2', x: 2265, y: 3355, szer: 260, h: 973 / 672 },
  { rys: 'ruiny-kuznia', x: 2550, y: 3360, szer: 300, h: 973 / 800 },
  { rys: 'ruiny-karczma', x: 2900, y: 2850, szer: 280, h: 973 / 808 },                       // karczma za bramą, przy trakcie
  { rys: 'ruiny-kosciol', x: 1330, y: 3960, szer: 260, h: 973 / 609 },                       // za murem, przy cmentarzu
  { rys: 'ruiny-dom-2-omszaly', x: 1640, y: 3980, szer: 240, h: 973 / 672, lustro: true },   // kaplica cmentarna
  // resztki na rynku i przy bramie
  { rys: 'ruiny-3', x: 2700, y: 2985, szer: 270, h: 992 / 863, kola: [[-96, -20, 32], [96, -20, 32]] },   // brama: trakt przechodzi pod łukiem
  { rys: 'ruiny-1', x: 2560, y: 2660, szer: 300, h: 992 / 867, kola: [[-100, -20, 34], [-30, -26, 34], [40, -30, 34], [108, -16, 28]] },
  { rys: 'ruiny-2', x: 2440, y: 2820, szer: 260, h: 990 / 885, kola: [[-48, -32, 46], [62, -36, 40, true]] },   // kolumna, pręgierz na rynku
  { rys: 'ruiny-4', x: 620, y: 3120, szer: 300, h: 992 / 957, kola: [[-20, -50, 70], [70, -70, 55]] },          // schody za murem
  // mury: północny i zachodni jak były, południowy odsunięty za trzeci rząd
  { rys: 'mur-poziomy', x: 1250, y: 1960, szer: 700, h: 246 / 1155 },
  { rys: 'mur-poziomy', x: 1950, y: 1960, szer: 700, h: 246 / 1155, lustro: true },
  { rys: 'mur-baszta', x: 2480, y: 1990, szer: 340, h: 463 / 603 },
  { rys: 'mur-naroznik', x: 790, y: 2040, szer: 340, h: 463 / 590 },
  { rys: 'mur-prosty', x: 780, y: 2330, szer: 300, h: 463 / 447, lustro: true },
  { rys: 'mur-wyrwa', x: 780, y: 2840, szer: 300, h: 463 / 479 },                             // trakt wychodzi tą wyrwą do kopalni
  { rys: 'mur-prosty', x: 780, y: 3400, szer: 300, h: 463 / 447, lustro: true },
  { rys: 'mur-poziomy', x: 1270, y: 3660, szer: 700, h: 246 / 1155, wylom: [1290, 1390] },                        // Kościelna wychodzi wyłomem w tym murze do kościoła
  { rys: 'mur-poziomy', x: 1970, y: 3660, szer: 700, h: 246 / 1155, lustro: true, wylom: [1850, 1930] },
  { rys: 'mur-poziomy', x: 2480, y: 3660, szer: 340, h: 246 / 1155 },
  // rynek i ulice
  { rys: 'studnia', x: 1960, y: 2600, szer: 170, h: 720 / 581 },
  { rys: 'posag-rozbity', x: 2470, y: 2480, szer: 170, h: 293 / 461 },
  { rys: 'wozek', x: 1190, y: 2985, szer: 170, h: 403 / 461 },                                 // porzucony na trakcie
  { rys: 'beczki', x: 2560, y: 2340, szer: 110, h: 338 / 461 },
  { rys: 'beczki', x: 2760, y: 2830, szer: 110, h: 338 / 461, lustro: true },                  // pod karczmą
  { rys: 'skrzynie', x: 1830, y: 2850, szer: 120, h: 453 / 461 },                             // przed piekarnią
  { rys: 'szyld', x: 3010, y: 2880, szer: 90, h: 461 / 274 },
  { rys: 'gruz', x: 2120, y: 3330, szer: 200, h: 344 / 461 },
  { rys: 'belki', x: 1330, y: 3150, szer: 150, h: 319 / 461 },                               // zwalone na Kościelną
  { rys: 'kraweznik', plaskie: true, x: 1720, y: 2960, szer: 130, h: 302 / 461 },
  { rys: 'kraweznik', plaskie: true, x: 2050, y: 3465, szer: 130, h: 302 / 461, lustro: true },
  { rys: 'kraweznik', plaskie: true, x: 900, y: 2440, szer: 130, h: 302 / 461 },
  { rys: 'kopalnia', x: 480, y: 2370, szer: 400, h: 830 / 841 },
  { rys: 'wieza-ruina', x: 5550, y: 3790, szer: 420, h: 905 / 922 },
  { rys: 'wisielec', x: 5548, y: 1170, szer: 480, h: 1080 / 1067, kola: [[-98, -30, 40], [-98, -70, 36]], drzewo: true },
  { rys: 'lodz', x: 1250, y: 1330, szer: 220, h: 901 / 852 },
  { rys: 'menhir-1', x: 2050, y: 1420, szer: 77, h: 589 / 285 },
  { rys: 'menhir-2', x: 2210, y: 1360, szer: 71, h: 589 / 262 },
  { rys: 'menhir-3', x: 2370, y: 1420, szer: 76, h: 589 / 280 },
  { rys: 'menhir-1', x: 2380, y: 1560, szer: 77, h: 589 / 285, lustro: true },
  { rys: 'menhir-2', x: 2040, y: 1570, szer: 71, h: 589 / 262, lustro: true },
  { rys: 'menhir-lezy', x: 2220, y: 1630, szer: 120, h: 237 / 461 },
  { rys: 'grobowiec', x: 4700, y: 2250, szer: 440, h: 868 / 1134, elipsa: { x: 4700, y: 2135, rx: 205, ry: 95 }, prost: { x0: 4500, x1: 4900, y0: 2050, y1: 2242 } },   // v229 (Ati: wchodził w prawą przednią ścianę): prostokąt pod ścianami; elipsa zostaje tylko na cień
] : [];
// v234: bruk miasta (bruk-ruin od Ati): ulice [x1, y1, x2, y2, szerokość], place (elipsy); ramka: tu nie rośnie las
// v239 (Patryk: „porozwalane drogi, co prowadzą do budynków… jakby to miasto nie zostało kiedyś opuszczone”): miasto z planem ulic.
// Trakt kupiecki wchodzi od drogi na wschodzie, przez rynek (obóz) i plac ze studnią, wychodzi wyrwą na zachodzie do kopalni.
// Ulica Kościelna z północy na południe: od placu przed katedrą, przez studnię, wyrwą w murze do kościoła za miastem.
// Dwie boczne uliczki (pod murem północnym i za ratuszem) wpadają we wschodnią drogę; do drzwi domów prowadzą wąskie dróżki.
// ulice: p punkty osi, w szerokość (DROGA_SZER = 74); place: elipsy z bruku (rynek, studnia, katedra). Rysunek: rysowanie.js (bruk miasta).
export const MIASTO = KURHAN ? { ramka: { x0: 820, y0: 1900, x1: 2660, y1: 3680 },
  ulice: [
    { nazwa: 'polnocna', w: 80, p: [[880, 2400], [1340, 2398], [1800, 2402], [2250, 2398], [2560, 2402], [2700, 2378]] },
    { nazwa: 'poludniowa', w: 80, p: [[880, 3425], [1340, 3422], [1800, 3428], [2300, 3420], [2750, 3415], [3150, 3405], [3500, 3445]] },
    { nazwa: 'koscielna', w: 80, p: [[1340, 2330], [1340, 2398], [1345, 2700], [1340, 2912], [1338, 3200], [1340, 3422], [1335, 3640], [1300, 3800], [1310, 3930]] },
    { nazwa: 'trakt', w: 108, p: [[3300, 2900], [2950, 2908], [2700, 2912], [2400, 2905], [2000, 2918], [1700, 2912], [1340, 2914], [1000, 2908], [800, 2918], [640, 2800], [560, 2620], [520, 2440]] },
    // dróżki od drzwi do ulicy (drzwi na lewej ścianie, w lustrze na prawej) i ścieżka na cmentarz
    { w: 50, p: [[1600, 2290], [1560, 2350], [1560, 2400]] },
    { w: 50, p: [[2150, 2300], [2120, 2360], [2120, 2400]] },
    { w: 46, p: [[985, 2300], [970, 2400]] },
    { w: 50, p: [[990, 2810], [975, 2912]] },
    { w: 46, p: [[1680, 2815], [1690, 2912]] },
    { w: 46, p: [[990, 3320], [990, 3422]] },
    { w: 46, p: [[1505, 3325], [1495, 3422]] },
    { w: 46, p: [[2025, 3325], [2030, 3422]] },
    { w: 46, p: [[2205, 3325], [2200, 3420]] },
    { w: 46, p: [[2485, 3325], [2480, 3418]] },
    { w: 50, p: [[2840, 2815], [2830, 2908]] },
    { w: 44, p: [[1310, 3880], [1150, 3930], [1000, 3960]] },
  ].map(u => ({ ...u, pkt: gladka(u.p.map(([x, y]) => ({ x, y }))) })),
  // rynek z obozem, plac przed katedrą, placyk przed kościołem
  place: [{ x: 2230, y: 2660, rx: 360, ry: 225 }, { x: 1560, y: 2430, rx: 200, ry: 70 }, { x: 1320, y: 3965, rx: 130, ry: 60 }] } : null;
// v239: czy punkt leży na ulicy albo placu miasta (chwasty i detale omijają bruk)
export const naUlicy = (x, y, m = 0) => !!MIASTO && (MIASTO.place.some(p => ((x - p.x) / (p.rx + m)) ** 2 + ((y - p.y) / (p.ry + m)) ** 2 < 1)
  || MIASTO.ulice.some(u => u.pkt.some(p => Math.hypot(p.x - x, p.y - y) < u.w / 2 + m)));
export const wMiescie = (x, y, m = 0) => !!MIASTO && x > MIASTO.ramka.x0 - m && x < MIASTO.ramka.x1 + m && y > MIASTO.ramka.y0 - m && y < MIASTO.ramka.y1 + m;
export const KOPIEC = KURHAN ? { x: 3200, y: 1000, szer: 1400, zderzenie: { x: 3200, y: 611, rx: 610, ry: 295 },   // v226: elipsa po podstawie kopca (było y 720, ry 250: dało się wejść na boki)
  boki: [{ x: 2670, y: 760, rx: 150, ry: 150 }, { x: 3745, y: 720, rx: 160, ry: 160 }],   // v226: boczne zbocza (nie da się wejść na stok)
  menhiry: [[2780, 892, 34], [3620, 892, 34], [2593, 640, 30], [3780, 590, 30], [2955, 450, 28], [3500, 420, 28]] } : null;
export const KAMIEN_RYT = KURHAN ? { x: 3200, y: 1330, szer: 300, zderzenie: { x: 3200, y: 1278, rx: 138, ry: 110 } } : null;   // v230 (Patryk: bohater stał w połowie na krawędzi płyty): elipsa na całą płytę
export const OGNISKO = KURHAN ? { x: OBOZY[NOC_KURHANU - 1].x, y: OBOZY[NOC_KURHANU - 1].y, promien: 28 } : BAGNO ? { x: 1600, y: 1120, promien: 30 } : { x: zObrazu(455, 1030).x, y: zObrazu(455, 1030).y + 140, promien: 28 };
export const START = { x: OGNISKO.x + 90, y: OGNISKO.y + 40 };
// Stos drewna pod ścianą chaty, na lewo od drzwi (w obrazie chaty x 200–340, y 580–690): tu bierze się polano do ogniska.
export const STOS_DREWNA = KURHAN ? { x: OGNISKO.x - 30, y: OGNISKO.y + 125 } : BAGNO ? { x: 1395, y: 1085 } : zObrazu(270, 725);

// Mgły na skraju lasu. Z nich wychodzą potwory (pomysł Patryka, 23 XI).
export const MGLY = KURHAN ? {
  zachod: { x: OGNISKO.x - 1000, y: OGNISKO.y - 100, r: 280 },
  wschod: { x: OGNISKO.x + 1000, y: OGNISKO.y - 250, r: 280 },
  poludnie: { x: OGNISKO.x + 150, y: OGNISKO.y + 700, r: 300 },
} : {
  zachod: { x: 560, y: 1380, r: 280 },
  wschod: { x: 2660, y: 1180, r: 280 },
  poludnie: { x: 1720, y: 2060, r: 300 },
};

// Totemy na miejscu mgieł (Patryk, 24 XI 18:20: „zamiast mgły to potwory mogłyby się pojawiać przez te kamienie i totemy”).
// Rysunki i pętla fioletowego dymu z filmu Przemka (narzedzia/wytnij-z-arkuszy.py). wys: wysokość w jednostkach świata.
// 27 XI (Patryk: „nie wiem, czy te totemy w ogóle są potrzebne”): potwory przychodzą z portali, więc zostaje jeden totem z czaszką,
// jako znak dawnego mieszkańca (wstęp: „Kość i pióra na palu”). Rogi, obelisk i kamień zdjęte.
export const TOTEMY = BAGNO ? [
  { mgla: 'wschod', rys: 'totem_czaszka', x: 2580, y: 1050, wys: 175, promien: 30 },   // bagno: kamień ze znakiem (na razie rysunek totemu)
] : KURHAN ? [
  { mgla: 'zachod', rys: 'totem_czaszka', x: 2300, y: 3800, wys: 175, promien: 30 },   // v231: słup stoi przy karawanie, nie wędruje z obozem
] : [
  { mgla: 'zachod', rys: 'totem_czaszka', x: MGLY.zachod.x, y: MGLY.zachod.y, wys: 175, promien: 30 },
];

// ---------- Bagno (27 XI, Patryk: „inna mapa ma być”) ----------
// Woda jest wszędzie, ląd to wyspy (elipsy), grobla od południa (DROGA) i kładki między wyspami. Na środkowej wyspie
// chata wiedźmy na palach (na razie zastępcza) i kocioł. glebia(): mniej niż 0 to ląd, 0–1 płytka woda (brnie się), ponad 1 głęboka (nie do przejścia).
export const WYSPY = BAGNO ? [
  { x: 1600, y: 1150, rx: 430, ry: 260 },      // środkowa: ognisko; chata wiedźmy stoi nad wodą przy jej północnym brzegu
  { x: 720, y: 980, rx: 300, ry: 190 },        // zachodnia: wóz rycerza
  { x: 2520, y: 1080, rx: 300, ry: 190 },      // wschodnia: kamień ze znakiem
  { x: 760, y: 1790, rx: 260, ry: 160 },       // południowo-zachodnia
  { x: 2400, y: 1820, rx: 280, ry: 170 },      // południowo-wschodnia
  { x: 1650, y: 380, rx: 340, ry: 150 },       // północna
  { x: 380, y: 420, rx: 200, ry: 130 },
  { x: 2880, y: 430, rx: 210, ry: 130 },
  { x: 2050, y: 2200, rx: 170, ry: 90 },
] : [];
// Pochodnie na palach (27 XI 20:54, Patryk: „robimy coś innego”; pomysł Claude'a z docs/bagno.md, punkt 8): po jednej na zewnętrznych
// wyspach. Zapala się je E, mgła z wody gasi je w nocy, a z wody przy płonącej pochodni topielce nie wychodzą.
export const LATARNIE = BAGNO ? [{ x: 820, y: 900 }, { x: 2440, y: 1020 }, { x: 700, y: 1740 }, { x: 2470, y: 1770 }, { x: 1520, y: 360 }] : [];
// Losowy punkt suchego lądu na wyspie i (zioła)
export function punktNaWyspie(i) {
  const w = WYSPY[i]; if (!w) return null;
  for (let k = 0; k < 40; k++) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.72, p = { x: w.x + Math.cos(a) * w.rx * r, y: w.y + Math.sin(a) * w.ry * r };
    if (glebia(p.x, p.y) < -0.3 && LATARNIE.every(l => Math.hypot(l.x - p.x, l.y - p.y) > 50)) return p;
  }
  return null;
}
export const KLADKI = BAGNO ? [
  { a: { x: 1185, y: 1120 }, b: { x: 1005, y: 1010 }, szer: 24 },   // środek – zachód
  { a: { x: 2020, y: 1130 }, b: { x: 2235, y: 1090 }, szer: 24 },   // środek – wschód
  { a: { x: 1965, y: 1020 }, b: { x: 1900, y: 470 }, szer: 22 },    // środek – północ, obok chaty
  { a: { x: 720, y: 1165 }, b: { x: 760, y: 1635 }, szer: 22 },     // zachód – południowy zachód
  { a: { x: 2500, y: 1265 }, b: { x: 2420, y: 1655 }, szer: 22 },   // wschód – południowy wschód
  { a: { x: 430, y: 500 }, b: { x: 620, y: 840 }, szer: 22 },      // 28 XI: wysepka na północnym zachodzie wyglądała na ląd, a nie było na nią wejścia
  { a: { x: 2830, y: 520 }, b: { x: 2640, y: 930 }, szer: 22 },     // 28 XI: tak samo wysepka na północnym wschodzie
] : [];
// Chata wiedźmy na palach z Gemini (Patryk, 27 XI 16:55): dwa obrazy w tym samym kadrze, z dachem i bez dachu (wnętrze).
// Obraz 2048 px, w świecie 0,4 jednostki na piksel: piksel (ix, iy) leży w (X0 + 0,4·ix, Y0 + 0,4·iy).
// Chata stoi nad wodą przy północnym brzegu środkowej wyspy (Patryk, 27 XI 17:18: „stoję jakby na grafice” między palami).
// Chodzi się tylko po podłodze izby, po pomoście i po kładce; reszta pod chatą to głęboka woda.
// Wielokąty obrysowane na obrazie, w jednostkach świata. Ściana frontowa oddziela izbę od pomostu, z przerwą na drzwi.
export const CHATA_WIEDZMY = BAGNO ? (() => {
  const X0 = 1208, Y0 = 288, s = 0.4, w = (ix, iy) => ({ x: X0 + s * ix, y: Y0 + s * iy });
  // przed kotłem pomost kończy się na kamieniach (28 XI: przechodził przodem przez ogień), za kotłem jest przejście
  // 28 XI 21:24 (Jozz, zrzuty): lewa część pomostu, od otwartego skrzydła drzwi w lewo, i koniec za kotłem za narożnym słupem
  // nie są do chodzenia. Zostaje pas od drzwi do kotła; pomost kończy się na kotle. Było: od w(405, 1172) do w(1700, 1252).
  const pomost = [w(990, 1258), w(1040, 1412), w(1345, 1338), w(1372, 1292), w(1470, 1283), w(1470, 1150), w(1450, 1148), w(1330, 1212), w(1014, 1252)];
  // Podłoga izby tylko po deskach, które widać na obrazie wnętrza (Patryk, 28 XI 02:36: stał na stole, na półkach i na ścianie).
  // Od tyłu półki i świeca, z lewej stół i ściana, z prawej beczki i dzbany, z przodu ściana frontowa z drzwiami.
  // 28 XI 11:30 (Patryk, zrzut: stał przy stole i wyglądał, jakby stał na nim): obrys liczy środek bohatera, a on ma 18 j. szerokości w każdą
  // stronę. Przy stole, beczkach i dzbanie brzeg jest więc o pół bohatera dalej od rysunku, żeby postać nie wchodziła na meble.
  const izba = [w(965, 905), w(1015, 905), w(1015, 935), w(1095, 935), w(1095, 905), w(1210, 900), w(1215, 1080), w(1290, 1150),
    w(1440, 1150), w(1440, 1160), w(1330, 1212), w(1135, 1245), w(1000, 1250), w(880, 1230), w(890, 1110), w(940, 1060), w(965, 995)];   // koniec stołu z korzeniami sięga x 912, noga y 986
  return {
    X0, Y0, s, w, x: 1630, y: 790,
    izba, pomost,
    // cały dom od ściany do ściany (Patryk, 28 XI 02:45: potwory przechodziły przez chatę): poza izbą nikt tu nie wejdzie
    dom: [w(430, 800), w(1475, 800), w(1475, 1144), w(1330, 1206), w(1135, 1239), w(1000, 1244), w(436, 1152)],   // przód tuż za podłogą izby: przez próg nie ma szczeliny
    drzwi: { x0: 1608, x1: 1657, y: 788 },                             // otwór między skrzydłem a słupem
    drzwiOdc: [w(985, 1252), w(1140, 1245)],                           // zamknięte drzwi: ściana; otwiera i zamyka E (walka.js)
    skrzydlo: [w(905, 1365), w(990, 1272)],                            // otwarte skrzydło stoi na pomoście, po lewej od otworu
    // obrazy (współrzędne obrazu 2048): łata drzwi i to, co w izbie stoi przed bohaterem (rysowanie.js)
    lataDrzwi: [[870, 1060], [972, 972], [1122, 960], [1122, 1262], [995, 1292], [905, 1378], [868, 1352]],
    przod: [[[400, 1000], [490, 930], [870, 1060], [972, 978], [995, 985], [995, 1290], [905, 1372], [840, 1352], [440, 1160], [400, 1140]],
      [[1120, 912], [1180, 912], [1180, 1168], [1208, 1168], [1208, 1250], [1180, 1262], [1120, 1265]],
      [[1208, 1200], [1455, 1085], [1455, 640], [1600, 640], [1600, 1150], [1460, 1140], [1208, 1252]]],
    kladka: { a: w(1170, 1390), b: w(1500, 1870), szer: 40 },           // kładka z pomostu na wyspę (jest na obrazie)
    sciany: [[w(443, 1158), w(1000, 1250)], [w(1135, 1245), w(1330, 1212), w(1450, 1148)],   // frontowa: lewa i prawa od drzwi
      [w(443, 1158), w(470, 1050), w(480, 840)], [w(1450, 1148), w(1460, 1060), w(1460, 840)]],   // boczne: do izby wchodzi się tylko drzwiami (27 XI: wszedł bokiem przy kotle)
    // kocioł stoi na kamieniach (obraz: misa 1130–1240, kamienie i ogień 1245–1295). 28 XI 11:30 (Patryk, „koleny”: stał na kotle):
    // podstawa i zderzenie to plama kamieni, spłaszczona jak podłoga w rzucie z góry; obraz kotła osobno, przed tym, kto stoi za nim.
    kociol: { ...w(1445, 1265), promien: 34, plaski: 2.4 },
    obrysKotla: [[1415, 1080], [1475, 1080], [1478, 1126], [1502, 1134], [1514, 1160], [1510, 1238], [1520, 1262], [1506, 1292], [1440, 1302],
      [1392, 1296], [1370, 1288], [1360, 1270], [1368, 1200], [1360, 1165], [1374, 1134], [1412, 1126]],
    // Pod pomostem (Patryk, 27 XI 23:30: „ja chodze po tych słupkach jak po powiezchni”): ląd wyspy wchodził między słupy.
    // Ten pas jest teraz wodą, a pomost i kładka zostają do chodzenia. Obrys od przedniej krawędzi pomostu do podstaw słupów z zapasem.
    // v187 (Patryk, nagranie bagna 7:21: wiedźma „weszła w domek” i znikła): lewa część pomostu, za otwartym skrzydłem, leży pod
    // obrazem chaty. Bohater tam nie chodził (woda w glebia), ale potwory i wiedźma tak, i chata je zasłaniała. Teraz pełna dla wszystkich.
    // Liczy się razem z domem (domZPomostem): kto tam stanie, idzie na najbliższy brzeg całości, nie z powrotem pod ścianę.
    domZPomostem: [w(430, 800), w(1475, 800), w(1475, 1144), w(1330, 1206), w(1135, 1239), w(1000, 1244), w(990, 1262), w(1035, 1415), w(985, 1445), w(340, 1160), w(330, 1135), w(436, 1140)],
    pod: [w(360, 1150), w(990, 1440), w(1730, 1240), w(1750, 1600), w(1680, 1830), w(1360, 1960), w(1210, 1880), w(1040, 1900), w(880, 1845), w(660, 1725), w(480, 1600), w(360, 1330)],   // v191 (Antigravity, bagno 3 0:32: wchodził między pale z lewej): brzeg wody pod pomostem ~30 j. dalej od pali
    slupy: [w(480, 1460), w(660, 1580), w(873, 1700), w(980, 1773), w(1207, 1840), w(1353, 1927), w(1633, 1800), w(1347, 1467), w(1460, 1453), w(1640, 1547)],   // podstawy słupów na obrazie: twarde
    podstawa: 750,                                                     // zIndex chaty z dachem: kto stoi na pomoście, jest przed nią
    strefa: { x0: 1270, y0: 545, x1: 1990, y1: 935 },                  // pod chatą i za nią woda; tu nie rosną drzewa ani trzciny
    bryla: { x0: 1330, y0: 380, x1: 1935, y1: 885 },
  };
})() : null;
const wWielokacie = (x, y, w) => { let c = false; for (let i = 0, j = w.length - 1; i < w.length; j = i++) { const a = w[i], b = w[j]; if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) c = !c; } return c; };
const odWielokata = (x, y, w) => { if (wWielokacie(x, y, w)) return 0; let m = Infinity; for (let i = 0, j = w.length - 1; i < w.length; j = i++) m = Math.min(m, odOdcinka(x, y, w[j], w[i])); return m; };
export const odIzbyWiedzmy = (p) => CHATA_WIEDZMY ? odWielokata(p.x, p.y, CHATA_WIEDZMY.izba) : Infinity;   // v191: do progu dachu z zapasem
export const wIzbieWiedzmy = (p) => !!CHATA_WIEDZMY && (wWielokacie(p.x, p.y, CHATA_WIEDZMY.izba) || odWielokata(p.x, p.y, CHATA_WIEDZMY.izba) < 5);   // z zapasem: przy samej ścianie też w izbie (28 XI: w rogu znikał pod dachem)
const szumBrzegu = (x, y) => 0.5 * Math.sin(x * 0.013 + y * 0.007) + 0.3 * Math.sin(x * 0.031 - y * 0.023) + 0.2 * Math.sin(-x * 0.05 + y * 0.061);
const najblizszyNaBrzegu = (p, w) => {                                // najbliższy punkt na obwodzie wielokąta
  let n = { x: p.x, y: p.y, d: Infinity };
  for (let i = 0, j = w.length - 1; i < w.length; j = i++) {
    const a = w[j], b = w[i], dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy;
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L)), x = a.x + t * dx, y = a.y + t * dy, d = Math.hypot(p.x - x, p.y - y);
    if (d < n.d) n = { x, y, d };
  }
  return n;
};
const odOdcinka = (x, y, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy; let t = ((x - a.x) * dx + (y - a.y) * dy) / L; t = Math.max(0, Math.min(1, t)); return Math.hypot(x - a.x - t * dx, y - a.y - t * dy); };
const PAS_PLYTKI = 0.35;                        // szerokość płytkiej wody za brzegiem, jako część promienia wyspy
function naWyspie(x, y) { let q = 99; for (const w of WYSPY) { const dx = (x - w.x) / w.rx, dy = (y - w.y) / w.ry; q = Math.min(q, Math.sqrt(dx * dx + dy * dy)); } return q; }
export function glebia(x, y) {
  if (!BAGNO) return -1;
  let d = naWyspie(x, y);
  const cw = CHATA_WIEDZMY, st = cw.strefa;
  if (wWielokacie(x, y, cw.pod)) d = Math.max(d, 2.2);                   // między słupami chaty: woda, nie ląd (pomost i kładka niżej wracają)
  if (x > st.x0 && x < st.x1 && y > st.y0 && y < st.y1) {             // chata nad wodą: ląd tylko na podłodze i pomoście
    const e = Math.min(x - st.x0, st.x1 - x, y - st.y0, st.y1 - y), f = Math.min(1, e / 90);   // miękko od brzegów strefy
    if (d < 1.6) d += (1.6 - d) * f * f * (3 - 2 * f);
    d = Math.min(d, 0.5 + odWielokata(x, y, cw.izba) / 6, 0.5 + odWielokata(x, y, cw.pomost) / 6);   // pomost bez zapasu: krawędź to krawędź
  }
  if (DROGA_GOTOWA) d = Math.min(d, odDrogi(x, y) / (DROGA_SZER * 0.44));   // grobla: brzeg wody tam, gdzie kończy się narysowana droga (27 XI: stał obok niej w wodzie)
  for (const k of KLADKI) d = Math.min(d, odOdcinka(x, y, k.a, k.b) / k.szer);
  d = Math.min(d, odOdcinka(x, y, cw.kladka.a, cw.kladka.b) / cw.kladka.szer);
  d *= 1 + 0.07 * szumBrzegu(x, y);
  return (d - 1) / PAS_PLYTKI;
}
let DROGA_GOTOWA = false;
export const wPlytkiej = (p) => { const g = glebia(p.x, p.y); return g > 0 && g <= 1; };
export const wGlebokiej = (p) => glebia(p.x, p.y) > 1;
// Punkt w głębokiej wodzie tuż za płycizną, 180–420 od celu: stąd wynurza się topielec.
export function punktZWody(cel, unikaj = []) {                          // unikaj: [{x, y, r}], np. płonące pochodnie
  let naj = null;
  for (let i = 0; i < 60; i++) {
    const a = Math.random() * Math.PI * 2, r = 180 + Math.random() * 240, p = { x: cel.x + Math.cos(a) * r, y: cel.y + Math.sin(a) * r * 0.8 };
    if (p.x < 40 || p.y < 70 || p.x > SZER - 40 || p.y > WYS - 40) continue;
    if (unikaj.some(u => Math.hypot(u.x - p.x, u.y - p.y) < u.r)) continue;
    if (BAGNO && p.x > 1340 && p.x < 1930 && p.y > 400 && p.y < 1080) continue;   // nie spod chaty ani spod pomostu (28 XI 02:45)
    const g = glebia(p.x, p.y);
    if (g > 1.02 && g < 1.6) return p;
    if (g > 1 && (!naj || g < naj.g)) naj = { ...p, g };
  }
  return naj;
}

// Drzewa: gęsty las dookoła, pusta polana w środku, prześwity przy mgłach.
let ziarno = 11;
const los = () => { ziarno = (ziarno + 0x6D2B79F5) | 0; let t = Math.imul(ziarno ^ (ziarno >>> 15), 1 | ziarno); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

export const DRZEWA = [];
(function posadzLas() {
  if (BAGNO) {                                                   // martwe drzewa na wyspach i trochę w płytkiej wodzie; nie przy chacie i kotle
    for (let i = 0; i < 8000 && DRZEWA.length < 150; i++) {
      const x = 40 + los() * (SZER - 80), y = 90 + los() * (WYS - 110), q = naWyspie(x, y);
      if (q > 1.25 || (q > 1 && los() < 0.6)) continue;
      { const B = CHATA_WIEDZMY.bryla; if (x > B.x0 - 40 && x < B.x1 + 40 && y > B.y0 - 60 && y < B.y1 + 260) continue; }   // chata i jej kładka
      const cx = (x - 1600) / 430, cy = (y - 1150) / 260; if (cx * cx + cy * cy < 0.85 * 0.85) continue;   // środkowa wyspa wolna: tu się walczy
      if (LATARNIE.some(l => Math.abs(x - l.x) < 140 && y > l.y - 90 && y < l.y + 280)) continue;   // drzewo nie zasłania pochodni
      if (DRZEWA.some(d => Math.hypot(d.x - x, d.y - y) < 105)) continue;
      DRZEWA.push({ x, y, h: 210 + los() * 120, wariant: (los() * 3) | 0, promien: 15 });
    }
    return;
  }
  if (KURHAN) {                                                  // kurhan: rzadkie martwe drzewa i świerki na pustkowiu; wolne obozy, kopiec i kamień
    for (let i = 0; i < 20000 && DRZEWA.length < 270; i++) {   // v227: było 420 (Patryk: „jest ich sporo”)
      const x = 40 + los() * (SZER - 80), y = 90 + los() * (WYS - 110);
      if (OBOZY.some(o => Math.hypot(x - o.x, (y - o.y) * 1.3) < 520)) continue;
      if (ZAKATKI.some(o => Math.hypot(x - o.x, (y - o.y) * 1.3) < o.r + 60)) continue;
      if (BUDOWLE.some(o => Math.hypot(x - o.x, (y - o.y) * 1.3) < o.szer * 0.7 + 60)) continue;
      if (wMiescie(x, y, 90) || Math.hypot(x - 2210, (y - 1500) * 1.3) < 330) continue;   // v235: miasto i krąg menhirów bez drzew
      if (naUlicy(x, y, 70)) continue;                                                  // v239: ulice za murem (trakt do kopalni, ścieżka na cmentarz)
      if (Math.abs(x - KOPIEC.x) < 900 && y > 80 && y < 1500) continue;
      if (DRZEWA.some(d => Math.hypot(d.x - x, d.y - y) < (los() < 0.7 ? 260 : 110))) continue;   // kępy i pustki
      DRZEWA.push({ x, y, h: 210 + los() * 120, wariant: (los() * 3) | 0, promien: 15 });
    }
    return;
  }
  for (let i = 0; i < 6000 && DRZEWA.length < 230; i++) {
    const x = 40 + los() * (SZER - 80), y = 90 + los() * (WYS - 110);
    const nx = (x - 1600) / 980, ny = (y - 1260) / 700;
    if (nx * nx + ny * ny < 1) continue;                         // polana
    let wMgle = false;
    for (const k in MGLY) { const m = MGLY[k]; if (Math.hypot(x - m.x, y - m.y) < m.r * 0.75) wMgle = true; }
    if (wMgle) continue;
    if (DRZEWA.some(d => Math.hypot(d.x - x, d.y - y) < 92)) continue;
    DRZEWA.push({ x, y, h: 210 + los() * 120, wariant: (los() * 3) | 0, promien: 15 });
  }
  // kilka samotnych drzew na skraju polany
  for (const [x, y] of [[980, 900], [2250, 860], [1080, 1640], [2180, 1600], [2420, 1350]]) DRZEWA.push({ x, y, h: 240, wariant: 1, promien: 15 });
})();

// Drzewa z arkuszy Przemka (docs/materialy-przemka.md, etap A): który rysunek stoi w którym miejscu.
// Osobne ziarno, żeby las stał tam, gdzie stał. Pień i kłoda są niższe, więc mają mniejsze h (cień i zasłanianie).
// Bez obrazu rekwizytów gra rysuje drzewa kodem według wariantu, jak dotąd.
let ziarno2 = 29;
const los2 = () => { ziarno2 = (ziarno2 + 0x6D2B79F5) | 0; let t = Math.imul(ziarno2 ^ (ziarno2 >>> 15), 1 | ziarno2); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const LAS = KURHAN
  ? [['kd_0', 15], ['kd_1', 14], ['kd_2', 10], ['kd_3', 16], ['kd_4', 16], ['kd_5', 16], ['pien', 7], ['kloda', 6]]   // v224: martwe drzewa Kurhanu od Ati (grafika/kurhan/drzewa.webp); kurhan: pustkowie, martwe drzewa i ciemne świerki
  : BAGNO
  ? [['swierk_b', 8], ['martwe_a', 24], ['martwe_b', 24], ['zlamane', 16], ['mszyste', 12], ['pien', 8], ['kloda', 8]]   // bagno: martwy las
  : [['swierk_a', 26], ['swierk_b', 26], ['swierk_c', 20], ['dab', 11], ['brzoza', 11], ['pien', 3], ['kloda', 3]];   // v186: dąb, brzoza, trzeci świerk (Gemini)   // v182–v184 (Patryk): suche, poskręcane i złamane drzewa tylko na bagnie
const WYS_RYSUNKU = { kd_2: 0.75, pien: 0.3, kloda: 0.34, sosna: 0.8, mszyste: 0.8, zlamane: 0.85, martwe_a: 0.9, martwe_b: 0.85, dab: 0.95, brzoza: 0.9 };
for (let i = 0; i < DRZEWA.length; i++) {
  const d = DRZEWA[i];
  if (!BAGNO && !KURHAN && i >= DRZEWA.length - 5) { d.rys = ['dab', 'brzoza', 'swierk_c', 'brzoza', 'dab'][i - DRZEWA.length + 5]; }  // samotne na skraju
  else { let r = los2() * 100; for (const [n, w] of LAS) { if ((r -= w) < 0) { d.rys = n; break; } } }
  d.lustro = los2() < 0.5;
  d.h *= WYS_RYSUNKU[d.rys] || 1;
  if (d.rys === 'dab') d.promien = 22;                                  // gruby pień dębu
  // v203 (Patryk 1 XII, tester zginął dwa razy na pniaku w ucieczce): drobne przeszkody mają małe kółko w środku, kłoda niżej
  if (d.rys === 'pien') { d.promien = 5; d.niski = true; }
  if (d.rys === 'kloda') d.promien = 0;
  // v229 (Patryk: bohater „stoi na” złamanym pniu): martwe drzewa Kurhanu mają szeroki rozłożysty pień; większe koło, żeby nie wejść w korzenie
  if (/^kd_/.test(d.rys)) d.promien = Math.round(d.h * 0.085);
}
// v229: za pniem drugie koło (rzut z góry pod kątem: pień zasłania pas ziemi za sobą), żeby bohater nie wchodził w dół pnia od tyłu
// Złamany pień (kd_2) jest niski i szeroki: blokuje głębiej, żeby stopy bohatera za nim wypadały nad jego szczytem, a nie „w” nim.
const PNIE_TYL = KURHAN ? DRZEWA.filter(d => /^kd_/.test(d.rys)).flatMap(d => [{ x: d.x, y: d.y - d.promien * 1.7, promien: d.promien },
  ...(d.rys === 'kd_2' ? [{ x: d.x, y: d.y - d.h * 0.42, promien: Math.round(d.h * 0.16) }] : [])]) : [];

// Kępy trawy, mchu, ziemi i liści na ziemi (bez zderzeń): gęściej w lesie, rzadziej na polanie,
// nie w chacie, na podwórku ani przy ognisku.
// Droga do chaty (Patryk, 25 XI 13:12: „żeby jakaś droga prowadziła do tej chatki”): z lasu na południowym zachodzie,
// między totemem z czaszką a totemami na południu, łukiem obok ogniska pod samą furtkę. Punkty to oś drogi, gęsto co ~12 jednostek.
export const DROGA_SZER = 74;
function gladka(P) {                                                         // Catmull-Rom przez punkty, gęsto co ~12 jednostek
  const wyn = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    const n = Math.max(2, Math.ceil(Math.hypot(p2.x - p1.x, p2.y - p1.y) / 12));
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      wyn.push({ x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y) });
    }
  }
  wyn.push(P[P.length - 1]);
  return wyn;
}
export const DROGA = (() => {
  const furtka = { x: CHATA.x + 455 * CHATA.skala, y: CHATA.y + 860 * CHATA.skala };
  // na bagnie to grobla: od południowego brzegu mapy na środkową wyspę, do kotła
  const P = KURHAN ? [{ x: 3200, y: WYS + 60 }, { x: 3050, y: 4300 }, { x: 3100, y: 3950 }, { x: 3500, y: 3450 }, { x: 3550, y: 3100 }, { x: 3100, y: 2750 },
      { x: 2650, y: 2450 }, { x: 2750, y: 2100 }, { x: 3250, y: 1850 }, { x: 3200, y: 1600 }, { x: 3200, y: 1420 }]   // v222c: droga kończy się na kamieniu (dalej sterczał kawałek bruku)
    : BAGNO ? [{ x: 1500, y: WYS + 60 }, { x: 1450, y: 2150 }, { x: 1540, y: 1850 }, { x: 1500, y: 1600 }, { x: 1560, y: 1420 }, { x: 1600, y: 1250 }]
    // v197 (Patryk, 1 XII: „z ostrego rozwidlenia V na jeden łagodny łuk omijający chatę i placyk z ogniskiem”):
    // jedna droga z południa, łukiem na wschód od placyku i chaty, dalej przez las na północ (na bagno). Do furtki idzie się po placyku.
    : [{ x: 820, y: WYS + 60 }, { x: 1010, y: 2140 }, { x: 1260, y: 1880 }, { x: 1530, y: 1690 }, { x: 1780, y: 1520 }, { x: 1960, y: 1320 },
      { x: 2050, y: 1110 }, { x: 2090, y: 900 }, { x: 2120, y: 640 }, { x: 2095, y: 390 }, { x: 2140, y: 160 }, { x: 2165, y: -60 }];
  void furtka;
  return gladka(P);
})();
// Rysunek drogi na bagnie sięga dalej niż grobla: aż pod ognisko, a ostatnie DROGA_ZANIK jednostek koleiny i brzegi gasną w ubitej ziemi
// (Patryk, 28 XI 11:33, zrzut: „tu droga musi się kończyć inaczej”: urywała się prostą krawędzią w pół drogi do ogniska).
export const DROGA_ZANIK = BAGNO ? 170 : 0;
export const DROGA_RYS = BAGNO ? (() => {
  const a = DROGA[DROGA.length - 1], k = { x: OGNISKO.x + 4, y: OGNISKO.y + 62 }, n = Math.ceil(Math.hypot(k.x - a.x, k.y - a.y) / 12);
  return [...DROGA, ...Array.from({ length: n }, (_, i) => ({ x: a.x + (k.x - a.x) * (i + 1) / n, y: a.y + (k.y - a.y) * (i + 1) / n }))];
})() : DROGA;
// Droga na bagno (Patryk, 27 XI 17:19: „zrobić drogę na polanie do góry i do góry idziemy do chatki”): z polany obok chaty,
// przez las na północ, do górnego brzegu mapy. Po świcie bohater idzie nią, a na jej końcu wczytuje się bagno.
// 30 XI (Patryk: „żeby te drogi się ze sobą zgrywały, a nie tak wychodzą od dupy strony”): droga na północ odchodzi od głównej
// tuż przed furtką (rozwidlenie), a nie zaczyna się w pół pola obok niej.
// Droga na północ (30 XI, Patryk: „tak się droga łączy”, zrzut z liniami): odnoga zaczyna się w samej głównej drodze,
// przez ~120 jednostek biegnie po jej osi (te same punkty, ta sama faza kafla, więc koleiny pokrywają się co do piksela),
// a potem łagodnie skręca w prawo: koleiny wyginają się z głównych, prawy brzeg przechodzi w prawy brzeg odnogi.
// v197: rozwidlenia już nie ma. Droga na bagno to dalsza część tej samej drogi: od miejsca na wysokości chaty w górę mapy.
export const DROGA_POLNOC = BAGNO || KURHAN ? [] : DROGA.slice(DROGA.findIndex(p => p.y < CHATA.podstawa + 120));
export const DROGA_POLNOC_V0 = 0;
export function odDrogi(x, y) { let m = Infinity; for (const p of DROGA) m = Math.min(m, Math.hypot(p.x - x, p.y - y)); for (const p of DROGA_POLNOC) m = Math.min(m, Math.hypot(p.x - x, p.y - y)); return m; }
export function odDrogiPolnoc(x, y) { let m = Infinity; for (const p of DROGA_POLNOC) m = Math.min(m, Math.hypot(p.x - x, p.y - y)); return m; }
// Na drodze nie rosną drzewa (las był posadzony wcześniej, więc zdejmujemy te, które na nią wpadły).
for (let i = DRZEWA.length - 1; i >= 0; i--) if (odDrogi(DRZEWA[i].x, DRZEWA[i].y) < DROGA_SZER * (KURHAN ? 1.9 : 0.75)) DRZEWA.splice(i, 1);   // v225: Kurhan, szerokie korzenie i pochylone pnie nie wchodzą na drogę
DROGA_GOTOWA = true;
// v235: detale ziemi Kurhanu (krzaki-kurhan od Atiego, 8 rodzajów): sucha trawa, ciernie, krzak, kamienie z mchem, płyta, czaszka, trzciny, korzeń.
// Rozsiane po pustkowiu, nie na drodze, w obozach, w mieście ani na kopcu. Kamienie z mchem są niskie: zatrzymują, przewrót je przeskakuje.
export const DETALE = KURHAN ? (() => {
  const T = [['k-trawa', 70, 1, 4], ['k-ciernie', 80, 1, 3], ['k-krzak', 85, 1, 3], ['k-kamienie', 90, 1, 2], ['k-plyta', 110, 0, 1], ['k-czaszka', 60, 0, 1], ['k-trzciny', 45, 1, 2], ['k-korzen', 100, 0, 2]];
  const pula = T.flatMap(t => Array(t[3]).fill(t)), wyn = [];
  let z = 235; const l = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
  for (let i = 0; i < 6000 && wyn.length < 190; i++) {
    const x = 80 + l() * (SZER - 160), y = 120 + l() * (WYS - 180), t = pula[(l() * pula.length) | 0], lu = l() < 0.5;
    if (odDrogi(x, y) < DROGA_SZER * 1.6 || wMiescie(x, y, 60)) continue;
    if (OBOZY.some(o => Math.hypot(x - o.x, (y - o.y) * 1.3) < 470) || ZAKATKI.some(o => Math.hypot(x - o.x, (y - o.y) * 1.3) < o.r)) continue;
    if (Math.abs(x - KOPIEC.x) < 900 && y < 1500) continue;
    if (BUDOWLE.some(o => Math.abs(x - o.x) < o.szer * 0.7 && y < o.y + 60 && y > o.y - o.szer * o.h)) continue;
    if (wyn.some(d => Math.hypot(d.x - x, d.y - y) < 110)) continue;
    wyn.push({ rys: t[0], x, y, szer: t[1] * (0.85 + l() * 0.3), stoi: !!t[2], lustro: lu, niski: t[0] === 'k-kamienie' });
  }
  return wyn;
})() : [];
if (BAGNO) for (let i = DRZEWA.length - 1; i >= 0; i--) { const d = DRZEWA[i]; if (KLADKI.some(k => odOdcinka(d.x, d.y, k.a, k.b) < 60)) DRZEWA.splice(i, 1); }


// Rzeczy przy drodze z arkusza obozu Przemka (rekwizyty-oboz.jpg): stos drewna, beczki
// i pochodnia przy furtce. Stawiane względem drogi: f to miejsce na drodze (0 skraj lasu, 1 furtka),
// bok to strona (-1 lewa, 1 prawa, patrząc ku chacie), od to odległość od środka drogi. szer: szerokość w świecie,
// promien: zderzenie (0 = przechodzi się przez nie).
// Handlarz stoi przy drodze, po lewej idąc ku chacie, kawałek przed ogniskiem.
// Na bagnie (Patryk, 28 XI 11:43: „handlarz w innym miejscu musi stać”: stał w zwalonej kłodzie) przy końcu grobli, po lewej, na czystej ziemi.
const liczHandlarza = () => {
  // v197: przy drodze tam, gdzie mija placyk z ogniskiem, po stronie placyku
  let i = 0; for (let k = 1; k < DROGA.length - 1; k++) if (Math.hypot(DROGA[k].x - OGNISKO.x - 120, DROGA[k].y - OGNISKO.y - 170) < Math.hypot(DROGA[i].x - OGNISKO.x - 120, DROGA[i].y - OGNISKO.y - 170)) i = k;
  if (KURHAN) {   // v252 (Patryk, 3 XII: „handlarz pojawia się na wędrowcu”): przy drodze, ale z dala od miejsca wędrowca przy ogniu (WEDROWIEC.siedzi)
    const s = { x: OGNISKO.x - 78, y: OGNISKO.y - 12 }; let naj = null, nw = -1e9;
    for (let k = 0; k < DROGA.length - 1; k++) for (const st of [1, -1]) {
      const p = DROGA[k], q = DROGA[k + 1], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1;
      const c = { x: p.x + st * dy / d * 80, y: p.y - st * dx / d * 80 }, dO = Math.hypot(c.x - OGNISKO.x, c.y - OGNISKO.y);
      if (dO < 170 || dO > 320) continue;
      const w = Math.min(Math.hypot(c.x - s.x, c.y - s.y), 220) - Math.abs(dO - 230) * 0.6;
      if (w > nw) { nw = w; naj = c; }
    }
    if (!naj) for (let k = 0; k < 18; k++) {   // obóz z dala od drogi (grobowiec): na okręgu wokół ogniska, jak najdalej od wędrowca, na wolnym miejscu
      const a = k / 18 * Math.PI * 2, c = { x: OGNISKO.x + Math.cos(a) * 230, y: OGNISKO.y + Math.sin(a) * 230 * 0.75 }, c0 = { ...c }; try { zderzenia(c, 20); } catch (e) { /* przy wczytywaniu modułu siatki zderzeń jeszcze nie ma; poprawka na końcu pliku */ }
      const w = Math.min(Math.hypot(c.x - s.x, c.y - s.y), 260) - Math.hypot(c.x - c0.x, c.y - c0.y) * 3;
      if (w > nw) { nw = w; naj = c; }
    }
    if (naj) return naj;
  }
  const p = DROGA[i], q = DROGA[i + 1], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1;
  const a = { x: p.x + dy / d * 80, y: p.y - dx / d * 80 }, b = { x: p.x - dy / d * 80, y: p.y + dx / d * 80 };
  return Math.hypot(a.x - OGNISKO.x, a.y - OGNISKO.y) < Math.hypot(b.x - OGNISKO.x, b.y - OGNISKO.y) ? a : b;
};
export const MIEJSCE_HANDLARZA = BAGNO ? { x: 1505, y: 1268 } : liczHandlarza();
// Na bagnie (28 XI 02:50): miejsca „stos” i „wóz” były tylko napisem, bez rysunku i bez zderzeń. Stos to rysunek drewna;
// wozu nie ma w żadnym arkuszu, więc do czasu obrazu stoi beczka z tym samym herbem (docs/bagno.md, lista obrazów).
export const RZECZY = KURHAN ? [
  { rys: 'drewno', x: STOS_DREWNA.x, y: STOS_DREWNA.y, szer: 78, promien: 22 },
  { rys: 'beczka', x: 580, y: 2420, szer: 36, promien: 15 },                            // przed kopalnią
] : BAGNO ? [
  { rys: 'drewno', x: 1395, y: 1085, szer: 78, promien: 22 },
  { rys: 'beczka', x: 765, y: 1012, szer: 40, promien: 17 },
  { rys: 'beczka', x: 737, y: 1034, szer: 36, promien: 15, lustro: true },
] : [
  { rys: 'drewno', f: 0.3, bok: 1, od: 82, szer: 78, promien: 22 },
  // v197: beczki i pochodnia stoją przy placyku z ogniskiem i ścieżce do furtki, a nie przy drodze
  { rys: 'beczka', x: OGNISKO.x - 150, y: OGNISKO.y - 30, szer: 40, promien: 17 },
  { rys: 'beczka', x: OGNISKO.x - 176, y: OGNISKO.y - 8, szer: 38, promien: 16, lustro: true },
  { rys: 'pochodnia', x: zObrazu(455, 860).x - 62, y: zObrazu(455, 860).y + 48, szer: 30, promien: 0, swiatlo: true },
].map(r => {
  if (r.x != null) return r;
  const i = Math.min(DROGA.length - 2, Math.round(r.f * (DROGA.length - 1))), p = DROGA[i], q = DROGA[i + 1];
  const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1;
  return { ...r, x: p.x - dy / d * r.od * r.bok, y: p.y + dx / d * r.od * r.bok };
});

export const OZDOBY = [];
(function rozsyp() {
  const POLANA = BAGNO ? ['bloto', 'bloto', 'mech_a', 'mech_c', 'mech_d', 'trawa_c', 'trawa_d', 'trawa_f', 'trawa_g', 'ziemia_d']
    : ['trawa_a', 'trawa_b', 'trawa_c', 'trawa_d', 'trawa_e', 'trawa_f', 'trawa_g', 'trawa_a', 'trawa_b', 'trawa_e', 'ziemia_b', 'mech_c', 'bloto'];
  const LASU = BAGNO ? ['mech_a', 'mech_b', 'mech_c', 'mech_d', 'mech_e', 'bloto', 'bloto', 'trawa_c', 'trawa_d', 'trawa_f', 'krzak_a']
    : ['mech_a', 'mech_b', 'mech_c', 'mech_d', 'mech_e', 'liscie', 'liscie', 'trawa_c', 'trawa_d', 'trawa_f', 'ziemia_d', 'krzak_a', 'krzak_b', 'krzak_b'];
  const PLASKIE = /^(ziemia|mech|bloto|liscie)/;
  const chata = { x0: CHATA.x + 10, x1: CHATA.x + 951 * CHATA.skala, y0: CHATA.y + 330 * CHATA.skala, y1: CHATA.podstawa + 70 };
  for (let i = 0; i < (KURHAN ? 30000 : 9000) && OZDOBY.length < (KURHAN ? 1300 : 420); i++) {
    const x = 30 + los2() * (SZER - 60), y = 70 + los2() * (WYS - 100);
    const nx = (x - 1600) / 980, ny = (y - 1260) / 700, naPolanie = KURHAN ? OBOZY.some(o => Math.hypot(x - o.x, (y - o.y) * 1.3) < 450) : nx * nx + ny * ny < 0.92;
    if (KURHAN && Math.abs(x - KOPIEC.x) < 700 && y < 1050) continue;
    if (KURHAN && ZAKATKI.some(o => Math.hypot(x - o.x, (y - o.y) * 1.3) < o.r * 0.8)) continue;
    if (KURHAN && naUlicy(x, y, 6)) continue;                                            // v239: na ulicach i placach nic nie rośnie
    if (KURHAN && wMiescie(x, y, -40) && los2() < 0.45) continue;   // v233: w mieście rzadziej (między ulicami ziemia i chwasty)
    if (KURHAN && BUDOWLE.some(o => Math.abs(x - o.x) < o.szer * 0.6 && y < o.y + 40 && y > o.y - o.szer * o.h)) continue;   // v227: krzaki nie wchodzą na budowle
    if (KURHAN && Math.hypot((x - 3200) / 175, (y - 1290) / 150) < 1) continue;   // v230: ani na płytę kamienia ze znakiem
    if (naPolanie && los2() < 0.75) continue;                                            // polana rzadziej
    if (x > chata.x0 - 40 && x < chata.x1 + 30 && y > chata.y0 && y < chata.y1) continue;
    if (Math.hypot(x - OGNISKO.x, (y - OGNISKO.y) * 1.4) < 120) continue;
    if (odDrogi(x, y) < DROGA_SZER * 0.9) continue;
    if (RZECZY.some(r => Math.hypot(r.x - x, r.y - y) < r.szer * 0.6)) continue;
    if (BAGNO && glebia(x, y) > 0.2) continue;                                                       // w wodzie nic nie leży
    if (BAGNO && x > CHATA_WIEDZMY.bryla.x0 - 20 && x < CHATA_WIEDZMY.bryla.x1 + 20 && y > CHATA_WIEDZMY.bryla.y0 - 40 && y < CHATA_WIEDZMY.bryla.y1 + 20) continue;                                     // na drodze nic nie rośnie
    const lista = naPolanie ? POLANA : LASU, rys = lista[(los2() * lista.length) | 0];
    const odst = PLASKIE.test(rys) ? 110 : 60;
    if (OZDOBY.some(o => Math.hypot(o.x - x, o.y - y) < Math.max(odst, o.odst))) continue;
    if (/^krzak/.test(rys) && DRZEWA.some(d => Math.hypot(d.x - x, d.y - y) < 40)) continue;
    OZDOBY.push({ x, y, rys, odst, lustro: los2() < 0.5, skala: 0.8 + los2() * 0.45, plaskie: PLASKIE.test(rys), stoi: /^krzak/.test(rys) });
  }
})();

// v228 (Patryk: „to dalej ma wrażenie latania, musi być wrośnięte w ziemię”): pod każdym drzewem Kurhanu plama ziemi i mchu
// na splocie korzeni, a przed korzeniami 2–4 kępy suchej trawy, które je przykrywają (sortują się przed pniem).
if (KURHAN) for (const d of DRZEWA) {
  if (!/^kd_/.test(d.rys)) continue;
  const r = d.h * 0.17;
  OZDOBY.push({ x: d.x + (los2() - 0.5) * 10, y: d.y - 4, rys: los2() < 0.5 ? 'ziemia_d' : 'mech_d', odst: 0, lustro: los2() < 0.5, skala: d.h / 150, plaskie: true, stoi: false });
  OZDOBY.push({ x: d.x + (los2() - 0.5) * 30, y: d.y - 8, rys: los2() < 0.5 ? 'mech_a' : 'mech_c', odst: 0, lustro: los2() < 0.5, skala: d.h / 210, plaskie: true, stoi: false });
  const n = 2 + ((los2() * 3) | 0);
  for (let k = 0; k < n; k++) {
    const a = (k / n - 0.5) * 2.4 + (los2() - 0.5) * 0.5;
    OZDOBY.push({ x: d.x + Math.sin(a) * r, y: d.y + 3 + Math.cos(a) * r * 0.25, rys: ['trawa_a', 'trawa_c', 'trawa_d', 'trawa_e', 'trawa_f'][(los2() * 5) | 0], odst: 0, lustro: los2() < 0.5, skala: 0.55 + los2() * 0.3, plaskie: false, stoi: true, kepa: true });
  }
}

// v197 (Patryk: „poszarpane, zarośnięte trawą brzegi”): kępy trawy wchodzą w brzegi drogi na polanie, nierówno, raz gęściej, raz rzadziej
if (!BAGNO) {
  const TR = ['trawa_a', 'trawa_b', 'trawa_c', 'trawa_d', 'trawa_e', 'trawa_f', 'trawa_g'];
  for (let i = 2; i < DROGA.length - 1; i += 3) {
    const p = DROGA[i], q = DROGA[i + 1], o = DROGA[i - 1], dx = q.x - o.x, dy = q.y - o.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    for (const str of [-1, 1]) {
      if (los2() < 0.45) continue;
      const w = DROGA_SZER * (0.42 + los2() * 0.2) * str, x = p.x + nx * w + (los2() - 0.5) * 14, y = p.y + ny * w + (los2() - 0.5) * 10;
      if (x < 20 || x > SZER - 20 || y < 20 || y > WYS - 20) continue;
      if (Math.hypot(x - OGNISKO.x, (y - OGNISKO.y) * 1.4) < 130) continue;
      if (OZDOBY.some(z => Math.hypot(z.x - x, z.y - y) < 26)) continue;
      OZDOBY.push({ x, y, rys: TR[(los2() * TR.length) | 0], odst: 26, lustro: los2() < 0.5, skala: 0.55 + los2() * 0.35, plaskie: false, stoi: true, kepa: true });
    }
  }
}

// v191b (Antigravity: „nic nie dotyka chaty ani płotka”): kępy trawy wrośnięte w podstawę płotu i ścian chaty, stoją jak krzaki (sortowane po y)
if (!BAGNO) for (const [ix, iy, rys] of [[98, 560, 'trawa_c'], [94, 700, 'trawa_f'], [102, 860, 'trawa_d'], [150, 926, 'trawa_a'], [300, 930, 'trawa_e'], [560, 926, 'trawa_c'],
  [690, 928, 'trawa_g'], [956, 470, 'trawa_c'], [880, 382, 'trawa_b'], [170, 384, 'trawa_e']]) {
  const x = CHATA.x + ix * CHATA.skala, y = CHATA.y + iy * CHATA.skala;
  OZDOBY.push({ x, y, rys, odst: 40, lustro: (ix + iy) % 2 === 0, skala: 0.85 + ((ix * 7 + iy) % 5) * 0.06, plaskie: false, stoi: true, kepa: true });   // kepa: bez zderzenia
}

// Trzciny i błoto na brzegach wody (bagno): kępy wysokiej trawy w pasie płytkiej wody.

// v193 (Antigravity): kępy trzcin tuż przed kilkoma palami chaty wiedźmy i przy dolnych słupkach schodów (bez zderzeń)
if (BAGNO) { const cw = CHATA_WIEDZMY, K = cw.kladka.b;
  for (const [x, y, rys] of [[cw.slupy[0].x + 6, cw.slupy[0].y + 8, 'trawa_c'], [cw.slupy[1].x - 8, cw.slupy[1].y + 9, 'trawa_d'], [cw.slupy[2].x + 9, cw.slupy[2].y + 7, 'trawa_f'],
    [cw.slupy[6].x - 7, cw.slupy[6].y + 8, 'trawa_c'], [cw.slupy[9].x + 8, cw.slupy[9].y + 6, 'trawa_d'], [K.x - 34, K.y + 14, 'trawa_f'], [K.x + 30, K.y + 10, 'trawa_c'],
    // v195 (Antigravity, bagno 4): kępy nachodzące na sam dolny stopień i brzeg kładki
    [K.x - 8, K.y + 5, 'trawa_d'], [K.x + 14, K.y + 3, 'trawa_f'], [cw.kladka.a.x + (K.x - cw.kladka.a.x) * 0.88 - 30, cw.kladka.a.y + (K.y - cw.kladka.a.y) * 0.88 + 6, 'trawa_c']])
    OZDOBY.push({ x, y, rys, odst: 30, lustro: (x | 0) % 2 === 0, skala: 0.95 + ((x | 0) % 5) * 0.06, plaskie: false, stoi: true, kepa: true });
}

// Trzciny w płytkiej wodzie przy brzegach wysp (bagno).
if (BAGNO) for (let i = 0, n = 0; i < 20000 && n < 260; i++) {
  const x = 40 + los2() * (SZER - 80), y = 80 + los2() * (WYS - 110), g = glebia(x, y);
  if (g < 0.05 || g > 0.85) continue;
  { const B = CHATA_WIEDZMY.bryla; if (x > B.x0 && x < B.x1 && y > B.y0 && y < B.y1 + 220) continue; }
  if (OZDOBY.some(o => Math.hypot(o.x - x, o.y - y) < 46)) continue;
  const rys = ['trawa_c', 'trawa_d', 'trawa_f', 'trawa_c', 'trawa_d'][(los2() * 5) | 0];
  OZDOBY.push({ x, y, rys, odst: 46, lustro: los2() < 0.5, skala: 0.9 + los2() * 0.5, plaskie: false, stoi: false }); n++;
}

// Siatka drzew, żeby szybko sprawdzać zderzenia.
const KOM = 128, siatka = new Map();
// Kłoda leży, więc nie wystarczy jej jedno kółko u nasady (28 XI: przechodziło się przez jej pień). Kółka wzdłuż osi
// z rysunku (grafika/rekwizyty.webp, „kloda” 265×209, nasada w 0.198, 0.943): od (45, 180) do (235, 85) px rysunku.
const KLODY = [];
for (const d of DRZEWA) if (d.rys === 'kloda') {
  const k = d.h / (209 * 0.943), sx = d.lustro ? -1 : 1;
  { const t = 0.5, px = 45 + 190 * t - 52.5, py = 180 - 95 * t - 197; KLODY.push({ x: d.x + sx * px * k, y: d.y + py * k, promien: 6, niski: true }); }   // v203: jedno małe kółko w środku (było 6 kółek wzdłuż całej kłody)
}
// Krzaki (28 XI, Patryk: „każdy obiekt ma być fizyczny a nie grafika”): przechodziło się przez nie. Kółko w dolnej części krzaka,
// mniejsze niż rysunek, żeby bohater chował się za gałęziami, a nie odbijał od powietrza (rysunek 78 j. szerokości razy skala).
const KRZAKI = OZDOBY.filter(o => o.stoi && !o.kepa).map(o => ({ x: o.x, y: o.y - 8 * o.skala, promien: 9 * o.skala, niski: true }));   // v203: było 19 × skala
const MENHIRY = KOPIEC ? KOPIEC.menhiry.map(([x, y, promien]) => ({ x, y, promien })) : [];
const BUD_KOLA = BUDOWLE.flatMap(b => { const z = KOLA_BUDOWLI[b.rys], f = z && SZER_KOL[b.rys] ? b.szer / SZER_KOL[b.rys] : 1, L = b.lustro ? -1 : 1;   // v234: odbite i mniejsze domy
  return (z || b.kola || []).map(([dx, dy, r, niski]) => ({ x: b.x + L * dx * (z ? f : 1), y: b.y + dy * (z ? f : 1), promien: r * (z ? f : 1), niski: !!niski }))
    .filter(k => !b.wylom || k.x + k.promien < b.wylom[0] || k.x - k.promien > b.wylom[1]); });   // v239: wyłom w murze, którym przechodzi ulica
const GLAZY = ZAKATKI.flatMap(z => z.kamienie.map(k => ({ x: z.x + k.dx, y: z.y + k.dy - 4, promien: k.w * 0.42, niski: !k.mur })));
const DETALE_KOLA = DETALE.filter(d => d.niski).map(d => ({ x: d.x, y: d.y - 10, promien: d.szer * 0.28, niski: true }));   // v235
for (const d of [...DRZEWA, ...PNIE_TYL, ...KLODY, ...KRZAKI, ...GLAZY, ...BUD_KOLA, ...MENHIRY, ...DETALE_KOLA]) { const k = ((d.x / KOM) | 0) * 1000 + ((d.y / KOM) | 0); (siatka.get(k) || siatka.set(k, []).get(k)).push(d); }

// Wypycha koło o promieniu r z prostokąta najkrótszą drogą (także gdy środek jest już w środku prostokąta).
function odepchnijOdProstokata(p, s, r) {
  const nx = Math.max(s.x0, Math.min(p.x, s.x1)), ny = Math.max(s.y0, Math.min(p.y, s.y1));
  const ex = p.x - nx, ey = p.y - ny, dd = Math.hypot(ex, ey);
  if (dd >= r) return;
  if (dd > 0.0001) { p.x = nx + ex / dd * r; p.y = ny + ey / dd * r; return; }
  const g = p.y - s.y0, dl = s.y1 - p.y, l = p.x - s.x0, pr = s.x1 - p.x, m = Math.min(g, dl, l, pr);
  if (m === g) p.y = s.y0 - r; else if (m === dl) p.y = s.y1 + r; else if (m === l) p.x = s.x0 - r; else p.x = s.x1 + r;
}

export const wIzbie = (p) => p.x > CHATA.izba.x0 && p.x < CHATA.izba.x1 && p.y > CHATA.izba.y0 && p.y < CHATA.izba.y1 + 4;

function odepchnijOdOdcinka(p, a, b, r) {
  const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy;
  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / L; t = Math.max(0, Math.min(1, t));
  const cx = a.x + t * dx, cy = a.y + t * dy, ex = p.x - cx, ey = p.y - cy, d = Math.hypot(ex, ey);
  if (d < r && d > 0.0001) { p.x = cx + ex / d * r; p.y = cy + ey / d * r; }
}

// Wypycha postać (x, y, promien) z drzew, ścian chaty, płotów i ogniska.
// Bohater na bagnie nie wchodzi do wody wcale (Patryk, 27 XI 23:34: „stoje jak na mapie”, „a to jest woda”): granica to brzeg (głębia 0),
// a nie próg głębokiej wody. Potwory dalej brną.
export const PROG_BOHATERA = BAGNO ? 0.02 : 1;
export function zderzenia(p, r, plywa = false, prog = 1) {   // plywa: potwory na bagnie brną też przez głęboką wodę (wolno), tylko bohater nie
  const cx = (p.x / KOM) | 0, cy = (p.y / KOM) | 0;
  for (let ix = cx - 1; ix <= cx + 1; ix++) for (let iy = cy - 1; iy <= cy + 1; iy++) {
    const lista = siatka.get(ix * 1000 + iy); if (!lista) continue;
    for (const d of lista) {
      if (p.przeskok && d.niski) continue;                             // v204: przewrót przeskakuje pniak, kłodę i krzak
      const dx = p.x - d.x, dy = p.y - d.y, q = Math.hypot(dx, dy), m = r + d.promien;
      if (q < m && q > 0.001) { p.x = d.x + dx / q * m; p.y = d.y + dy / q * m; }
    }
  }
  for (let k = 0; k < 2; k++) {                                       // dwa razy: w rogu dwie ściany pchają naraz
    for (const q of CHATA.sciany) odepchnijOdProstokata(p, q, r);
    for (const q of CHATA.sprzety) odepchnijOdProstokata(p, q, r);
    for (const b of BUDOWLE) if (b.prost) odepchnijOdProstokata(p, b.prost, r);   // v229: grobowiec
    if (!CHATA.drzwiOtwarte) {                                        // zamknięte drzwi: bohater w izbie zostaje w izbie, reszta na zewnątrz
      const q = CHATA.przejscie;                                       // (wcześniej wypychały zawsze na zewnątrz, więc z izby przechodziło się przez nie)
      if (p.x > q.x0 - r && p.x < q.x1 + r && p.y > q.y0 - r && p.y < q.y1 + r) p.y = p.wChacie ? q.y0 - r : q.y1 + r;
    }
  }
  for (const [a, b] of CHATA.ploty) odepchnijOdOdcinka(p, a, b, r + 4);   // plecionka ma grubość
  { const w = CHATA.plotBok, n = najblizszyNaBrzegu(p, w);
    if (wWielokacie(p.x, p.y, w)) { const d = n.d || 1; p.x = n.x + (n.x - p.x) / d * r; p.y = n.y + (n.y - p.y) / d * r; }
    else if (n.d < r && n.d > 0.0001) { p.x = n.x + (p.x - n.x) / n.d * r; p.y = n.y + (p.y - n.y) / n.d * r; } }
  for (const t of RZECZY) if (t.promien) {
    const dx = p.x - t.x, dy = p.y - t.y, q = Math.hypot(dx, dy), m = r + t.promien;
    if (q < m && q > 0.001) { p.x = t.x + dx / q * m; p.y = t.y + dy / q * m; }
  }
  for (const t of TOTEMY) {
    const dx = p.x - t.x, dy = p.y - t.y, q = Math.hypot(dx, dy), m = r + t.promien;
    if (q < m && q > 0.001) { p.x = t.x + dx / q * m; p.y = t.y + dy / q * m; }
  }
  if (BAGNO) {
    const cw = CHATA_WIEDZMY;
    for (let k = 0; k < 2; k++) for (const lam of cw.sciany) for (let i = 0; i + 1 < lam.length; i++) {   // ściana frontowa: odcinki, przerwa na drzwi
      const a = lam[i], b2 = lam[i + 1], dx = b2.x - a.x, dy = b2.y - a.y, L = dx * dx + dy * dy;
      const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L)), qx = a.x + t * dx, qy = a.y + t * dy, e = Math.hypot(p.x - qx, p.y - qy), m = r * 0.8;
      if (e < m && e > 0.001) { p.x = qx + (p.x - qx) / e * m; p.y = qy + (p.y - qy) / e * m; }
    }
    if (wWielokacie(p.x, p.y, cw.domZPomostem) && !wWielokacie(p.x, p.y, cw.izba)) {   // w ścianach, meblach albo pod domem: na najbliższy brzeg izby albo na zewnątrz
      const a = wWielokacie(p.x, p.y, cw.dom) ? najblizszyNaBrzegu(p, cw.izba) : { d: Infinity }, z = najblizszyNaBrzegu(p, cw.domZPomostem), q = a.d < z.d ? a : z;   // z pomostu nie do izby przez ścianę
      const dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 1;
      p.x = q.x + dx / L * 1.5; p.y = q.y + dy / L * 1.5;                  // za brzeg, w stronę, w którą już szedł
    }
    { const [a, b2] = cw.drzwiOtwarte ? cw.skrzydlo : cw.drzwiOdc, dx = b2.x - a.x, dy = b2.y - a.y, L = dx * dx + dy * dy;   // drzwi albo otwarte skrzydło
      const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L)), qx = a.x + t * dx, qy = a.y + t * dy, e = Math.hypot(p.x - qx, p.y - qy), m = r * 0.8;
      if (e < m && e > 0.001) { p.x = qx + (p.x - qx) / e * m; p.y = qy + (p.y - qy) / e * m; } }
    { const k = cw.kociol, dx = p.x - k.x, dy = p.y - k.y, q = Math.hypot(dx, dy * k.plaski), m = r + k.promien; if (q < m && q > 0.001) { p.x = k.x + dx / q * m; p.y = k.y + dy / q * m; } }   // kocioł: elipsa
    for (const l of cw.slupy) { const dx = p.x - l.x, dy = p.y - l.y, q = Math.hypot(dx, dy), m = r + 7; if (q < m && q > 0.001) { p.x = l.x + dx / q * m; p.y = l.y + dy / q * m; } }   // słupy chaty
    for (const l of LATARNIE) { const dx = p.x - l.x, dy = p.y - l.y, q = Math.hypot(dx, dy), m = r + 8; if (q < m && q > 0.001) { p.x = l.x + dx / q * m; p.y = l.y + dy / q * m; } }   // pal pochodni
    // v171 (Patryk, nagranie 13:24: czarownica „wcięta w schody”): pod pomostem i kładką nikt nie brodzi. Kto tam wejdzie z wody,
    // wraca na zewnątrz; po deskach (ląd) chodzi się normalnie.
    if (plywa && wWielokacie(p.x, p.y, cw.pod) && glebia(p.x, p.y) > 0) {
      const z = najblizszyNaBrzegu(p, cw.pod), dx = z.x - p.x, dy = z.y - p.y, L = Math.hypot(dx, dy) || 1;
      p.x = z.x + dx / L * 1.5; p.y = z.y + dy / L * 1.5;
    }
    // głęboka woda: krok po kroku pod spadek głębokości, aż do płycizny
    for (let k = 0; !plywa && k < 40 && glebia(p.x, p.y) > prog; k++) {
      const h = 6, gx = glebia(p.x + h, p.y) - glebia(p.x - h, p.y), gy = glebia(p.x, p.y + h) - glebia(p.x, p.y - h), gl = Math.hypot(gx, gy) || 1;
      p.x -= gx / gl * 5; p.y -= gy / gl * 5;
    }
  }
  if (KURHAN) for (const z of [KOPIEC.zderzenie, ...KOPIEC.boki, KAMIEN_RYT.zderzenie]) {   // kopiec i kamień: elipsy na ziemi
    const dx = (p.x - z.x) / (z.rx + r), dy = (p.y - z.y) / (z.ry + r), q = Math.hypot(dx, dy);
    if (q < 1 && q > 0.0001) { p.x = z.x + dx / q * (z.rx + r); p.y = z.y + dy / q * (z.ry + r); }
  }
  const o = Math.hypot(p.x - OGNISKO.x, p.y - OGNISKO.y), mo = r + OGNISKO.promien;
  if (o < mo && o > 0.001) { p.x = OGNISKO.x + (p.x - OGNISKO.x) / o * mo; p.y = OGNISKO.y + (p.y - OGNISKO.y) / o * mo; }
  p.x = Math.max(30, Math.min(SZER - 30, p.x)); p.y = Math.max(60, Math.min(WYS - 30, p.y));
}

// Droga potworów (28 XI, Patryk: „potwory jak debile”, „przez domek przechodzą”): szły prosto na bohatera i stawały pod ścianą,
// za kłodą albo pod chatą, gdy bohater był w izbie. Teraz mapa wolnych pól co 20 jednostek (drzewa, kłody, ściany, dom wiedźmy;
// drzwi izby liczą się jako przejście, bo potwory je wyważają) i odległość od bohatera liczona falą. Potwór, który nie widzi
// bohatera wprost, idzie w dół tej odległości: obchodzi przeszkody i wchodzi do izby drzwiami.
const DP = 20, PW = Math.ceil(SZER / DP), PH = Math.ceil(WYS / DP);
let wolneP = null, odlP = null, odlKom = -1;
function policzWolneP() {
  wolneP = new Uint8Array(PW * PH);
  const cw = CHATA_WIEDZMY, bylo = cw && cw.drzwiOtwarte;
  if (cw) cw.drzwiOtwarte = false;                       // drzwi zamknięte; ich odcinek zdejmujemy niżej, żeby było przejście
  const odc = cw && cw.drzwiOdc; if (cw) cw.drzwiOdc = [{ x: -9999, y: -9999 }, { x: -9998, y: -9999 }];
  for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) {
    const x = (i + 0.5) * DP, y = (j + 0.5) * DP; if (x < 30 || y < 60 || x > SZER - 30 || y > WYS - 30) continue;
    const q = { x, y }; zderzenia(q, 12, true);
    if (Math.hypot(q.x - x, q.y - y) < 3) wolneP[j * PW + i] = 1;
  }
  if (cw) { cw.drzwiOdc = odc; cw.drzwiOtwarte = bylo; }
}
const SASIEDZI = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
function krok(i, j, a, b) { const n = (j + b) * PW + i + a; if (i + a < 0 || j + b < 0 || i + a >= PW || j + b >= PH || !wolneP[n]) return -1; if (a && b && (!wolneP[j * PW + i + a] || !wolneP[(j + b) * PW + i])) return -1; return n; }
function policzOdl(bi, bj) {
  odlP = odlP || new Int16Array(PW * PH); odlP.fill(-1);
  const kol = [];
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const i = bi + a, j = bj + b; if (i >= 0 && j >= 0 && i < PW && j < PH && wolneP[j * PW + i] && odlP[j * PW + i] < 0) { odlP[j * PW + i] = 0; kol.push(j * PW + i); } }
  for (let h = 0; h < kol.length; h++) {
    const c = kol[h], i = c % PW, j = (c / PW) | 0;
    for (const [a, b] of SASIEDZI) { const n = krok(i, j, a, b); if (n >= 0 && odlP[n] < 0) { odlP[n] = odlP[c] + 1; kol.push(n); } }
  }
}
function widac(ax, ay, bx, by) {                          // prosta od potwora do bohatera idzie tylko po wolnych polach
  const d = Math.hypot(bx - ax, by - ay), n = Math.ceil(d / 10);
  for (let k = 1; k < n; k++) { const x = ax + (bx - ax) * k / n, y = ay + (by - ay) * k / n; if (!wolneP[((y / DP) | 0) * PW + ((x / DP) | 0)]) return false; }
  return true;
}
// Punkt, ku któremu potwór ma iść, albo null: wtedy prosto na bohatera.
export function drogaPotwora(e, b) {
  if (!wolneP) policzWolneP();
  const bi = (b.x / DP) | 0, bj = (b.y / DP) | 0;
  if (bj * PW + bi !== odlKom) { odlKom = bj * PW + bi; policzOdl(bi, bj); }
  const i = (e.x / DP) | 0, j = (e.y / DP) | 0, c = j * PW + i;
  if (i < 0 || j < 0 || i >= PW || j >= PH) return null;
  if (odlP[c] < 0) {                                       // stoi na polu zajętym (przy ścianie, pod pniem): idzie na najlepsze wolne pole obok
    let naj = -1;
    for (let bb = -2; bb <= 2; bb++) for (let a = -2; a <= 2; a++) { const x = i + a, y = j + bb, n = y * PW + x; if (x >= 0 && y >= 0 && x < PW && y < PH && odlP[n] >= 0 && (naj < 0 || odlP[n] < odlP[naj])) naj = n; }
    return naj < 0 ? null : { x: (naj % PW + 0.5) * DP, y: (((naj / PW) | 0) + 0.5) * DP };
  }
  if (odlP[c] <= 2 || widac(e.x, e.y, b.x, b.y)) return null;
  let k = c, ki = i, kj = j;
  for (let s = 0; s < 3; s++) {                           // trzy pola w dół odległości: gładszy skręt niż pole po polu
    let naj = -1;
    for (const [a, bb] of SASIEDZI) { const n = krok(ki, kj, a, bb); if (n >= 0 && odlP[n] >= 0 && odlP[n] < odlP[k] && (naj < 0 || odlP[n] < odlP[naj])) naj = n; }
    if (naj < 0) break; k = naj; ki = k % PW; kj = (k / PW) | 0;
  }
  return k === c ? null : { x: (ki + 0.5) * DP, y: (kj + 0.5) * DP };
}

// Potwór wychodzi spod totemu tej strony (przed nim, w stronę polany).
// Ląd i płycizna, na które bohater może dojść od ogniska (siatka co 20 px, liczona raz, przy pierwszym pytaniu). Na bagnie wiedźma,
// która znalazła się poza nim (głęboka woda albo płycizna odcięta głębią), brnie do bohatera, zamiast stać tam, gdzie miecz nie sięga.
let dojscie = null;
const DK = 20, DW = Math.ceil(SZER / DK) + 1, DH = Math.ceil(WYS / DK) + 1;
export function dlaBohatera(p) {
  if (!dojscie) {
    const wolne = new Uint8Array(DW * DH);
    for (let j = 0; j < DH; j++) for (let i = 0; i < DW; i++) wolne[j * DW + i] = glebia(i * DK, j * DK) < PROG_BOHATERA && i * DK > 30 && j * DK > 60 && i * DK < SZER - 30 && j * DK < WYS - 30 ? 1 : 0;   // tylko głęboka woda i brzeg mapy: drzewa i kładki obejdzie
    dojscie = new Uint8Array(DW * DH); const s = Math.round(START.x / DK) + Math.round(START.y / DK) * DW, kol = [s]; dojscie[s] = 1;
    for (let h = 0; h < kol.length; h++) { const c = kol[h], x = c % DW; for (const n of [x > 0 ? c - 1 : -1, x < DW - 1 ? c + 1 : -1, c - DW, c + DW]) if (n >= 0 && n < DW * DH && !dojscie[n] && wolne[n]) { dojscie[n] = 1; kol.push(n); } }
  }
  const i = Math.round(p.x / DK), j = Math.round(p.y / DK);
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const x = i + a, y = j + b; if (x >= 0 && y >= 0 && x < DW && y < DH && dojscie[y * DW + x]) return true; }   // obok drzewa też się liczy
  return false;
}
export function punktWMgle(nazwa, stan = null) {
  let lista = TOTEMY.filter((t, i) => t.mgla === nazwa && !(stan && stan[i].zniszczony));
  if (!lista.length) lista = TOTEMY.filter(t => t.mgla === nazwa);
  const t = lista[(Math.random() * lista.length) | 0];
  const a = Math.atan2(1260 - t.y, 1600 - t.x) + (Math.random() - 0.5) * 1.6, d = 45 + Math.random() * 40;
  return { x: t.x + Math.cos(a) * d, y: t.y + Math.sin(a) * d * 0.7 };
}


// Miejsca do obejrzenia we wstępie (dane.js, WSTEP). Ognisko i totem na polanie, reszta w chacie.
export const KARTKA_START = BAGNO ? { x: 1640, y: 705 } : null;   // pierwsza kartka na bagnie: w izbie wiedźmy, przy stole
export const MIEJSCA = KURHAN ? [   // v222: kwestie to propozycja Claude'a, do zmiany przez Patryka
  { id: 'ognisko', nazwa: 'ognisko', x: OGNISKO.x, y: OGNISKO.y + 20, mysl: 'Popiół jeszcze ciepły. Ktoś tu nocował, i to niedawno.' },
  { id: 'stos', nazwa: 'drewno', x: STOS_DREWNA.x, y: STOS_DREWNA.y, mysl: 'Połamane deski z wozu. Spalę je, wozu i tak nikt już nie naprawi.' },
  { id: 'kamien', nazwa: 'kamień ze znakiem', x: KAMIEN_RYT.x, y: KAMIEN_RYT.y + 85, mysl: 'Ten sam znak co na mojej ręce. Wyryty w kamieniu, zanim się urodziłem.', wsk: 'Na północy, przed kopcem, leży płaski kamień.' },
  { id: 'kopiec', nazwa: 'kurhan', x: KOPIEC.x, y: KOPIEC.y + 10, mysl: 'Wejście z trzech głazów. Z ciemności ciągnie chłodem i czymś starszym niż las.', wsk: 'Za kamieniem wznosi się wielki kopiec.' },
  { id: 'slup', nazwa: 'totem', x: TOTEMY[0].x + 30, y: TOTEMY[0].y + 20, mysl: 'Kość i pióra, jak na polanie. Ktoś szedł tą samą drogą co ja.' },
  { id: 'woz', nazwa: 'wóz', x: 3530, y: 3850, mysl: 'Koło na plandece, złote na czerwonym. Kupcy z południa. Towar został, ludzie nie. Kto napada i nic nie bierze?', wsk: 'Przy ognisku leży przewrócony wóz.' },
  { id: 'brama', opcja: true, nazwa: 'bramę', x: 2700, y: 2975, mysl: 'Brama, a miasta nie ma. Mury stoją, jakby ludzie wyszli w pół zdania.' },
  { id: 'grobowiec', opcja: true, nazwa: 'grobowiec', x: 4700, y: 2290, mysl: 'Drzwi grobowca uchylone. Kamień starty od środka, nie od zewnątrz.' },
  // zakątki (opcja: nie trzeba ich obejrzeć, dziennik o nich milczy, błyski widać dopiero z bliska)
  { id: 'cmentarz', opcja: true, nazwa: 'stary cmentarz', x: 1000, y: 3960 + 130, mysl: 'Na kamieniach te same daty. Wszyscy w jedną noc. Ziemia na grobach jest świeżo poruszona, od spodu.' },
  { id: 'wieza', opcja: true, nazwa: 'ruiny wieży', x: 5550 - 60, y: 3750 + 95, mysl: 'Strażnica. Pilnowali drogi do kopca, nie od niego. Ktoś tu bardzo nie chciał, żeby ludzie tam chodzili.' },
  { id: 'jezioro', opcja: true, nazwa: 'wyschnięte jezioro', x: 1150, y: 1350 + 60, mysl: 'Tu była woda. Łódź została, ryby nie. Wyschło w jedną noc, jak wszystko wokół kopca.' },
  { id: 'wisielec', opcja: true, nazwa: 'wisielcze drzewo', x: 5450, y: 1150 + 50, mysl: 'Sznur przecięty, nie zerwany. Ktoś go zdjął. Albo sam zszedł.' },
  { id: 'kopalnia', opcja: true, nazwa: 'zapadniętą kopalnię', x: 480, y: 2350 + 40, mysl: 'Belki podparte od środka. Oni nie zasypali jej, oni ją zamknęli. Z dołu słychać kapanie i coś jeszcze.' },
] : BAGNO ? [
  { id: 'ognisko', nazwa: 'ognisko', x: OGNISKO.x, y: OGNISKO.y + 20, mysl: 'Ognisko na wyspie, kamienie mokre od mgły. Jedyne suche miejsce w okolicy.', wsk: 'Na wyspie ktoś ułożył kamienie pod ogień.' },
  { id: 'kociol', nazwa: 'kocioł', x: CHATA_WIEDZMY.kociol.x, y: CHATA_WIEDZMY.kociol.y + 12, mysl: 'Kocioł nad żarem. W środku coś gęstego, jeszcze ciepłe. Pachnie ziołami i krwią.', wsk: 'Na pomoście przed chatą coś bulgocze. Ktoś tu gotował.' },
  { id: 'chata', nazwa: 'izbę wiedźmy', x: 1560, y: 690, mysl: 'Słoje, zioła, czaszki na półkach. Na stole otwarta księga. Świeca jeszcze się pali, a wiedźmy nie ma.', wsk: 'Chata na palach, drzwi zamknięte. Ktoś w niej mieszka?' },
  { id: 'stos', nazwa: 'drewno', x: STOS_DREWNA.x, y: STOS_DREWNA.y, mysl: 'Suche polana złożone na wyspie. Tutaj suche jest cenniejsze od złota.', wsk: 'Ogień pod kotłem trzeba czymś karmić.' },
  { id: 'kladka', nazwa: 'kładkę', x: 1100, y: 1068, mysl: 'Deski śliskie, jedna złamana. Coś pod nimi przepłynęło. Duże.', wsk: 'Na zachód prowadzą deski nad wodą.' },
  { id: 'woz', nazwa: 'beczki', x: 752, y: 1072, mysl: 'Beczki w błocie, rozbite. Na denku wypalony herb: ten sam, co na pancerzu rycerza. Był tu przede mną.', wsk: 'Na zachodniej wyspie coś leży w błocie.' },
  { id: 'totem', nazwa: 'kamień ze znakiem', x: 2580 - 30, y: 1050 + 25, mysl: 'Półksiężyc i trzcina wyryte w kamieniu. Znak z amuletu. Ręka płonie, woda wokół się burzy.', wsk: 'Na wschodniej wyspie stoi kamień. Amulet ciąży w dłoni.' },
] : [
  { id: 'ognisko', nazwa: 'ognisko', x: OGNISKO.x, y: OGNISKO.y + 20, mysl: 'Kamienie ułożone równo, jeden przy drugim. Ktoś dbał, żeby ten ogień nie zgasł.' },
  { id: 'totem', nazwa: 'totem', x: TOTEMY[0].x + 30, y: TOTEMY[0].y + 20, mysl: 'Kość i pióra na palu. Dotykam go i ręka zapłonęła. Z lasu coś odpowiada.' },
  { id: 'stos', nazwa: 'stos drewna', x: STOS_DREWNA.x, y: STOS_DREWNA.y, mysl: 'Drewna na całą zimę. Nie planował odchodzić.' },
  { id: 'belka', nazwa: 'belkę nad drzwiami', x: CHATA.prog.x, y: CHATA.prog.y - 45, mysl: 'Nad drzwiami pięć imion, każde wyryte inną ręką. Ostatnie jeszcze się nie zatarło.' },
  { id: 'palenisko', nazwa: 'palenisko', x: CHATA.palenisko.x, y: CHATA.palenisko.y + 55, mysl: 'Żar jeszcze ciepły. Wyszedł najwyżej wczoraj.' },
  { id: 'poslanie', nazwa: 'posłanie', x: CHATA.poslanie.x + 20, y: CHATA.poslanie.y, mysl: 'Na wilczej skórze odcisk ciała. Ciężkiego, jakby spał w zbroi.' },
];
// v231: noce Kurhanu etapami. Do każdej nocy trzeba obejrzeć tylko swój obóz; reszta mapy to opcja (zwiedzanie).
function miejscaNocy() {
  const NOC_MIEJSC = { woz: 1, slup: 1, brama: 2, grobowiec: 3, kamien: 4, kopiec: 4 };
  const OGN = [null, null, 'Ognisko pod murem. Ktoś tu siedział przed nami, kamienie jeszcze czarne od sadzy.', 'Ognisko na schodach grobowca. Jedyne miejsce, gdzie wiatr nie dmucha w ogień.', 'Ostatni obóz. Stąd widać kopiec, a kopiec widzi mnie.'];
  const STOS = [null, null, 'Belki z zawalonych domów. Suche, spalą się do rana.', 'Połamane krzyże i deski trumien. Wybaczą mi, oni już nie marzną.', 'Ostatnie drewno. Musi wystarczyć do świtu.'];
  for (const m of MIEJSCA) {
    if (m.id in NOC_MIEJSC) m.opcja = NOC_MIEJSC[m.id] !== NOC_KURHANU;
    if (m.id === 'ognisko' && OGN[NOC_KURHANU]) m.mysl = OGN[NOC_KURHANU];
    if (m.id === 'stos' && STOS[NOC_KURHANU]) m.mysl = STOS[NOC_KURHANU];
    if (m.id === 'ognisko') { m.x = OGNISKO.x; m.y = OGNISKO.y + 20; }
    if (m.id === 'stos') { m.x = STOS_DREWNA.x; m.y = STOS_DREWNA.y; }
  }
}
if (KURHAN) miejscaNocy();
// v241 (Patryk, 2 XII 23:35: „6–10 s czarnego ekranu przy przejściach między obozami, tak nie może być”): kolejna noc Kurhanu
// zaczyna się w tej samej grze, bez przeładowania strony. Obóz (ognisko, drewno, mgły, handlarz, miejsca do obejrzenia)
// przenosi się do następnego miejsca z OBOZY; świat i grafiki zostają. Zwraca przesunięcie ogniska (dla rysowania).
export function ustawNocKurhanu(n) {
  if (!KURHAN) return { dx: 0, dy: 0 };
  NOC_KURHANU = Math.max(1, Math.min(4, n));
  const o = OBOZY[NOC_KURHANU - 1], dx = o.x - OGNISKO.x, dy = o.y - OGNISKO.y;
  OGNISKO.x = o.x; OGNISKO.y = o.y;
  START.x += dx; START.y += dy; STOS_DREWNA.x += dx; STOS_DREWNA.y += dy;
  for (const k in MGLY) { MGLY[k].x += dx; MGLY[k].y += dy; }
  const d = RZECZY.find(r => r.rys === 'drewno'); if (d) { d.x = STOS_DREWNA.x; d.y = STOS_DREWNA.y; }
  Object.assign(MIEJSCE_HANDLARZA, liczHandlarza());
  miejscaNocy();
  // przy nowym ognisku i drewnie nic nie rośnie (przy starcie strony pomijało je losowanie ozdób)
  const wolne = (x, y) => Math.hypot(x - OGNISKO.x, (y - OGNISKO.y) * 1.4) < 130 || Math.hypot(x - STOS_DREWNA.x, y - STOS_DREWNA.y) < 50;
  for (const l of siatka.values()) for (let i = l.length - 1; i >= 0; i--) if (l[i].niski && KRZAKI.includes(l[i]) && wolne(l[i].x, l[i].y)) l.splice(i, 1);
  for (const z of OZDOBY) if (wolne(z.x, z.y)) z.ukryta = true;
  dojscie = null;
  return { dx, dy, wolne };
}
// v252: handlarz Kurhanu liczony jeszcze raz, kiedy siatka zderzeń już jest (obóz z dala od drogi stawia go na okręgu wokół ognia)
if (KURHAN) Object.assign(MIEJSCE_HANDLARZA, liczHandlarza());
