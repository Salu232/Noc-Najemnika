// Świat polany: las, chata, ognisko, mgły i wszystko, o co można się zderzyć.
// Mapa jest ustawiona ręcznie, a losowe są tylko drzewa w lesie (zawsze te same dzięki ziarnu).
import { KOLA_BUDOWLI, SZER_KOL } from './kola-budowli.js';
import { PODSTAWY } from './podstawy-budowli.js';
import { ROZDZIALY, PIERWSZY } from './rozdzialy/index.js';
import { KR_SZER, KR_WYS, KR_OGNISKO, KR_SCHODY_GORA, MIEJSCA_KRYPTY, REKWIZYTY_KRYPTY, URNA_R, wPrzejsciu } from './krypta.js';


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
export const MAPA = ((m) => Object.hasOwn(ROZDZIALY, m || '') ? m : PIERWSZY)((globalThis.MAPA_NOCY || (typeof location !== 'undefined' && new URLSearchParams(location.search).get('mapa')) || ((n, p) => n || p)(typeof window !== 'undefined' && zNazwy(), zPamieci()) || (START_NA_BAGNIE ? 'bagno' : 'polana')));
// E0.3: opis bieżącego rozdziału z gra/rozdzialy/ (nazwa, noce, poranek, grafika tła, prolog, dźwięki).
export const ROZDZIAL = ROZDZIALY[MAPA];
export const BAGNO = MAPA === 'bagno';
// Kurhan (rozdział 3, Patryk 2 XII: „o wiele większa mapa”; docs/kurhan.md): 4× polana, droga z bagna od południa na północ do kurhanu,
// każda noc w innym obozie. Etap 1: mapa do chodzenia (ziemia, droga, kurhan, kamień rytualny, ognisko pierwszego obozu).
export const KURHAN = MAPA === 'kurhan';
// Rozdział 4, część 1 (5 XII): Krypta pod kopcem. Sale i korytarze w ciemności, gra/krypta.js. Na razie ?mapa=krypta albo zejście z Kurhanu.
export const KRYPTA = MAPA === 'krypta';
// v231 (Patryk: „miało być etapowo, aż się dojdzie do kurhanu”): która noc Kurhanu (1–4), każda w innym obozie. Niesie ją stan
// przejścia (window.name / pamięć, jak przejście z polany na bagno); do prób ?noc=N w adresie.
export let NOC_KURHANU = KURHAN ? (() => {
  let n = 0;
  try { n = +new URLSearchParams(location.search).get('noc') || 0; } catch (e) { /* */ }
  if (!n) try { const m = /noc-stan=([^;]*)/.exec(globalThis.__nocStan || ''); if (m) n = +JSON.parse(decodeURIComponent(m[1])).nocKurhanu || 0; } catch (e) { /* */ }
  if (!n) try { const z = localStorage.getItem('noc-stan'); if (z) n = +JSON.parse(z).nocKurhanu || 0; } catch (e) { /* */ }
  return Math.max(1, Math.min(4, n || 1));
})() : 0;
export const SZER = KURHAN ? 6400 : KRYPTA ? KR_SZER : 3200, WYS = KURHAN ? 4800 : KRYPTA ? KR_WYS : 2400;

// Chata z Gemini (grafika/chata.webp, 951×951) w skali świata.
export const CHATA = { obrazSzer: 951, obrazWys: 951, skala: 0.62 };
export const KAPLICZKA_POLANY = { x: 750, y: 900 };   // v323: ukryty kąt Polany na skraju lasu, z dala od mgieł i drogi
CHATA.x = 1600 - (CHATA.obrazSzer * CHATA.skala) / 2;
CHATA.y = 1020 - 690 * CHATA.skala;               // podstawa ścian (690 w obrazie) leży na y = 1020
// Na bagnie chaty z polany nie ma: odsuwamy ją daleko poza mapę, więc jej obraz, ściany, drzwi i izba nikomu nie przeszkadzają.
if (BAGNO || KURHAN || KRYPTA) { CHATA.x = -6000; CHATA.y = -6000; }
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
// v182 + audyt_v348 (01_Polana #4): poszerzony collider lewego płotu, żeby zatrzymywał postać na zewnętrznej krawędzi drewna
CHATA.plotBok = [[170, 690], [95, 740], [72, 795], [105, 900], [42, 908], [-14, 825], [-14, 625], [80, 485], [168, 465]].map(([x, y]) => zObrazu(x, y));

// Na bagnie „ognisko” to żar pod kotłem wiedźmy przed jej chatą: ten sam ogień do pilnowania, inne miejsce.
// v197 (Patryk, 1 XII: „za blisko furtki chaty”): na polanie ognisko z kręgiem 140 niżej, na otwartym placyku
// Kurhan: cztery obozy na cztery noce, coraz bliżej kurhanu (docs/kurhan.md). Na razie ognisko stoi w pierwszym.
// v253: miasto Kurhanu to romb izometryczny jak fundamenty domów i mury Atiego (ich boki mają nachylenie 0,53–0,61).
// pt(u, v): u wzdłuż boku W→N („/”), v wzdłuż boku W→S („\”), oba 0–1; uv(x, y) odwrotnie. Aleja A (v = 0,5) od bramy SW przez rynek,
// aleja B (u = 0,5) przez rynek do bramy SE. Rynek z obozem nocy 2 w środku rombu.
export const ISO = 0.58;
export const ROMB = KURHAN ? (() => {
  const W = { x: 900, y: 2050 }, s = 1500, pt = (u, v) => ({ x: W.x + (u + v) * s, y: W.y + (v - u) * s * ISO });
  return { W, s, pt, N: pt(1, 0), E: pt(1, 1), S: pt(0, 1), srodek: pt(0.5, 0.5), uv: (x, y) => { const a = (x - W.x) / s, b = (y - W.y) / (s * ISO); return { u: (a - b) / 2, v: (a + b) / 2 }; } };
})() : null;
export const OBOZY = KURHAN ? [{ x: 1250, y: 4000, nazwa: 'karawana' }, { x: ROMB.srodek.x, y: ROMB.srodek.y, nazwa: 'ruiny' }, { x: 4300, y: 3370, nazwa: 'grobowiec' }, { x: 5250, y: 1610, nazwa: 'kamień' }] : [];   // v253: nowy układ mapy
// Kopiec kurhanu (grafika/kurhan/kurhan.webp 1600×1100, podstawa wejścia w ~0,9 wysokości) i kamień rytualny przed nim.
// v222 (Patryk, 2 XII: „żeby zobaczyć coś mapy, a nie tylko skupiać się na drodze… trochę eksploracji”): zakątki z dala od drogi.
// Nic do nich nie prowadzi i nic ich nie wskazuje z daleka; złote błyski widać dopiero z bliska. Kształty rysowane kodem, do czasu grafik Ati.
// kamienie: stojące bryły (nagrobki, gruz), dx/dy od środka, w/h w jednostkach świata; zderzają się jak pnie (niskie: przewrót je przeskakuje).
export const ZAKATKI = KURHAN ? (() => {
  let z = 7; const l = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
  // audyt_v348 (05_Cmentarz — powiększenie): rozległe cmentarzysko (r=450) z 17 zróżnicowanymi grobami w 3 kwaterach i szerokimi alejkami do walki
  // Kwatera A (północna, dy -215..-85), Kwatera B (południowo-zachodnia, dy +88..+205), Kwatera C (południowo-wschodnia pod dolną ruinę, dx +195..+445)
  const cmentarz = [
    // Kwatera A (górna / północna)
    { dx: -265, dy: -118, w: 28, h: 46, typ: 'stara',     sk: 0.96, fl: 1 },
    { dx: -175, dy: -188, w: 30, h: 52, typ: 'kamienny',  sk: 1.04, fl: 1 },
    { dx: -75,  dy: -102, w: 32, h: 48, typ: 'rozkopana', sk: 1.02, fl: 1 },
    { dx: 25,   dy: -202, w: 28, h: 44, typ: 'stara',     sk: 0.94, fl: -1 },
    { dx: 118,  dy: -115, w: 30, h: 50, typ: 'kamienny',  sk: 1.06, fl: -1 },
    { dx: 215,  dy: -165, w: 32, h: 48, typ: 'rozkopana', sk: 0.96, fl: -1 },
    // Kwatera B (dolna / południowo-zachodnia)
    { dx: -255, dy: 105,  w: 30, h: 50, typ: 'kamienny',  sk: 1.02, fl: 1 },
    { dx: -158, dy: 185,  w: 28, h: 46, typ: 'stara',     sk: 1.06, fl: -1 },
    { dx: -62,  dy: 98,   w: 32, h: 48, typ: 'rozkopana', sk: 1.04, fl: 1 },
    { dx: 28,   dy: 196,  w: 30, h: 52, typ: 'kamienny',  sk: 0.95, fl: -1 },
    { dx: 105,  dy: 112,  w: 28, h: 44, typ: 'stara',     sk: 0.92, fl: 1 },
    { dx: -165, dy: 96,   w: 32, h: 48, typ: 'rozkopana', sk: 0.95, fl: -1 },
    // Kwatera C (południowo-wschodnia, aż pod mniejszą ruinę w prawym dolnym rogu)
    { dx: 225,  dy: 145,  w: 30, h: 50, typ: 'kamienny',  sk: 1.00, fl: 1 },
    { dx: 318,  dy: 192,  w: 28, h: 46, typ: 'stara',     sk: 0.98, fl: -1 },
    { dx: 345,  dy: 88,   w: 32, h: 48, typ: 'rozkopana', sk: 1.05, fl: -1 },
    { dx: 432,  dy: 158,  w: 30, h: 52, typ: 'kamienny',  sk: 0.96, fl: -1 },
    { dx: 265,  dy: 215,  w: 28, h: 44, typ: 'stara',     sk: 1.04, fl: 1 },
  ];
  const wieza = [];
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; if (i % 5 === 3) continue; wieza.push({ dx: Math.cos(a) * 120, dy: Math.sin(a) * 70, w: 46 + l() * 20, h: i % 3 ? 30 + l() * 40 : 90 + l() * 70, mur: true }); }
  for (let i = 0; i < 7; i++) wieza.push({ dx: 150 + l() * 120, dy: (l() - 0.5) * 160, w: 24 + l() * 16, h: 14 + l() * 10, mur: true });
  return [
    { id: 'cmentarz', x: 4930, y: 3970, r: 450, kamienie: cmentarz },   // audyt_v348 (05_Cmentarz): powiększony promień (450), drzewa odsunięte na zewnątrz ogrodzenia
    { id: 'wieza', x: 3900, y: 900, r: 260, kamienie: [] },   // v235: wieża z grafiki (BUDOWLE wieza-ruina); v253: strażnica między miastem a kopcem
    { id: 'jezioro', x: 2760, y: 4000, r: 520, kamienie: [] },
    { id: 'jezioro', x: 2740, y: 4470, r: 660, kamienie: [], dalsze: true },   // v317 (Patryk: „powiększyć, żeby było jezioro, i nie będzie wolno chodzić po nim”)
    // audyt_v348 (03_Jezioro #1): łagodne płaty pośrednie wygładzające ostre wcięcia/szpice na zachodnim, wschodnim i SW brzegu
    { id: 'jezioro', x: 2435, y: 4255, r: 350, kamienie: [], dalsze: true },
    { id: 'jezioro', x: 3060, y: 4230, r: 350, kamienie: [], dalsze: true },
    { id: 'jezioro', x: 2330, y: 4510, r: 275, kamienie: [], ujscie: true },
    // v350 (plan naprawczy: „skąd przypłynęła łódka?”): ujście jeziora, wąska rzeka na SW za krawędź mapy (droga do Rozdziału 5)
    { id: 'jezioro', x: 2190, y: 4600, r: 250, kamienie: [], ujscie: true }, { id: 'jezioro', x: 1970, y: 4700, r: 225, kamienie: [], ujscie: true }, { id: 'jezioro', x: 1760, y: 4790, r: 225, kamienie: [], ujscie: true },
    { id: 'wisielec', x: 600, y: 1500, r: 200, kamienie: [] },
    { id: 'kopalnia', x: 450, y: 3150, r: 200, kamienie: [] },   // v235: kopalnia z grafiki (BUDOWLE)
  ];
})() : [];
export const JEZIORA = ZAKATKI.filter(z => z.id === 'jezioro');
export const wJeziorze = (x, y, zap = 0) => JEZIORA.some(z => Math.hypot((x - z.x) / (z.r * 0.8 + zap), (y - z.y) / (z.r * 0.44 + zap)) < 1);
// v224 (grafiki Ati, 2 XII 12:20): budowle obozów. x, y: środek podstawy (dół obrazu), szer w jednostkach świata, h: wysokość obrazu
// względem szerokości. kola: zderzenia [dx, dy, promień, niski] od podstawy. Bez podstawy: sortowanie po najniższym pikselu paska.
// v253 (Patryk, 3 XII: „mapa i miasto 2.5D … ma mapa być cała brana pod 2.5D”; ustalenia z Atim na tablicy zespołu, docs/kurhan.md):
// cała mapa według szkicu kurhan-uklad-mapy-szkic.png (Ati: 10/10). Karawana na dole po lewej, droga zygzakiem do bramy SW miasta,
// przez rynek (obóz nocy 2) bramą SE w dół do grobowca, dalej na północ do kamienia i kopca. Zakątki z boku drogi.
// Budowle z podstawą (gra/podstawy-budowli.js, narzedzia/podstawy-budowli.py): zderzenia po wielokątach podstawy, głębia każdego
// paska obrazu z przedniej krawędzi podstawy, a co w obrazie leży poniżej tej krawędzi, leży na ziemi (rysowanie.js).
// budPodst: środek podstawy stoi w (X, Y). dom: to samo w rombie miasta (u, v). mur: przednia krawędź obrazu od a do b
// („/” bez odbicia, „\” z odbiciem), baszta i narożnik tak samo, po krawędzi swojego muru.
const budPodst = (rys, X, Y, szer, lustro = false, inne = {}) => {
  const P = PODSTAWY[rys], k = szer / P.w, Lm = lustro ? -1 : 1, w = P.p[0], cx = w.reduce((s, q) => s + q[0], 0) / w.length, cy = w.reduce((s, q) => s + q[1], 0) / w.length;
  return { rys, x: X - Lm * (cx - P.w / 2) * k, y: Y - (cy - P.h) * k, szer, h: P.h / P.w, lustro, podst: true, ...inne };
};
const dom = (rys, u, v, szer, lustro = false) => { const p = ROMB.pt(u, v); return budPodst(rys, p.x, p.y, szer, lustro); };
// podstawa budowli w świecie: wielokąty z PODSTAWY przeniesione na miejsce budowli (z odbiciem)
export const swiatPodstawy = (b) => { const P = PODSTAWY[b.rys], k = b.szer / P.w, Lm = b.lustro ? -1 : 1;
  return P.p.map(w => w.map(([x, y]) => ({ x: b.x + Lm * (x - P.w / 2) * k, y: b.y + (y - P.h) * k }))); };
const KRAWEDZ_MURU = { 'mur-prosty': [[0, 0], [0, 1]], 'mur-wyrwa': [[0, 0], [1, 1]] };
const mur = (rys, a, b) => {
  const P = PODSTAWY[rys], [[i, j], [m, n]] = KRAWEDZ_MURU[rys], A = P.p[i][j], B = P.p[m][n], lustro = b.y > a.y;
  const k = (b.x - a.x) / (B[0] - A[0]), dol = lustro ? b : a;   // dolny koniec krawędzi obrazu (A) leży na dolnym końcu odcinka
  return { rys, x: dol.x - (lustro ? -1 : 1) * (A[0] - P.w / 2) * k, y: dol.y - (A[1] - P.h) * k, szer: P.w * k, h: P.h / P.w, lustro, podst: true, mur: true };
};
// odcinek boku miasta od a do b wypełniony kawałkami muru (co trzeci z wyrwą; przez gruz wyrwy da się przejść), bez przerw
const bokMuru = (a, b, n, wzor = ['mur-prosty', 'mur-prosty', 'mur-wyrwa'], od = 0) => Array.from({ length: n }, (_, i) => {
  const p = { x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n }, q = { x: a.x + (b.x - a.x) * (i + 1) / n, y: a.y + (b.y - a.y) * (i + 1) / n };
  return mur(wzor[(i + od) % wzor.length], p, q);
});
// baszta: środek wieży w c; jej mur idzie w prawo w górę („/”), z odbiciem w lewo w górę („\”). koniec: gdzie kończy się jej mur.
const baszta = (c, lustro = false) => {
  const P = PODSTAWY['mur-baszta'], w = P.p[0], cx = (w[0][0] + w[2][0]) / 2, cy = (w[0][1] + w[2][1]) / 2, Lm = lustro ? -1 : 1, k = 340 / P.w;
  return { rys: 'mur-baszta', x: c.x - Lm * (cx - P.w / 2) * k, y: c.y - (cy - P.h) * k, szer: 340, h: P.h / P.w, lustro, podst: true, mur: true,
    koniec: { x: c.x + Lm * (P.p[1][1][0] - cx) * k, y: c.y + (P.p[1][1][1] - cy) * k } };
};
// Mury miasta: boki „/” (NW, SE) z obrazów, boki „\” (NE, SW) z odbić. Narożnik S to mur-naroznik, przy W i E baszty,
// w N mury po prostu się schodzą (z tyłu, za ratuszem). Bramy to przerwy w murze z basztą po górnej stronie:
// SW (v 0,44–0,56, od karawany) i SE (u 0,44–0,56, ku grobowcowi).
const MURY_MIASTA = KURHAN ? (() => {
  const R = ROMB, naNW = (u) => R.pt(u, 0), naSE = (u) => R.pt(u, 1), naSW = (v) => R.pt(0, v), naNE = (v) => R.pt(1, v), L = [];
  const nar = PODSTAWY['mur-naroznik'], kN = 340 / nar.w, pN = nar.p[0][1];
  L.push({ rys: 'mur-naroznik', x: R.S.x - (pN[0] - nar.w / 2) * kN, y: R.S.y - (pN[1] - nar.h) * kN, szer: 340, h: nar.h / nar.w, podst: true, mur: true });
  const nL = { x: R.S.x + (nar.p[0][0][0] - pN[0]) * kN, y: R.S.y + (nar.p[0][0][1] - pN[1]) * kN }, nR = { x: R.S.x + (nar.p[1][1][0] - pN[0]) * kN, y: R.S.y + (nar.p[1][1][1] - pN[1]) * kN };
  const naLinii = (p, a, b) => ({ x: p.x, y: a.y + (b.y - a.y) * (p.x - a.x) / (b.x - a.x) });
  const bW = baszta(R.W), bE = baszta(R.E, true);
  L.push(bW, bE);
  L.push(...bokMuru(naLinii(bW.koniec, R.W, R.N), R.N, 5));                                  // NW
  L.push(...bokMuru(R.N, naLinii(bE.koniec, R.N, R.E), 5, undefined, 1));                    // NE
  const bSE = baszta(naSE(0.56 + 0.087));                                                    // SE: brama u 0,44–0,56
  L.push(...bokMuru(nR, naSE(0.44), 2, ['mur-prosty', 'mur-wyrwa']), bSE, ...bokMuru(naLinii(bSE.koniec, R.S, R.E), naSE(0.93), 1));
  const bSW = baszta(naSW(0.44 - 0.087), true);                                              // SW: brama v 0,44–0,56
  L.push(...bokMuru(naSW(0.08), naLinii(bSW.koniec, R.W, R.S), 1), bSW, ...bokMuru(naSW(0.56), nL, 2, ['mur-wyrwa', 'mur-prosty']));
  return L;
})() : [];
// domy miasta (12 od Atiego): ratusz i kościół przy północnym narożniku, w rogu W karczma, kamienica i piekarnia (odbite: drzwi do alei A),
// w rogu E kupiec, kuźnia i zbrojownia (drzwi do alei B), z przodu (róg S) niskie: stajnia i spalony dom. Młyn i chata przed bramą SW.
export const BUDOWLE = KURHAN ? [
  { rys: 'karawana', x: 1520, y: 3920, szer: 380, h: 673 / 1168, kola: [[40, -40, 55], [125, -50, 48], [-45, -30, 40], [-130, -10, 22]] },
  { rys: 'karawana-skrzynie', x: 1610, y: 4075, szer: 200, h: 521 / 768, kola: [[-35, -28, 38], [40, -28, 38]] },
  { rys: 'karawana-kon', lezy: true, x: 830, y: 3970, szer: 240, h: 467 / 704, kola: [[0, -28, 45, true]] },
  dom('dom-ratusz', 0.70, 0.17, 620),
  dom('dom-kosciol', 0.85, 0.32, 600),
  dom('dom-karczma', 0.22, 0.33, 480, true),
  dom('dom-kamienica', 0.38, 0.17, 360, true),
  dom('dom-piekarnia', 0.16, 0.14, 420, true),
  dom('dom-kupiec', 0.68, 0.80, 400),
  dom('dom-kuznia', 0.84, 0.66, 440),
  dom('dom-zbrojownia', 0.86, 0.86, 420),
  dom('dom-stajnia', 0.18, 0.66, 440),
  dom('dom-spalony', 0.30, 0.84, 380),
  budPodst('dom-mlyn', 1880, 3080, 400, true),     // v253: odbity, żeby wejście patrzyło ku drodze (było bez odbicia)
  budPodst('dom-chata', 1130, 3020, 400),          // v253: bez odbicia, drzwi ku drodze (było odbite)
  dom('studnia', 0.37, 0.37, 170),
  ...MURY_MIASTA,
  // rynek i aleje
  { rys: 'posag-rozbity', ...ROMB.pt(0.39, 0.62),   // v256: z drogi do kościoła (było 0,63, 0,37); v261: w dolną ćwiartkę rynku, między ulicami (było 0,60, 0,42), bo droga do kościoła celuje w łuk z dzwonem; v257: bez łaty ziemi (Ati), węższy obraz
    szer: 137, h: 271 / 371 },
  { rys: 'wozek', ...ROMB.pt(0.10, 0.45), szer: 170, h: 403 / 461 },                     // porzucony za bramą SW
  { rys: 'beczki', ...ROMB.pt(0.30, 0.43), szer: 110, h: 338 / 461, lustro: true },      // pod karczmą
  { rys: 'skrzynie', ...ROMB.pt(0.58, 0.72), szer: 120, h: 453 / 461 },                  // przed kupcem
  { rys: 'szyld', ...ROMB.pt(0.31, 0.44), szer: 90, h: 461 / 274 },
  { rys: 'gruz', ...ROMB.pt(0.12, 0.84), szer: 200, h: 344 / 461 },
  { rys: 'belki', ...ROMB.pt(0.40, 0.70), szer: 150, h: 319 / 461 },
  { rys: 'beczki', ...ROMB.pt(0.75, 0.58), szer: 110, h: 338 / 461 },
  // zakątki
  { rys: 'kopalnia', x: 450, y: 3170, szer: 400, h: 830 / 841 },
  { rys: 'wieza-ruina', x: 3900, y: 940, szer: 420, h: 905 / 922 },
  { rys: 'wisielec', x: 698, y: 1520, szer: 480, h: 1080 / 1067, kola: [[-98, -30, 40], [-98, -70, 36]], drzewo: true },
  { rys: 'lodz', x: 3050, y: 3830, szer: 220, h: 901 / 852 },
  budPodst('ruiny-kosciol', 5300, 3880, 260),                                             // przy cmentarzu, obok grobowca
  budPodst('ruiny-dom-2-omszaly', 5560, 3990, 240, true),                                 // kaplica cmentarna
  // krąg menhirów między grobowcem a kamieniem (kamienie-stojace od Atiego)
  { rys: 'menhir-1', x: 5590, y: 2470, szer: 77, h: 589 / 285 },
  { rys: 'menhir-2', x: 5750, y: 2410, szer: 71, h: 589 / 262 },
  { rys: 'menhir-3', x: 5910, y: 2470, szer: 76, h: 589 / 280 },
  { rys: 'menhir-1', x: 5920, y: 2610, szer: 77, h: 589 / 285, lustro: true },
  { rys: 'menhir-2', x: 5580, y: 2620, szer: 71, h: 589 / 262, lustro: true },
  { rys: 'menhir-lezy', x: 5760, y: 2680, szer: 120, h: 237 / 461 },
  budPodst('grobowiec', 4207, 3075, 460),   // v350: nowa bryła izometryczna (Ati), schody drzwi wychodzą na aleję x 4300
  // v254: pakiet WOW (Ati i Patryk, 3 XII 16:42 i 17:15): brama na obu wjazdach do miasta, latarnie na ulicach (świecą nocą),
  // detale rynku, znaki przy drogach i tropach, skały i pnie, sekrety do odkrycia (E: skrzynie, kapliczki, ołtarz, szkielet).
  { rys: 'brama-miasta', x: 1686, y: 2540, szer: 340, h: 700/691, kola: [[-114, -88, 40], [120, -18, 40], [156, 16, 36], [174, 34, 34], [-122, -132, 40], [-120, -168, 30], [192, 50, 30], [212, 63, 30], [232, 76, 30], [250, 87, 28], [268, 98, 28], [146, 68, 24], [164, 72, 24], [182, 82, 24], [202, 93, 24], [222, 104, 24]], wow: true },   // audyt_v348 (Rozdz. 04): domknięta szpara [156,16]–[174,34] oraz prawy skraj gruzu [268,98] przy bramie
  { rys: 'brama-miasta', x: 3114, y: 2540, szer: 340, h: 700/691, lustro: true, kola: [[-114, -88, 40], [120, -18, 40], [156, 16, 36], [174, 34, 34], [-122, -132, 40], [-120, -168, 30], [192, 50, 30], [212, 63, 30], [232, 76, 30], [250, 87, 28], [268, 98, 28], [146, 68, 24], [164, 72, 24], [182, 82, 24], [202, 93, 24], [222, 104, 24]], wow: true },
  { rys: 'latarnia', x: 1775, y: 2410, szer: 62, h: 400/127, kola: [[0, -6, 10]], swieci: true },   // audyt_v348 (Rozdz. 04): bliżej bramy SW i wejścia w ciąg komunikacyjny
  { rys: 'latarnia', x: 2690, y: 2265, szer: 62, h: 400/127, kola: [[0, -6, 10]], swieci: true },   // przy wejściu na brukowany plac rynku (prawa strona)
  { rys: 'latarnia', x: 3045, y: 2425, szer: 62, h: 400/127, kola: [[0, -6, 10]], swieci: true },   // bliżej bramy SE
  { rys: 'latarnia', x: 2265, y: 2265, szer: 62, h: 400/127, kola: [[0, -6, 10]], swieci: true },   // przy wejściu na brukowany plac rynku (lewa strona)
  { rys: 'latarnia', x: 2385, y: 1815, szer: 62, h: 400/127, kola: [[0, -6, 10]], swieci: true },   // północny skraj placu rynku
  { rys: 'pregierz', x: 2700, y: 2050, szer: 150, h: 400/308, kola: [[0, -22, 45]] },
  { rys: 'stragan', x: 2010, y: 1963, szer: 180, h: 400/335, kola: [[0, -28, 62]] },
  { rys: 'woz-przewrocony', x: 2850, y: 2398, szer: 200, h: 323/400, kola: [[0, -28, 60]] },
  { rys: 'beczki-karczma', x: 1600, y: 2330, szer: 170, h: 321/400, kola: [[0, -28, 60]] },
  { rys: 'kowadlo', x: 3080, y: 2045, szer: 140, h: 400/347, kola: [[-25, -22, 34]] },
  { rys: 'zgliszcza', x: 2740, y: 2600, szer: 190, h: 400/347, kola: [[0, -25, 55, true]] },
  { rys: 'drogowskaz', x: 1420, y: 2735, szer: 100, h: 400/212, kola: [[0, -6, 10]] },   // audyt_v348 (Rozdz. 04): odsunięty na trawę obok rozwidlenia przed bramą SW (z dala od osi drogi)
  { rys: 'drogowskaz', x: 4635, y: 3555, szer: 100, h: 400/212, kola: [[0, -6, 10]] },   // audyt_v348 (Rozdz. 04): na trawie obok rozwidlenia przy placu Grobowca
  // audyt_v348 (03_Grobowiec #3): detale wokół placu Grobowca i rozwidlenia — powalona kłoda po lewej + przydrożna kapliczka przy prawej ścieżce
  { rys: 'pien', x: 3915, y: 3390, szer: 175, h: 400/347, kola: [[0, -18, 52, true]] },
  { rys: 'kapliczka', x: 4825, y: 3655, szer: 98, h: 400/239, kola: [[0, -14, 28]] },
  { rys: 'pal-czaszki', x: 4980, y: 3820, szer: 58, h: 400/126, kola: [[0, -6, 9]] },
  { rys: 'pal-czaszki', x: 1100, y: 2560, szer: 58, h: 400/126, kola: [[0, -6, 9]] },
  { rys: 'kamien-milowy', x: 850, y: 3380, szer: 72, h: 400/244, kola: [[0, -14, 26, true]] },
  { rys: 'kamien-milowy', x: 4420, y: 1090, szer: 72, h: 400/244, kola: [[0, -14, 26, true]] },
  { rys: 'skaly', x: 3700, y: 800, szer: 280, h: 400/369, kola: [[0, -45, 105]] },
  { rys: 'skaly', x: 250, y: 700, szer: 280, h: 400/369, kola: [[0, -45, 105]] },
  { rys: 'skaly', x: 6150, y: 3400, szer: 280, h: 400/369, kola: [[0, -45, 105]] },
  { rys: 'grzbiet', x: 4600, y: 1550, szer: 320, h: 224/400, kola: [[0, -35, 120, true]] },
  { rys: 'pien', x: 2600, y: 3300, szer: 210, h: 400/347, kola: [[0, -22, 75, true]] },
  { rys: 'pien', x: 4800, y: 2000, szer: 210, h: 400/347, kola: [[0, -22, 75, true]] },
  { rys: 'kaluza', x: 3420, y: 3470, szer: 190, h: 400/372, plaskie: true },
  { rys: 'mostek', x: 3600, y: 2860 + 128, szer: 330, h: 343 / 400, plaskie: true, mostek: true },   // v264: na strumyku, deska w osi drogi (środek pokładu 115 nad dołem obrazu)
  { rys: 'skaly', x: 4610, y: 2300, szer: 280, h: 400/369, kola: [[0, -45, 105]] },                  // v264: źródło strumyka spod skał
  { rys: 'pobojowisko', x: 3600, y: 1600, szer: 210, h: 299/400 },
  { rys: 'skrzynia-zamknieta', x: 2475, y: 1397, szer: 95, h: 360/329, kola: [[0, -18, 32, true]], sekret: 'skrzynia-1', rodzaj: 'skrzynia', otwarta: 'skrzynia-otwarta' },
  { rys: 'skrzynia-zamknieta', x: 3930, y: 690, szer: 95, h: 360/329, kola: [[0, -18, 32, true]], sekret: 'skrzynia-2', rodzaj: 'skrzynia', otwarta: 'skrzynia-otwarta' },
  { rys: 'skrzynia-zamknieta', x: 400, y: 3050, szer: 95, h: 360/329, kola: [[0, -18, 32, true]], sekret: 'skrzynia-3', rodzaj: 'skrzynia', otwarta: 'skrzynia-otwarta' },
  { rys: 'skrzynia-zamknieta', x: 3060, y: 3715, szer: 95, h: 360/329, kola: [[0, -18, 32, true]], sekret: 'skrzynia-4', rodzaj: 'skrzynia', otwarta: 'skrzynia-otwarta' },
  { rys: 'kapliczka', x: 1250, y: 3660, szer: 110, h: 400/239, kola: [[0, -16, 34]], sekret: 'kapliczka-1', rodzaj: 'kapliczka' },
  { rys: 'kapliczka', x: 3935, y: 2950, szer: 110, h: 400/239, kola: [[0, -16, 34]], sekret: 'kapliczka-2', rodzaj: 'kapliczka' },
  { rys: 'oltarz', x: 5750, y: 2560, szer: 140, h: 400/339, kola: [[0, -50, 48], [-50, -52, 26], [52, -52, 26], [0, -26, 26]], sekret: 'oltarz', rodzaj: 'oltarz' },   // 7 XII (Patryk, 12:42: „bohater wchodzi bokiem w krawędź i nogę”): kolizja na całą podstawę stołu, środek i trzy widoczne nogi
  { rys: 'szkielet', x: 4250, y: 1080, szer: 150, h: 400/339, kola: [[12, -25, 40, true]], sekret: 'szkielet', rodzaj: 'szkielet' },
] : [];
// v253: miasto to romb (ROMB): bruk-ruin-izo na całym rombie, aleje A i B, rynek w środku. MIASTO zostaje dla zgodności (ramka miasta).
// v254: sekrety Kurhanu: co daje E przy skrzyni, kapliczce, ołtarzu i szkielecie (walka.js sekrety)
export const SEKRETY = BUDOWLE.filter(b => b.sekret);
export const MIASTO = KURHAN ? { ramka: { x0: ROMB.W.x, y0: ROMB.N.y, x1: ROMB.E.x, y1: ROMB.S.y }, aleja: 0.06, rynek: 0.16 } : null;   // v256: rynek mniejszy (było 0,2), żeby od niego rozchodziły się widoczne uliczki
// czy punkt leży na alei albo rynku (nic tam nie rośnie) i czy w rombie miasta (m: zapas w jednostkach świata, ujemny: w głąb)
export const wMiescie = (x, y, m = 0) => { if (!ROMB) return false; const { u, v } = ROMB.uv(x, y), z = m / ROMB.s; return u > -z && u < 1 + z && v > -z && v < 1 + z; };
// v253 (Ati i Patryk, 3 XII 14:47: „wyraźne, zniszczone uliczki do budynków”, nie jeden dywan bruku): ulice w osiach rombu (45°),
// odcinki w (u, v) z połową szerokości (pol). Główna: brama SW → rynek → brama SE, po niej biegnie droga z koleinami. Boczne: ramiona
// alej od rynku do murów NW i NE (węższe, bardziej zniszczone). Dojścia: z rynku albo ulicy pod ścianę 8 domów, prostopadle do niej.
// Poza ulicami i rynkiem podwórka: ciemna ziemia, chwasty i gruz (rysowanie.js). DRZWI: gdzie wejście nie leży na środku ściany
// najbliższej ulicy, { rys: [ściana, gdzie] }: ściana podstawy 0 L–P (lewa przednia na obrazie bez odbicia), 1 P–R (prawa przednia),
// 2 R–T, 3 T–L; gdzie: 0..1 od pierwszego rogu ściany.
export const DRZWI = {   // v253: z obrazów domów (Ati: drzwi, schody), ściana bez odbicia
  'dom-ratusz': [0, 0.35], 'dom-kosciol': [0, 0.45], 'dom-karczma': [0, 0.45], 'dom-piekarnia': [0, 0.6], 'dom-kuznia': [0, 0.6],
  'dom-stajnia': [0, 0.3], 'dom-kupiec': [0, 0.45], 'dom-zbrojownia': [0, 0.45], 'dom-mlyn': [1, 0.5], 'dom-chata': [1, 0.65],
  'dom-kamienica': [1, 0.55], 'dom-spalony': [0, 0.3],
};
// v263 (Patryk 22:22–22:27: „ścieżka do chaty i bruk do kościoła idą w róg budynku, sprawdź dokładnie”): każde wejście zmierzone na obrazie:
// dół otworu drzwi rzutowany wzdłuż osi rombu na krawędź podstawy. Kościół: łuk z dzwonem w szczycie (było 0,78, róg), chata: drzwi między
// słupami po prawej (było 0,35), młyn: otwór za skrzydłami, kamienica: drzwi w prawej ścianie (było: dziura w boku), spalony: osmalone drzwi w lewej.
const DOJSCIA_DO = ['dom-ratusz', 'dom-kosciol', 'dom-karczma', 'dom-piekarnia', 'dom-kuznia', 'dom-stajnia', 'dom-kupiec', 'dom-zbrojownia', 'dom-kamienica', 'dom-spalony'];   // v256: każdy dom (Patryk: i kamienica, i spalony)
const naOdcinku = (s, u, v, z = 0) => s.u0 === s.u1
  ? Math.abs(u - s.u0) < s.pol + z && v > Math.min(s.v0, s.v1) - z && v < Math.max(s.v0, s.v1) + z
  : Math.abs(v - s.v0) < s.pol + z && u > Math.min(s.u0, s.u1) - z && u < Math.max(s.u0, s.u1) + z;
const wWielUV = (w, u, v) => { let zn = 0; for (let i = 0; i < w.length; i++) { const a = w[i], b = w[(i + 1) % w.length], k = (b.u - a.u) * (v - a.v) - (b.v - a.v) * (u - a.u); if (k) { if (zn && Math.sign(k) !== zn) return false; zn = Math.sign(k); } } return true; };
export const ULICE = KURHAN ? (() => {
  const A = MIASTO.aleja, L = [
    { u0: -0.03, v0: 0.5, u1: 0.5, v1: 0.5, pol: A, rodzaj: 'glowna' },        // od bramy SW do rynku
    { u0: 0.5, v0: 0.5, u1: 0.5, v1: 1.03, pol: A, rodzaj: 'glowna' },         // od rynku do bramy SE
    { u0: 0.5, v0: 0.02, u1: 0.5, v1: 0.5, pol: 0.045, rodzaj: 'boczna' },     // ku murowi NW
    { u0: 0.5, v0: 0.5, u1: 0.98, v1: 0.5, pol: 0.045, rodzaj: 'boczna' },     // ku murowi NE
  ];
  const wSiatce = (u, v) => (Math.abs(u - 0.5) < MIASTO.rynek && Math.abs(v - 0.5) < MIASTO.rynek) || L.some(s => s.rodzaj !== 'dojscie' && naOdcinku(s, u, v));
  const domy = BUDOWLE.filter(b => b.podst && !b.mur && wMiescie(b.x, b.y, 100)).map(b => ({ b, w: swiatPodstawy(b)[0].map(p => ROMB.uv(p.x, p.y)) }));
  // idź od (u, v) w kierunku (du, dv) aż do rynku albo ulicy; null, gdy po drodze mur albo inny dom (albo własny, gdy wlasny)
  const idz = (b, u0, v0, du, dv, wlasny) => {
    for (let d = 0; d < 0.7; d += 0.004) {
      const u = u0 + du * d, v = v0 + dv * d;
      if (u < 0.015 || u > 0.985 || v < 0.015 || v > 0.985) return null;            // w mur
      if (d > 0.02 && domy.some(o => (o.b !== b || wlasny) && wWielUV(o.w, u, v))) return null;   // przez dom
      if (wSiatce(u, v)) return d;
    }
    return null;
  };
  const odc = (u0, v0, u1, v1, dom) => ({ u0, v0, u1, v1, pol: 0.034, rodzaj: 'dojscie', dom });   // v256: pol 0,026 → 0,034 (szersze, widać je)
  // v263: spalony ma drzwi od strony muru (lewa ściana), więc uliczka obchodzi jego przedni róg: od progu w lewo, w górę między nim
  // a stajnią i prosto do ulicy głównej. Punkty w (u, v) rombu, od progu.
  const RECZNE = { 'dom-spalony': [[0.248, 0.813], [0.2, 0.813], [0.2, 0.749], [0.5, 0.749]] }, zr = 0.014;
  for (const [rys, P] of Object.entries(RECZNE)) for (let i = 0; i < P.length - 1; i++) {
    const [u0, v0] = P[i], [u1, v1] = P[i + 1], du = Math.sign(u1 - u0), dv = Math.sign(v1 - v0);
    L.push(odc(u0 - (i ? du * zr : 0), v0 - (i ? dv * zr : 0), u1 + du * zr, v1 + dv * zr, rys));
  }
  for (const { b, w } of domy.filter(d => DOJSCIA_DO.includes(d.b.rys) && !RECZNE[d.b.rys])) {
    const c = { u: w.reduce((s, p) => s + p.u, 0) / w.length, v: w.reduce((s, p) => s + p.v, 0) / w.length }, recz = DRZWI[b.rys], kand = [], z = 0.014;   // z: zakładka pod ścianę i w ulicę
    for (let e = 0; e < w.length; e++) for (const t of recz ? [recz[1]] : [0.5, 0.3, 0.7]) {   // środek ściany, a gdy zasłania inny dom, bliżej rogu
      if (recz && recz[0] !== e) continue;
      const P0 = w[e], P1 = w[(e + 1) % w.length], m = { u: P0.u + (P1.u - P0.u) * t, v: P0.v + (P1.v - P0.v) * t };
      const poU = Math.abs(P1.u - P0.u) > Math.abs(P1.v - P0.v), kier = poU ? Math.sign(m.v - c.v) : Math.sign(m.u - c.u);   // ściana wzdłuż u: dojście wzdłuż v
      const du = poU ? 0 : kier, dv = poU ? kier : 0, kara = (e > 1 && !recz ? 0.05 : 0) + (t !== 0.5 && !recz ? 0.03 : 0);   // przednie ściany (widać drzwi) i środek ściany lepsze
      const d = idz(b, m.u, m.v, du, dv, false);
      if (d !== null) { kand.push({ koszt: d + kara, s: [odc(m.u - du * z, m.v - dv * z, m.u + du * (d + z), m.v + dv * (d + z), b.rys)] }); continue; }
      // v253 (drzwi nie patrzą na ulicę, np. stajnia ku murowi): kawałek od progu, potem skręt wzdłuż ściany do ulicy (L)
      for (let d1 = 0.03; d1 <= 0.12; d1 += 0.01) {
        const u1 = m.u + du * d1, v1 = m.v + dv * d1;
        if (idz(b, m.u + du * 0.021, m.v + dv * 0.021, du, dv, true) === null && [...Array(Math.round((d1 - 0.021) / 0.004))].some((_, i) => { const uu = m.u + du * (0.021 + i * 0.004), vv = m.v + dv * (0.021 + i * 0.004); return uu < 0.015 || uu > 0.985 || vv < 0.015 || vv > 0.985 || domy.some(o => wWielUV(o.w, uu, vv)); })) break;
        for (const s of [-1, 1]) {
          const d2 = idz(b, u1, v1, dv * s, du * s, true);
          if (d2 !== null) kand.push({ koszt: d1 + d2 + 0.04 + kara, s: [odc(m.u - du * z, m.v - dv * z, u1 + du * z, v1 + dv * z, b.rys), odc(u1 - dv * s * z, v1 - du * s * z, u1 + dv * s * (d2 + z), v1 + du * s * (d2 + z), b.rys)] });
        }
      }
    }
    const k = kand.sort((a, b) => a.koszt - b.koszt)[0];
    if (k) L.push(...k.s);
  }
  return L;
})() : [];
// v256 (Patryk 3 XII 17:59: „nie ma dróg, co prowadzą do kościoła albo piekarni, w mieście idzie tylko jedna droga”): wydeptane, błotniste
// ścieżki po bruku od ulicy pod drzwi każdego domu i środkiem bocznych ulic od rynku pod mur. Rysowane kaflem tropu (rysowanie.js).
export const TRAKTY_MIASTA = KURHAN ? (() => {
  const T = [], pt = (u, v) => ROMB.pt(u, v), domy = [...new Set(ULICE.filter(s => s.dom).map(s => s.dom))];
  for (const d of domy) {
    const S = ULICE.filter(s => s.dom === d), P = [];                       // odcinki od drzwi do ulicy; ślad od ulicy pod drzwi
    for (let i = S.length - 1; i >= 0; i--) { const s = S[i]; if (i === S.length - 1) P.push(pt(s.u1, s.v1)); P.push(pt(s.u0, s.v0)); }
    const L = P.length === 2 ? [P[0], { x: (P[0].x + P[1].x) / 2, y: (P[0].y + P[1].y) / 2 }, P[1]] : P;
    T.push({ pkt: gladka(L), szer: 44, dom: d });
  }
  for (const s of ULICE.filter(s => s.rodzaj === 'boczna')) {               // od rynku (tam gaśnie) pod mur
    const [a, z] = s.u0 === 0.5 && s.v0 === 0.5 ? [[s.u0, s.v0], [s.u1, s.v1]] : [[s.u1, s.v1], [s.u0, s.v0]];
    T.push({ pkt: gladka([pt(...a), pt((a[0] + z[0]) / 2, (a[1] + z[1]) / 2), pt(...z)]), szer: 60 });
  }
  return T;
})() : [];
export const naUlicy = (x, y, m = 0) => { if (!ROMB || !wMiescie(x, y, m)) return false; const { u, v } = ROMB.uv(x, y), z = m / ROMB.s, r = MIASTO.rynek + z;
  return (Math.abs(u - 0.5) < r && Math.abs(v - 0.5) < r) || ULICE.some(s => naOdcinku(s, u, v, z)); };
export const KOPIEC = KURHAN ? { x: 5000, y: 950, szer: 1400, zderzenie: { x: 5000, y: 561, rx: 610, ry: 295 },   // v253: w prawym górnym rogu (było x 3200, y 1000)
    // v226: elipsa po podstawie kopca (było y 720, ry 250: dało się wejść na boki)
  boki: [{ x: 4470, y: 710, rx: 150, ry: 150 }, { x: 5545, y: 670, rx: 160, ry: 160 }],   // v226: boczne zbocza (nie da się wejść na stok)
  menhiry: [[4580, 842, 34], [5420, 842, 34], [4393, 590, 30], [5580, 540, 30], [4755, 400, 28], [5300, 370, 28]] } : null;
export const WEJSCIE_KOPCA = KURHAN ? { x: 5010, y: 885, plyta: { x0: 4904, x1: 5114, y0: 592, y1: 838 } } : null;   // v276: wejście do kurhanu (płyta w ramie z trzech głazów)
export const KAMIEN_RYT = KURHAN ? { x: 5000, y: 1280, szer: 300, zderzenie: { x: 5000, y: 1228, rx: 138, ry: 110 } } : null;   // v230 (Patryk: bohater stał w połowie na krawędzi płyty): elipsa na całą płytę
export const OGNISKO = KRYPTA ? { ...KR_OGNISKO } : KURHAN ? { x: OBOZY[NOC_KURHANU - 1].x, y: OBOZY[NOC_KURHANU - 1].y, promien: 28 } : BAGNO ? { x: 1600, y: 1120, promien: 30 } : { x: zObrazu(455, 1030).x, y: zObrazu(455, 1030).y + 140, promien: 28 };
export const START = KRYPTA ? { x: KR_SCHODY_GORA.x, y: KR_SCHODY_GORA.y + 30 } : { x: OGNISKO.x + 90, y: OGNISKO.y + 40 };
// Stos drewna pod ścianą chaty, na lewo od drzwi (w obrazie chaty x 200–340, y 580–690): tu bierze się polano do ogniska.
export const STOS_DREWNA = KRYPTA ? { x: -5000, y: -5000 } : KURHAN ? { x: OGNISKO.x + 215, y: OGNISKO.y - 32 } : BAGNO ? { x: 1395, y: 1085 } : zObrazu(270, 725);   // audyt_v348 (03_Karawana #1 + Posłanie): stos drewna po prawej przy skrzyniach, poza drogą i poza placem posłania

// Mgły na skraju lasu. Z nich wychodzą potwory (pomysł Patryka, 23 XI).
export const MGLY = KRYPTA ? {   // w krypcie potwory nie wychodzą z mgieł (walka.js, krypta), mgły tylko poza mapą
  zachod: { x: -4000, y: -4000, r: 10 }, wschod: { x: -4000, y: -4100, r: 10 }, poludnie: { x: -4100, y: -4000, r: 10 },
} : KURHAN ? {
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
] : KRYPTA ? [] : KURHAN ? [
  { mgla: 'zachod', rys: 'totem_czaszka', x: 300, y: 3880, wys: 175, promien: 30 },   // v231: słup stoi przy karawanie, nie wędruje z obozem (v253: karawana po lewej)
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
// plan naprawczy 1.4 (16:46–16:53: zwykła wiedźma weszła pod chatę na palach i na schody): pomost, kładka i pas pod palami nie dla potworów
export const strefaChatyWiedzmy = (p) => !!CHATA_WIEDZMY && (wWielokacie(p.x, p.y, CHATA_WIEDZMY.pomost) || wWielokacie(p.x, p.y, CHATA_WIEDZMY.pod) || odOdcinka(p.x, p.y, CHATA_WIEDZMY.kladka.a, CHATA_WIEDZMY.kladka.b) < CHATA_WIEDZMY.kladka.szer);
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
      if (q > 0.9) continue;   // v340 (Patryk: „drzewa lewitują”): drzewa tylko na wyspach, żadne w wodzie
      { const B = CHATA_WIEDZMY.bryla; if (x > B.x0 - 40 && x < B.x1 + 40 && y > B.y0 - 60 && y < B.y1 + 260) continue; }   // chata i jej kładka
      const cx = (x - 1600) / 430, cy = (y - 1150) / 260; if (cx * cx + cy * cy < 0.85 * 0.85) continue;   // środkowa wyspa wolna: tu się walczy
      if (LATARNIE.some(l => Math.abs(x - l.x) < 140 && y > l.y - 90 && y < l.y + 280)) continue;   // drzewo nie zasłania pochodni
      if (DRZEWA.some(d => Math.hypot(d.x - x, d.y - y) < 105)) continue;
      DRZEWA.push({ x, y, h: 210 + los() * 120, wariant: (los() * 3) | 0, promien: 15 });
    }
    return;
  }
  if (KRYPTA) return;                                            // krypta: bez drzew
  if (KURHAN) {                                                  // kurhan: rzadkie martwe drzewa i świerki na pustkowiu; wolne obozy, kopiec i kamień
    for (let i = 0; i < 20000 && DRZEWA.length < 270; i++) {   // v227: było 420 (Patryk: „jest ich sporo”)
      const x = 40 + los() * (SZER - 80), y = 90 + los() * (WYS - 110);
      if (OBOZY.some(o => Math.hypot(x - o.x, (y - o.y) * 1.3) < 520)) continue;
      if (ZAKATKI.some(o => Math.hypot(x - o.x, (y - o.y) * 1.3) < o.r + 60)) continue;
      if (BUDOWLE.some(o => Math.hypot(x - o.x, (y - o.y) * 1.3) < o.szer * 0.7 + 60)) continue;
      if (wMiescie(x, y, 90) || Math.hypot(x - 5750, (y - 2550) * 1.3) < 330) continue;   // v235: miasto i krąg menhirów bez drzew (v253: krąg przy drodze do kamienia)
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
  if (d.rys === 'kloda') { d.promien = 0; d.niski = true; }
  // audyt_v348 (02_Bagno): kolizja u nasady pnia/korzeni (26–34 px) dla wszystkich nowych drzew bagiennych (wierzba, dąb, olcha)
  if (BAGNO && !d.niski) d.promien = Math.max(26, Math.min(34, Math.round(d.h * 0.13)));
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
// v264 (Ati 19:03 i 19:09: strumyk.png pod mostek): strumyk od skał na wschód od miasta w poprzek drogi z bramy SE do grobowca,
// do starorzecza przy łodzi. Droga przechodzi przez niego prostym odcinkiem po osi mostka (MOSTEK_SRODEK, kierunek 0,91 : 0,41).
// Tylko rysunek: chodzi się wszędzie (woda Kurhanu nie spowalnia, to nie bagno).
const MOSTEK_SRODEK = { x: 3600, y: 2860 };
// Etap 1 (Patryk, 7 XII 06:16: „ścieżka ma wchodzić i wychodzić dokładnie na osi środka mostu”): oś kładki z obrazka mostek.webp, w połowie
// między podstawami barierek (przednia (25,145)→(240,295), tylna (150,85)→(370,215)): środek 33 j. wyżej niż w połowie linii barierek (zmierzone na zrzucie z bohaterem na obu końcach kładki), kierunek 0,842 : 0,54. Pięć punktów na tej
// prostej (−250, −140, 0, 140, 250 j.), żeby krzywa drogi biegła po moście prosto, a nie pod barierką i pod rogiem.
const OS_MOSTKU = [-375, -250, -125, 0, 125, 250, 375].map(t => ({ x: Math.round(3605 + t * 0.782), y: Math.round(2847 + t * 0.623) }));   // 7 XII 12:42: przez środki obu końców pomostu, obraz (90,80) i (322,265) px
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
  // v253: od dołu po lewej, obok karawany, bramą SW przez rynek i bramą SE w dół do grobowca, potem na północ do kamienia
  const P = KRYPTA ? Array.from({ length: 12 }, (_, i) => ({ x: -3000 + i * 150, y: -3000 }))   // krypta: drogi nie ma (poza mapą, żeby nic nie liczyło z pustej)
    : KURHAN ? [{ x: 820, y: WYS + 60 }, { x: 900, y: 4500 }, { x: 1070, y: 4150 }, { x: 1110, y: 3800 }, { x: 1250, y: 3400 }, { x: 1430, y: 3020 },
      { x: 1560, y: 2700 }, ROMB.pt(0, 0.5), ROMB.pt(0.25, 0.5), ROMB.srodek, ROMB.pt(0.5, 0.75), ROMB.pt(0.5, 1), ...OS_MOSTKU,
      { x: 4020, y: 3430 }, { x: 4110, y: 3485 }, { x: 4215, y: 3515 }, { x: 4300, y: 3520 }, { x: 4385, y: 3515 }, { x: 4490, y: 3485 }, { x: 4700, y: 3440 }, { x: 4950, y: 3060 }, { x: 5150, y: 2600 }, { x: 5330, y: 2160 }, { x: 5300, y: 1820 },
      { x: 5120, y: 1500 }, { x: 5000, y: 1370 }]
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
// v281 (plan 1.1, nagranie „cała gra 1”): rano na bagnie wyjście jest na dolnym końcu grobli; tam prowadzi strzałka i złote błyski.
export const KONIEC_GROBLI = BAGNO ? { x: 1490, y: WYS - 120 } : null;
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
// v253 (Ati i Patryk, 3 XII 14:47): przed bramą SW krótka polna ścieżka od drogi pod młyn i pod chatę. Wejście: środek ściany
// zwróconej do drogi; ścieżka od najbliższego punktu drogi łagodnym łukiem. Tylko rysunek (chodzi się wszędzie).
// v255 (Patryk, 3 XII 17:55: „drogi bardziej z sensem i efektowniej”): odnoga odchodzi od drogi pod kątem ok. 45°, w kierunku jazdy,
// i wtapia się w nią stycznie (jak wydeptany skrót), zamiast wychodzić prostopadle z najbliższego punktu.
function odnoga(cel) {
  let naj = null;
  for (let i = 2; i < DROGA.length - 2; i++) {
    const p = DROGA[i], q = DROGA[i + 2], o = DROGA[i - 2], tx = q.x - o.x, ty = q.y - o.y, tl = Math.hypot(tx, ty) || 1;
    const dx = cel.x - p.x, dy = cel.y - p.y, d = Math.hypot(dx, dy) || 1, cos = (tx * dx + ty * dy) / tl / d, kat = Math.acos(Math.min(1, Math.abs(cos)));
    const ocena = d * (1 + 1.6 * Math.abs(kat - Math.PI / 4) / (Math.PI / 4));
    if (!naj || ocena < naj.ocena) { const zn = cos >= 0 ? 1 : -1; naj = { ocena, p, t: { x: zn * tx / tl, y: zn * ty / tl } }; }
  }
  const { p, t } = naj;
  return [p, { x: p.x + t.x * 70, y: p.y + t.y * 70 }];
}
// dla domów tuż przy drodze (młyn, chata): rozwidlenie trochę przed domem (od strony karawany), skąd idzie się łukiem pod próg
function odnogaPrzed(cel) {
  let i0 = 0, d0 = 1e9; DROGA.forEach((p, i) => { const d = Math.hypot(p.x - cel.x, p.y - cel.y); if (d < d0) { d0 = d; i0 = i; } });
  let i = i0, dl = 0; while (i > 2 && dl < Math.max(90, d0 * 0.75)) { dl += Math.hypot(DROGA[i].x - DROGA[i - 1].x, DROGA[i].y - DROGA[i - 1].y); i--; }
  const p = DROGA[i], q = DROGA[Math.min(DROGA.length - 1, i + 2)], o = DROGA[Math.max(0, i - 2)], tl = Math.hypot(q.x - o.x, q.y - o.y) || 1, t = { x: (q.x - o.x) / tl, y: (q.y - o.y) / tl };
  return [p, { x: p.x + t.x * 55, y: p.y + t.y * 55 }];
}
export const SCIEZKI = KURHAN ? ['dom-mlyn', 'dom-chata'].map(n => {   // v253: do drzwi (DRZWI), od najbliższego punktu drogi
  const b = BUDOWLE.find(o => o.rys === n); if (!b) return null;
  const w = swiatPodstawy(b)[0], c = { x: w.reduce((s, p) => s + p.x, 0) / w.length, y: w.reduce((s, p) => s + p.y, 0) / w.length };
  const [e, t] = DRZWI[n], A = w[e], B = w[(e + 1) % w.length], m = { x: A.x + (B.x - A.x) * t, y: A.y + (B.y - A.y) * t };
  // v263 (Patryk 22:22, zrzut chaty: ścieżka wchodziła w róg, a drzwi są w połowie ściany): normalna w rzucie izometrycznym (prostopadła w (u, v)
  // rombu), a nie na ekranie, bo ta szła stromo w dół i ścieżka trafiała w róg podmurówki
  const wu = ((B.x - A.x) / 1500 - (B.y - A.y) / 870) / 2, wv = ((B.x - A.x) / 1500 + (B.y - A.y) / 870) / 2;
  let nx = 1500 * (wu - wv), ny = 870 * (wu + wv); const dl = Math.hypot(nx, ny) || 1; nx /= dl; ny /= dl;
  if (nx * (m.x - c.x) + ny * (m.y - c.y) < 0) { nx = -nx; ny = -ny; }              // normalna na zewnątrz ściany
  const przed = { x: m.x + nx * 110, y: m.y + ny * 110 };
  const [p0, p1] = odnogaPrzed(przed);
  return gladka([p0, p1, { x: (p1.x + przed.x) / 2 + nx * 20, y: (p1.y + przed.y) / 2 + ny * 20 }, przed, { x: m.x + nx * 35, y: m.y + ny * 35 }, { x: m.x - nx * 12, y: m.y - ny * 12 }]);
}).filter(Boolean) : [];
// v253 (Ati, 3 XII 16:42: „stare, zarośnięte ścieżki do miejsc”): od drogi do kopalni, strażnicy, grobowca, cmentarza, łodzi i wisielca,
// rysowane kaflem sciezka-lesna (rysowanie.js), każda w swoim odcieniu. przez: punkty po drodze (omijają mury i kopiec).
// Od najbliższego punktu drogi, z lekkim falowaniem. Tylko rysunek (chodzi się wszędzie); drzewa z nich zdejmujemy niżej.
export const TROPY = KURHAN ? [
  { id: 'kopalnia', cel: { x: 505, y: 3225 }, przez: [{ x: 820, y: 3420 }], kolor: 0x8a7a68, szer: 54 },        // wozowa, ubita ziemia
  { id: 'straznica', cel: { x: 3925, y: 985 }, przez: [{ x: 4480, y: 1150 }], kolor: 0x9a9aa0, szer: 40 },     // wąska, kamienista
  // v322: aleja do wrót grobowca jest teraz częścią kamiennego placyku (rysowanie.js PLAC_GROBOWCA)
  { id: 'cmentarz', cel: { x: 5080, y: 3930 }, przez: [{ x: 4800, y: 3760 }], kolor: 0xa0a0a8, szer: 46 },
  { id: 'lodz', cel: { x: 3140, y: 3730 }, przez: [{ x: 3480, y: 3420 }], kolor: 0x6e6458, szer: 42 },         // błotnista
  { id: 'wisielec', cel: { x: 740, y: 1590 }, przez: [{ x: 1180, y: 2560 }, { x: 790, y: 2230 }], kolor: 0x8c8478, szer: 38 },
].map(t => {
  const [dp, dp1] = odnoga(t.przez[0] || t.cel);
  let z = (t.cel.x * 7 + t.cel.y) % 2147483646 + 1; const l = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
  const P = [dp1, ...t.przez, t.cel], G = [dp, dp1];
  for (let i = 1; i < P.length; i++) {                                              // co ~260 jednostek punkt odchylony w bok
    const A = P[i - 1], B = P[i], d = Math.hypot(B.x - A.x, B.y - A.y), n = Math.max(1, Math.round(d / 260)), nx = -(B.y - A.y) / d, ny = (B.x - A.x) / d;
    for (let k = 1; k < n; k++) { const o = (l() - 0.5) * 70; G.push({ x: A.x + (B.x - A.x) * k / n + nx * o, y: A.y + (B.y - A.y) * k / n + ny * o }); }
    G.push(B);
  }
  return { ...t, pkt: gladka(G) };
}) : [];
export const STRUMYK = KURHAN ? gladka([{ x: 4560, y: 2290 }, { x: 4250, y: 2470 }, { x: 3920, y: 2680 }, MOSTEK_SRODEK, { x: 3330, y: 2990 },
  { x: 3170, y: 3230 }, { x: 3060, y: 3480 }, { x: 2960, y: 3640 }, { x: 2880, y: 3780 }, { x: 2840, y: 3880 }]) : [];   // v264b: koniec w stawie (staw go przykrywa)
export const STRUMYK_SZER = 150;
// v299 (Sal: „staw z ujściem poza mapę, wtedy łódź ma sens”): ze stawu wypływa rzeczka na południe, za krawędź mapy
export const UJSCIE = false && KURHAN ? gladka([{ x: 2750, y: 4060 }, { x: 2735, y: 4200 }, { x: 2700, y: 4380 }, { x: 2770, y: 4560 }, { x: 2720, y: 4720 }, { x: 2750, y: 4900 }]) : [];
export const odStrumyka = (x, y) => { let m = Infinity; for (const p of STRUMYK) m = Math.min(m, Math.hypot(p.x - x, p.y - y)); for (const p of UJSCIE) m = Math.min(m, Math.hypot(p.x - x, p.y - y)); return m; };
export const MOSTEK = KURHAN ? MOSTEK_SRODEK : null;
// v264 (Ati 19:03, naklejki 256×256): kamienne progi pod drzwiami (prog-lewy pod ścianę od strony SW, prog-prawy od SE, jak widać na ekranie)
// i placki błota na rozwidleniach tropów i ścieżek od drogi. Drzwi z DRZWI (te same co ścieżki), próg wysunięty przed podmurówkę.
export const PROGI = KURHAN ? ['dom-chata', 'dom-kamienica', 'dom-stajnia', 'dom-kupiec', 'dom-spalony', 'dom-mlyn', 'dom-kosciol'].map(n => {
  const b = BUDOWLE.find(o => o.rys === n), d = DRZWI[n]; if (!b || !d) return null;
  const w = swiatPodstawy(b)[0], c = { x: w.reduce((s, p) => s + p.x, 0) / w.length, y: w.reduce((s, p) => s + p.y, 0) / w.length };
  const [e, t] = d, A = w[e], B = w[(e + 1) % w.length], m = { x: A.x + (B.x - A.x) * t, y: A.y + (B.y - A.y) * t };
  const wu = ((B.x - A.x) / 1500 - (B.y - A.y) / 870) / 2, wv = ((B.x - A.x) / 1500 + (B.y - A.y) / 870) / 2;
  let nx = 1500 * (wu - wv), ny = 870 * (wu + wv); const dl = Math.hypot(nx, ny) || 1; nx /= dl; ny /= dl;
  if (nx * (m.x - c.x) + ny * (m.y - c.y) < 0) { nx = -nx; ny = -ny; }
  return { x: m.x + nx * 22, y: m.y + ny * 22, prawy: nx > 0 };
}).filter(Boolean) : [];
export const BLOTA = KURHAN ? [...TROPY.map(t => t.pkt), ...SCIEZKI].map(P => { const a = P[0], b = P[Math.min(P.length - 1, 6)]; return { x: a.x + (b.x - a.x) * 0.5, y: a.y + (b.y - a.y) * 0.5 }; }) : [];
export const DROGA_POLNOC = BAGNO || KURHAN ? [] : DROGA.slice(DROGA.findIndex(p => p.y < CHATA.podstawa + 120));
export const DROGA_POLNOC_V0 = 0;
export function odDrogi(x, y) { let m = Infinity; for (const p of DROGA) m = Math.min(m, Math.hypot(p.x - x, p.y - y)); for (const p of DROGA_POLNOC) m = Math.min(m, Math.hypot(p.x - x, p.y - y)); return m; }
export function odDrogiPolnoc(x, y) { let m = Infinity; for (const p of DROGA_POLNOC) m = Math.min(m, Math.hypot(p.x - x, p.y - y)); return m; }
// Na drodze nie rosną drzewa (las był posadzony wcześniej, więc zdejmujemy te, które na nią wpadły).
for (let i = DRZEWA.length - 1; i >= 0; i--) if (odDrogi(DRZEWA[i].x, DRZEWA[i].y) < DROGA_SZER * (KURHAN ? 1.9 : 0.75)) DRZEWA.splice(i, 1);   // v225: Kurhan, szerokie korzenie i pochylone pnie nie wchodzą na drogę
for (let i = DRZEWA.length - 1; i >= 0; i--) if (TROPY.some(t => t.pkt.some(p => Math.hypot(p.x - DRZEWA[i].x, p.y - DRZEWA[i].y) < t.szer * 1.6))) DRZEWA.splice(i, 1);   // v253: tropy wolne od drzew
for (let i = DRZEWA.length - 1; i >= 0; i--) if (odStrumyka(DRZEWA[i].x, DRZEWA[i].y) < STRUMYK_SZER * 1.3) DRZEWA.splice(i, 1);
if (KURHAN) for (let i = DRZEWA.length - 1; i >= 0; i--) { const d = DRZEWA[i]; if (Math.abs(d.x - 4207) < 300 && d.y < 3110 && d.y > 2780) DRZEWA.splice(i, 1); }   // v350: nic nie rośnie z dachu grobowca   // v264: strumyk wolny od drzew
DROGA_GOTOWA = true;
// v235: detale ziemi Kurhanu (krzaki-kurhan od Atiego, 8 rodzajów): sucha trawa, ciernie, krzak, kamienie z mchem, płyta, czaszka, trzciny, korzeń.
// Rozsiane po pustkowiu, nie na drodze, w obozach, w mieście ani na kopcu. Kamienie z mchem są niskie: zatrzymują, przewrót je przeskakuje.
export const DETALE = KURHAN ? (() => {
  const T = [['k-trawa', 70, 1, 4], ['k-ciernie', 80, 1, 3], ['k-krzak', 85, 1, 3], ['k-kamienie', 90, 1, 2], ['k-plyta', 110, 0, 1], ['k-czaszka', 60, 0, 1], ['k-trzciny', 45, 1, 2], ['k-korzen', 100, 0, 2]];
  const pula = T.flatMap(t => Array(t[3]).fill(t)), wyn = [];
  let z = 235; const l = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
  for (let i = 0; i < 6000 && wyn.length < 190; i++) {
    const x = 80 + l() * (SZER - 160), y = 120 + l() * (WYS - 180), t = pula[(l() * pula.length) | 0], lu = l() < 0.5;
    if (odDrogi(x, y) < DROGA_SZER * 1.6 || wMiescie(x, y, 60) || odStrumyka(x, y) < STRUMYK_SZER * 0.75) continue;
    if (OBOZY.some(o => Math.hypot(x - o.x, (y - o.y) * 1.3) < 470) || ZAKATKI.some(o => Math.hypot(x - o.x, (y - o.y) * 1.3) < o.r)) continue;
    if (Math.abs(x - KOPIEC.x) < 900 && y < 1500) continue;
    if (BUDOWLE.some(o => Math.abs(x - o.x) < o.szer * 0.7 && y < o.y + 60 && y > o.y - o.szer * o.h)) continue;
    if (wyn.some(d => Math.hypot(d.x - x, d.y - y) < 110)) continue;
    wyn.push({ rys: t[0], x, y, szer: t[1] * (0.85 + l() * 0.3), stoi: !!t[2], lustro: lu, niski: t[0] === 'k-kamienie' });
  }
  return wyn;
})() : [];
// v350: trzciny po brzegach ujścia jeziora (Kurhan) i pal cumowniczy (rysowanie.js, PAL_CUMOWNICZY)
export const PAL_CUMOWNICZY = KURHAN ? { x: 2330, y: 4555 } : null;
if (KURHAN) for (const [x, y, sz, lu] of [[2390, 4520, 52, 0], [1860, 4655, 50, 0], [1655, 4715, 46, 1], [2250, 4705, 50, 1]])
  DETALE.push({ rys: 'k-trzciny', x, y, szer: sz, stoi: true, lustro: !!lu, niski: false });
if (BAGNO) for (let i = DRZEWA.length - 1; i >= 0; i--) if (glebia(DRZEWA[i].x, DRZEWA[i].y) > 0.15) DRZEWA.splice(i, 1);   // Etap 1: żadnych drzew na wodzie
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
export const RZECZY = KRYPTA ? [] : KURHAN ? [
  { rys: 'drewno', x: STOS_DREWNA.x, y: STOS_DREWNA.y, szer: 78, promien: 22 },
  { rys: 'beczka', x: 550, y: 3220, szer: 36, promien: 15 },                            // przed kopalnią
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
    : ['trawa_a', 'trawa_b', 'trawa_c', 'trawa_d', 'trawa_e', 'trawa_f', 'trawa_g'];   // audyt_v348 (01_Polana #1): bez losowych ciemnych plam/stempli na otwartej polanie
  const LASU = BAGNO ? ['mech_a', 'mech_b', 'mech_c', 'mech_d', 'mech_e', 'bloto', 'bloto', 'trawa_c', 'trawa_d', 'trawa_f', 'krzak_a']
    : ['mech_a', 'mech_b', 'mech_c', 'mech_d', 'mech_e', 'liscie', 'liscie', 'trawa_c', 'trawa_d', 'trawa_f', 'ziemia_d', 'krzak_a', 'krzak_b', 'krzak_b'];
  const PLASKIE = /^(ziemia|mech|bloto|liscie)/;
  const chata = { x0: CHATA.x + 10, x1: CHATA.x + 951 * CHATA.skala, y0: CHATA.y + 330 * CHATA.skala, y1: CHATA.podstawa + 70 };
  if (!KRYPTA) for (let i = 0; i < (KURHAN ? 30000 : 9000) && OZDOBY.length < (KURHAN ? 1300 : 420); i++) {
    const x = 30 + los2() * (SZER - 60), y = 70 + los2() * (WYS - 100);
    const nx = (x - 1600) / 980, ny = (y - 1260) / 700, naPolanie = KURHAN ? OBOZY.some(o => Math.hypot(x - o.x, (y - o.y) * 1.3) < 450) : nx * nx + ny * ny < 0.92;
    if (KURHAN && Math.abs(x - KOPIEC.x) < 700 && y < 1050) continue;
    if (KURHAN && ZAKATKI.some(o => Math.hypot(x - o.x, (y - o.y) * 1.3) < o.r * 0.8)) continue;
    if (KURHAN && naUlicy(x, y, 6)) continue;                                            // v239: na ulicach i placach nic nie rośnie
    if (KURHAN && wMiescie(x, y, -40) && los2() < 0.3) continue;   // v233: w mieście rzadziej; v253: podwórka między ulicami zarośnięte (Ati: chwasty i gruz)
    if (KURHAN && BUDOWLE.some(o => Math.abs(x - o.x) < o.szer * 0.6 && y < o.y + 40 && y > o.y - o.szer * o.h)) continue;   // v227: krzaki nie wchodzą na budowle
    if (KURHAN && Math.hypot((x - KAMIEN_RYT.x) / 175, (y - KAMIEN_RYT.y + 40) / 150) < 1) continue;   // v230: ani na płytę kamienia ze znakiem
    if (naPolanie && los2() < ((!BAGNO && !KURHAN) ? 0.95 : 0.75)) continue;             // audyt_v348 (01_Polana #1): środek polany czysty, kępki zgrupowane przy pniach, ścieżce i płocie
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
    { const o = OZDOBY[OZDOBY.length - 1]; if (/^trawa/.test(rys) && o.skala >= 1) { o.stoi = true; o.kepa = true; } }   // paczka wdrożeniowa: większe kępy w Y-sortingu, bez kolizji, zasłaniają buty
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

// audyt_v348 (01_Polana #1): naturalne kępki zgrupowane przy pniach drzew Polany (zamiast losowych stempli na środku)
if (!BAGNO && !KURHAN && !KRYPTA) {
  const TR_P = ['trawa_a', 'trawa_b', 'trawa_c', 'trawa_d', 'trawa_e', 'trawa_f', 'trawa_g'];
  for (const d of DRZEWA) {
    const n = 2 + ((los2() * 2) | 0);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + (los2() - 0.5) * 0.9, r = 18 + los2() * 24;
      const x = d.x + Math.cos(a) * r, y = d.y + 4 + Math.sin(a) * r * 0.45;
      if (odDrogi(x, y) < DROGA_SZER * 0.55) continue;
      OZDOBY.push({ x, y, rys: TR_P[(los2() * TR_P.length) | 0], odst: 0, lustro: los2() < 0.5, skala: 0.65 + los2() * 0.35, plaskie: false, stoi: true, kepa: true });
    }
  }
}

// v197 (Patryk: „poszarpane, zarośnięte trawą brzegi”): kępy trawy wchodzą w brzegi drogi na polanie, nierówno, raz gęściej, raz rzadziej
if (!BAGNO && !KRYPTA) {
  const TR = ['trawa_a', 'trawa_b', 'trawa_c', 'trawa_d', 'trawa_e', 'trawa_f', 'trawa_g'];
  for (let i = 2; i < DROGA.length - 1; i += 2) {
    const p = DROGA[i], q = DROGA[i + 1], o = DROGA[i - 1], dx = q.x - o.x, dy = q.y - o.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    for (const str of [-1, 1]) {
      if (los2() < 0.35) continue;
      const w = DROGA_SZER * (0.44 + los2() * 0.24) * str, x = p.x + nx * w + (los2() - 0.5) * 14, y = p.y + ny * w + (los2() - 0.5) * 10;
      if (x < 20 || x > SZER - 20 || y < 20 || y > WYS - 20) continue;
      if (Math.hypot(x - OGNISKO.x, (y - OGNISKO.y) * 1.4) < 130) continue;
      if (OZDOBY.some(z => Math.hypot(z.x - x, z.y - y) < 26)) continue;
      OZDOBY.push({ x, y, rys: TR[(los2() * TR.length) | 0], odst: 26, lustro: los2() < 0.5, skala: 0.55 + los2() * 0.35, plaskie: false, stoi: true, kepa: true });
    }
  }
}

// v191b + audyt_v348 (01_Polana #1): kępy trawy wrośnięte naturalnie w podstawę płotu i ścian chaty (bez kolizji)
if (!BAGNO && !KRYPTA) for (const [ix, iy, rys] of [[72, 620, 'trawa_b'], [56, 755, 'trawa_f'], [78, 860, 'trawa_d'], [120, 912, 'trawa_a'], [220, 914, 'trawa_e'], [330, 912, 'trawa_c'],
  [575, 912, 'trawa_c'], [670, 914, 'trawa_g'], [710, 860, 'trawa_d'], [956, 470, 'trawa_c'], [880, 382, 'trawa_b'], [170, 384, 'trawa_e']]) {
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
  if (BAGNO) {
    // audyt_v348 (02_Bagno): 3 zachodzące na siebie collidery po skosie wzdłuż korpusu leżącej kłody (blokują pień, nie blokują beczek ani kładki)
    for (const t of [0.22, 0.50, 0.78]) {
      const px = 45 + 190 * t - 52.5, py = 180 - 95 * t - 197;
      KLODY.push({ x: d.x + sx * px * k, y: d.y + py * k, promien: 14 });
    }
  } else {
    const t = 0.5, px = 45 + 190 * t - 52.5, py = 180 - 95 * t - 197;
    KLODY.push({ x: d.x + sx * px * k, y: d.y + py * k, promien: 6, niski: true });
  }
}
// Krzaki (28 XI, Patryk: „każdy obiekt ma być fizyczny a nie grafika”): przechodziło się przez nie. Kółko w dolnej części krzaka,
// mniejsze niż rysunek, żeby bohater chował się za gałęziami, a nie odbijał od powietrza (rysunek 78 j. szerokości razy skala).
const KRZAKI = OZDOBY.filter(o => o.stoi && !o.kepa).map(o => ({ x: o.x, y: o.y - 8 * o.skala, promien: 9 * o.skala, niski: true }));   // v203: było 19 × skala
const MENHIRY = KOPIEC ? KOPIEC.menhiry.map(([x, y, promien]) => ({ x, y, promien })) : [];
export const ZNIKNIETE_SEKRETY = new Set();   // audyt_v348 (03_Kurhan): zebrane skrzynie znikają z mapy i natychmiast tracą kolizję
const BUD_KOLA = BUDOWLE.flatMap(b => { if (b.podst) return []; const z = KOLA_BUDOWLI[b.rys], f = z && SZER_KOL[b.rys] ? b.szer / SZER_KOL[b.rys] : 1, L = b.lustro ? -1 : 1;   // v234: odbite i mniejsze domy
  return (z || b.kola || []).map(([dx, dy, r, niski]) => ({ x: b.x + L * dx * (z ? f : 1), y: b.y + dy * (z ? f : 1), promien: r * (z ? f : 1), niski: !!niski, sekret: b.rodzaj === 'skrzynia' ? b.sekret : null }))
    .filter(k => !b.wylom || k.x + k.promien < b.wylom[0] || k.x - k.promien > b.wylom[1]); });   // v239: wyłom w murze, którym przechodzi ulica
// v253: podstawy budowli w świecie (wypukłe wielokąty z podstawy-budowli.js): zderzenia, głębia pasków i cienie (rysowanie.js)
export const BUD_WIEL = BUDOWLE.filter(b => b.podst).flatMap(b => swiatPodstawy(b).map(w => ({ w, bud: b, x0: Math.min(...w.map(q => q.x)), x1: Math.max(...w.map(q => q.x)), y0: Math.min(...w.map(q => q.y)), y1: Math.max(...w.map(q => q.y)) })));
const GLAZY = ZAKATKI.flatMap(z => z.kamienie.map(k => ({ x: z.x + k.dx, y: z.y + k.dy - 4, promien: k.w * 0.42, niski: !k.mur })));
const DETALE_KOLA = DETALE.filter(d => d.niski).map(d => ({ x: d.x, y: d.y - 10, promien: d.szer * 0.28, niski: true }));   // v235
const KAPLICZKA_KOLO = !BAGNO && !KURHAN && !KRYPTA ? [{ x: KAPLICZKA_POLANY.x, y: KAPLICZKA_POLANY.y - 16, promien: 30 }] : [];   // v329: kapliczka na Polanie ma kolizję
// paczka wdrożeniowa (7 XII): pień z toporem i kociołek przy ognisku mają małą kolizję u podstawy (rysowanie.js, zbudujOboz)
// Etap 1 (Patryk: przez schody grobowca się przechodzi): murki i słupki po bokach schodów grobowca mają kolizję, środkiem schodów da się wejść
// Etap 1 (Patryk: przez most się przechodzi jak przez grafikę): barierki mostka mają kolizję (z obrazu mostek.webp: przednia (25,145)→(240,295), tylna (150,85)→(370,215))
const MOST_KOLA = KURHAN ? [[[25, 145], [240, 295]], [[150, 85], [370, 215]]].flatMap(([a, b]) => { const w = [], k = 330 / 400, sw = ([x, y]) => ({ x: MOSTEK_SRODEK.x + (x - 200) * k, y: MOSTEK_SRODEK.y + 128 - (343 - y) * k });
  const A = sw(a), B = sw(b), L = Math.hypot(B.x - A.x, B.y - A.y); for (let t = 0; t <= L; t += 20) w.push({ x: A.x + (B.x - A.x) * t / L, y: A.y + (B.y - A.y) * t / L, promien: 9 }); return w; }) : [];
const GROB_KOLA = KURHAN ? [
  [4304, 3184, 20], [4285, 3150, 18], [4430, 3135, 20], [4410, 3100, 18],
  // audyt_v348 (03_Grobowiec #2): zsynchronizowane kolizje niskiego zrujnowanego murku wokół placu (pełny luz w wejściu 4182..4418 przy latarniach)
  // lewe skrzydło murku
  [4075, 3232, 18], [4032, 3278, 18], [4012, 3335, 18], [4028, 3394, 18], [4068, 3442, 18], [4122, 3474, 18], [4182, 3490, 16],
  // prawe skrzydło murku
  [4525, 3228, 18], [4568, 3276, 18], [4588, 3335, 18], [4572, 3394, 18], [4532, 3442, 18], [4478, 3474, 18], [4418, 3490, 16],
  // 3 stare nagrobki wokół placu
  [3965, 3465, 16], [4615, 3285, 16], [4660, 3365, 16],
].map(([x, y, promien]) => ({ x, y, promien })) : [];
export const OBOZ_KOLA = KRYPTA ? [] : [
  { x: OGNISKO.x + (KURHAN ? 228 : -190), y: OGNISKO.y + (KURHAN ? 12 : 54), promien: 28, niski: true },
  { x: OGNISKO.x + 118, y: OGNISKO.y - 62, promien: 27 },
];   // audyt_v348 (01_Polana #3 + Posłanie): pień z siekierą odsunięty wyraźnie na bok od posłania (+150, +64) i z dala od drogi
// audyt_v348 (02_Bagno Paczka 2.5 #1 + Paczka 2.6 #1): twarde collidery u podstawy 2 latarni (r=16), 2 omszałych pniaków (r=24 + r=16), totemu wiedźmy (r=18) i brzegu zatopionego czółna (r=22)
const BAGNO_P25_KOLA = BAGNO ? [
  { x: 1218, y: 1095, promien: 16 },
  { x: 1470, y: 1325, promien: 16 },
  { x: 1285, y: 1255, promien: 24 },
  { x: 1311, y: 1259, promien: 16 },
  { x: 1905, y: 1250, promien: 24 },
  { x: 1879, y: 1254, promien: 16 },
  { x: 1665, y: 950, promien: 18 },
  { x: 1985, y: 1325, promien: 22 },
] : [];
// audyt_v348 (03_Jezioro #2): collidery połamanego pomostu (słupek wejściowy r=18 + blokada głębokiej wody na końcu r=26) i 4 grup omszałych głazów przybrzeżnych
const JEZIORO_KOLA = KURHAN ? [
  { x: 2415, y: 3845, promien: 18 },
  { x: 2565, y: 3940, promien: 26 },
  { x: 2255, y: 4125, promien: 44 },
  { x: 2785, y: 3765, promien: 48 },
  { x: 3240, y: 4055, promien: 46 },
  { x: 2165, y: 4445, promien: 42 },
] : [];
// audyt_v348 (04_Miasto #1–3 + 05_Cmentarz #2): collidery gruzowisk/wozu/koksownika w mieście oraz 2 kamiennych filarów bramy cmentarza (środek w pełni drożny!)
const MIASTO_RYNEK_KOLA = KURHAN ? [
  { x: 2805, y: 1925, promien: 56 },
  { x: 2875, y: 1935, promien: 52 },
  { x: 2015, y: 1825, promien: 54 },
  { x: 2080, y: 1835, promien: 50 },
  { x: 2630, y: 2235, promien: 48 },
  { x: 2705, y: 2248, promien: 38 },
  { x: 2755, y: 2115, promien: 22 },
  // 2 filary zardzewiałej bramy cmentarza (odsunięta na zachód na 4545, 3965 — środek 4488..4604 w pełni otwarty)
  { x: 4488, y: 3935, promien: 20 },
  { x: 4604, y: 3990, promien: 20 },
] : [];
for (const d of [...DRZEWA, ...OBOZ_KOLA, ...BAGNO_P25_KOLA, ...JEZIORO_KOLA, ...MIASTO_RYNEK_KOLA, ...GROB_KOLA, ...MOST_KOLA, ...PNIE_TYL, ...KLODY, ...KRZAKI, ...GLAZY, ...BUD_KOLA, ...MENHIRY, ...DETALE_KOLA, ...KAPLICZKA_KOLO]) { const k = ((d.x / KOM) | 0) * 1000 + ((d.y / KOM) | 0); (siatka.get(k) || siatka.set(k, []).get(k)).push(d); }

// Wypycha koło o promieniu r z prostokąta najkrótszą drogą (także gdy środek jest już w środku prostokąta).
function odepchnijOdProstokata(p, s, r) {
  const nx = Math.max(s.x0, Math.min(p.x, s.x1)), ny = Math.max(s.y0, Math.min(p.y, s.y1));
  const ex = p.x - nx, ey = p.y - ny, dd = Math.hypot(ex, ey);
  if (dd >= r) return;
  if (dd > 0.0001) { p.x = nx + ex / dd * r; p.y = ny + ey / dd * r; return; }
  const g = p.y - s.y0, dl = s.y1 - p.y, l = p.x - s.x0, pr = s.x1 - p.x, m = Math.min(g, dl, l, pr);
  if (m === g) p.y = s.y0 - r; else if (m === dl) p.y = s.y1 + r; else if (m === l) p.x = s.x0 - r; else p.x = s.x1 + r;
}

// v253: wypycha koło o promieniu r z wypukłego wielokąta (także gdy środek jest w środku: na najbliższy brzeg)
function odepchnijOdWielokata(p, w, r) {
  const wSrodku = wWielokacie(p.x, p.y, w), n = najblizszyNaBrzegu(p, w);
  if (wSrodku) { const dx = n.x - p.x, dy = n.y - p.y, d = Math.hypot(dx, dy) || 1; p.x = n.x + dx / d * r; p.y = n.y + dy / d * r; }
  else if (n.d < r && n.d > 0.0001) { p.x = n.x + (p.x - n.x) / n.d * r; p.y = n.y + (p.y - n.y) / n.d * r; }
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
  if (KRYPTA) return zderzeniaKrypty(p, r);
  if (KURHAN && JEZIORA.length) {   // v317: po jeziorze Kurhanu nikt nie chodzi; elipsy wody jak na rysunku (rysowanie.js, kształt 0,86), razem jako jeden kształt
    const wWodzie = (x, y) => JEZIORA.some(z => Math.hypot((x - z.x) / (z.r * 0.8 + r), (y - z.y) / (z.r * 0.44 + r * 0.6)) < 1);
    if (wWodzie(p.x, p.y)) {                                             // najbliższy brzeg: promienie w 32 strony, krok 6
      let best = null;
      for (let d = 6; d < 900 && !best; d += 6) for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2, x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d; if (!wWodzie(x, y)) { best = { x, y }; break; } }
      if (best) { p.x = best.x; p.y = best.y; }
    }
  }
  const cx = (p.x / KOM) | 0, cy = (p.y / KOM) | 0;
  for (let ix = cx - 1; ix <= cx + 1; ix++) for (let iy = cy - 1; iy <= cy + 1; iy++) {
    const lista = siatka.get(ix * 1000 + iy); if (!lista) continue;
    for (const d of lista) {
      if (d.sekret && ZNIKNIETE_SEKRETY.has(d.sekret)) continue;       // audyt_v348: zebrana skrzynka nie ma już kolizji
      if (p.przeskok && d.niski) continue;                             // v204: przewrót przeskakuje pniak, kłodę i krzak
      const dx = p.x - d.x, dy = p.y - d.y, q = Math.hypot(dx, dy), m = r + d.promien;
      if (q < m && q > 0.001) { p.x = d.x + dx / q * m; p.y = d.y + dy / q * m; }
    }
  }
  for (let k = 0; k < 2; k++) {                                       // dwa razy: w rogu dwie ściany pchają naraz
    for (const q of CHATA.sciany) odepchnijOdProstokata(p, q, r);
    for (const q of CHATA.sprzety) odepchnijOdProstokata(p, q, r);
    for (const b of BUDOWLE) if (b.prost) odepchnijOdProstokata(p, b.prost, r);   // v229: grobowiec
    for (const q of BUD_WIEL) if (p.x > q.x0 - r && p.x < q.x1 + r && p.y > q.y0 - r && p.y < q.y1 + r && !(p.przeskok && q.niski)) odepchnijOdWielokata(p, q.w, r);   // v253: podstawy budowli
    if (!CHATA.drzwiOtwarte) {                                        // zamknięte drzwi: bohater w izbie zostaje w izbie, reszta na zewnątrz
      const q = CHATA.przejscie;                                       // (wcześniej wypychały zawsze na zewnątrz, więc z izby przechodziło się przez nie)
      if (p.x > q.x0 - r && p.x < q.x1 + r && p.y > q.y0 - r && p.y < q.y1 + r) p.y = p.wChacie ? q.y0 - r : q.y1 + r;
    }
  }
  for (const [a, b] of CHATA.ploty) odepchnijOdOdcinka(p, a, b, r + 6);   // plecionka ma grubość (audyt_v348 #4)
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

// Krypta: chodzi się tylko w salach i korytarzach (krypta.js wPrzejsciu), do tego rekwizyty (prostokąt przy podstawie albo koło),
// urny zagadki (KRYPTA_STAN.urny, przesuwa je walka.js) i zamknięte przejścia (KRYPTA_STAN.zamkniete: koła, np. grobowiec przed rozwiązaniem).
export const KRYPTA_STAN = { urny: [], zamkniete: [], ruszone: {} };
const PROST_KRYPTY = REKWIZYTY_KRYPTY.filter(t => t.prost).map(t => ({ t, x0: t.x - t.prost[0] / 2, x1: t.x + t.prost[0] / 2, y0: t.y - t.prost[1], y1: t.y }));
const KOLA_KRYPTY = REKWIZYTY_KRYPTY.filter(t => t.kolo).map(t => ({ x: t.x, y: t.y - t.kolo * 0.4, promien: t.kolo }));
function zderzeniaKrypty(p, r) {
  for (let k = 0; k < 2; k++) {
    for (const q of PROST_KRYPTY) { const dx = KRYPTA_STAN.ruszone[q.t.rys + q.t.x] || 0; if (p.x > q.x0 + dx - r && p.x < q.x1 + dx + r && p.y > q.y0 - r && p.y < q.y1 + r) odepchnijOdProstokata(p, { x0: q.x0 + dx, x1: q.x1 + dx, y0: q.y0, y1: q.y1 }, r); }
    for (const d of [...KOLA_KRYPTY, ...KRYPTA_STAN.zamkniete, ...KRYPTA_STAN.urny.map(u => ({ x: u.x, y: u.y, promien: URNA_R, u }))]) {
      if (p.urna && d.u === p.urna) continue;
      const dx = p.x - d.x, dy = p.y - d.y, q = Math.hypot(dx, dy), m = r + d.promien;
      if (q < m && q > 0.001) { p.x = d.x + dx / q * m; p.y = d.y + dy / q * m; }
    }
    const o = Math.hypot(p.x - OGNISKO.x, p.y - OGNISKO.y), mo = r + OGNISKO.promien;
    if (o < mo && o > 0.001) { p.x = OGNISKO.x + (p.x - OGNISKO.x) / o * mo; p.y = OGNISKO.y + (p.y - OGNISKO.y) / o * mo; }
    const w = wPrzejsciu(p, r); if (w.d > 0) { p.x = w.x; p.y = w.y; }
  }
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
export const MIEJSCA = KRYPTA ? MIEJSCA_KRYPTY.map(m => ({ nazwa: m.notatka ? 'kartkę' : 'to miejsce', ...m })) : KURHAN ? [   // v222: kwestie to propozycja Claude'a, do zmiany przez Patryka
  { id: 'ognisko', nazwa: 'ognisko', x: OGNISKO.x, y: OGNISKO.y + 20, mysl: 'Popiół jeszcze ciepły. Ktoś tu nocował, i to niedawno.', myslWedr: 'Jego ognisko. Rozpalił je, zanim przyszedłem.' },
  { id: 'stos', nazwa: 'drewno', x: STOS_DREWNA.x, y: STOS_DREWNA.y, mysl: 'Połamane deski z wozu. Spalę je, wozu i tak nikt już nie naprawi.' },
  { id: 'kamien', nazwa: 'kamień ze znakiem', x: KAMIEN_RYT.x, y: KAMIEN_RYT.y + 85, mysl: 'Te runy na głazach… układają się w ten sam znak co na mojej dłoni. To nie jest zwykła choroba. Klątwa jest pieczęcią. Kluczem do Kopca.', wsk: 'Na północy, przed kopcem, leży płaski kamień.' },
  { id: 'kopiec', nazwa: 'kurhan', x: KOPIEC.x, y: KOPIEC.y + 10, mysl: 'Wejście z trzech głazów. Z ciemności ciągnie chłodem i czymś starszym niż las.', wsk: 'Za kamieniem wznosi się wielki kopiec.' },
  { id: 'slup', nazwa: 'totem', x: TOTEMY[0].x + 30, y: TOTEMY[0].y + 20, mysl: 'Kość i pióra. Jak na Polanie i na Bagnie. Ktoś szedł dokładnie tą samą drogą co ja.' },
  { id: 'woz', nazwa: 'wóz', x: 1480, y: 3950, mysl: 'Koło na plandece, złote na czerwonym. Kupcy z południa. Towar został, ludzie nie. Kto napada i nic nie bierze?', wsk: 'Przy ognisku leży przewrócony wóz.' },
  { id: 'brama', opcja: true, nazwa: 'bramę', wsk: 'Na zachód od obozu, w murach ruin, brama miasta.', nagroda: 8, x: ROMB.pt(0, 0.5).x - 50, y: ROMB.pt(0, 0.5).y + 70, mysl: 'To miasto nie padło od wojny. Umarło w jedną noc, kiedy przebudził się Kopiec. Na bruku wciąż widać ślady czyjejś samotnej walki.' },
  { id: 'grobowiec', opcja: true, nazwa: 'grobowiec', wsk: 'Tuż za obozem kamienny grobowiec. Drzwi?', x: 4300, y: 3165, mysl: 'Drzwi grobowca uchylone. Kamień starty od środka, nie od zewnątrz.' },
  // zakątki (opcja: nie trzeba ich obejrzeć, dziennik o nich milczy, błyski widać dopiero z bliska)
  { id: 'cmentarz', opcja: true, nazwa: 'stary cmentarz', wsk: 'Na południowy wschód od grobowca leżą stare groby.', nagroda: 14, x: 4950, y: 3950 + 130, mysl: 'Na kamieniach te same daty. Wszyscy w jedną noc. Ziemia na grobach jest świeżo poruszona, od spodu.' },
  { id: 'wieza', opcja: true, nazwa: 'ruiny wieży', wsk: 'Na zachód od kopca, na wzgórzu, stoi stara strażnica.', nagroda: 16, x: 3900 - 60, y: 900 + 95, mysl: 'Strażnica była zwrócona do Kopca, nie od niego. Pilnowali, żeby nikt tam nie wszedł… albo żeby nic stamtąd nie wyszło.' },
  { id: 'jezioro', opcja: true, nazwa: 'łódź nad rozlewiskiem', nagroda: 10, x: 3120, y: 3760, mysl: 'Stara łódź z resztką liny. Ktoś przepłynął tu wodą z zewnątrz, omijając Bagno. Przypłynął, ale łódź została. Z Kurhanu nikt nie odpływa.' },
  { id: 'wisielec', opcja: true, nazwa: 'wisielcze drzewo', wsk: 'Za murami ruin, daleko na zachodzie, samotne drzewo nad drogą.', nagroda: 12, x: 600, y: 1500 + 50, mysl: 'Sznur przecięty, nie zerwany. Ktoś go zdjął. Albo sam zszedł.' },
  { id: 'mlyn', opcja: true, nazwa: 'stary młyn', wsk: 'Na północny wschód od obozu, przy wodzie, stoi stary młyn.', nagroda: 10, x: 1880, y: 3226 + 60, mysl: 'To nie tylko lata zniszczyły ten młyn. Głębokie cięcia na belkach i ślad ognia. Dawno temu odbyła się tu walka… jakby przeklęci starli się w mroku.' },   // v319: E1 (Ati)
  { id: 'chata', opcja: true, nazwa: 'rozbitą chatę', wsk: 'Na północ od obozu, przy trakcie, rozbita chata.', nagroda: 10, x: 1130, y: 3111 + 60, mysl: 'Rozbita chata przy trakcie. Na progu wyryty znajomy ślad. Ktoś z tym samym znakiem szukał tu drogi na północ, lata przede mną.' },   // v319: E2
  { id: 'kopalnia', opcja: true, nazwa: 'zapadniętą kopalnię', nagroda: 12, x: 450, y: 3150 + 40, mysl: 'Znak na ręce pali mocniej, jakby klątwa sama ciągnęła mnie w ten szyb. Z ciemności bije chłód… tam pod ziemią czai się coś starszego niż umarli.' },
] : BAGNO ? [
  { id: 'ognisko', opcja: true, nazwa: 'ognisko', x: OGNISKO.x, y: OGNISKO.y + 20, mysl: 'Ognisko na wyspie, kamienie mokre od mgły. Jedyne suche miejsce w okolicy.', wsk: 'Na wyspie ktoś ułożył kamienie pod ogień.' },
  { id: 'kociol', nazwa: 'kocioł', x: CHATA_WIEDZMY.kociol.x, y: CHATA_WIEDZMY.kociol.y + 12, mysl: 'Kocioł nad żarem. W środku coś gęstego, jeszcze ciepłe. Pachnie ziołami i krwią.', wsk: 'Na pomoście przed chatą coś bulgocze. Ktoś tu gotował.' },
  { id: 'chata', nazwa: 'izbę wiedźmy', x: 1560, y: 690, mysl: 'Słoje, zioła, czaszki na półkach. Na stole otwarta księga. Świeca jeszcze się pali, a wiedźmy nie ma.', wsk: 'Chata na palach, drzwi zamknięte. Ktoś w niej mieszka?' },
  { id: 'stos', opcja: true, nazwa: 'drewno', x: STOS_DREWNA.x, y: STOS_DREWNA.y, mysl: 'Suche polana złożone na wyspie. Tutaj suche jest cenniejsze od złota.', wsk: 'Ogień pod kotłem trzeba czymś karmić.' },
  { id: 'kladka', nazwa: 'kładkę', nagroda: 8, x: 1100, y: 1068, mysl: 'Zatopiona łódka w trzcinach. Ktoś próbował ominąć groblę i chatę Wiedźmy bokiem. Bagno nie puszcza nikogo.', wsk: 'Na zachód prowadzą deski nad wodą.' },
  { id: 'woz', nazwa: 'beczki', nagroda: 10, x: 752, y: 1072, mysl: 'Beczki w błocie, rozbite. Na denku wypalony herb: ten sam, co na pancerzu rycerza. Był tu przede mną.', wsk: 'Na zachodniej wyspie coś leży w błocie.' },
  { id: 'totem', nazwa: 'kamień ze znakiem', x: 2580 - 30, y: 1050 + 25, mysl: 'Półksiężyc i trzcina wyryte w kamieniu. Znak z amuletu. Ręka płonie, woda wokół się burzy.', wsk: 'Na wschodniej wyspie stoi kamień. Amulet ciąży w dłoni.' },
] : [
  { id: 'ognisko', nazwa: 'ognisko', x: OGNISKO.x, y: OGNISKO.y + 20, mysl: 'Kamienie ułożone równo, jeden przy drugim. Ktoś dbał, żeby ten ogień nie zgasł.' },
  { id: 'totem', nazwa: 'totem', x: TOTEMY[0].x + 30, y: TOTEMY[0].y + 20, mysl: 'Kość i pióra na palu. Dotykam go i ręka zapłonęła. Z lasu coś odpowiada.' },
  { id: 'stos', nazwa: 'stos drewna', x: STOS_DREWNA.x, y: STOS_DREWNA.y, mysl: 'Drewna na całą zimę. Nie planował odchodzić.' },
  { id: 'belka', nazwa: 'belkę nad drzwiami', x: CHATA.prog.x, y: CHATA.prog.y - 45, mysl: 'Nad drzwiami pięć imion, każde wyryte inną ręką. Ostatnie jeszcze się nie zatarło.' },
  { id: 'palenisko', nazwa: 'palenisko', x: CHATA.palenisko.x, y: CHATA.palenisko.y + 55, mysl: 'Żar jeszcze ciepły. W popiele zwęglone kartki. Próbował coś spalić, zanim odszedł.' },
  { id: 'kapliczka', nazwa: 'kapliczkę', wsk: 'W lesie, z dala od chaty, ktoś postawił kapliczkę.', nagroda: 8, x: KAPLICZKA_POLANY.x, y: KAPLICZKA_POLANY.y + 40, mysl: 'Spalone kartki przy kapliczce. Rycerz, który tu poległ, nie pilnował lasu… uciekał od Bagna i próbował zatrzeć ślad.' },   // v323: głos P1
  { id: 'poslanie', nazwa: 'posłanie', x: CHATA.poslanie.x + 20, y: CHATA.poslanie.y, mysl: 'Na wilczej skórze odcisk ciała. Ciężkiego, jakby spał w zbroi.' },
];
// v231: noce Kurhanu etapami. Do każdej nocy trzeba obejrzeć tylko swój obóz; reszta mapy to opcja (zwiedzanie).
function miejscaNocy() {
  // plan 5.1–5.2: obóz bez „obejrzyj ognisko / drewno”; przed każdą nocą 2–3 miejsca do znalezienia po mapie, z historią i nagrodą
  const NOC_MIEJSC = { woz: 1, mlyn: 1, chata: 1, brama: 2, wisielec: 2, grobowiec: 3, cmentarz: 3, kamien: 4, kopiec: 4, wieza: 4 };
  const OGN = [null, null, 'Ognisko pod murem. Ktoś tu siedział przed nami, kamienie jeszcze czarne od sadzy.', 'Ognisko na schodach grobowca. Jedyne miejsce, gdzie wiatr nie dmucha w ogień.', 'Ostatni obóz. Stąd widać kopiec, a kopiec widzi mnie.'];
  const STOS = [null, null, 'Belki z zawalonych domów. Suche, spalą się do rana.', 'Połamane krzyże i deski trumien. Wybaczą mi, oni już nie marzną.', 'Ostatnie drewno. Musi wystarczyć do świtu.'];
  for (const m of MIEJSCA) {
    if (m.id in NOC_MIEJSC) m.opcja = NOC_MIEJSC[m.id] !== NOC_KURHANU;
    else if (m.id === 'ognisko' || m.id === 'stos' || m.id === 'slup') m.opcja = true;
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
