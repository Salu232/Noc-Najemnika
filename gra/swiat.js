// Świat polany: las, chata, ognisko, mgły i wszystko, o co można się zderzyć.
// Mapa jest ustawiona ręcznie, a losowe są tylko drzewa w lesie (zawsze te same dzięki ziarnu).
import { zbudujWnetrza, wnTu, zderzeniaWnetrza } from './wnetrza.js';
import { KOLA_BUDOWLI, SZER_KOL } from './kola-budowli.js';
import { PODSTAWY } from './podstawy-budowli.js';
import { ROZDZIALY, PIERWSZY } from './rozdzialy/index.js';
import { MAPA_KRYPTY, REKWIZYTY_KRYPTY, URNA_R, wPrzejsciu } from './krypta.js';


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
// v695 (nagranie Sala 24 XII): gra otwarta z ?mapa=kurhan w adresie po „Wejdź do kurhanu” wracała na początek Kurhanu, bo adres był ważniejszy
// od przejścia. Teraz najpierw przejście (nazwa okna), potem adres, na końcu pamięć przeglądarki. Oba ślady przejścia czyszczą się zawsze.
const Z_NAZWY = typeof window !== 'undefined' ? zNazwy() : null, Z_PAMIECI = zPamieci();
export const MAPA = ((m) => Object.hasOwn(ROZDZIALY, m || '') ? m : PIERWSZY)(globalThis.MAPA_NOCY || Z_NAZWY || (typeof location !== 'undefined' && new URLSearchParams(location.search).get('mapa')) || Z_PAMIECI || (START_NA_BAGNIE ? 'bagno' : 'polana'));
// E0.3: opis bieżącego rozdziału z gra/rozdzialy/ (nazwa, noce, poranek, grafika tła, prolog, dźwięki).
export const ROZDZIAL = ROZDZIALY[MAPA];
export const BAGNO = MAPA === 'bagno';
// E0.3d–f: układ mapy z pliku rozdziału (Polana, Bagno i punkty Kurhanu; Krypta ma swój krypta.js). Kopia, żeby gra nie zmieniała danych rozdziału.
const M = ROZDZIAL.mapa === 'sale' ? MAPA_KRYPTY : ROZDZIAL.mapa || {}, kopia = v => structuredClone(v);
// Kurhan (rozdział 3, Patryk 2 XII: „o wiele większa mapa”; docs/kurhan.md): 4× polana, droga z bagna od południa na północ do kurhanu,
// każda noc w innym obozie. Etap 1: mapa do chodzenia (ziemia, droga, kurhan, kamień rytualny, ognisko pierwszego obozu).
export const KURHAN = MAPA === 'kurhan';
// Rozdział 4, część 1 (5 XII): Krypta pod kopcem. Sale i korytarze w ciemności, gra/krypta.js. Na razie ?mapa=krypta albo zejście z Kurhanu.
export const KRYPTA = MAPA === 'krypta';
// v231 (Patryk: „miało być etapowo, aż się dojdzie do kurhanu”): która noc Kurhanu (1–4), każda w innym obozie. Niesie ją stan
// przejścia (window.name / pamięć, jak przejście z polany na bagno); do prób ?noc=N w adresie.
export let NOC_KURHANU = M.obozy ? (() => {   // E0.3n: noce w obozach ma mapa z obozami (Kurhan)
  let n = 0;
  try { n = +new URLSearchParams(location.search).get('noc') || 0; } catch (e) { /* */ }
  if (!n) try { const m = /noc-stan=([^;]*)/.exec(globalThis.__nocStan || ''); if (m) n = +JSON.parse(decodeURIComponent(m[1])).nocKurhanu || 0; } catch (e) { /* */ }
  if (!n) try { const z = localStorage.getItem('noc-stan'); if (z) n = +JSON.parse(z).nocKurhanu || 0; } catch (e) { /* */ }
  return Math.max(1, Math.min(4, n || 1));
})() : 0;
export const SZER = M.rozmiar[0], WYS = M.rozmiar[1];   // E0.3n: rozmiar w plikach rozdziałów (Krypta: krypta.js)

// Chata z Gemini (grafika/chata.webp, 951×951) w skali świata.
export const CHATA = { obrazSzer: 951, obrazWys: 951, skala: 0.62 };
export const KAPLICZKA_POLANY = kopia(ROZDZIALY.polana.mapa.kapliczka);   // v323: ukryty kąt Polany na skraju lasu (E0.3e: w rozdzialy/polana.js)
CHATA.x = 1600 - (CHATA.obrazSzer * CHATA.skala) / 2;
CHATA.y = 1020 - 690 * CHATA.skala;               // podstawa ścian (690 w obrazie) leży na y = 1020
// Na bagnie chaty z polany nie ma: odsuwamy ją daleko poza mapę, więc jej obraz, ściany, drzwi i izba nikomu nie przeszkadzają.
if (!M.chataPolany) { CHATA.x = -6000; CHATA.y = -6000; }   // E0.3n: chatę ma tylko Polana (rozdzialy/polana.js)
export const CHATA_POLANY = !!M.chataPolany;   // E0.3ao: czy chata Polany stoi na mapie (rysowanie.js: cień, płoty, dach, okno)
const zObrazu = (sx, sy) => ({ x: CHATA.x + sx * CHATA.skala, y: CHATA.y + sy * CHATA.skala });
// E0.3d–f: punkt z pliku rozdziału. { x, y } wprost, { chata: [px, py] } to piksel obrazu chaty, { romb: [u, v] } to punkt w rombie
// miasta Kurhanu, { przy: 'ognisko' … } to punkt
// liczony tutaj; dx/dy przesuwają od niego. Reszta pól przechodzi bez zmian.
function zMapy({ przy, chata, romb, dx = 0, dy = 0, ...m }) {
  if (!przy && !chata && !romb) return kopia(m);
  const p = chata ? zObrazu(chata[0], chata[1]) : romb ? ROMB.pt(romb[0], romb[1]) : kotwica(przy);
  return { ...kopia(m), x: p.x + dx, y: p.y + dy };
}
function kotwica(n) {
  switch (n) {
    case 'ognisko': return OGNISKO;
    case 'stos': return STOS_DREWNA;
    case 'totem': return TOTEMY[0];
    case 'kociol': return CHATA_WIEDZMY.kociol;
    case 'prog': return CHATA.prog;
    case 'palenisko': return CHATA.palenisko;
    case 'poslanie': return CHATA.poslanie;
    case 'kapliczka': return KAPLICZKA_POLANY;
    case 'kamien': return KAMIEN_RYT;
    case 'kopiec': return KOPIEC;
    case 'mostek': return MOSTEK_SRODEK;
  }
  throw new Error('swiat.js: nieznany punkt mapy „' + n + '”');
}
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
  // v462 (Sal 18 XII 12:33/12:36, czerwona linia na zrzucie: od środka podwórka stawał w górnej krawędzi przedniego płotu): drugie odcinki od środka,
  // ~12 px pod górną krawędzią plecionki (wielokąt płotu w rysowanie.js), więc z podwórka staje tuż za płotem, a nie w nim; od zewnątrz bez zmian
  [[92, 816], [130, 834]], [[130, 834], [190, 846]], [[190, 846], [255, 856]], [[255, 856], [320, 862]], [[320, 862], [385, 865]],
  [[527, 862], [580, 862]], [[580, 862], [645, 860]], [[645, 860], [705, 856]],
  [[100, 893], [385, 899]], [[532, 898], [705, 900]],   // v188 (Antigravity, nagranie polany 0:55–1:15: zahaczał o furtkę): przejście szersze o ~20 j.
].map(([p, q]) => [zObrazu(p[0], p[1]), zObrazu(q[0], q[1])]);
// v182 + audyt_v348 (01_Polana #4): poszerzony collider lewego płotu, żeby zatrzymywał postać na zewnętrznej krawędzi drewna
CHATA.plotBok = [[170, 690], [95, 740], [72, 795], [105, 900], [42, 908], [-14, 825], [-14, 625], [80, 485], [168, 465]].map(([x, y]) => zObrazu(x, y));
// v587: chata z wzorca Sala (polana-wzorce.js, lokacja „chata”). Ściany idą po skosie, więc zamiast prostokątów są wielokąty: obrys (ściany),
// podloga (gdzie w izbie da się stać: bez posłania, paleniska i ławy) i drzwi (odcinek w progu). x, y, skala zostają ramą, której używają mapa pod M i ozdoby.
if (M.chataPolany && M.wzorce && M.wzorce.find(w => w.id === 'chata')) {
  const w = M.wzorce.find(q => q.id === 'chata'), p = {}; for (const n in w.punkty) p[n] = w.punkty[n].map(([x, y]) => ({ x, y }));
  const x0 = Math.min(...p.obrys.map(q => q.x)), x1 = Math.max(...p.obrys.map(q => q.x)), y0 = Math.min(...p.obrys.map(q => q.y)), y1 = Math.max(...p.obrys.map(q => q.y)), [da, db] = p.drzwi, D = { x: (da.x + db.x) / 2, y: (da.y + db.y) / 2 };
  // v601 (Sal: „można wychodzić na podest zamiast używać schodów”): ganek na słupkach, dla bohatera tylko schodami. wierzch: deski z góry; deski: gdzie stoi środek
  // postaci na górze (z językiem przy schodach); bryly: czego nie przejdzie z dołu (przód ganku aż do ziemi, po obu stronach schodów).
  if (p.ganek && p.schody) {
    const [W0, E0, E1, W1] = p.ganek, [L0, R0, R1, L1] = p.schody, wys = 28, dl = Math.hypot(E1.x - E0.x, E1.y - E0.y), k = { x: (E1.x - E0.x) / dl, y: (E1.y - E0.y) / dl }, pt = (q, wzdluz, wprzod) => ({ x: q.x + k.x * wzdluz - k.y * wprzod, y: q.y + k.y * wzdluz + k.x * wprzod }), dol = (q, h) => ({ x: q.x, y: q.y + h });
    const l0 = pt(L0, -8, 0), l1 = pt(L1, -8, 0), r0 = pt(R0, 8, 0), r1 = pt(R1, 8, 0);   // boki schodów cofnięte, żeby wejść dało się na całej ich szerokości
    CHATA.ganek = { wierzch: p.ganek, przejscie: [pt(L0, 2, -26), pt(R0, -2, -26), pt(R0, -2, 26), pt(L0, 2, 26)], deski: [pt(W0, 8, 0), pt(E0, 8, -5), pt(L0, 8, -5), pt(L0, 8, 6), pt(R0, -8, 6), pt(R0, -8, -5), pt(E1, -28, -5), pt(W1, -28, 0)],
      bryly: [[W0, E0, l0, l1, dol(l1, 6), dol(l0, 24), dol(E0, wys), dol(W0, 16), pt(W0, 0, -10)], [r0, pt(r0, 0, -30), W1, E1, dol(E1, wys), { x: r1.x + 5, y: r1.y - 6 }, r1]] };
  }
  Object.assign(CHATA, { wz: w, obrys: p.obrys, podloga: p.podloga, drzwiLinia: p.drzwi, x: x0 - 24, y: y0 - 300 * CHATA.skala, podstawa: y1, okno: p.okno[0], komin: p.komin[0], drzwi: { x: p.wejscie[0].x, y: p.wejscie[0].y + 14 }, prog: p.prog[0], belka: p.belka[0],
    izba: { x0, y0, x1, y1 }, przejscie: { x0: da.x, y0: D.y - 14, x1: db.x, y1: D.y + 12 }, sciana: { a: { x: x0, y: y0 }, b: { x: x1, y: y1 } }, sciany: [], sprzety: [], ploty: [], plotBok: null,
    poslanie: { ...p.poslanie[0], r: 46 }, palenisko: p.palenisko[0], stol: { ...p.stol[0], r: 40 }, stosWz: p.stos[0], kartka: p.kartka[0], lozko: p.lozko[0], dach: p.dach, skrzydloWz: w.osobne && w.osobne.otw ? (([x, y, sz, wy]) => [{ x: x + 2, y: y + wy * 0.9 }, { x: x + sz * 0.96, y: y + wy * 0.972 }])(w.skrzydlo || w.osobne.otw) : null, zaChata: (x, y) => { const [l, , r, t] = p.obrys; return y < (x < t.x ? l.y + (t.y - l.y) * Math.max(0, (x - l.x) / (t.x - l.x)) : t.y + (r.y - t.y) * Math.min(1, (x - t.x) / (r.x - t.x))) + 2; } });   // zaChata: czy punkt leży za tylnymi ścianami
}

// Na bagnie „ognisko” to żar pod kotłem wiedźmy przed jej chatą: ten sam ogień do pilnowania, inne miejsce.
// v197 (Patryk, 1 XII: „za blisko furtki chaty”): na polanie ognisko z kręgiem 140 niżej, na otwartym placyku
// Kurhan: cztery obozy na cztery noce, coraz bliżej kurhanu (docs/kurhan.md). Na razie ognisko stoi w pierwszym.
// v253: miasto Kurhanu to romb izometryczny jak fundamenty domów i mury Atiego (ich boki mają nachylenie 0,53–0,61).
// pt(u, v): u wzdłuż boku W→N („/”), v wzdłuż boku W→S („\”), oba 0–1; uv(x, y) odwrotnie. Aleja A (v = 0,5) od bramy SW przez rynek,
// aleja B (u = 0,5) przez rynek do bramy SE. Rynek z obozem nocy 2 w środku rombu.
export const ISO = 0.58;
export const ROMB = M.romb ? (() => {   // E0.3g: narożnik W i bok s w rozdzialy/kurhan.js
  const W = kopia(M.romb.W), s = M.romb.s, pt = (u, v) => ({ x: W.x + (u + v) * s, y: W.y + (v - u) * s * ISO });
  const c = pt(0.5, 0.5), kD = s / (M.romb.sDawny || s);   // v524: zDawnego: stała pozycja z rombu sprzed powiększenia w obecnym rombie
  return { W, s, pt, N: pt(1, 0), E: pt(1, 1), S: pt(0, 1), srodek: c, zDawnego: (x, y) => ({ x: c.x + (x - c.x) * kD, y: c.y + (y - c.y) * kD }), uv: (x, y) => { const a = (x - W.x) / s, b = (y - W.y) / (s * ISO); return { u: (a - b) / 2, v: (a + b) / 2 }; } };
})() : null;
export const OBOZY = M.obozy ? M.obozy.map(zMapy) : [];   // E0.3f: obozy Kurhanu w rozdzialy/kurhan.js (v253: nowy układ mapy)
// Kopiec kurhanu (grafika/kurhan/kurhan.webp 1600×1100, podstawa wejścia w ~0,9 wysokości) i kamień rytualny przed nim.
// v222 (Patryk, 2 XII: „żeby zobaczyć coś mapy, a nie tylko skupiać się na drodze… trochę eksploracji”): zakątki z dala od drogi.
// Nic do nich nie prowadzi i nic ich nie wskazuje z daleka; złote błyski widać dopiero z bliska. Kształty rysowane kodem, do czasu grafik Ati.
// kamienie: stojące bryły (nagrobki, gruz), dx/dy od środka, w/h w jednostkach świata; zderzają się jak pnie (niskie: przewrót je przeskakuje).
export const MIEJSCA_SWIEC = M.swiece ? kopia(M.swiece) : [];   // v602: tu przed zmrokiem można zapalić świecę (x, y: gdzie stanąć; zx, zy: gdzie stoi świeca)
export const ZAKATKI = M.zakatki ? kopia(M.zakatki) : [];   // E0.3g: zakątki (cmentarz z grobami, wieża, jezioro, wisielec, kopalnia) w rozdzialy/kurhan.js
export const WZORCE = M.wzorce ? kopia(M.wzorce).map(w => ({ ...w, ...(M.mglaMiejsc && M.mglaMiejsc[w.id]), wielObszar: w.obszar.map(([x, y]) => ({ x, y })) })) : [];   // v552: lokacje 1:1 z wzorców Sala (rozdzialy/kurhan-wzorce.js)
const wWzorcu = (x, y, m = 0) => WZORCE.some(w => wWielokacie(x, y, w.wielObszar) || (m > 0 && najblizszyNaBrzegu({ x, y }, w.wielObszar).d < m));
export const JEZIORA = ZAKATKI.filter(z => z.id === 'jezioro');
// v564 (B3): jezioro ma jedną linię brzegu (rozdzialy/kurhan.js, jezioroBrzeg), wspólną dla kolizji, rysunku i lasu. Pole odległości co 10 j.: plus w wodzie, minus na lądzie.
// poklady: deski pomostów nad wodą, po których się chodzi. Rysuje gra/woda.js (zrobTafle).
export const TAFLA = M.jezioroBrzeg ? (() => { const B = M.jezioroBrzeg.map(([x, y]) => ({ x, y })), K = 10, Z = 130, x0 = Math.min(...B.map(p => p.x)) - Z, y0 = Math.min(...B.map(p => p.y)) - Z, w = Math.ceil((Math.max(...B.map(p => p.x)) + Z - x0) / K) + 1, h = Math.ceil((Math.max(...B.map(p => p.y)) + Z - y0) / K) + 1;
  const pole = L => { const o = new Float32Array(w * h).fill(-1e9); for (const q of L) { const n = q.length, E = q.map((a, i) => { const b = q[(i + 1) % n], dx = b.x - a.x, dy = b.y - a.y; return [a.x, a.y, dx, dy, 1 / (dx * dx + dy * dy || 1), b.y]; });
    for (let j = 0; j < h; j++) { const y = y0 + j * K; for (let i = 0; i < w; i++) { const x = x0 + i * K; let m = 1e18, c = false; for (const e of E) { const px = x - e[0], py = y - e[1], t = Math.max(0, Math.min(1, (px * e[2] + py * e[3]) * e[4])), ux = px - t * e[2], uy = py - t * e[3], d = ux * ux + uy * uy; if (d < m) m = d; if ((e[1] > y) !== (e[5] > y) && x < e[2] * py / e[3] + e[0]) c = !c; }
      m = Math.sqrt(m); o[j * w + i] = Math.max(o[j * w + i], c ? m : -m); } } } return o; };
  const poklady = WZORCE.flatMap(q => [...(q.tafla ? q.tafla.poklad : []), ...(q.kladka || [])].map(p => p.map(([x, y]) => ({ x, y })))), woda = pole([B]), deski = pole(poklady);
  const z = (T, x, y) => { const u = (x - x0) / K, v = (y - y0) / K; if (u < 0 || v < 0 || u >= w - 1 || v >= h - 1) return -999; const i = u | 0, j = v | 0, a = u - i, b = v - j, n = j * w + i; return (T[n] * (1 - a) + T[n + 1] * a) * (1 - b) + (T[n + w] * (1 - a) + T[n + w + 1] * a) * b; };
  return { brzeg: B, poklady, x0, y0, k: K, w, h, woda, zrodla: M.jezioroNurt ? M.jezioroNurt.zrodla : [], ujscieY: M.jezioroNurt ? M.jezioroNurt.ujscieY : 1e9, glab: (x, y) => z(woda, x, y), deska: (x, y) => z(deski, x, y) }; })() : null;
export const odJeziora = (x, y) => TAFLA ? TAFLA.glab(x, y) : -999;
export const wJeziorze = (x, y, zap = 0) => TAFLA ? odJeziora(x, y) > -zap : JEZIORA.some(z => Math.hypot((x - z.x) / (z.r * 0.8 + zap), (y - z.y) / (z.r * 0.44 + zap)) < 1);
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
const wSwiat = (b, w) => { const P = PODSTAWY[b.rys], k = b.szer / P.w; return w.map(([x, y]) => ({ x: b.x + (b.lustro ? -1 : 1) * (x - P.w / 2) * k, y: b.y + (y - P.h) * k })); };
const scianyPodstawy = (b) => { const { otwarte: O, porecze: J } = PODSTAWY[b.rys], w = O ? O.kol.map(w => wSwiat(b, w)) : swiatPodstawy(b); return J ? [...w, ...J.map(q => wSwiat(b, q.kol))] : w; };   // v556: do otwartego domu da się wejść
// v553: żar w kuźni i piecu piekarni (wzorzec a2_ruiny_miasta) i dym z komina: punkty obrazu z podstawy-budowli.js w świecie
export const punktBudowli = (b, [x, y]) => { const P = PODSTAWY[b.rys], k = b.szer / P.w; return { x: b.x + (b.lustro ? -1 : 1) * (x - P.w / 2) * k, y: b.y + (y - P.h) * k }; };
export const zPodstawy = (b, co) => PODSTAWY[b.rys] && PODSTAWY[b.rys][co];
// Mury miasta: boki „/” (NW, SE) z obrazów, boki „\” (NE, SW) z odbić. Narożnik S to mur-naroznik, przy W i E baszty,
// w N mury po prostu się schodzą (z tyłu, za ratuszem). Bramy to przerwy w murze z basztą po górnej stronie:
// SW (v 0,44–0,56, od karawany) i SE (u 0,44–0,56, ku grobowcowi). E0.3o: liczby odcinków, bramy i rysunki w rozdzialy/kurhan.js (miasto.mury).
// v554 (Sal 22 XII: „za duże te budynki… chyba że mury za małe”): mury, baszty i bramy w skali MU.skala (1 = sprzed v554: mur był wysoki na półtora
// drzwi, a łuk bramy na bohatera). Narożne wieże stoją przodem podstawy w MU.wieze, bramy środkiem progu w MU.<bok>.brama (oś traktu), ściany
// wypełniają przerwy. Punkty w pikselach obrazów: L, P: końce przedniej krawędzi muru, D, G: koniec dolnego i górnego ramienia narożnika,
// os: przód wieży albo środek progu bramy. Bliższy kawałek przykrywa dalszy; zLin: wspólna linia głębi ściany (rysowanie.js, plastry).
const MU = M.miasto && M.miasto.mury;
let bramaNW = null;   // A2: środek progu trzeciej bramy (ściana NW)
const MURY_MIASTA = MU ? (() => {
  const F = MU.skala || 1, NACH = 0.484, CZ = {
    mur_prosty_nowy: { k: 0.44, L: [16, 332], P: [915, 767] }, mur_popekany_nowy: { k: 0.44, L: [16, 330], P: [911, 767] },
    brama_miasto_nowa: { k: 0.544, L: [15, 422], P: [912, 806], os: [466, 614], KL: [230, 526], KP: [803, 753] },
    naroznik_ruina_nowy: { k: 0.455, os: [491, 609], L: [440, 505], P: [543, 505] }, naroznik_N_nowy: { k: 0.479, os: [503, 540], L: [441, 543], P: [572, 546] },
    naroznik_W_nowy: { k: 0.4335, os: [155, 575], D: [240, 548], G: [200, 526] }, naroznik_E_nowy: { k: 0.479, os: [600, 632], D: [452, 606], G: [500, 547] },
  };
  const swp = (b, [px, py]) => { const P = PODSTAWY[b.rys], k = b.szer / P.w; return { x: b.x + (b.lustro ? -1 : 1) * (px - P.w / 2) * k, y: b.y + (py - P.h) * k }; };
  const kaw = (rys, lustro, [px, py], X, Y, inne) => { const P = PODSTAWY[rys], k = CZ[rys].k * F;   // kawałek, którego punkt obrazu stoi w (X, Y)
    return { rys, x: X - (lustro ? -1 : 1) * (px - P.w / 2) * k, y: Y - (py - P.h) * k, szer: P.w * k, h: P.h / P.w, lustro, podst: true, mur: true, ...inne }; };
  const W = kaw('naroznik_W_nowy', false, CZ.naroznik_W_nowy.os, ...MU.wieze.W), S = kaw('naroznik_ruina_nowy', false, CZ.naroznik_ruina_nowy.os, ...MU.wieze.S);
  const E = kaw('naroznik_E_nowy', false, CZ.naroznik_E_nowy.os, ...MU.wieze.E), N = kaw('naroznik_N_nowy', false, CZ.naroznik_N_nowy.os, ...MU.wieze.N);
  // v857 (Sal 31 XII: „te mury wgl nie nachodzą na siebie, tu widać 3 mury”): z obrazów narożników i bramy wycięte ramiona muru, zostały same baszty. Ściana to jeden mur
  // tej samej wysokości od baszty do baszty: zaczyna się przy dalszej (leży na niej), kończy schowana za bliższą. SZEW: co ile pikseli obrazu może zacząć się następny
  // kawałek, żeby blanki trafiły w blanki (zmierzone, noc-narzedzia/v857/szew.py). D, G, L, P, KL, KP w CZ: gdzie ściana styka się z basztą.
  const SZEW = { pro: { pro: [129, 172, 216, 259, 303, 346, 390, 433, 477, 522, 566, 609, 653, 696, 739, 784], pop: [387, 431, 476, 520, 564, 608, 652, 695, 735, 782] }, pop: { pro: [130, 173, 217, 260, 304, 347, 391, 435, 478, 522, 566], pop: [389, 433, 476, 520, 564] } };
  const sciana = (A, B, r, lustro, inne) => {   // A, B: lewy i prawy koniec na ekranie, r: kawałki od lewej
    const [dal, bli] = lustro ? [B, A] : [A, B], q = lustro ? [...r].reverse() : r, z = lustro ? -1 : 1, kk = CZ.mur_prosty_nowy.k * F, ost = CZ[q[q.length - 1]];
    const cel = Math.abs(bli.x - dal.x) / kk - (ost.P[0] - ost.L[0]);   // o ile ma być przesunięty ostatni kawałek
    let naj = null;
    const szukaj = (i, suma, d) => { if (i === q.length - 1) { const bl = Math.abs(suma - cel), roz = d.length ? Math.max(...d) - Math.min(...d) : 0, w = bl + roz * 0.02; if (!naj || w < naj.w) naj = { w, d }; return; }
      for (const s of SZEW[q[i].slice(4, 7)][q[i + 1].slice(4, 7)]) szukaj(i + 1, suma + s, [...d, s]); };
    szukaj(0, 0, []);
    let p = 0; return q.map((n, i) => { const x = dal.x + z * p * kk; if (i < naj.d.length) p += naj.d[i]; return kaw(n, lustro, CZ[n].L, x, dal.y + NACH * Math.abs(x - dal.x), inne); });   // od dalszego do bliższego
  };
  const bok = (A, B, d, lustro, inne) => {
    if (!d.brama) return sciana(A, B, d.przed, lustro, inne);
    const c = CZ.brama_miasto_nowa, k = c.k * F, z = lustro ? -1 : 1, dal = lustro ? B : A, xk = d.brama + z * (c.KL[0] - c.os[0]) * k;   // brama stoi na linii ściany od dalszej baszty
    const br = kaw('brama_miasto_nowa', lustro, c.KL, xk, dal.y + NACH * Math.abs(xk - dal.x)), [l, p] = lustro ? [c.KP, c.KL] : [c.KL, c.KP];
    const a = sciana(A, swp(br, l), d.przed, lustro, inne), b = sciana(swp(br, p), B, d.za, lustro, inne);
    return lustro ? [...b, br, ...a] : [...a, br, ...b];
  };
  const cien = { cienSciany: true };   // ściany SE i NW w cieniu (-15% tint)
  const sw = bok(swp(W, CZ.naroznik_W_nowy.D), swp(S, CZ.naroznik_ruina_nowy.L), MU.sw, false), se = bok(swp(S, CZ.naroznik_ruina_nowy.P), swp(E, CZ.naroznik_E_nowy.D), MU.se, true, cien);
  const nw = bok(swp(W, CZ.naroznik_W_nowy.G), swp(N, CZ.naroznik_N_nowy.L), MU.nw, true, cien), ne = bok(swp(N, CZ.naroznik_N_nowy.P), swp(E, CZ.naroznik_E_nowy.G), MU.ne, false);
  { const b = nw.find(q => q.rys === 'brama_miasto_nowa'); if (b) bramaNW = swp(b, CZ.brama_miasto_nowa.os); }
  // linia głębi: w każdym miejscu przednia krawędź tego kawałka, który jest na wierzchu
  const linia = (lista) => { const P = lista.map(([b, pr]) => pr.map(q => swp(b, q)).sort((a, c) => a.x - c.x)), x0 = Math.min(...P.map(q => q[0].x)), x1 = Math.max(...P.map(q => q[q.length - 1].x)), o = [];
    for (let x = x0; x <= x1; x += 4) for (let i = P.length - 1; i >= 0; i--) { const q = P[i]; if (x < q[0].x || x > q[q.length - 1].x) continue;
      let y = -Infinity; for (let j = 1; j < q.length; j++) if (q[j - 1].x <= x && q[j].x >= x) y = Math.max(y, q[j].x === q[j - 1].x ? Math.max(q[j].y, q[j - 1].y) : q[j - 1].y + (q[j].y - q[j - 1].y) * (x - q[j - 1].x) / (q[j].x - q[j - 1].x));
      o.push({ x, y }); break; }
    return o; };
  const pr = b => [b, PODSTAWY[b.rys].przod], prT = b => [b, PODSTAWY[b.rys].tyl.przod];
  const przod = linia([pr(W), ...sw.map(pr), pr(E), ...se.map(pr), pr(S)]), tyl = linia([pr(N), ...nw.map(pr), ...ne.map(pr), prT(W), prT(E)]);
  [sw, se].forEach(L => L.forEach((b, i) => { b.zLin = przod; b.zBonus = 0.3 * (i + 1); })); [nw, ne].forEach(L => L.forEach((b, i) => { b.zLin = tyl; b.zBonus = 0.3 * (i + 1); }));
  W.zLin = E.zLin = S.zLin = przod; N.zLin = tyl; W.zLinTyl = E.zLinTyl = tyl; W.zBonus = E.zBonus = N.zBonus = 0; W.zBonusTyl = E.zBonusTyl = S.zBonus = 3;
  return [N, ...nw, ...ne, W, E, ...sw, ...se, S];
})() : [];
// domy miasta (12 od Atiego): ratusz i kościół przy północnym narożniku, w rogu W karczma, kamienica i piekarnia (odbite: drzwi do alei A),
// w rogu E kupiec, kuźnia i zbrojownia (drzwi do alei B), z przodu (róg S) niskie: stajnia i spalony dom. Młyn i chata przed bramą SW.
// E0.3g: lista budowli w rozdzialy/kurhan.js. { dom: [...] } to dom w rombie, { podst: [...] } budowla z podstawą, 'muryMiasta' to mury z rombu.
export const BUDOWLE = M.budowle ? M.budowle.flatMap(b => b === 'muryMiasta' ? MURY_MIASTA : [b.dom ? dom(...b.dom) : b.podst ? budPodst(...b.podst) : zMapy(b)]) : [];
// A3 (Sal 21 XII, wzorzec a3_grobowiec + szkic A3 v2.3): zapadnięty dziedziniec Grobowca w osiach izometrycznych.
// e: na wschód szkicu (na ekranie w dół w prawo), n: na północ szkicu (w górę w prawo), środek = ognisko obozu 3. Liczby w rozdzialy/kurhan.js (grobA3).
export const GROB_A3 = M.grobA3 ? (() => { const G = M.grobA3, [cx, cy] = G.srodek, c = Math.SQRT1_2;
  const pt = (e, n) => ({ x: cx + (e + n) * c, y: cy + (e - n) * c * ISO });
  const en = (x, y) => { const a = (x - cx) / c, b = (y - cy) / (c * ISO); return { e: (a + b) / 2, n: (a - b) / 2 }; };
  return { ...G, pt, en }; })() : null;
if (GROB_A3) { const G = GROB_A3;
  for (const r of G.rekwizyty) { const p = r.xy ? { x: r.xy[0], y: r.xy[1] } : G.pt(r.en[0], r.en[1]);
    BUDOWLE.push({ rys: r.rys, x: Math.round(p.x + (r.dx || 0)), y: Math.round(p.y + (r.dy || 0)), szer: r.szer, h: r.h, lustro: !!r.lustro, kola: r.kola || [], ...(r.plaskie ? { plaskie: true } : {}), ...(r.swieci ? { swieci: true } : {}), ...(r.tint ? { tint: r.tint } : {}), ...(r.zBonus ? { zBonus: r.zBonus } : {}), ...(r.plomien ? { plomien: true } : {}), ...(r.plaskie || r.rzut === false || r.rys === 'posag-mnich' ? {} : { rzut: r.rzut ?? 1 }) }); } }
// czy punkt leży w obrębie dziedzińca A3 (plac, aleja, nisza, sarkofag, taras) z zapasem m: tam nie rosną losowe kępy i nie leżą detale
export const wGrobowcuA3 = (x, y, m = 0) => { if (!GROB_A3) return false; const G = GROB_A3, { e, n } = G.en(x, y);
  return Math.abs(e) < G.polE + 230 + m && n > -G.aleja[1] - m && n < G.polN + 300 + m; };
// v253: miasto to romb (ROMB): bruk-ruin-izo na całym rombie, aleje A i B, rynek w środku. MIASTO zostaje dla zgodności (ramka miasta).
// v254: sekrety Kurhanu: co daje E przy skrzyni, kapliczce, ołtarzu i szkielecie (walka.js sekrety)
export const SEKRETY = BUDOWLE.filter(b => b.sekret);
export const MIASTO = M.miasto ? { ramka: { x0: ROMB.W.x, y0: ROMB.N.y, x1: ROMB.E.x, y1: ROMB.S.y }, aleja: M.miasto.aleja, rynek: M.miasto.rynek } : null;   // E0.3h: aleja i rynek w rozdzialy/kurhan.js   // v256: rynek mniejszy (było 0,2), żeby od niego rozchodziły się widoczne uliczki
// czy punkt leży na alei albo rynku (nic tam nie rośnie) i czy w rombie miasta (m: zapas w jednostkach świata, ujemny: w głąb)
export const wMiescie = (x, y, m = 0) => { if (!ROMB) return false; const { u, v } = ROMB.uv(x, y), z = m / ROMB.s; return u > -z && u < 1 + z && v > -z && v < 1 + z; };
// v253 (Ati i Patryk, 3 XII 14:47: „wyraźne, zniszczone uliczki do budynków”, nie jeden dywan bruku): ulice w osiach rombu (45°),
// odcinki w (u, v) z połową szerokości (pol). Główna: brama SW → rynek → brama SE, po niej biegnie droga z koleinami. Boczne: ramiona
// alej od rynku do murów NW i NE (węższe, bardziej zniszczone). Dojścia: z rynku albo ulicy pod ścianę 8 domów, prostopadle do niej.
// Poza ulicami i rynkiem podwórka: ciemna ziemia, chwasty i gruz (rysowanie.js). DRZWI: gdzie wejście nie leży na środku ściany
// najbliższej ulicy, { rys: [ściana, gdzie] }: ściana podstawy 0 L–P (lewa przednia na obrazie bez odbicia), 1 P–R (prawa przednia),
// 2 R–T, 3 T–L; gdzie: 0..1 od pierwszego rogu ściany.
export const DRZWI = {   // v253: z obrazów domów (Ati: drzwi, schody), ściana bez odbicia
  'dom-ratusz': [0, 0.55], 'dom-kosciol': [0, 0.37], 'dom-karczma': [0, 0.5], 'dom-piekarnia': [0, 0.68], 'dom-kuznia': [0, 0.52],   // v553: nowe domy Sala, drzwi zawsze na lewej przedniej ścianie
  'dom-stajnia': [0, 0.83], 'dom-kupiec': [0, 0.74], 'dom-zbrojownia': [0, 0.54], 'dom-mlyn': [1, 0.5], 'dom-chata': [1, 0.65],
  'dom-kamienica': [0, 0.44], 'dom-spalony': [0, 0.35],
};
// v263 (Patryk 22:22–22:27: „ścieżka do chaty i bruk do kościoła idą w róg budynku, sprawdź dokładnie”): każde wejście zmierzone na obrazie:
// dół otworu drzwi rzutowany wzdłuż osi rombu na krawędź podstawy. Kościół: łuk z dzwonem w szczycie (było 0,78, róg), chata: drzwi między
// słupami po prawej (było 0,35), młyn: otwór za skrzydłami, kamienica: drzwi w prawej ścianie (było: dziura w boku), spalony: osmalone drzwi w lewej.
const DOJSCIA_DO = M.miasto ? M.miasto.dojscia : [];   // E0.3h: w rozdzialy/kurhan.js (v256: każdy dom)
const naOdcinku = (s, u, v, z = 0) => s.u0 === s.u1
  ? Math.abs(u - s.u0) < s.pol + z && v > Math.min(s.v0, s.v1) - z && v < Math.max(s.v0, s.v1) + z
  : Math.abs(v - s.v0) < s.pol + z && u > Math.min(s.u0, s.u1) - z && u < Math.max(s.u0, s.u1) + z;
const wWielUV = (w, u, v) => { let zn = 0; for (let i = 0; i < w.length; i++) { const a = w[i], b = w[(i + 1) % w.length], k = (b.u - a.u) * (v - a.v) - (b.v - a.v) * (u - a.u); if (k) { if (zn && Math.sign(k) !== zn) return false; zn = Math.sign(k); } } return true; };
export const ULICE = M.miasto ? (() => {
  const L = kopia(M.miasto.ulice);   // E0.3h: główne i boczne ulice w rozdzialy/kurhan.js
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
  const RECZNE = M.miasto.dojsciaReczne, zr = 0.014;   // E0.3h: w rozdzialy/kurhan.js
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
export const TRAKTY_MIASTA = M.miasto && M.miasto.trakty ? (() => {   // E0.3o: szerokości w rozdzialy/kurhan.js (miasto.trakty)
  const T = [], pt = (u, v) => ROMB.pt(u, v), domy = [...new Set(ULICE.filter(s => s.dom).map(s => s.dom))];
  for (const d of domy) {
    const S = ULICE.filter(s => s.dom === d), P = [];                       // odcinki od drzwi do ulicy; ślad od ulicy pod drzwi
    for (let i = S.length - 1; i >= 0; i--) { const s = S[i]; if (i === S.length - 1) P.push(pt(s.u1, s.v1)); P.push(pt(s.u0, s.v0)); }
    const L = P.length === 2 ? [P[0], { x: (P[0].x + P[1].x) / 2, y: (P[0].y + P[1].y) / 2 }, P[1]] : P;
    T.push({ pkt: gladka(L), szer: M.miasto.trakty.doDrzwi, dom: d });
  }
  for (const s of ULICE.filter(s => s.rodzaj === 'boczna')) {               // od rynku (tam gaśnie) pod mur
    const [a, z] = s.u0 === 0.5 && s.v0 === 0.5 ? [[s.u0, s.v0], [s.u1, s.v1]] : [[s.u1, s.v1], [s.u0, s.v0]];
    T.push({ pkt: gladka([pt(...a), pt((a[0] + z[0]) / 2, (a[1] + z[1]) / 2), pt(...z)]), szer: M.miasto.trakty.boczne });
  }
  return T;
})() : [];
export const naUlicy = (x, y, m = 0) => { if (!ROMB || !wMiescie(x, y, m)) return false; const { u, v } = ROMB.uv(x, y), z = m / ROMB.s, r = MIASTO.rynek + z;
  return (Math.abs(u - 0.5) < r && Math.abs(v - 0.5) < r) || ULICE.some(s => naOdcinku(s, u, v, z)); };

// A2 wg wzorca (Sal 21 XII): bruk miasta jako dane (rozdzialy/kurhan.js, miasto.bruk): rynek, aleje od 3 bram na rynek i osobna dróżka
// pod próg każdego domu w murach. Dróżka: od progu prostopadle od ściany (DRZWI), przez punkty `przez` (u, v rombu), do najbliższego punktu
// alei albo brzegu rynku. rysowanie.js kładzie na tym jasny bruk; ozdoby przy murach i bruku (niżej) omijają te pasy.
export const BRAMA_NW = bramaNW;
const drzwiDomu = (b) => {
  const d = DRZWI[b.rys]; if (!d) return null;
  const w = swiatPodstawy(b)[0], c = { x: w.reduce((s, p) => s + p.x, 0) / w.length, y: w.reduce((s, p) => s + p.y, 0) / w.length };
  const [e, t] = d, A = w[e], B = w[(e + 1) % w.length], m = { x: A.x + (B.x - A.x) * t, y: A.y + (B.y - A.y) * t };
  const wu = ((B.x - A.x) / 1500 - (B.y - A.y) / 870) / 2, wv = ((B.x - A.x) / 1500 + (B.y - A.y) / 870) / 2;
  let nx = 1500 * (wu - wv), ny = 870 * (wu + wv); const dl = Math.hypot(nx, ny) || 1; nx /= dl; ny /= dl;
  if (nx * (m.x - c.x) + ny * (m.y - c.y) < 0) { nx = -nx; ny = -ny; }
  return { m, n: { x: nx, y: ny } };
};
const najblizszyNaLinii = (p, L) => { let naj = null;
  for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1], dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
    const q = { x: a.x + dx * t, y: a.y + dy * t }, d = Math.hypot(q.x - p.x, q.y - p.y); if (!naj || d < naj.d) naj = { q, d }; }
  return naj; };
export const BRUK_MIASTA = M.miasto && M.miasto.bruk ? (() => {
  const B = M.miasto.bruk, pt = (p) => Array.isArray(p) ? { x: p[0], y: p[1] } : p;
  const rynek = B.rynek.map(pt), aleje = B.aleje.map(a => a.map(pt));
  if (BRAMA_NW && B.alejaNW) { const n = { x: -0.865, y: -0.502 }, [w, z] = B.alejaNW;   // od rynku przez bramę NW, kawałek za mur
    aleje.push([ROMB.srodek, { x: BRAMA_NW.x - n.x * w, y: BRAMA_NW.y - n.y * w }, { x: BRAMA_NW.x + n.x * z, y: BRAMA_NW.y + n.y * z }]); }
  const siec = [...aleje, [...rynek, rynek[0]]], drozki = [];
  for (const b of BUDOWLE.filter(o => o.podst && !o.mur && /^dom-/.test(o.rys) && wMiescie(o.x, o.y, -40))) {
    const dz = drzwiDomu(b); if (!dz) continue;
    const { m, n } = dz, od = B.odProgu || 70, P = [{ x: m.x - n.x * 10, y: m.y - n.y * 10 }, { x: m.x + n.x * od, y: m.y + n.y * od }];
    for (const [u, v] of (B.przez && B.przez[b.rys]) || []) P.push(ROMB.pt(u, v));
    let naj = null; for (const L of siec) { const k = najblizszyNaLinii(P[P.length - 1], L); if (k && (!naj || k.d < naj.d)) naj = k; }
    if (naj) P.push(naj.q);
    drozki.push({ dom: b.rys, pkt: P });
  }
  return { rynek, aleje, drozki, szerAlei: B.szerAlei || 132, szerDrozki: B.szerDrozki || 74, podloze: B.podloze };
})() : null;
// czy punkt leży na bruku miasta (z zapasem m): ozdoby przy murach i bruku go omijają
export const naBrukuMiasta = (x, y, m = 0) => { const K = BRUK_MIASTA; if (!K) return false;
  for (const L of K.aleje) { const k = najblizszyNaLinii({ x, y }, L); if (k && k.d < K.szerAlei / 2 + m) return true; }
  for (const d of K.drozki) { const k = najblizszyNaLinii({ x, y }, d.pkt); if (k && k.d < K.szerDrozki / 2 + m) return true; }
  const R = K.rynek; let w = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) if ((R[i].y > y) !== (R[j].y > y) && x < (R[j].x - R[i].x) * (y - R[i].y) / (R[j].y - R[i].y) + R[i].x) w = !w;
  if (w) return true; if (m > 0) { const k = najblizszyNaLinii({ x, y }, [...R, R[0]]); if (k.d < m) return true; }
  return false; };
// Ozdoby przy wewnętrznej podstawie murów i na brzegach bruku (krzaki, gruz, beczki, plamy błota): rozbijają proste krawędzie.
// Bez zderzeń (nie zamykają przejść). Omijają bramy, domy, bruk. Stałe ziarno, ta sama noc wygląda zawsze tak samo.
if (M.miasto && M.miasto.ozdobyMurow && ROMB) {
  const O = M.miasto.ozdobyMurow; let z = O.ziarno || 77; const l = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
  const domy = BUDOWLE.filter(b => b.podst && !b.mur && wMiescie(b.x, b.y, 100)).map(b => swiatPodstawy(b)[0].map(p => ROMB.uv(p.x, p.y)))
    .map(w => ({ u0: Math.min(...w.map(p => p.u)), u1: Math.max(...w.map(p => p.u)), v0: Math.min(...w.map(p => p.v)), v1: Math.max(...w.map(p => p.v)) }));
  const wDomu = (u, v, m) => domy.some(d => u > d.u0 - m && u < d.u1 + m && v > d.v0 - m && v < d.v1 + m);
  const bramy = O.bramy || [];   // [bok, od, do]: bok 'nw' (v=0), 'ne' (u=1), 'se' (v=1), 'sw' (u=0), przedział wzdłuż boku
  const rodzaje = O.rodzaje, suma = rodzaje.reduce((a, r) => a + r[1], 0);
  const losujRodzaj = () => { let x = l() * suma; for (const r of rodzaje) { x -= r[1]; if (x <= 0) return r; } return rodzaje[0]; };
  const postaw = (p, r) => { const [rys, , s0, s1, hw, plaskie, odcien] = r, szer = s0 + l() * (s1 - s0), lu = l() < 0.5; if ((O.bez || []).some(([x, y, q]) => Math.hypot(p.x - x, p.y - y) < q)) return;
    BUDOWLE.push({ rys, x: Math.round(p.x), y: Math.round(p.y), szer: Math.round(szer), h: hw, lustro: lu, ...(plaskie ? { plaskie: true } : { tint: odcien || 0x8a8472 }), ozdobaMiasta: true }); };
  for (const [bok, f] of [['nw', t => [t, O.odMuru]], ['ne', t => [1 - O.odMuru, t]], ['se', t => [t, 1 - O.odMuru]], ['sw', t => [O.odMuru, t]]]) {
    for (let t = 0.06; t < 0.95; t += O.krok * (0.7 + l() * 0.6)) {
      if (bramy.some(([b, a, c]) => b === bok && t > a && t < c)) continue;
      const [u, v] = f(t), uu = u + (l() - 0.5) * 0.02, vv = v + (l() - 0.5) * 0.02;
      if (wDomu(uu, vv, 0.015)) continue;
      const p = ROMB.pt(uu, vv); if (naBrukuMiasta(p.x, p.y, 30)) continue;
      postaw(p, losujRodzaj());
    }
  }
  if (BRUK_MIASTA) for (const L of [...BRUK_MIASTA.aleje, ...BRUK_MIASTA.drozki.map(d => d.pkt)]) for (let i = 0; i < L.length - 1; i++) {   // brzegi bruku
    const a = L[i], b = L[i + 1], d = Math.hypot(b.x - a.x, b.y - a.y), nx = -(b.y - a.y) / d, ny = (b.x - a.x) / d, szer = BRUK_MIASTA.aleje.includes(L) ? BRUK_MIASTA.szerAlei : BRUK_MIASTA.szerDrozki;
    for (let s = O.krokBruku * l(); s < d; s += O.krokBruku * (0.7 + l() * 0.6)) {
      if (l() > O.szansaBruku) continue;
      const strona = l() < 0.5 ? -1 : 1, o = szer / 2 + 18 + l() * 26, p = { x: a.x + (b.x - a.x) * s / d + nx * o * strona, y: a.y + (b.y - a.y) * s / d + ny * o * strona };
      const { u, v } = ROMB.uv(p.x, p.y); if (u < 0.05 || u > 0.95 || v < 0.05 || v > 0.95 || wDomu(u, v, 0.01) || naBrukuMiasta(p.x, p.y, 12)) continue;
      postaw(p, O.rodzajeBruku[(l() * O.rodzajeBruku.length) | 0]);
    }
  }
}export const KOPIEC = M.kopiec ? kopia(M.kopiec) : null;   // E0.3f: kopiec, wejście i kamień ze znakiem w rozdzialy/kurhan.js
export const WEJSCIE_KOPCA = M.wejscieKopca ? kopia(M.wejscieKopca) : null;   // v276: płyta w ramie z trzech głazów
export const KAMIEN_RYT = M.kamienRyt ? kopia(M.kamienRyt) : null;   // v230: elipsa na całą płytę
export const OGNISKO = M.ogniskoObozu ? { x: OBOZY[NOC_KURHANU - 1].x, y: OBOZY[NOC_KURHANU - 1].y, promien: M.ogniskoObozu.promien } : zMapy(M.ognisko);   // E0.3e: Polana i Bagno w plikach rozdziałów; E0.3n: Kurhan w obozie danej nocy
export const LAWKI = (M.lawki || []).map(l => ({ siad: zMapy({ x: l.siad[0], y: l.siad[1] }), stoi: zMapy({ x: l.stoi[0], y: l.stoi[1] }), tyl: !!l.tyl, lustro: !!l.lustro, kloda: l.kloda }));   // v589: kłody przy ognisku, na których bohater siada
export const START = M.start ? zMapy(M.start) : { x: OGNISKO.x + 90, y: OGNISKO.y + 40 };
// Stos drewna pod ścianą chaty, na lewo od drzwi (w obrazie chaty x 200–340, y 580–690): tu bierze się polano do ogniska.
export let OBOZ_NOC = null; const OBOZ_BAZA = ROZDZIAL.rysunek && ROZDZIAL.rysunek.oboz ? { pien: { ...ROZDZIAL.rysunek.oboz.pien }, kowadlo: { ...ROZDZIAL.rysunek.oboz.kowadlo } } : null;
// v571: miejsca pieńka i kowadła danej nocy trafiają też do ROZDZIAL.rysunek.oboz, więc „E: Kowal” i „E: Stół” (walka.js) są tam, gdzie rzeczy naprawdę stoją; działa też przy przejściu do kolejnej nocy bez przeładowania strony
function ustawOboz(noc) {
  OBOZ_NOC = (M.obozWNocy || {})[noc] || null;
  if (M.obozWNocy) LAWKI.splice(0, LAWKI.length, ...((OBOZ_NOC && OBOZ_NOC.lawki) || []).map(l => ({ siad: { x: OGNISKO.x + l.siad[0], y: OGNISKO.y + l.siad[1] }, stoi: { x: OGNISKO.x + l.stoi[0], y: OGNISKO.y + l.stoi[1] }, tyl: !!l.tyl, lustro: !!l.lustro, kloda: l.kloda })));   // v740 (Sal: „w powietrzu siedzi”): kłody stojące w obozie tej nocy, [dx, dy] od ogniska
  if (!OBOZ_BAZA) return;
  for (const n of ['pien', 'kowadlo']) { const o = ROZDZIAL.rysunek.oboz[n], q = OBOZ_NOC && OBOZ_NOC[n]; if (o) { o.dx = q ? q[0] : OBOZ_BAZA[n].dx; o.dy = q ? q[1] : OBOZ_BAZA[n].dy; } }
}
ustawOboz(NOC_KURHANU);   // A3: graty obozu przesunięte w danej nocy (rozdzialy/kurhan.js, obozWNocy)
const miejsceStosu = () => zMapy(OBOZ_NOC && OBOZ_NOC.stos ? { ...M.stosDrewna, dx: OBOZ_NOC.stos[0], dy: OBOZ_NOC.stos[1] } : M.stosDrewna);
export const STOS_DREWNA = miejsceStosu();   // audyt_v348 (03_Karawana #1 + Posłanie): stos drewna po prawej przy skrzyniach, poza drogą i poza placem posłania

// Mgły na skraju lasu. Z nich wychodzą potwory (pomysł Patryka, 23 XI).
export const MGLY = Object.fromEntries(Object.entries(M.mgly).map(([k, m]) => [k, zMapy(m)]));   // E0.3e–f: mgły w plikach rozdziałów (Kurhan: przy obozie)

// Totemy na miejscu mgieł (Patryk, 24 XI 18:20: „zamiast mgły to potwory mogłyby się pojawiać przez te kamienie i totemy”).
// Rysunki i pętla fioletowego dymu z filmu Przemka (narzedzia/wytnij-z-arkuszy.py). wys: wysokość w jednostkach świata.
// 27 XI (Patryk: „nie wiem, czy te totemy w ogóle są potrzebne”): potwory przychodzą z portali, więc zostaje jeden totem z czaszką,
// jako znak dawnego mieszkańca (wstęp: „Kość i pióra na palu”). Rogi, obelisk i kamień zdjęte.
export const TOTEMY = M.totemy ? M.totemy.map(t => t.x != null ? kopia(t) : { ...kopia(t), x: MGLY[t.mgla].x, y: MGLY[t.mgla].y }) : [];   // E0.3e–f: w plikach rozdziałów (bez x i y totem stoi na swojej mgle)

// ---------- Bagno (27 XI, Patryk: „inna mapa ma być”) ----------
// Woda jest wszędzie, ląd to wyspy (elipsy), grobla od południa (DROGA) i kładki między wyspami. Na środkowej wyspie
// chata wiedźmy na palach (na razie zastępcza) i kocioł. glebia(): mniej niż 0 to ląd, 0–1 płytka woda (brnie się), ponad 1 głęboka (nie do przejścia).
export const WYSPY = M.wyspy ? kopia(M.wyspy) : [];   // E0.3d: wyspy Bagna w rozdzialy/bagno.js
// Pochodnie na palach (27 XI 20:54, Patryk: „robimy coś innego”; pomysł Claude'a z docs/bagno.md, punkt 8): po jednej na zewnętrznych
// wyspach. Zapala się je E, mgła z wody gasi je w nocy, a z wody przy płonącej pochodni topielce nie wychodzą.
export const LATARNIE = M.latarnie ? kopia(M.latarnie) : [];   // E0.3d: w rozdzialy/bagno.js
// Losowy punkt suchego lądu na wyspie i (zioła)
export function punktNaWyspie(i) {
  const w = WYSPY[i]; if (!w) return null;
  for (let k = 0; k < 40; k++) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.72, p = { x: w.x + Math.cos(a) * w.rx * r, y: w.y + Math.sin(a) * w.ry * r };
    if (glebia(p.x, p.y) < -0.3 && LATARNIE.every(l => Math.hypot(l.x - p.x, l.y - p.y) > 50)) {
      // v653: zioła rosły też na wysepce bez kładki i w pniach; teraz tylko tam, dokąd bohater dojdzie i gdzie stanie
      const q = { x: p.x, y: p.y }; zderzenia(q, 14, false, PROG_BOHATERA);
      if (Math.hypot(q.x - p.x, q.y - p.y) < 1 && dlaBohatera(p) && !(M.bezZiol || []).some(z => Math.hypot(z.x - p.x, z.y - p.y) < z.r)) return p;
    }
  }
  return null;
}
export const KLADKI = M.kladki ? kopia(M.kladki) : [];   // E0.3d: w rozdzialy/bagno.js
// v591: chata wiedźmy na palach 1:1 z wzorca Sala. Kształty (izba, pomost, dom, pale, kocioł) są w punktach lokacji „chataw” (rozdzialy/bagno-wzorce.js),
// strefa i bryla w rozdzialy/bagno.js (mapa.chataWiedzmy). izba: gdzie w środku da się stać; dom: ściany z wszystkim, co przy nich stoi.
export const CHATA_WIEDZMY = M.chataWiedzmy ? (() => {
  const w = M.wzorce.find(q => q.id === 'chataw'), p = {}; for (const n in w.punkty) p[n] = w.punkty[n].map(([x, y]) => ({ x, y }));
  const [da, db] = p.drzwi, y0 = Math.min(...p.obrys.map(q => q.y));
  return { wz: w, izba: p.podloga, pomost: p.pomost, dom: p.dom, obrys: p.obrys, dach: p.dach, pod: p.pod, slupy: p.slupy, prog: p.prog[0], komin: p.komin[0], drzwiLinia: p.drzwi, drzwi: { x0: da.x, x1: db.x, y: p.prog[0].y + 6 },
    kladka: { a: p.kladka[0], b: p.kladka[1], szer: 30 }, kociol: { ...p.kociol[0], promien: 40, plaski: 2.2 }, gora: y0, strefa: kopia(M.chataWiedzmy.strefa), bryla: kopia(M.chataWiedzmy.bryla), drzwiOtwarte: false,
    zaChata: (x, y) => { const [l, , r, t] = p.obrys; return y < (x < t.x ? l.y + (t.y - l.y) * Math.max(0, (x - l.x) / (t.x - l.x)) : t.y + (r.y - t.y) * Math.min(1, (x - t.x) / (r.x - t.x))) + 2; } };   // czy punkt leży za tylnymi ścianami
})() : null;
export const wWielokacie = (x, y, w) => { let c = false; for (let i = 0, j = w.length - 1; i < w.length; j = i++) { const a = w[i], b = w[j]; if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) c = !c; } return c; };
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
// v588: podłoga izby co najmniej 8 jednostek od ściany z każdej strony (tylna krawędź podłogi leżała na samej ścianie i postać dociskana do niej liczyła się już jako „na dworze”)
if (CHATA.wz) CHATA.podloga = CHATA.podloga.map(q => {
  const n = najblizszyNaBrzegu(q, CHATA.obrys), w = wWielokacie(q.x, q.y, CHATA.obrys); if (w && n.d >= 8) return q;
  let sx = 0, sy = 0; for (const o of CHATA.obrys) { sx += o.x / CHATA.obrys.length; sy += o.y / CHATA.obrys.length; }
  for (let t = 0; t < 1; t += 0.02) { const p = { x: n.x + (sx - n.x) * t, y: n.y + (sy - n.y) * t }; if (wWielokacie(p.x, p.y, CHATA.obrys) && najblizszyNaBrzegu(p, CHATA.obrys).d >= 8) return p; }
  return q;
});
const odOdcinka = (x, y, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy; let t = ((x - a.x) * dx + (y - a.y) * dy) / L; t = Math.max(0, Math.min(1, t)); const ex = x - a.x - t * dx, ey = y - a.y - t * dy; return Math.sqrt(ex * ex + ey * ey); };
// plan naprawczy 1.4 (16:46–16:53: zwykła wiedźma weszła pod chatę na palach i na schody): pomost, kładka i pas pod palami nie dla potworów
export const strefaChatyWiedzmy = (p) => !!CHATA_WIEDZMY && (wWielokacie(p.x, p.y, CHATA_WIEDZMY.pomost) || wWielokacie(p.x, p.y, CHATA_WIEDZMY.pod) || odOdcinka(p.x, p.y, CHATA_WIEDZMY.kladka.a, CHATA_WIEDZMY.kladka.b) < CHATA_WIEDZMY.kladka.szer);
const PAS_PLYTKI = 0.35;                        // szerokość płytkiej wody za brzegiem, jako część promienia wyspy
function naWyspie(x, y) { let q = 99; for (const w of WYSPY) { const dx = (x - w.x) / w.rx, dy = (y - w.y) / w.ry; q = Math.min(q, Math.sqrt(dx * dx + dy * dy)); } return q; }
export function glebia(x, y, tylkoLad = false) {   // v584: tylkoLad: bez desek (kładki, pomost, izba), sam brzeg ziemi: stąd rysowana linia wody (mokradlo.js)
  if (!WYSPY.length) return -1;                                         // E0.3m: woda tylko na mapie z wyspami (Bagno)
  let d = naWyspie(x, y);
  const cw = CHATA_WIEDZMY, st = cw.strefa;
  if (wWielokacie(x, y, cw.pod)) d = Math.max(d, 2.2);                   // między słupami chaty: woda, nie ląd (pomost i kładka niżej wracają)
  if (x > st.x0 && x < st.x1 && y > st.y0 && y < st.y1) {             // chata nad wodą: ląd tylko na podłodze i pomoście
    const e = Math.min(x - st.x0, st.x1 - x, y - st.y0, st.y1 - y), f = Math.min(1, e / 90);   // miękko od brzegów strefy
    if (d < 1.6) d += (1.6 - d) * f * f * (3 - 2 * f);
    if (!tylkoLad) d = Math.min(d, 0.5 + odWielokata(x, y, cw.izba) / 6, 0.5 + odWielokata(x, y, cw.pomost) / 6);   // pomost bez zapasu: krawędź to krawędź
  }
  if (DROGA_GOTOWA) d = Math.min(d, odDrogi(x, y) / (M.groblaPol || DROGA_SZER * 0.44));   // grobla: brzeg wody tam, gdzie kończy się narysowana droga (27 XI: stał obok niej w wodzie)
  if (!tylkoLad) { for (const k of KLADKI) d = Math.min(d, odOdcinka(x, y, k.a, k.b) / k.szer);
    d = Math.min(d, odOdcinka(x, y, cw.kladka.a, cw.kladka.b) / cw.kladka.szer); }
  d *= 1 + 0.07 * szumBrzegu(x, y);
  return (d - 1) / PAS_PLYTKI;
}
let DROGA_GOTOWA = false;
export const wPlytkiej = (p) => { const g = glebia(p.x, p.y); return g > 0 && g <= 1; };
export const wGlebokiej = (p) => glebia(p.x, p.y) > 1;
// Punkt w głębokiej wodzie tuż za płycizną, 180–420 od celu: stąd wynurza się topielec.
export function punktZWody(cel, unikaj = [], zasieg = 240) {   // v481: zasieg — jak daleko poza 180 j. szukać                          // unikaj: [{x, y, r}], np. płonące pochodnie
  let naj = null;
  for (let i = 0; i < 60; i++) {
    const a = Math.random() * Math.PI * 2, r = 180 + Math.random() * zasieg, p = { x: cel.x + Math.cos(a) * r, y: cel.y + Math.sin(a) * r * 0.8 };
    if (p.x < 40 || p.y < 70 || p.x > SZER - 40 || p.y > WYS - 40) continue;
    if (unikaj.some(u => Math.hypot(u.x - p.x, u.y - p.y) < u.r)) continue;
    { const T = M.topielecNie; if (T && p.x > T.x0 && p.x < T.x1 && p.y > T.y0 && p.y < T.y1) continue; }   // nie spod chaty ani spod pomostu (28 XI 02:45; E0.3k: obszar w rozdzialy/bagno.js)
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
// E0.3i: ustawienia lasu w plikach rozdziałów (mapa.las; Krypta bez lasu). Tu zostaje losowanie, z tym samym ziarnem.
// Pole wolne od drzew: { rx, ry, r } elipsa, { pol, y0, y1 } pas (pol: połowa szerokości), inaczej koło { r, sy } (sy: spłaszczenie).
const LAS_M = M.las ? { ...M.las, wolne: (M.las.wolne || []).map(zMapy), zdejmij: (M.las.zdejmij || []).map(zMapy) } : null;
const wPolu = (x, y, p) => {
  if (p.rx) { const cx = (x - p.x) / p.rx, cy = (y - p.y) / p.ry; return cx * cx + cy * cy < p.r * p.r; }
  if (p.pol) return Math.abs(x - p.x) < p.pol && y > p.y0 && y < p.y1;
  return Math.hypot(x - p.x, (y - p.y) * (p.sy || 1)) < p.r;
};
const BUD_LOS = LAS_M && LAS_M.budowleLosowania ? LAS_M.budowleLosowania.map(([x, y, szer]) => ({ x, y, szer })) : BUDOWLE;   // v548: stała lista = stały las
(function posadzLas() {
  const L = LAS_M;
  if (!L) return;                                                // krypta: bez drzew
  if (L.ziarno) ziarno = L.ziarno;                               // M1: opcjonalne własne ziarno rozkładu lasu dla rozdziału (Polana/Bagno bez zmian = 11)
  for (let i = 0; i < L.prob && DRZEWA.length < L.ile; i++) {
    const x = 40 + los() * (SZER - 80), y = 90 + los() * (WYS - 110);
    if (L.wolne.some(p => wPolu(x, y, p))) continue;             // polana, środkowa wyspa Bagna, krąg menhirów, kopiec
    if (L.wMgle && Object.values(MGLY).some(m => Math.hypot(x - m.x, y - m.y) < m.r * L.wMgle)) continue;   // prześwity przy mgłach
    if (L.naWyspie && naWyspie(x, y) > L.naWyspie) continue;     // v340 (Patryk: „drzewa lewitują”): drzewa tylko na wyspach, żadne w wodzie
    if (L.chataWiedzmy) { const [m, g, d] = L.chataWiedzmy, B = CHATA_WIEDZMY.bryla; if (x > B.x0 - m && x < B.x1 + m && y > B.y0 - g && y < B.y1 + d) continue; }   // chata i jej kładka
    if (L.latarnie) { const [m, g, d] = L.latarnie; if (LATARNIE.some(l => Math.abs(x - l.x) < m && y > l.y - g && y < l.y + d)) continue; }   // drzewo nie zasłania pochodni
    if (L.obozy && OBOZY.some(o => Math.hypot(x - o.x, (y - o.y) * 1.3) < L.obozy)) continue;
    if (L.zakatki && ZAKATKI.some(o => Math.hypot(x - o.x, (y - o.y) * 1.3) < o.r + L.zakatki)) continue;
    if (L.budowle && BUD_LOS.some(o => Math.hypot(x - o.x, (y - o.y) * 1.3) < o.szer * 0.7 + L.budowle)) continue;
    if (L.miasto && wMiescie(x, y, L.miasto)) continue;          // v235: miasto bez drzew
    if (L.ulice && naUlicy(x, y, L.ulice)) continue;             // v239: ulice za murem (trakt do kopalni, ścieżka na cmentarz)
    if (L.kepy ? DRZEWA.some(d => Math.hypot(d.x - x, d.y - y) < (los() < L.kepy[0] ? L.kepy[1] : L.kepy[2]))   // kępy i pustki
      : DRZEWA.some(d => Math.hypot(d.x - x, d.y - y) < L.odstep)) continue;
    DRZEWA.push({ x, y, h: 210 + los() * 120, wariant: (los() * 3) | 0, promien: 15 });
  }
  for (const [x, y] of L.samotne || []) DRZEWA.push({ x, y, h: 240, wariant: 1, promien: 15 });   // samotne drzewa na skraju polany
})();

// Drzewa z arkuszy Przemka (docs/materialy-przemka.md, etap A): który rysunek stoi w którym miejscu.
// Osobne ziarno, żeby las stał tam, gdzie stał. Pień i kłoda są niższe, więc mają mniejsze h (cień i zasłanianie).
// Bez obrazu rekwizytów gra rysuje drzewa kodem według wariantu, jak dotąd.
let ziarno2 = 29;
const los2 = () => { ziarno2 = (ziarno2 + 0x6D2B79F5) | 0; let t = Math.imul(ziarno2 ^ (ziarno2 >>> 15), 1 | ziarno2); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const LAS = LAS_M ? LAS_M.rysunki : [];   // E0.3i: gatunki z wagami w plikach rozdziałów
const WYS_RYSUNKU = { kd_2: 0.75, pien: 0.3, kloda: 0.34, sosna: 0.8, mszyste: 0.8, zlamane: 0.85, martwe_a: 0.9, martwe_b: 0.85, dab: 0.95, brzoza: 0.9 };
for (let i = 0; i < DRZEWA.length; i++) {
  const d = DRZEWA[i];
  const S = LAS_M.samotne || [];
  if (i >= DRZEWA.length - S.length) { d.rys = S[i - DRZEWA.length + S.length][2]; }  // samotne na skraju
  else { let r = los2() * 100; for (const [n, w] of LAS) { if ((r -= w) < 0) { d.rys = n; break; } } }
  d.lustro = los2() < 0.5;
  d.h *= WYS_RYSUNKU[d.rys] || 1;
  if (d.rys === 'dab') d.promien = 22;                                  // gruby pień dębu
  // v203 (Patryk 1 XII, tester zginął dwa razy na pniaku w ucieczce): drobne przeszkody mają małe kółko w środku, kłoda niżej
  if (d.rys === 'pien') { d.promien = 5; d.niski = true; }
  if (d.rys === 'kloda') { d.promien = 0; d.niski = true; }
  // audyt_v348 (02_Bagno): kolizja u nasady pnia/korzeni (26–34 px) dla wszystkich nowych drzew bagiennych (wierzba, dąb, olcha)
  if (LAS_M.nasada && !d.niski) { const [od, doo, k] = LAS_M.nasada; d.promien = Math.max(od, Math.min(doo, Math.round(d.h * k))); }
  // v229 (Patryk: bohater „stoi na” złamanym pniu): martwe drzewa Kurhanu mają szeroki rozłożysty pień; większe koło, żeby nie wejść w korzenie
  if (/^kd_/.test(d.rys)) d.promien = Math.round(d.h * 0.085);
}
// v229: za pniem drugie koło (rzut z góry pod kątem: pień zasłania pas ziemi za sobą), żeby bohater nie wchodził w dół pnia od tyłu
// Złamany pień (kd_2) jest niski i szeroki: blokuje głębiej, żeby stopy bohatera za nim wypadały nad jego szczytem, a nie „w” nim.
const PNIE_TYL = DRZEWA.filter(d => /^kd_/.test(d.rys)).flatMap(d => [{ x: d.x, y: d.y - d.promien * 1.7, promien: d.promien },   // E0.3l: martwe drzewa kd_ rosną tylko na Kurhanie
  ...(d.rys === 'kd_2' ? [{ x: d.x, y: d.y - d.h * 0.42, promien: Math.round(d.h * 0.16) }] : [])]);

// Kępy trawy, mchu, ziemi i liści na ziemi (bez zderzeń): gęściej w lesie, rzadziej na polanie,
// nie w chacie, na podwórku ani przy ognisku.
// Droga do chaty (Patryk, 25 XI 13:12: „żeby jakaś droga prowadziła do tej chatki”): z lasu na południowym zachodzie,
// między totemem z czaszką a totemami na południu, łukiem obok ogniska pod samą furtkę. Punkty to oś drogi, gęsto co ~12 jednostek.
export const DROGA_SZER = 74;
// v264 (Ati 19:03 i 19:09: strumyk.png pod mostek): strumyk od skał na wschód od miasta w poprzek drogi z bramy SE do grobowca,
// do starorzecza przy łodzi. Droga przechodzi przez niego prostym odcinkiem po osi mostka (MOSTEK_SRODEK, kierunek 0,91 : 0,41).
// Tylko rysunek: chodzi się wszędzie (woda Kurhanu nie spowalnia, to nie bagno).
const MOSTEK_SRODEK = M.mostek ? kopia(M.mostek) : null;   // E0.3h: w rozdzialy/kurhan.js
// Etap 1 (Patryk, 7 XII 06:16: „ścieżka ma wchodzić i wychodzić dokładnie na osi środka mostu”): oś kładki z obrazka mostek.webp, w połowie
// między podstawami barierek (przednia (25,145)→(240,295), tylna (150,85)→(370,215)): środek 33 j. wyżej niż w połowie linii barierek (zmierzone na zrzucie z bohaterem na obu końcach kładki), kierunek 0,842 : 0,54. Pięć punktów na tej
// prostej (−250, −140, 0, 140, 250 j.), żeby krzywa drogi biegła po moście prosto, a nie pod barierką i pod rogiem.
const OS_MOSTKU = M.osMostku ? M.osMostku.t.map(t => ({ x: Math.round(M.osMostku.x + t * M.osMostku.kier[0]), y: Math.round(M.osMostku.y + t * M.osMostku.kier[1]) })) : [];   // 7 XII 12:42: przez środki obu końców pomostu (E0.3h: liczby w rozdzialy/kurhan.js)
export function gladka(P) {                                                         // Catmull-Rom przez punkty, gęsto co ~12 jednostek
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
  const P = M.droga.flatMap(p => p === 'osMostku' ? OS_MOSTKU : [zMapy(p)]);   // E0.3d–f: drogi w plikach rozdziałów
  void furtka;
  return gladka(P);
})();
// Rysunek drogi na bagnie sięga dalej niż grobla: aż pod ognisko, a ostatnie DROGA_ZANIK jednostek koleiny i brzegi gasną w ubitej ziemi
// (Patryk, 28 XI 11:33, zrzut: „tu droga musi się kończyć inaczej”: urywała się prostą krawędzią w pół drogi do ogniska).
export const DROGA_ZANIK = M.drogaZanik ?? 0;
// v281 (plan 1.1, nagranie „cała gra 1”): rano na bagnie wyjście jest na dolnym końcu grobli; tam prowadzi strzałka i złote błyski.
export const KONIEC_GROBLI = M.koniecGrobli ? kopia(M.koniecGrobli) : null;
export const DROGA_RYS = M.drogaDoOgniska ? (() => {   // E0.3l: Bagno, droga dochodzi do ogniska (rozdzialy/bagno.js)
  const a = DROGA[DROGA.length - 1], k = zMapy({ przy: 'ognisko', ...M.drogaDoOgniska }), n = Math.ceil(Math.hypot(k.x - a.x, k.y - a.y) / 12);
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
export const SCIEZKI = (M.sciezkiDo || []).map(n => {   // E0.3h: lista w rozdzialy/kurhan.js;   // v253: do drzwi (DRZWI), od najbliższego punktu drogi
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
}).filter(Boolean);
// v253 (Ati, 3 XII 16:42: „stare, zarośnięte ścieżki do miejsc”): od drogi do kopalni, strażnicy, grobowca, cmentarza, łodzi i wisielca,
// rysowane kaflem sciezka-lesna (rysowanie.js), każda w swoim odcieniu. przez: punkty po drodze (omijają mury i kopiec).
// Od najbliższego punktu drogi, z lekkim falowaniem. Tylko rysunek (chodzi się wszędzie); drzewa z nich zdejmujemy niżej.
export const TROPY = (M.tropy ? kopia(M.tropy) : []).map(t => {   // E0.3h: tropy w rozdzialy/kurhan.js
  const [dp, dp1] = Array.isArray(t.od) ? t.od.map(([x, y]) => ({ x, y })) : t.od === 'bramaNW' && BRAMA_NW ? [BRAMA_NW, { x: BRAMA_NW.x - 0.865 * 90, y: BRAMA_NW.y - 0.502 * 90 }] : odnoga(t.przez[0] || t.cel);   // A2: trakt na Wisielca wychodzi z bramy NW
  let z = (t.cel.x * 7 + t.cel.y) % 2147483646 + 1; const l = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
  const P = [dp1, ...t.przez, t.cel], G = [dp, dp1];
  for (let i = 1; i < P.length; i++) {                                              // co ~260 jednostek punkt odchylony w bok
    const A = P[i - 1], B = P[i], d = Math.hypot(B.x - A.x, B.y - A.y), n = Math.max(1, Math.round(d / 260)), nx = -(B.y - A.y) / d, ny = (B.x - A.x) / d;
    for (let k = 1; k < n; k++) { const o = (l() - 0.5) * 70; G.push({ x: A.x + (B.x - A.x) * k / n + nx * o, y: A.y + (B.y - A.y) * k / n + ny * o }); }
    G.push(B);
  }
  return { ...t, pkt: gladka(G) };
});
export const STRUMYK = M.strumyk ? gladka(M.strumyk.map(zMapy)) : [];   // E0.3h: w rozdzialy/kurhan.js (v264b: koniec w stawie, staw go przykrywa)
export const STRUMYK_SZER = 150;
function polWody(L, Q) { const d = [0]; for (let i = 1; i < L.length; i++) d.push(d[i - 1] + Math.hypot(L[i].x - L[i - 1].x, L[i].y - L[i - 1].y)); L.forEach((p, i) => { const t = d[i] / d[d.length - 1], j = Math.max(1, Q.findIndex(q => q[0] >= t)), [a, x] = Q[j - 1], [b, y] = Q[j]; p.p = x + (y - x) * (t - a) / (b - a); }); }
if (M.strumykPol) polWody(STRUMYK, M.strumykPol);   // v563: pół szerokości wody
export const ODNOGI = (M.strumykOdnogi || []).map(o => { const L = gladka(o.pkt.map(([x, y]) => ({ x, y }))); if (o.pol) polWody(L, o.pol); else L.forEach(q => { q.p = o.p; }); return Object.assign(L, { start: o.start, koniec: o.koniec, brzegi: o.brzegi, lista: o.lista, zasiew: o.zasiew && (Z => { polWody(Z, o.zasiew.pol); return Z; })(gladka(o.zasiew.pkt.map(([x, y]) => ({ x, y })))) }); });   // v565: młynówka; v582: potok spod Strażnicy (pol: zmienna szerokość, start i koniec: długość zaniku, brzegi: głazy i trzciny)
const WODA_WZ = WZORCE.find(w => w.woda && w.poklad), WODA_WIEL = WZORCE.flatMap(w => (w.woda || []).map(q => q.map(([x, y]) => ({ x, y })))), POKLAD = WODA_WZ ? WODA_WZ.poklad.map(([x, y]) => ({ x, y })) : null;
// v299 (Sal: „staw z ujściem poza mapę, wtedy łódź ma sens”): ze stawu wypływa rzeczka na południe, za krawędź mapy
export const UJSCIE = false && KURHAN ? gladka([{ x: 2750, y: 4060 }, { x: 2735, y: 4200 }, { x: 2700, y: 4380 }, { x: 2770, y: 4560 }, { x: 2720, y: 4720 }, { x: 2750, y: 4900 }]) : [];
// v563: strumień ma zmienną szerokość, a przy mostku kształt z wzorca: 46 (próg brodzenia w walka.js) wypada zawsze na brzegu wody; na deskach mostka się nie brodzi
export const odStrumyka = (x, y) => { if (TAFLA && TAFLA.deska(x, y) > -20) return 200; if (POKLAD) { if (Math.abs(x - MOSTEK_SRODEK.x) < 420 && Math.abs(y - MOSTEK_SRODEK.y) < 300 && wWielokacie(x, y, POKLAD)) return 200; if (WODA_WIEL.some(q => wWielokacie(x, y, q))) return 0; if (wWielokacie(x, y, WODA_WZ.wielObszar)) return 60; }
  let m = Infinity; for (const p of STRUMYK) m = Math.min(m, Math.hypot(p.x - x, p.y - y) - (p.p ? p.p - 46 : 0)); for (const p of UJSCIE) m = Math.min(m, Math.hypot(p.x - x, p.y - y)); for (const L of ODNOGI) for (const p of L.zasiew || L) m = Math.min(m, Math.hypot(p.x - x, p.y - y) - p.p + 46); return m; };   // v908: zasiew: dawna linia potoku, żeby las i drobiazgi reszty mapy zostały dokładnie na swoich miejscach
// v896 (Sal, zrzut 21:19: krąg wody pod nogami na trawie): gdzie naprawdę widać wodę. Rysunek strumienia (woda.js) jest skrócony w pionie (0.62), a odStrumyka mierzy równo w obie strony,
// więc przy nurcie płynącym w poziomie brodziło się jeszcze 40 j. za brzegiem. odStrumyka zostaje dla lasu i detali (ziarno), do brodzenia służy wWodzie.
const SKROT_WODY = 0.62, BRZEG_WODY = 0.74, BROD_WIEL = WZORCE.flatMap(w => (w.brod || w.woda || []).map(q => q.map(([x, y]) => ({ x, y }))));   // brod: brzeg wody na obrazie, obrysowany po ekranie
const BROD_OD_BRZEGU = 26, NURT_WIEL = WZORCE.filter(w => w.id === 'mostek').flatMap(w => w.brod || w.woda || []).map(q => ({ w: q.map(([x, y]) => ({ x, y })), x0: Math.min(...q.map(a => a[0])), x1: Math.max(...q.map(a => a[0])), y0: Math.min(...q.map(a => a[1])), y1: Math.max(...q.map(a => a[1])) }));   // v898
export function wWodzie(x, y) {
  if (TAFLA && TAFLA.deska(x, y) > -20) return false;
  if (POKLAD) { if (Math.abs(x - MOSTEK_SRODEK.x) < 420 && Math.abs(y - MOSTEK_SRODEK.y) < 300 && wWielokacie(x, y, POKLAD)) return false; if (BROD_WIEL.some(q => wWielokacie(x, y, q))) return true; if (wWielokacie(x, y, WODA_WZ.wielObszar)) return false; }
  const w = (L, pol) => L.some(p => { const r = (p.p || pol) * BRZEG_WODY, a = p.x - x; if (a > r || a < -r) return false; const b = (p.y - y) / SKROT_WODY; return a * a + b * b < r * r; });
  return w(STRUMYK, 46) || w(UJSCIE, 46) || ODNOGI.some(L => w(L, 46));
}
const nadPotokiem = d => ODNOGI.some(L => L.brzegi && (L.zasiew || L).some(p => Math.hypot(p.x - d.x, p.y - d.y) < p.p + 47));
export const MOSTEK = MOSTEK_SRODEK;
// v264 (Ati 19:03, naklejki 256×256): kamienne progi pod drzwiami (prog-lewy pod ścianę od strony SW, prog-prawy od SE, jak widać na ekranie)
// i placki błota na rozwidleniach tropów i ścieżek od drogi. Drzwi z DRZWI (te same co ścieżki), próg wysunięty przed podmurówkę.
export const PROGI = (M.progi || []).map(n => {   // E0.3h: lista domów w rozdzialy/kurhan.js
  const b = BUDOWLE.find(o => o.rys === n), d = DRZWI[n]; if (!b || !d) return null;
  const w = swiatPodstawy(b)[0], c = { x: w.reduce((s, p) => s + p.x, 0) / w.length, y: w.reduce((s, p) => s + p.y, 0) / w.length };
  const [e, t] = d, A = w[e], B = w[(e + 1) % w.length], m = { x: A.x + (B.x - A.x) * t, y: A.y + (B.y - A.y) * t };
  const wu = ((B.x - A.x) / 1500 - (B.y - A.y) / 870) / 2, wv = ((B.x - A.x) / 1500 + (B.y - A.y) / 870) / 2;
  let nx = 1500 * (wu - wv), ny = 870 * (wu + wv); const dl = Math.hypot(nx, ny) || 1; nx /= dl; ny /= dl;
  if (nx * (m.x - c.x) + ny * (m.y - c.y) < 0) { nx = -nx; ny = -ny; }
  return { x: m.x + nx * 22, y: m.y + ny * 22, prawy: nx > 0, n };   // v523: nazwa domu (próg Atiego pod chatą)
}).filter(Boolean);
export const BLOTA = [...TROPY.map(t => t.pkt), ...SCIEZKI].map(P => { const a = P[0], b = P[Math.min(P.length - 1, 6)]; return { x: a.x + (b.x - a.x) * 0.5, y: a.y + (b.y - a.y) * 0.5 }; });   // E0.3l: tropy i ścieżki ma tylko Kurhan
export const DROGA_POLNOC = M.bezDrogiPolnoc ? [] : DROGA.slice(DROGA.findIndex(p => p.y < (CHATA.wz ? 1020 : CHATA.podstawa) + 120));
export const DROGA_POLNOC_V0 = 0;
const odPunktow = (L, x, y, m) => { for (let i = 0; i < L.length; i++) { const p = L[i], a = p.x - x, b = p.y - y, q = a * a + b * b; if (q < m) m = q; } return m; };   // v893: kwadraty zamiast pierwiastka na każdym punkcie drogi, wynik ten sam
export function odDrogi(x, y) { return Math.sqrt(odPunktow(DROGA_POLNOC, x, y, odPunktow(DROGA, x, y, Infinity))); }
export function odDrogiPolnoc(x, y) { let m = Infinity; for (const p of DROGA_POLNOC) m = Math.min(m, Math.hypot(p.x - x, p.y - y)); return m; }
// Na drodze nie rosną drzewa (las był posadzony wcześniej, więc zdejmujemy te, które na nią wpadły).
for (let i = DRZEWA.length - 1; i >= 0; i--) if (odDrogi(DRZEWA[i].x, DRZEWA[i].y) < DROGA_SZER * LAS_M.odDrogi) DRZEWA.splice(i, 1);   // v225: Kurhan, szerokie korzenie i pochylone pnie nie wchodzą na drogę
for (let i = DRZEWA.length - 1; i >= 0; i--) if (TROPY.some(t => t.pkt.some(p => Math.hypot(p.x - DRZEWA[i].x, p.y - DRZEWA[i].y) < t.szer * 1.6))) DRZEWA.splice(i, 1);   // v253: tropy wolne od drzew
for (let i = DRZEWA.length - 1; i >= 0; i--) if (odStrumyka(DRZEWA[i].x, DRZEWA[i].y) < STRUMYK_SZER * (M.strumykPol ? 0.62 : 1.3) && !nadPotokiem(DRZEWA[i])) DRZEWA.splice(i, 1);   // v563: wierzby i olchy stoją przy samej wodzie
DRZEWA.forEach((d, i) => { if (d.nr == null) d.nr = i; });   // v482b: numer z posadzenia — gatunek nowych drzew Bagna (rysowanie: nr % 3) nie przeskakuje po zdjęciu drzew
for (let i = DRZEWA.length - 1; i >= 0; i--) if (nadPotokiem(DRZEWA[i])) DRZEWA.splice(i, 1);   // v582: dopiero po numerach, żeby reszta lasu się nie zmieniła
if (LAS_M?.budowleLosowania) { const nowe = BUDOWLE.filter(b => !b.plaskie && !BUD_LOS.some(o => Math.hypot(o.x - b.x, o.y - b.y) < 2));   // v548: drzewa w miejscu przestawionych budowli znikają, reszta lasu stoi
  for (let i = DRZEWA.length - 1; i >= 0; i--) if (nowe.some(o => Math.hypot(DRZEWA[i].x - o.x, (DRZEWA[i].y - o.y) * 1.3) < o.szer * 0.7 + LAS_M.budowle)) DRZEWA.splice(i, 1); }
for (let i = DRZEWA.length - 1; i >= 0; i--) if (LAS_M.zdejmij.some(p => wPolu(DRZEWA[i].x, DRZEWA[i].y, p))) DRZEWA.splice(i, 1);   // v350: nic nie rośnie z dachu grobowca   // v264: strumyk wolny od drzew
if (TAFLA) for (let i = DRZEWA.length - 1; i >= 0; i--) if (odJeziora(DRZEWA[i].x, DRZEWA[i].y) > -44) DRZEWA.splice(i, 1);   // v564: drzewa stoją za mokrym brzegiem
if (WZORCE.length) for (let i = DRZEWA.length - 1; i >= 0; i--) if (wWzorcu(DRZEWA[i].x, DRZEWA[i].y, 80)) DRZEWA.splice(i, 1);   // v552: we wzorcach są własne drzewa
DROGA_GOTOWA = true;
// v235: detale ziemi Kurhanu (krzaki-kurhan od Atiego, 8 rodzajów): sucha trawa, ciernie, krzak, kamienie z mchem, płyta, czaszka, trzciny, korzeń.
// Rozsiane po pustkowiu, nie na drodze, w obozach, w mieście ani na kopcu. Kamienie z mchem są niskie: zatrzymują, przewrót je przeskakuje.
export const DETALE = M.detale ? (() => {   // E0.3h: rodzaje, liczba i ziarno w rozdzialy/kurhan.js
  const T = M.detale.rodzaje;
  const pula = T.flatMap(t => Array(t[3]).fill(t)), wyn = [];
  let z = M.detale.ziarno; const l = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
  for (let i = 0; i < 6000 && wyn.length < M.detale.ile; i++) {
    const x = 80 + l() * (SZER - 160), y = 120 + l() * (WYS - 180), t = pula[(l() * pula.length) | 0], lu = l() < 0.5;
    if (odDrogi(x, y) < DROGA_SZER * 1.6 || wMiescie(x, y, 60) || odStrumyka(x, y) < STRUMYK_SZER * 0.75) continue;
    if (OBOZY.some(o => Math.hypot(x - o.x, (y - o.y) * 1.3) < 470) || ZAKATKI.some(o => Math.hypot(x - o.x, (y - o.y) * 1.3) < o.r)) continue;
    if (Math.abs(x - KOPIEC.x) < 900 && y < 1500) continue;
    if (wGrobowcuA3(x, y, 40)) continue;   // A3: dziedziniec Grobowca czysty
    if (BUDOWLE.some(o => Math.abs(x - o.x) < o.szer * 0.7 && y < o.y + 60 && y > o.y - o.szer * o.h)) continue;
    if (wyn.some(d => Math.hypot(d.x - x, d.y - y) < 110)) continue;
    wyn.push({ rys: t[0], x, y, szer: t[1] * (0.85 + l() * 0.3), stoi: !!t[2], lustro: lu, niski: t[0] === 'k-kamienie' });
  }
  return wyn;
})() : [];
// v350: trzciny po brzegach ujścia jeziora (Kurhan) i pal cumowniczy (rysowanie.js, PAL_CUMOWNICZY)
export const PAL_CUMOWNICZY = M.palCumowniczy ? kopia(M.palCumowniczy) : null;
for (const [x, y, sz, lu] of M.trzcinyUjscia || [])   // E0.3h: w rozdzialy/kurhan.js
  DETALE.push({ rys: 'k-trzciny', x, y, szer: sz, stoi: true, lustro: !!lu, niski: false });
if (LAS_M?.glebia) for (let i = DRZEWA.length - 1; i >= 0; i--) if (glebia(DRZEWA[i].x, DRZEWA[i].y) > LAS_M.glebia) DRZEWA.splice(i, 1);   // Etap 1: żadnych drzew na wodzie
if (LAS_M?.kladki) for (let i = DRZEWA.length - 1; i >= 0; i--) { const d = DRZEWA[i]; if (KLADKI.some(k => odOdcinka(d.x, d.y, k.a, k.b) < LAS_M.kladki)) DRZEWA.splice(i, 1); }
for (const z of LAS_M?.przestaw || []) { const d = DRZEWA.find(q => q.nr === z.nr); if (d) { for (const q of PNIE_TYL) if (Math.abs(q.x - d.x) < 0.01 && Math.abs(q.y - d.y) < d.h * 0.45) { q.x += z.x - d.x; q.y += z.y - d.y; } d.x = z.x; d.y = z.y; if (z.h) d.h = z.h; } }   // v547 (Sal, raport F8): ręcznie przestawione drzewa
if (LAS_M?.budowleLosowania) for (let i = PNIE_TYL.length - 1; i >= 0; i--) { const q = PNIE_TYL[i]; if (!DRZEWA.some(d => Math.abs(d.x - q.x) < 0.01 && Math.abs(d.y - q.y) < d.h * 0.45)) PNIE_TYL.splice(i, 1); }   // v548: po zdjętym drzewie nie zostaje niewidzialny pień
for (const [x, y, brzeg] of LAS_M?.poFiltrach || []) DRZEWA.push({ x, y, brzeg: !!brzeg, h: 255, wariant: 1, rys: 'kd_0', promien: LAS_M.nasada ? 17 : 26, nr: DRZEWA.length, nowaNasada: true });   // v492 + M1b: rys 'kd_0' żeby mikser drzew Kurhanu podmienił na prawdziwe drzewo z Bagna!
// v663 (Sal, Bagno: „żeby można było okrążyć to drzewo”): dookoła pnia zostaje tyle ziemi, żeby bohater przeszedł. Drzewo tuż przy wodzie odsuwa się od niej w głąb wyspy (najwyżej 60 j.).
if (LAS_M?.obejscie) for (const d of DRZEWA) if (!d.niski && !d.brzeg) {
  const R = LAS_M.obejscie, P0 = M.progBohatera ?? 1, x0 = d.x, y0 = d.y, mokre = (x, y) => { let gx = 0, gy = 0, n = 0; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); if (glebia(x + c * R, y + s * R) > P0 - 0.02) { gx -= c; gy -= s; n++; } } return { gx, gy, n }; };
  let q = mokre(d.x, d.y), naj = { n: q.n, x: x0, y: y0 }; const inne = (x, y) => DRZEWA.every(e => e === d || e.niski || Math.hypot(e.x - x, e.y - y) > 92) && LATARNIE.every(l => Math.hypot(l.x - x, l.y - y) > 60) && KLADKI.every(k => odOdcinka(x, y, k.a, k.b) > 62);
  for (let i = 0; i < 12 && q.n; i++) { const g = Math.hypot(q.gx, q.gy); if (g < 0.01) break; const x = d.x + q.gx / g * 5, y = d.y + q.gy / g * 5; if (!inne(x, y)) break; d.x = x; d.y = y; q = mokre(x, y); if (q.n < naj.n) naj = { n: q.n, x, y }; }
  d.x = naj.x; d.y = naj.y; d.bylo = [x0, y0, naj.n];
}
// v553 (Sal: „wybierz z naszych grafik jakie drzewa najlepiej dobrać do Kurhanu”): gatunek zależy od miejsca, jak na wzorach (woda, kopalnia, kopiec, miasto, bór),
// dwa takie same nie stoją obok siebie, w głębi boru drzewa są większe niż przy drodze. d.las = { n, sk, flip } rysuje rysowanie.js;
// kolizja idzie za grubością narysowanego pnia (koło u nasady i drugie za pniem). Dane: rozdzialy/kurhan.js, las.gatunki.
export const LAS_WYS = 1.12;
if (LAS_M?.gatunki) {
  const G = LAS_M.gatunki, hx = (i, s = 0) => { let h = ((i + 1) * 2654435761 + s * 40503) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return ((h >>> 0) % 10000) / 10000; };
  const od = (d, z) => Math.hypot(d.x - z.x, d.y - z.y), JZ = ZAKATKI.filter(z => z.id === 'jezioro'), KP = ZAKATKI.filter(z => z.id === 'kopalnia');
  const wStrefie = { woda: (d, r) => (TAFLA ? odJeziora(d.x, d.y) > -r * 1.2 : JZ.some(z => od(d, z) < z.r + r)) || STRUMYK.some(q => od(d, q) < r), kopalnia: (d, r) => KP.some(z => od(d, z) < r),
    kopiec: (d, r) => !!KOPIEC && od(d, KOPIEC) < r, miasto: (d, r) => wMiescie(d.x, d.y, r), wisielec: (d, r) => ZAKATKI.some(z => z.id === 'wisielec' && od(d, z) < r), bor: () => true };
  const stoja = [];
  for (const d of DRZEWA.filter(d => !d.niski && /^(kd_|martwe_|zlamane)/.test(d.rys)).sort((a, b) => a.nr - b.nr)) {
    const n = d.nr, W = G.strefy.find(([id, r]) => wStrefie[id](d, r))[2];
    let best = d.rys === 'kd_2' ? 'las-kikut' : null, bw = Infinity;
    if (!best) Object.keys(W).forEach((r, k) => {
      let w = -Math.log(0.02 + hx(n, 21 + k * 5) * 0.98) / W[r] * 30;   // losowanie z wagą, stałe z numeru drzewa
      for (const o of stoja) if (o.las.n === r) { const dd = Math.hypot(o.x - d.x, (o.y - d.y) * 1.3); if (dd < 380) w += (380 - dd) / 380 * 0.9; }
      if (w < bw) { bw = w; best = r; }
    });
    const glab = Math.max(0, Math.min(1, (odDrogi(d.x, d.y) - 170) / 420)), l = hx(n, 3);
    d.las = { n: best, sk: best === 'las-kikut' ? 0.9 + l * 0.25 : 0.92 + l * l * 0.26 + glab * 0.2, flip: hx(n, 4) < 0.5 ? -1 : 1 };
    if (best === 'las-kikut' && G.zamiastKikuta) { d.las.n = best = G.zamiastKikuta; d.las.sk = 0.92 + l * l * 0.26 + glab * 0.2; d.h = Math.max(d.h, 300); }   // v875 (Sal: „te wywal, patrz jaki kontur czarny”): kikuty zastąpione malowanym drzewem w tych samych miejscach
    d.hW = d.h * LAS_WYS * d.las.sk; d.promien = Math.round(Math.max(18, Math.min(42, d.hW * G.pien[best] * 0.88)));
    stoja.push(d);
  }
  PNIE_TYL.length = 0;
  for (const d of stoja) { PNIE_TYL.push({ x: d.x, y: d.y - d.promien * 1.6, promien: d.promien, pien: d }); if (d.las.n === 'las-kikut') PNIE_TYL.push({ x: d.x, y: d.y - d.hW * 0.4, promien: Math.round(d.hW * 0.15), pien: d }); }
}


// Rzeczy przy drodze z arkusza obozu Przemka (rekwizyty-oboz.jpg): stos drewna, beczki
// i pochodnia przy furtce. Stawiane względem drogi: f to miejsce na drodze (0 skraj lasu, 1 furtka),
// bok to strona (-1 lewa, 1 prawa, patrząc ku chacie), od to odległość od środka drogi. szer: szerokość w świecie,
// promien: zderzenie (0 = przechodzi się przez nie).
// Handlarz stoi przy drodze, po lewej idąc ku chacie, kawałek przed ogniskiem.
// Na bagnie (Patryk, 28 XI 11:43: „handlarz w innym miejscu musi stać”: stał w zwalonej kłodzie) przy końcu grobli, po lewej, na czystej ziemi.
const liczHandlarza = () => {
  // v197: przy drodze tam, gdzie mija placyk z ogniskiem, po stronie placyku
  let i = 0; for (let k = 1; k < DROGA.length - 1; k++) if (Math.hypot(DROGA[k].x - OGNISKO.x - 120, DROGA[k].y - OGNISKO.y - 170) < Math.hypot(DROGA[i].x - OGNISKO.x - 120, DROGA[i].y - OGNISKO.y - 170)) i = k;
  if (M.handlarzPrzyObozie) {   // E0.3k: Kurhan (rozdzialy/kurhan.js). v252 (Patryk, 3 XII: „handlarz pojawia się na wędrowcu”): przy drodze, ale z dala od miejsca wędrowca przy ogniu (WEDROWIEC.siedzi)
    const s = { x: OGNISKO.x - 78, y: OGNISKO.y - 12 }; let naj = null, nw = -1e9;
    const zajete = c => {   // v517 (spec. Atiego K1.2: Starzec stawał w pniu z siekierą): z dala od pnia i rzeczy obozu, rzeczy przy drodze i drzew
      if ((M.obozKola || []).some(k => k.przy === 'ognisko' && Math.hypot(c.x - OGNISKO.x - (k.dx || 0), c.y - OGNISKO.y - (k.dy || 0)) < 85)) return true;
      try { if (RZECZY.some(r => Math.hypot(r.x - c.x, r.y - c.y) < 75) || DRZEWA.some(d => Math.hypot(d.x - c.x, d.y - c.y) < (d.promien || 20) + 55)) return true; } catch (e) { /* przy wczytywaniu modułu jeszcze ich nie ma; liczymy drugi raz na końcu pliku */ }
      return false;
    };
    for (let k = 0; k < DROGA.length - 1; k++) for (const st of [1, -1]) {
      const p = DROGA[k], q = DROGA[k + 1], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1;
      const c = { x: p.x + st * dy / d * 80, y: p.y - st * dx / d * 80 }, dO = Math.hypot(c.x - OGNISKO.x, c.y - OGNISKO.y);
      if (dO < 170 || dO > 320 || zajete(c)) continue;
      const w = Math.min(Math.hypot(c.x - s.x, c.y - s.y), 220) - Math.abs(dO - 230) * 0.6;
      if (w > nw) { nw = w; naj = c; }
    }
    if (!naj) for (let k = 0; k < 18; k++) {   // obóz z dala od drogi (grobowiec): na okręgu wokół ogniska, jak najdalej od wędrowca, na wolnym miejscu
      const a = k / 18 * Math.PI * 2, c = { x: OGNISKO.x + Math.cos(a) * 230, y: OGNISKO.y + Math.sin(a) * 230 * 0.75 }, c0 = { ...c }; try { zderzenia(c, 20); } catch (e) { /* przy wczytywaniu modułu siatki zderzeń jeszcze nie ma; poprawka na końcu pliku */ }
      if (zajete(c)) continue;
      const w = Math.min(Math.hypot(c.x - s.x, c.y - s.y), 260) - Math.hypot(c.x - c0.x, c.y - c0.y) * 3;
      if (w > nw) { nw = w; naj = c; }
    }
    if (naj) { try { zderzenia(naj, 26); } catch (e) { /* siatki jeszcze nie ma */ } return naj; }   // v517: wypchnięty z kolizji
  }
  const p = DROGA[i], q = DROGA[i + 1], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1;
  const a = { x: p.x + dy / d * 80, y: p.y - dx / d * 80 }, b = { x: p.x - dy / d * 80, y: p.y + dx / d * 80 };
  return Math.hypot(a.x - OGNISKO.x, a.y - OGNISKO.y) < Math.hypot(b.x - OGNISKO.x, b.y - OGNISKO.y) ? a : b;
};
export const MIEJSCE_HANDLARZA = M.handlarz ? kopia(M.handlarz) : liczHandlarza();
// Na bagnie (28 XI 02:50): miejsca „stos” i „wóz” były tylko napisem, bez rysunku i bez zderzeń. Stos to rysunek drewna;
// wozu nie ma w żadnym arkuszu, więc do czasu obrazu stoi beczka z tym samym herbem (docs/bagno.md, lista obrazów).
export const RZECZY = M.rzeczy.map(zMapy).map(r => {   // E0.3d–f: rzeczy w plikach rozdziałów
  if (r.x != null) return r;
  const i = Math.min(DROGA.length - 2, Math.round(r.f * (DROGA.length - 1))), p = DROGA[i], q = DROGA[i + 1];
  const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1;
  return { ...r, x: p.x - dy / d * r.od * r.bok, y: p.y + dx / d * r.od * r.bok };
});

export const OZDOBY = [];
// E0.3j: ustawienia ozdób w plikach rozdziałów (mapa.ozdoby; Krypta bez ozdób). Tu zostaje losowanie, z tym samym ziarnem (los2) i w tej samej kolejności.
const OZ = M.ozdoby || null;
(function rozsyp() {
  if (!OZ) return;
  const { polana: POLANA, las: LASU } = OZ;
  const PLASKIE = /^(ziemia|mech|bloto|liscie)/;
  const chata = { x0: CHATA.x + 10, x1: CHATA.x + 951 * CHATA.skala, y0: CHATA.y + 330 * CHATA.skala, y1: CHATA.podstawa + 70 };
  for (let i = 0; i < OZ.prob && OZDOBY.length < OZ.ile; i++) {
    const x = 30 + los2() * (SZER - 60), y = 70 + los2() * (WYS - 100);
    let naPolanie;   // na otwartym środku (Polana, Bagno) albo w obozie (Kurhan)
    if (OZ.srodekObozy) naPolanie = OBOZY.some(o => Math.hypot(x - o.x, (y - o.y) * 1.3) < OZ.srodekObozy);
    else { const S = OZ.srodek, nx = (x - S.x) / S.rx, ny = (y - S.y) / S.ry; naPolanie = nx * nx + ny * ny < S.q; }
    if (OZ.kopiec && Math.abs(x - KOPIEC.x) < OZ.kopiec[0] && y < OZ.kopiec[1]) continue;
    if (OZ.zakatki && ZAKATKI.some(o => Math.hypot(x - o.x, (y - o.y) * 1.3) < o.r * OZ.zakatki)) continue;
    if (OZ.ulice && naUlicy(x, y, OZ.ulice)) continue;                                   // v239: na ulicach i placach nic nie rośnie
    if (OZ.miasto && wMiescie(x, y, OZ.miasto[0]) && los2() < OZ.miasto[1]) continue;   // v233: w mieście rzadziej; v253: podwórka między ulicami zarośnięte (Ati: chwasty i gruz)
    if (OZ.budowle && BUDOWLE.some(o => Math.abs(x - o.x) < o.szer * OZ.budowle[0] && y < o.y + OZ.budowle[1] && y > o.y - o.szer * o.h)) continue;   // v227: krzaki nie wchodzą na budowle
    if (OZ.kamien && Math.hypot((x - KAMIEN_RYT.x) / OZ.kamien.rx, (y - KAMIEN_RYT.y - OZ.kamien.dy) / OZ.kamien.ry) < 1) continue;   // v230: ani na płytę kamienia ze znakiem
    if (naPolanie && los2() < OZ.pustySrodek) continue;                                  // audyt_v348 (01_Polana #1): środek polany czysty, kępki zgrupowane przy pniach, ścieżce i płocie
    if (x > chata.x0 - 40 && x < chata.x1 + 30 && y > chata.y0 && y < chata.y1) continue;
    if (Math.hypot(x - OGNISKO.x, (y - OGNISKO.y) * 1.4) < 120) continue;
    if (wGrobowcuA3(x, y)) continue;                                                     // A3: na płytach dziedzińca Grobowca nic nie rośnie
    if (odDrogi(x, y) < DROGA_SZER * 0.9) continue;                                      // na drodze nic nie rośnie
    if (RZECZY.some(r => Math.hypot(r.x - x, r.y - y) < r.szer * 0.6)) continue;
    if (OZ.glebia && glebia(x, y) > OZ.glebia) continue;                                 // w wodzie nic nie leży
    if (OZ.chataWiedzmy) { const [m, g, d] = OZ.chataWiedzmy, B = CHATA_WIEDZMY.bryla; if (x > B.x0 - m && x < B.x1 + m && y > B.y0 - g && y < B.y1 + d) continue; }
    const lista = naPolanie ? POLANA : LASU, rys = lista[(los2() * lista.length) | 0];
    const odst = PLASKIE.test(rys) ? 110 : 60;
    if (OZDOBY.some(o => Math.hypot(o.x - x, o.y - y) < Math.max(odst, o.odst))) continue;
    if (/^krzak/.test(rys) && DRZEWA.some(d => Math.hypot(d.x - x, d.y - y) < 40)) continue;
    OZDOBY.push({ x, y, rys, odst, lustro: los2() < 0.5, skala: 0.8 + los2() * 0.45, plaskie: PLASKIE.test(rys), stoi: /^krzak/.test(rys) });
    { const o = OZDOBY[OZDOBY.length - 1]; if (/^trawa/.test(rys) && (o.skala >= 1 || /^trawa_w/.test(rys))) { o.stoi = true; o.kepa = true; } }   // Polana P3: wysokie kępy (trawa_w) zawsze stoją   // paczka wdrożeniowa: większe kępy w Y-sortingu, bez kolizji, zasłaniają buty
  }
})();

// v228 (Patryk: „to dalej ma wrażenie latania, musi być wrośnięte w ziemię”): pod każdym martwym drzewem (Kurhan) plama ziemi i mchu
// na splocie korzeni, a przed korzeniami 2–4 kępy suchej trawy, które je przykrywają (sortują się przed pniem).
if (OZ?.korzenie) for (const d of DRZEWA) {
  if (!/^kd_/.test(d.rys)) continue;
  const r = d.h * 0.17, T = OZ.korzenie;
  OZDOBY.push({ x: d.x + (los2() - 0.5) * 10, y: d.y - 4, rys: los2() < 0.5 ? 'ziemia_d' : 'mech_d', odst: 0, lustro: los2() < 0.5, skala: d.h / 150, plaskie: true, stoi: false , podKd: true });   // v523: znacznik dla rysowania (przygaszona, ciemna plama, bez jasnej łaty)
  OZDOBY.push({ x: d.x + (los2() - 0.5) * 30, y: d.y - 8, rys: los2() < 0.5 ? 'mech_a' : 'mech_c', odst: 0, lustro: los2() < 0.5, skala: d.h / 210, plaskie: true, stoi: false , podKd: true });
  const n = 2 + ((los2() * 3) | 0);
  for (let k = 0; k < n; k++) {
    const a = (k / n - 0.5) * 2.4 + (los2() - 0.5) * 0.5;
    OZDOBY.push({ x: d.x + Math.sin(a) * r, y: d.y + 3 + Math.cos(a) * r * 0.25, rys: T[(los2() * T.length) | 0], odst: 0, lustro: los2() < 0.5, skala: 0.55 + los2() * 0.3, plaskie: false, stoi: true, kepa: true });
  }
}

// audyt_v348 (01_Polana #1): naturalne kępki zgrupowane przy pniach drzew (zamiast losowych stempli na środku)
if (OZ?.przyPniach) {
  const TR_P = OZ.przyPniach.trawy;
  for (const d of DRZEWA) {
    const n = 2 + ((los2() * 2) | 0);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + (los2() - 0.5) * 0.9, r = 18 + los2() * 24;
      const x = d.x + Math.cos(a) * r, y = d.y + 4 + Math.sin(a) * r * 0.45;
      if (odDrogi(x, y) < DROGA_SZER * OZ.przyPniach.odDrogi) continue;
      OZDOBY.push({ x, y, rys: TR_P[(los2() * TR_P.length) | 0], odst: 0, lustro: los2() < 0.5, skala: 0.65 + los2() * 0.35, plaskie: false, stoi: true, kepa: true });
    }
  }
}

// v504 (Sal: pniak i drewno na Bagnie „źle wtopione”): pod pniem w obozie i pod stosem drewna plama błota i mchu,
// a przed nimi 3 niskie kępy, które przykrywają dolną krawędź (jak korzenie drzew w v493).
if (OZ?.przyObozie) {
  const T = OZ.przyObozie, pien = (M.obozKola || []).find(k => k.niski), rzeczy = [];
  if (pien) rzeczy.push({ x: OGNISKO.x + pien.dx, y: OGNISKO.y + pien.dy, s: 78 });
  if (STOS_DREWNA) rzeczy.push({ x: STOS_DREWNA.x, y: STOS_DREWNA.y, s: 90 });
  for (const d of rzeczy) {
    OZDOBY.push({ x: d.x + 4, y: d.y + 2, rys: 'bloto', odst: 0, lustro: los2() < 0.5, skala: d.s / 120, plaskie: true, stoi: false });
    OZDOBY.push({ x: d.x - 10, y: d.y + 4, rys: 'mech_c', odst: 0, lustro: los2() < 0.5, skala: d.s / 150, plaskie: true, stoi: false });
    for (let k = 0; k < 3; k++) {
      const a = (k - 1) * 0.95 + (los2() - 0.5) * 0.3;
      OZDOBY.push({ x: d.x + Math.sin(a) * d.s * 0.42, y: d.y + 6 + Math.cos(a) * 5, rys: T[(los2() * T.length) | 0], odst: 0, lustro: los2() < 0.5, skala: 0.42 + los2() * 0.18, plaskie: false, stoi: true, kepa: true });
    }
  }
}

// v197 (Patryk: „poszarpane, zarośnięte trawą brzegi”): kępy trawy wchodzą w brzegi drogi, nierówno, raz gęściej, raz rzadziej
if (OZ?.brzegDrogi) {
  const TR = OZ.brzegDrogi, jestKurhan = ROZDZIAL.id === 'kurhan', krokD = jestKurhan ? 3 : 2;
  for (let i = 2; i < DROGA.length - 1; i += krokD) {
    const p = DROGA[i], q = DROGA[i + 1], o = DROGA[i - 1], dx = q.x - o.x, dy = q.y - o.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    for (const str of [-1, 1]) {
      // SPEC M1b: na Kurhanie koniec z „koralikami” wzdłuż drogi (~40% rzadziej + duży losowy rozrzut odległości od osi traktu)
      if (los2() < (jestKurhan ? 0.62 : 0.35)) continue;
      const w = jestKurhan ? DROGA_SZER * (0.38 + los2() * 0.72) * str : DROGA_SZER * (0.44 + los2() * 0.24) * str;
      const x = p.x + nx * w + (los2() - 0.5) * (jestKurhan ? 46 : 14), y = p.y + ny * w + (los2() - 0.5) * (jestKurhan ? 34 : 10);
      if (x < 20 || x > SZER - 20 || y < 20 || y > WYS - 20) continue;
      if (Math.hypot(x - OGNISKO.x, (y - OGNISKO.y) * 1.4) < 130) continue;
      if (OZDOBY.some(z => Math.hypot(z.x - x, z.y - y) < (jestKurhan ? 42 : 26))) continue;
      OZDOBY.push({ x, y, rys: TR[(los2() * TR.length) | 0], odst: 26, lustro: los2() < 0.5, skala: 0.55 + los2() * 0.35, plaskie: false, stoi: true, kepa: true });
    }
  }
}

// v191b + audyt_v348 (01_Polana #1): kępy trawy wrośnięte naturalnie w podstawę płotu i ścian chaty (bez kolizji). Punkty to piksele obrazu chaty.
for (const [ix, iy, rys] of CHATA.wz ? [] : OZ?.przyChacie || []) {
  const x = CHATA.x + ix * CHATA.skala, y = CHATA.y + iy * CHATA.skala;
  OZDOBY.push({ x, y, rys, odst: 40, lustro: (ix + iy) % 2 === 0, skala: 0.85 + ((ix * 7 + iy) % 5) * 0.06, plaskie: false, stoi: true, kepa: true, zChaty: true });   // kepa: bez zderzenia
}

// v193 (Antigravity): kępy trzcin tuż przed kilkoma palami chaty wiedźmy i przy dolnych słupkach schodów (bez zderzeń).
// { slup, dx, dy }: od pala chaty; { kladka: true, dx, dy }: od dolnego końca kładki; { kladka: f, dx, dy }: od miejsca f na kładce (0 góra, 1 dół).
if (OZ?.przyPalach) { const cw = CHATA_WIEDZMY, A = cw.kladka.a, K = cw.kladka.b;
  for (const t of OZ.przyPalach) {
    const x = t.slup != null ? cw.slupy[t.slup].x + t.dx : t.kladka === true ? K.x + t.dx : A.x + (K.x - A.x) * t.kladka + t.dx;
    const y = t.slup != null ? cw.slupy[t.slup].y + t.dy : t.kladka === true ? K.y + t.dy : A.y + (K.y - A.y) * t.kladka + t.dy;
    OZDOBY.push({ x, y, rys: t.rys, odst: 30, lustro: (x | 0) % 2 === 0, skala: 0.95 + ((x | 0) % 5) * 0.06, plaskie: false, stoi: true, kepa: true });
  }
}

// Trzciny w płytkiej wodzie przy brzegach wysp (bagno): glebia od–do, pod chatą wiedźmy (i pas pod nią) wolne.
if (OZ?.trzciny) { const T = OZ.trzciny;
  for (let i = 0, n = 0; i < T.prob && n < T.ile; i++) {
    const x = 40 + los2() * (SZER - 80), y = 80 + los2() * (WYS - 110), g = glebia(x, y);
    if (g < T.glebia[0] || g > T.glebia[1]) continue;
    { const B = CHATA_WIEDZMY.bryla; if (x > B.x0 && x < B.x1 && y > B.y0 && y < B.y1 + T.podChata) continue; }
    if (OZDOBY.some(o => Math.hypot(o.x - x, o.y - y) < T.odst)) continue;
    const rys = T.rysunki[(los2() * T.rysunki.length) | 0];
    OZDOBY.push({ x, y, rys, odst: T.odst, lustro: los2() < 0.5, skala: 0.9 + los2() * 0.5, plaskie: false, stoi: false }); n++;
  }
}

// Polana P2b (Sal 18 XII: „bardziej mógłbyś to wtopić”): kępy trawy i płaskie łaty mchu/ziemi wokół podstawy kapliczki, z tych samych rysunków co reszta Polany.
// [dx, dy, rysunek, skala] od KAPLICZKA_POLANY; płaskie (mech, ziemia) leżą na ziemi, trawy stoją w Y-sortingu bez zderzeń. Bez losowania (los2), żeby las i ozdoby stały jak stały.
if (OZ?.przyKapliczce && M.kapliczka) for (const [dx, dy, rys, skala] of OZ.przyKapliczce) {
  const x = KAPLICZKA_POLANY.x + dx, y = KAPLICZKA_POLANY.y + dy, pl = /^(ziemia|mech|bloto|liscie)/.test(rys);
  OZDOBY.push({ x, y, rys, odst: 0, lustro: (x | 0) % 2 === 0, skala, plaskie: pl, stoi: !pl, kepa: !pl });
}

// Polana P3b (Sal 18 XII 09:02: „niezbyt dużo ich jest”): łąka na otwartym środku, grupki wysokich kęp trawy (OZ.laka). Własne ziarno,
// więc las, ozdoby i rozgrywka zostają jak były. Omija drogę, plac z ogniskiem i posłaniem, chatę z podwórkiem, handlarza i kapliczkę.
if (OZ?.laka) {
  const Lk = OZ.laka; let z = Lk.ziarno | 0;
  const l3 = () => { z = (z + 0x6D2B79F5) | 0; let t = Math.imul(z ^ (z >>> 15), 1 | z); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const S = OZ.srodek, ch = { x0: CHATA.x - 30, x1: CHATA.x + 951 * CHATA.skala + 30, y0: CHATA.y + 300 * CHATA.skala, y1: CHATA.podstawa + 90 };
  const wolno = (x, y) => {
    const nx = (x - S.x) / S.rx, ny = (y - S.y) / S.ry; if (nx * nx + ny * ny > Lk.zasieg) return false;
    if (odDrogi(x, y) < DROGA_SZER * 0.75) return false;
    if (Math.hypot(x - OGNISKO.x, (y - OGNISKO.y) * 1.3) < Lk.odOgniska) return false;
    if (x > ch.x0 && x < ch.x1 && y > ch.y0 && y < ch.y1) return false;
    if (Math.hypot(x - MIEJSCE_HANDLARZA.x, y - MIEJSCE_HANDLARZA.y) < 70) return false;
    if (M.kapliczka && Math.hypot(x - KAPLICZKA_POLANY.x, y - KAPLICZKA_POLANY.y) < 60) return false;
    if (RZECZY.some(r => Math.hypot(r.x - x, r.y - y) < 40)) return false;
    return true;
  };
  for (let g = 0, proby = 0; g < Lk.grupy && proby < Lk.grupy * 20; proby++) {
    const cx = S.x + (l3() * 2 - 1) * S.rx, cy = S.y + (l3() * 2 - 1) * S.ry;
    if (!wolno(cx, cy)) continue;
    g++;
    const n = Lk.kepy[0] + ((l3() * (Lk.kepy[1] - Lk.kepy[0] + 1)) | 0);
    for (let k = 0; k < n; k++) {
      const a = l3() * Math.PI * 2, r = 6 + l3() * Lk.r, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.55;
      if (!wolno(x, y) || OZDOBY.some(o => o.kepa && Math.abs(o.x - x) < 14 && Math.abs(o.y - y) < 8)) continue;
      const rys = Lk.rysunki[(l3() * Lk.rysunki.length) | 0];
      OZDOBY.push({ x, y, rys, odst: 0, lustro: l3() < 0.5, skala: Lk.skala[0] + l3() * (Lk.skala[1] - Lk.skala[0]), plaskie: false, stoi: true, kepa: true });
    }
  }
}

// Polana P4 (do poprawy #9, zrzut Sala krzewy_trawy_ogrodzenie): płot przy chacie leży na ziemi (obraz podwórka), więc kępa wyrosła
// na plecionce albo tuż za nią w podwórku rysowała się NA płocie. OZ.podworko: wielokąt podwórka razem z bocznym płotem [px, py obrazu chaty];
// stojące ozdoby z losowania i łąki, które w nim wypadły, wylatują. Zdejmowane po losowaniu, więc reszta polany i lasu stoi jak stała.
// Kępy przyChacie (zChaty) są ustawione ręcznie, pod płotem z zewnątrz, i zostają.
if (OZ?.podworko && M.chataPolany) {
  const W = OZ.podworko.map(([ix, iy]) => zObrazu(ix, iy));
  const wPodworku = (x, y) => { let c = false; for (let i = 0, j = W.length - 1; i < W.length; j = i++) if ((W[i].y > y) !== (W[j].y > y) && x < (W[j].x - W[i].x) * (y - W[i].y) / (W[j].y - W[i].y) + W[i].x) c = !c; return c; };
  for (let i = OZDOBY.length - 1; i >= 0; i--) { const o = OZDOBY[i]; if (!o.plaskie && !o.zChaty && wPodworku(o.x, o.y)) OZDOBY.splice(i, 1); }
}
// v516 (Sal, 19 XII: „kępa trawy na kominie”): stojące kępy tuż za tylną ścianą chaty (pod dachem) wystawały nad komin w przekroju izby.
// Też zdejmowane po losowaniu, więc reszta ozdób stoi jak stała.
if (M.chataPolany && !CHATA.wz) {
  const x0 = CHATA.x + 10, x1 = CHATA.x + 951 * CHATA.skala, y0 = CHATA.y + 120 * CHATA.skala, y1 = CHATA.y + 330 * CHATA.skala + 10;
  for (let i = OZDOBY.length - 1; i >= 0; i--) { const o = OZDOBY[i]; if (!o.plaskie && !o.zChaty && o.x > x0 - 30 && o.x < x1 + 20 && o.y > y0 && o.y < y1) { OZDOBY.splice(i, 1); } }
}

if (WZORCE.length) for (const L of [OZDOBY, DETALE]) for (let i = L.length - 1; i >= 0; i--) if (wWzorcu(L[i].x, L[i].y, 50) || (STRUMYK.length && odStrumyka(L[i].x, L[i].y) < 64) || odJeziora(L[i].x, L[i].y) > -40) L.splice(i, 1);   // v552: kępy i detale nie leżą na tle wzorca
if (M.detale?.nieZaDrzewem) for (let i = DETALE.length - 1; i >= 0; i--) { const d = DETALE[i]; if (M.detale.nieZaDrzewem.includes(d.rys) && DRZEWA.some(t => Math.abs(t.x - d.x) < 130 && t.y - d.y > -30 && t.y - d.y < 260)) DETALE.splice(i, 1); }   // v860: pniak i czaszka w gałęziach wyglądały, jakby wisiały na drzewie
// v897 (film Sala z 1.01, 79:30 i 82:30: drzewo na środku drogi, przezroczyste na bohaterze): pień stał obok, ale korona leżała na trakcie. Takie drzewa schodzą dopiero tu, po całym losowaniu, więc reszta mapy się nie rusza.
if (M.drogaBezKoron) { const [sz, wz] = M.drogaBezKoron, pkt = [DROGA, ...TROPY.map(t => t.pkt)].flat(); for (let i = DRZEWA.length - 1; i >= 0; i--) { const d = DRZEWA[i], h = d.hW || d.h; if (!d.niski && pkt.some(p => d.y > p.y && d.y - p.y < h * wz && Math.abs(p.x - d.x) < h * sz)) DRZEWA.splice(i, 1); } }
for (const S of ODNOGI) if (S.zasiew) for (const L of [OZDOBY, DETALE]) for (let i = L.length - 1; i >= 0; i--) if (S.some(p => Math.hypot(p.x - L[i].x, p.y - L[i].y) < p.p + 18)) L.splice(i, 1);   // v908: nic nie leży w nowym korycie
if (M.drogaCzysta) for (const L of [OZDOBY, DETALE]) for (let i = L.length - 1; i >= 0; i--) { const o = L[i]; if (o.stoi && !o.plaskie) { if (M.drogaKepy && (odDrogi(o.x, o.y) < M.drogaKepy || TROPY.some(t => t.pkt.some(p => Math.hypot(p.x - o.x, p.y - o.y) < t.szer * 0.8)))) L.splice(i, 1); continue; }   // v841 (Sal, zrzut drogi z krzakami): kępa nie rośnie w koleinach   // v558: łaty mchu i liści nie leżą na trakcie ani na ścieżkach, stojące kępy zostają na poboczu
  if (odDrogi(o.x, o.y) < M.drogaCzysta || TROPY.some(t => t.pkt.some(p => Math.hypot(p.x - o.x, p.y - o.y) < t.szer * 1.5)) || SCIEZKI.some(t => t.some(p => Math.hypot(p.x - o.x, p.y - o.y) < 75))) L.splice(i, 1); }
// Siatka drzew, żeby szybko sprawdzać zderzenia.
const KOM = 128, siatka = new Map();
// Kłoda leży, więc nie wystarczy jej jedno kółko u nasady (28 XI: przechodziło się przez jej pień). Kółka wzdłuż osi
// z rysunku (grafika/rekwizyty.webp, „kloda” 265×209, nasada w 0.198, 0.943): od (45, 180) do (235, 85) px rysunku.
const KLODY = [];
for (const d of DRZEWA) if (d.rys === 'kloda') {
  const k = d.h / (209 * 0.943), sx = d.lustro ? -1 : 1;
  if (LAS_M.kloda) {   // E0.3l: Bagno (rozdzialy/bagno.js, las.kloda)
    for (const t of LAS_M.kloda.t) {
      const px = 45 + 190 * t - 52.5, py = 180 - 95 * t - 197;
      KLODY.push({ x: d.x + sx * px * k, y: d.y + py * k, promien: LAS_M.kloda.promien, niski: !!LAS_M.kloda.niski });   // Polana P1: niska kłoda (przewrót przeskakuje)
    }
  } else {
    const t = 0.5, px = 45 + 190 * t - 52.5, py = 180 - 95 * t - 197;
    KLODY.push({ x: d.x + sx * px * k, y: d.y + py * k, promien: 6, niski: true });
  }
}
// Krzaki (28 XI, Patryk: „każdy obiekt ma być fizyczny a nie grafika”): przechodziło się przez nie. Kółko w dolnej części krzaka,
// mniejsze niż rysunek, żeby bohater chował się za gałęziami, a nie odbijał od powietrza (rysunek 78 j. szerokości razy skala).
const KRZAKI = OZ && OZ.krzakiBezKolizji ? [] : OZDOBY.filter(o => o.stoi && !o.kepa).map(o => ({ x: o.x, y: o.y - 8 * o.skala, promien: 9 * o.skala, niski: true }));   // v203: było 19 × skala. Polana P1: na Polanie bez kolizji (krzakiBezKolizji)
const MENHIRY = KOPIEC ? KOPIEC.menhiry.map(([x, y, promien]) => ({ x, y, promien })) : [];
export const ZNIKNIETE_SEKRETY = new Set();   // audyt_v348 (03_Kurhan): zebrane skrzynie znikają z mapy i natychmiast tracą kolizję
const BUD_KOLA = BUDOWLE.flatMap(b => { if (b.podst) return []; const z = KOLA_BUDOWLI[b.rys], f = z && SZER_KOL[b.rys] ? b.szer / SZER_KOL[b.rys] : 1, L = b.lustro ? -1 : 1;   // v234: odbite i mniejsze domy
  return (z || b.kola || []).map(([dx, dy, r, niski]) => ({ x: b.x + L * dx * (z ? f : 1), y: b.y + dy * (z ? f : 1), promien: r * (z ? f : 1), niski: !!niski, sekret: b.rodzaj === 'skrzynia' ? b.sekret : null }))
    .filter(k => !b.wylom || k.x + k.promien < b.wylom[0] || k.x - k.promien > b.wylom[1]); });   // v239: wyłom w murze, którym przechodzi ulica
// v253: podstawy budowli w świecie (wypukłe wielokąty z podstawy-budowli.js): zderzenia, głębia pasków i cienie (rysowanie.js)
export const BUD_WIEL = BUDOWLE.filter(b => b.podst).flatMap(b => scianyPodstawy(b).map(w => ({ w, bud: b, x0: Math.min(...w.map(q => q.x)), x1: Math.max(...w.map(q => q.x)), y0: Math.min(...w.map(q => q.y)), y1: Math.max(...w.map(q => q.y)) })));
for (const wz of WZORCE) for (const q of wz.wielokaty) { const w = q.map(([x, y]) => ({ x, y })); BUD_WIEL.push({ w, bud: { rys: 'wz-' + wz.id, x: wz.x, y: wz.y }, x0: Math.min(...w.map(p => p.x)), x1: Math.max(...w.map(p => p.x)), y0: Math.min(...w.map(p => p.y)), y1: Math.max(...w.map(p => p.y)) }); }   // v552: bryły z wzorców
const OTW_KOLA = BUDOWLE.filter(b => b.podst && zPodstawy(b, 'otwarte')).flatMap(b => (zPodstawy(b, 'otwarte').kola || []).map(([x, y, r]) => ({ ...wSwiat(b, [[x, y]])[0], promien: r * b.szer / PODSTAWY[b.rys].w })));   // v556: słupy otwartych budynków
const WZ_KOLA = [...((M.zrodlo && M.zrodlo.kola) || []).map(([x, y, promien]) => ({ x, y, promien, niski: true })), ...WZORCE.flatMap(w => [...w.kola.map(([x, y, promien, niski]) => ({ x, y, promien, niski: !!niski })), ...(w.cokoly || []).map(([x, y, promien]) => ({ x, y, promien, niski: false, miekki: true }))])], WZ_SCIANY = WZORCE.flatMap(w => w.sciany.map(([x0, y0, x1, y1, t]) => [{ x: x0, y: y0 }, { x: x1, y: y1 }, t]));
const PLOTY_ZAKATKOW = ZAKATKI.flatMap(z => (z.plot || []).map(([dx, dy, lu]) => [{ x: z.x + dx - 50, y: z.y + dy - 4 + 25 * (lu || 1) }, { x: z.x + dx + 50, y: z.y + dy - 4 - 25 * (lu || 1) }]));   // v522: przęsło po skosie (lu 1 = „/”, −1 = „\”)   // v517 (K1.4): przęsło 118 j., odcinek trochę krótszy
const GLAZY = ZAKATKI.flatMap(z => z.kamienie.map(k => z.id === 'cmentarz' && k.typ   // v517 (K1.4): groby na cmentarzu z grafiki mają ok. 90 j. szerokości: koło 34 zamiast ~13, wysoki kamienny nagrobek nie jest „niski”
  ? { x: z.x + k.dx, y: z.y + k.dy - 4, promien: 34, niski: k.typ !== 'kamienny' && !k.mur }
  : { x: z.x + k.dx, y: z.y + k.dy - 4, promien: k.w * 0.42, niski: !k.mur }));
const DETALE_KOLA = DETALE.filter(d => d.niski).flatMap(d => {   // v235; v517 (K1.5): głazy k-kamienie wieloma kołami z kola-budowli.js zamiast jednego r = 25
  const z = KOLA_BUDOWLI[d.rys], f = z && SZER_KOL[d.rys] ? d.szer / SZER_KOL[d.rys] : 0, L = d.lustro ? -1 : 1;
  return f ? z.map(([dx, dy, r]) => ({ x: d.x + L * dx * f, y: d.y + dy * f, promien: r * f, niski: true })) : [{ x: d.x, y: d.y - 10, promien: d.szer * 0.28, niski: true }];
});
const DROBNE_KOLA = M.detaleKola ? [...DETALE.filter(d => !d.niski), ...BUDOWLE.filter(b => !b.podst && !b.kola && !KOLA_BUDOWLI[b.rys])].filter(d => M.detaleKola[d.rys]).map(d => { const r = d.szer * M.detaleKola[d.rys]; return { x: d.x, y: d.y - r * 0.6, promien: Math.round(r), niski: true }; }) : [];   // v581
// v563: głazy i trzciny z wzorca B2 na brzegach reszty strumienia: [nr w atlasie wz-mostek-glazy, x, y, skala, odbicie]; głazy mają kolizję
export const BRZEG_STRUMYKA = []; if (WODA_WZ && WODA_WZ.glazy) {
  let z = 563; const l = () => { z = (z * 16807) % 2147483647; return z / 2147483647; }, G = WODA_WZ.glazy, K = G.map((g, i) => g[5] ? i : -1).filter(i => i >= 0), T = G.map((g, i) => g[5] ? -1 : i).filter(i => i >= 0);
  for (const S of [STRUMYK, ...ODNOGI.filter(L => L.brzegi && !L.lista)]) for (const str of [-1, 1]) for (let i = 14; i < S.length - 12; i += 2 + Math.floor(l() * 5)) { const p = S[i], a = S[i - 4], b = S[i + 4], tx = b.x - a.x, ty = (b.y - a.y) / 0.62, dl = Math.hypot(tx, ty) || 1, trz = l() < 0.34, o = p.p * (trz ? 1.02 : 0.94 + l() * 0.24) * str;
    const x = Math.round(p.x - ty / dl * o), y = Math.round(p.y + tx / dl * o * 0.62), n = trz ? T[Math.floor(l() * T.length)] : K[Math.floor(l() * K.length)]; let sk = trz ? 0.62 + l() * 0.3 : 0.5 + l() * 0.55;
    if (S !== STRUMYK) { const duzy = !trz && l() < 0.4 && !wMiescie(x, y, 170) && !BRZEG_STRUMYKA.some(q => q[3] > 0.62 && G[q[0]][5] && Math.hypot(q[1] - x, q[2] - y) < 230) && !DRZEWA.some(d => Math.hypot(d.x - x, d.y - y) < 170); if (trz) sk *= 0.86; else sk = duzy ? 0.64 + l() * 0.2 : 0.24 + l() * 0.17; }   // v582: przez potok przechodzi się wszędzie: duży głaz rzadko i z dala od drzew i muru, reszta to drobne kamienie
    if (WZORCE.some(w => !w.tafla && wWielokacie(x, y, w.wielObszar)) || odJeziora(x, y) > -14 || BUDOWLE.some(b => (S === STRUMYK || !/^(mur|naroznik|baszta|brama)/.test(b.rys)) && Math.hypot(b.x - x, (b.y - y) * 1.4) < b.szer * 0.6 + 24) || odDrogi(x, y) < 90 || ODNOGI.some(L => L !== S && L.some(q => Math.hypot(q.x - x, (q.y - y) * 1.4) < q.p + 40)) || (S !== STRUMYK && TROPY.some(q => q.pkt.some(e => Math.hypot(e.x - x, e.y - y) < q.szer * 1.5))) || BRZEG_STRUMYKA.some(q => Math.hypot(q[1] - x, (q[2] - y) * 1.6) < 46)) continue; BRZEG_STRUMYKA.push([n, x, y, Math.round(sk * 100) / 100, l() < 0.5 ? -1 : 1]); } }
BRZEG_STRUMYKA.push(...ODNOGI.flatMap(L => L.lista || []), ...(M.brzegMostka || []));   // v908: lista: rośliny i kamienie potoku spod Strażnicy ułożone ręcznie
//   // v896
// v564: głazy i trzciny z wzorca B3 na tej części brzegu jeziora, której wzorzec nie obejmuje: [numer w atlasie, x, y, skala, odbicie]
const TAFLA_WZ = WZORCE.find(w => w.tafla && w.glazy); export const BRZEG_JEZIORA = []; if (TAFLA && TAFLA_WZ) {
  let z = 564, s = 0; const l = () => { z = (z * 16807) % 2147483647; return z / 2147483647; }, G = TAFLA_WZ.glazy, KM = G.map((g, i) => g[5] ? i : -1).filter(i => i >= 0), TR = G.map((g, i) => g[5] ? -1 : i).filter(i => i >= 0), B = TAFLA.brzeg;
  B.forEach((a, i) => { const b = B[(i + 1) % B.length], L = Math.hypot(b.x - a.x, b.y - a.y); for (; s < L; s += 70 + l() * 130) { const t = s / L, x0 = a.x + (b.x - a.x) * t, y0 = a.y + (b.y - a.y) * t, trz = l() < 0.62, o = trz ? -4 + l() * 16 : -10 + l() * 40, nx = -(b.y - a.y) / L, ny = (b.x - a.x) / L, q = odJeziora(x0 + nx * 12, y0 + ny * 12) > 0 ? 1 : -1;   // o: w głąb wody
      const x = Math.round(x0 + nx * q * o), y = Math.round(y0 + ny * q * o), n = trz ? TR[Math.floor(l() * TR.length)] : KM[Math.floor(l() * KM.length)], sk = trz ? 0.7 + l() * 0.35 : 0.4 + l() * 0.5;
      if (y > WYS - 6 || WZORCE.some(w => wWielokacie(x, y, w.wielObszar)) || BUDOWLE.some(d => Math.hypot(d.x - x, (d.y - y) * 1.4) < d.szer * 0.55 + 20) || BRZEG_JEZIORA.some(e => Math.hypot(e[1] - x, (e[2] - y) * 1.6) < 60) || (STRUMYK.length && odStrumyka(x, y) < 70)) continue; BRZEG_JEZIORA.push([n, x, y, Math.round(sk * 100) / 100, l() < 0.5 ? -1 : 1]); } s -= L; }); }
if (TAFLA && TAFLA_WZ) BRZEG_JEZIORA.push(...(M.brzegDodatki || []));   // v565
const BRZEG_KOLA = BRZEG_JEZIORA.filter(q => TAFLA_WZ.glazy[q[0]][5]).map(([n, x, y, sk]) => { const r = TAFLA_WZ.glazy[n][2] * TAFLA_WZ.kx * sk * 0.36; return { x, y: y - r * 0.35, promien: Math.round(r), niski: true }; }).concat(BRZEG_STRUMYKA.filter(q => WODA_WZ.glazy[q[0]][5] && q[3] > 0.62).map(([n, x, y, sk]) => { const r = WODA_WZ.glazy[n][2] * WODA_WZ.kx * sk * 0.36; return { x, y: y - r * 0.35, promien: Math.round(r), niski: true }; }));
const KAPLICZKA_KOLO = M.kapliczka && !M.kapliczka.wzorzec ? [{ x: KAPLICZKA_POLANY.x, y: KAPLICZKA_POLANY.y - 16, promien: 30 }] : [];   // v329: kapliczka na Polanie ma kolizję
// paczka wdrożeniowa (7 XII): pień z toporem i kociołek przy ognisku mają małą kolizję u podstawy (rysowanie.js, zbudujOboz)
// Etap 1 (Patryk: przez schody grobowca się przechodzi): murki i słupki po bokach schodów grobowca mają kolizję, środkiem schodów da się wejść
// Etap 1 (Patryk: przez most się przechodzi jak przez grafikę): barierki mostka mają kolizję (z obrazu mostek.webp: przednia (25,145)→(240,295), tylna (150,85)→(370,215))
const MOST_KOLA = M.mostBarierki ? M.mostBarierki.flatMap(([a, b]) => { const w = [], k = (MOSTEK_SRODEK.szer || 330) / 400, sw = ([x, y]) => ({ x: MOSTEK_SRODEK.x + (x - 200) * k, y: MOSTEK_SRODEK.y + 155.15 * k - (343 - y) * k });   // v547: skala z szerokości mostka
  const A = sw(a), B = sw(b), L = Math.hypot(B.x - A.x, B.y - A.y); for (let t = 0; t <= L; t += 20) w.push({ x: A.x + (B.x - A.x) * t / L, y: A.y + (B.y - A.y) * t / L, promien: 9 }); return w; }) : [];
const GROB_KOLA = (M.grobKola || []).map(([x, y, promien]) => ({ x, y, promien }));   // E0.3h: collidery placu grobowca w rozdzialy/kurhan.js
const kolaObozu = () => (M.obozKola || []).map((k, i) => { const z = OBOZ_NOC && OBOZ_NOC.kola && OBOZ_NOC.kola[i]; return zMapy(z ? { ...k, dx: z[0], dy: z[1], promien: z[2] || k.promien } : k); });
export const OBOZ_KOLA = kolaObozu();   // E0.3k: w plikach rozdziałów (Krypta bez obozu)
// audyt_v348 (02_Bagno Paczka 2.5 #1 + Paczka 2.6 #1): twarde collidery u podstawy 2 latarni (r=16), 2 omszałych pniaków (r=24 + r=16), totemu wiedźmy (r=18) i brzegu zatopionego czółna (r=22)
const BAGNO_P25_KOLA = M.kola ? kopia(M.kola) : [];   // E0.3d: w rozdzialy/bagno.js
// audyt_v348 (03_Jezioro #2): collidery połamanego pomostu (słupek wejściowy r=18 + blokada głębokiej wody na końcu r=26) i 4 grup omszałych głazów przybrzeżnych
const JEZIORO_KOLA = M.jezioroKola ? kopia(M.jezioroKola) : [];   // E0.3f: w rozdzialy/kurhan.js
// audyt_v348 (04_Miasto #1–3 + 05_Cmentarz #2): collidery gruzowisk/wozu/koksownika w mieście oraz 2 kamiennych filarów bramy cmentarza (środek w pełni drożny!)
const MIASTO_RYNEK_KOLA = M.miastoKola ? kopia(M.miastoKola) : [];   // E0.3f: w rozdzialy/kurhan.js
// v483 (do poprawy #35, Bagno: „bohater stoi w pniu”): drzewa bagienne mają drugie koło za pniem, jak martwe drzewa Kurhanu
const PNIE_TYL_BAGNA = LAS_M && LAS_M.nasada && LAS_M.tylPnia !== 0 ? DRZEWA.filter(d => !d.niski && d.promien > 0).map(d => ({ x: d.x, y: d.y - d.promien * 1.2, promien: Math.round(d.promien * 0.8) })) : [];
// v855 (Sal i Ati: „nie da się przejść między pniami”): dwa pnie blisko siebie mają mniejsze koła, a dolny nie ma koła za pniem
if (M.ciasneDrzewa) for (const d of DRZEWA) if (!d.niski && d.promien > 0) for (const o of DRZEWA) if (o !== d && !o.niski && o.y < d.y - 60 && Math.abs(o.x - d.x) < 60 && d.y - o.y < M.ciasneDrzewa) { d.wCiasnym = true; d.promien = Math.min(d.promien, 32); o.promien = Math.min(o.promien, 32); }
for (const d of [...DRZEWA, ...OBOZ_KOLA, ...BAGNO_P25_KOLA, ...JEZIORO_KOLA, ...MIASTO_RYNEK_KOLA, ...GROB_KOLA, ...MOST_KOLA, ...PNIE_TYL.filter(k => !k.pien?.wCiasnym), ...PNIE_TYL_BAGNA, ...KLODY, ...KRZAKI, ...GLAZY, ...BUD_KOLA, ...MENHIRY, ...DETALE_KOLA, ...DROBNE_KOLA, ...KAPLICZKA_KOLO, ...BRZEG_KOLA, ...WZ_KOLA, ...OTW_KOLA]) { const k = ((d.x / KOM) | 0) * 1000 + ((d.y / KOM) | 0); (siatka.get(k) || siatka.set(k, []).get(k)).push(d); }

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

// v587: chata z wzorca. W środku trzymamy postać na podłodze, na zewnątrz poza ścianami; przejście w progu tylko przy otwartych drzwiach.
// Próg jest wąski, więc kto stanie przed nim, jest lekko naprowadzany na jego środek.
// v601: bohater na ganku stoi na deskach i schodzi tylko schodami, a z dołu wchodzi tylko schodami. Potwory wskakują tam dalej jak dotąd (inaczej ganek byłby kryjówką).
// GAN pamięta, po której stronie krawędzi jest bohater; próbne kroki (bez promienia) tylko czytają.
const GAN = { na: null, x: 0, y: 0 };
function ganekWzorca(p, r) {
  const G = CHATA.ganek, b = !!p.promien; let na = GAN.na;
  if (na === null || Math.hypot(p.x - GAN.x, p.y - GAN.y) > 90) na = wWielokacie(p.x, p.y, G.wierzch);   // wyszedł z izby albo został przestawiony
  else if (na !== wWielokacie(p.x, p.y, G.wierzch)) { if (wWielokacie(p.x, p.y, G.przejscie)) na = !na; }   // krawędź przekracza się tylko u szczytu schodów
  if (na) { if (!wWielokacie(p.x, p.y, G.deski)) { const n = najblizszyNaBrzegu(p, G.deski), d = Math.hypot(n.x - p.x, n.y - p.y), k = b && d < 14 && CHATA.drzwiOtwarte ? Math.min(1, (0.25 + ciagB * 0.3) / d) : 1; p.x += (n.x - p.x) * k; p.y += (n.y - p.y) * k; } }   // v786: od progu na deski łagodnie, bez skoku
  else for (const w of G.bryly) odepchnijOdWielokata(p, w, r * 0.8);
  if (b) { GAN.na = na; GAN.x = p.x; GAN.y = p.y; }
}
function chataWzorca(p, r, bohater) {
  const O = CHATA.obrys, P = CHATA.przejscie; if (p.x < P.x0 - 400 || p.x > P.x1 + 400 || p.y < CHATA.izba.y0 - 60 || p.y > CHATA.podstawa + 60) { if (bohater && p.promien) GAN.na = null; return; }
  // v588 (Sal, nagranie: unik w izbie przelatywał przez ścianę za dom): przy szybkim ruchu i mniejszej liczbie klatek jeden krok jest dłuższy niż ściana gruba.
  // Kto był w izbie (wChacie z początku klatki), zostaje w izbie, dopóki nie wyjdzie przez próg; kto był na zewnątrz, nie wpadnie do środka przez ścianę.
  const D = CHATA.prog, wS = wWielokacie(p.x, p.y, O), wProgu = CHATA.drzwiOtwarte && Math.abs(p.x - D.x) < 26 && p.y > D.y - 46;
  const wyszedl = p.wChacie && CHATA.drzwiOtwarte && Math.abs(p.x - D.x) < 36 && p.y > D.y - 40;
  const srodek = p.wChacie ? !wyszedl || wS : wS && (wProgu || (p.wChacie === undefined && wWielokacie(p.x, p.y, CHATA.podloga)));
  if (bohater && p.promien && (srodek || wS)) GAN.na = null;
  if (CHATA.drzwiOtwarte && !srodek && !wS && CHATA.skrzydloWz) odepchnijOdOdcinka(p, ...CHATA.skrzydloWz, r * 0.75);   // v651 (Sal: „możesz przechodzić przez drzwi”): otwarte skrzydło stoi na ganku i zatrzymuje
  if (bohater && p.promien) ciagB = Math.min(4, Math.hypot(p.x - ostatniB.x, p.y - ostatniB.y)); const ciag = Math.max(0.35, ciagB * 0.95);   // v786 (Sal: „momentalnie przyspiesza do drzwi”): dociąganie na środek framugi było stałe na klatkę, więc na szybkim ekranie szarpało; teraz idzie za krokiem
  if (CHATA.drzwiOtwarte && Math.abs(p.x - D.x) < (p.y > D.y ? 36 : 28) && p.y > D.y - 40 && p.y < D.y + r + 10) { const m = 12, mp = CHATA.skrzydloWz ? 3 : m; if (p.x < D.x - m) p.x += Math.min(ciag, D.x - m - p.x); else if (p.x > D.x + mp) p.x -= Math.min(ciag, p.x - D.x - mp); return; }   // v651: z prawej jest skrzydło, więc przechodzi bliżej lewej framugi
  if (srodek) { if (!wWielokacie(p.x, p.y, CHATA.podloga)) { const n = najblizszyNaBrzegu(p, CHATA.podloga); p.x = n.x; p.y = n.y; } return; }
  const wx = p.x, wy = p.y; odepchnijOdWielokata(p, O, r);
  if (bohater && CHATA.drzwiOtwarte && !wS && Math.abs(wx - D.x) < 95 && wy > D.y) { const d = Math.hypot(p.x - wx, p.y - wy), m = Math.max(0.25 + ciagB * (0.3 + Math.max(0, Math.abs(wx - D.x) - 25) / 45), Math.max(0, d - 5) * 0.6); if (d > m) { p.x = wx + (p.x - wx) * m / d; p.y = wy + (p.y - wy) * m / d; } }   // v786: za progiem od ściany odsuwa się w kilku krokach
  if (bohater && CHATA.ganek) ganekWzorca(p, r);
}
// v591: chata wiedźmy tą samą zasadą co na Polanie (v588): kto był w izbie, wychodzi tylko przez otwarte drzwi, a z zewnątrz nikt nie wpada przez ścianę.
// p.wIzbieW pamięta, po której stronie ściany postać jest; próbne punkty bez promienia tylko czytają.
function chataWiedzmyWzorca(p, r) {
  const cw = CHATA_WIEDZMY, D = cw.prog, O = cw.dom, B = cw.bryla, zapisz = (v) => { if (p.promien) p.wIzbieW = v; };
  if (p.x < B.x0 - 200 || p.x > B.x1 + 200 || p.y < B.y0 - 100 || p.y > B.y1 + 100) { if (p.wIzbieW !== undefined) p.wIzbieW = undefined; return; }
  const wS = wWielokacie(p.x, p.y, O), blisko = cw.drzwiOtwarte && Math.abs(p.x - D.x) < 26 && p.y > D.y - 40, wyszedl = p.wIzbieW && blisko;
  const srodek = p.wIzbieW ? !wyszedl || wS : wS && (blisko || (p.wIzbieW === undefined && wWielokacie(p.x, p.y, cw.izba)));
  if (cw.drzwiOtwarte && Math.abs(p.x - D.x) < (p.y > D.y ? 30 : 24) && p.y > D.y - 34 && p.y < D.y + r + 8 && (p.wIzbieW !== undefined || p.y > D.y - 12)) {   // w progu: lekko na środek
    const m = 9, c = p.promien ? Math.max(0.35, 0.6 * Math.min(4, Math.hypot(p.x - ostatniB.x, p.y - ostatniB.y))) : 0.35; if (p.x < D.x - m) p.x += Math.min(c, D.x - m - p.x); else if (p.x > D.x + m) p.x -= Math.min(c, p.x - D.x - m); zapisz(p.y < D.y); return; }
  if (srodek) { if (!wWielokacie(p.x, p.y, cw.izba)) { const n = najblizszyNaBrzegu(p, cw.izba); p.x = n.x; p.y = n.y; } zapisz(true); return; }
  odepchnijOdWielokata(p, O, r); zapisz(false);
}
export const wIzbie = (p) => CHATA.wz ? wWielokacie(p.x, p.y, CHATA.obrys) : p.x > CHATA.izba.x0 && p.x < CHATA.izba.x1 && p.y > CHATA.izba.y0 && p.y < CHATA.izba.y1 + 4;

const KLODY_WEDR = ROZDZIAL.wedrowiecPrzyOgnisku ? [1, 2].map(i => OBOZY[i]).filter(Boolean).map(o => [{ x: o.x - 78 - 34, y: o.y - 12 }, { x: o.x - 78 + 33, y: o.y - 16 }]) : [];   // v706: stała kłoda Wędrowca w obozie 2 i 3 (obraz: rysowanie.js klodyObozow)
function odepchnijOdOdcinka(p, a, b, r) {
  const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy;
  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / L; t = Math.max(0, Math.min(1, t));
  const cx = a.x + t * dx, cy = a.y + t * dy, ex = p.x - cx, ey = p.y - cy, d = Math.hypot(ex, ey);
  if (d < r && d > 0.0001) { p.x = cx + ex / d * r; p.y = cy + ey / d * r; }
}

// Wypycha postać (x, y, promien) z drzew, ścian chaty, płotów i ogniska.
// Bohater na bagnie nie wchodzi do wody wcale (Patryk, 27 XI 23:34: „stoje jak na mapie”, „a to jest woda”): granica to brzeg (głębia 0),
// a nie próg głębokiej wody. Potwory dalej brną.
export const PROG_BOHATERA = M.progBohatera ?? 1;
const LUZ_BOHATERA = M.luzBohatera || 0;   // v581
const CIASNO = M.ciasnoPrzyOgniu || 0;   // v632 (Sal: „nie można przejść między ogniskiem a kłodą”): przy ogniu i kłodach wokół niego bohater nie trzyma dodatkowego odstępu
// v581: bohater pchany w kąt między dwiema ścianami ześlizgiwał się i wracał w każdej klatce (drżał). Gdy przez kilka klatek idzie w tę samą stronę,
// a stoi w miejscu, próbne kroki ześlizgu (walka.js pyta o nie bez promienia) nic nie dają, dopóki nie zmieni kierunku albo się nie ruszy.
const KROKI_B = []; let klin = null, ciagB = 0, ostatniB = { x: 0, y: 0 };
function pilnujKlina(p) {
  const k = Math.atan2(p.vy || 0, p.vx || 0), o = KROKI_B[KROKI_B.length - 1];
  if (o && (Math.cos(k - o.k) < 0.996 || Math.hypot(p.x - o.x, p.y - o.y) > 12)) KROKI_B.length = 0;
  KROKI_B.push({ x: p.x, y: p.y, k }); if (KROKI_B.length > 7) KROKI_B.shift();
  if (klin && (Math.cos(k - klin.k) < 0.996 || Math.hypot(p.x - klin.x, p.y - klin.y) > 6)) klin = null;
  if (KROKI_B.length === 7) { let dl = 0; for (let i = 1; i < 7; i++) dl += Math.hypot(KROKI_B[i].x - KROKI_B[i - 1].x, KROKI_B[i].y - KROKI_B[i - 1].y); if (dl > 2.5 && Math.hypot(p.x - KROKI_B[0].x, p.y - KROKI_B[0].y) < dl * 0.35) klin = { x: p.x, y: p.y, k }; }
}
export const WNETRZA = zbudujWnetrza(M.wnetrza, BUDOWLE, PODSTAWY);   // v785, v842: kościół i karczma, wnętrza w obrysie domów (wnetrza.js)
export function zderzenia(p, r, plywa = false, prog = null) {   // prog podaje tylko bohater (walka.js); plywa: potwory na bagnie brną też przez głęboką wodę (wolno), tylko bohater nie
  if (prog !== null && wnTu.w) { zderzeniaWnetrza(wnTu.w, p, r); if (p.promien) { ostatniB.x = p.x; ostatniB.y = p.y; } return; }   // v842: tylko bohater, potwory widzą zamknięty dom
  const bohater = prog !== null, r0 = r; if (bohater) r += LUZ_BOHATERA; else prog = 1;   // v581
  if (bohater && LUZ_BOHATERA) { if (p.promien) { pilnujKlina(p); } else if (klin && !p.mimoKlina) { p.x = ostatniB.x; p.y = ostatniB.y; return; } }
  if (M.sale) return zderzeniaKrypty(p, r);   // E0.3aw: mapa z sal i korytarzy (Krypta)
  if (TAFLA && p.y > TAFLA.y0) {   // v564: do jeziora się nie wchodzi, po deskach pomostów się chodzi; z wody najkrótszą drogą na brzeg albo z powrotem na deski
    const f = (x, y) => Math.min(TAFLA.glab(x, y) + r * 0.7, 7 - TAFLA.deska(x, y));
    for (let i = 0; i < 4; i++) { const b = f(p.x, p.y); if (b <= 0) break; let gx = f(p.x + 5, p.y) - f(p.x - 5, p.y), gy = f(p.x, p.y + 5) - f(p.x, p.y - 5); const g = Math.hypot(gx, gy); if (g < 1e-3) { gx = 0; gy = 1; } else { gx /= g; gy /= g; } p.x -= gx * (b + 0.05); p.y -= gy * (b + 0.05); }
  }
  if (JEZIORA.length) {   // E0.3m: jezioro ma tylko Kurhan. v317: po jeziorze Kurhanu nikt nie chodzi; elipsy wody jak na rysunku (rysowanie.js, kształt 0,86), razem jako jeden kształt
    const wWodzie = (x, y) => JEZIORA.some(z => Math.hypot((x - z.x) / (z.r * 0.8 + r), (y - z.y) / (z.r * 0.44 + r * 0.6)) < 1);
    if (wWodzie(p.x, p.y)) {                                             // najbliższy brzeg: promienie w 32 strony, krok 6
      let best = null;
      for (let d = 6; d < 900 && !best; d += 6) for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2, x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d; if (!wWodzie(x, y)) { best = { x, y }; break; } }
      if (best) { p.x = best.x; p.y = best.y; }
    }
  }
  if (POKLAD && (p.promien || p.typ || p.stan)) for (const q of NURT_WIEL) if (p.x > q.x0 && p.x < q.x1 && p.y > q.y0 && p.y < q.y1 && wWielokacie(p.x, p.y, q.w) && !wWielokacie(p.x, p.y, POKLAD)) {   // v898 (Neon, film 63:20): w rwącą rzekę przy moście wejdzie się po kolana przy brzegu, dalej nurt nie puszcza; na drugą stronę tylko mostem
    const n = najblizszyNaBrzegu(p, q.w); if (n.d > BROD_OD_BRZEGU) { p.x = n.x + (p.x - n.x) / n.d * BROD_OD_BRZEGU; p.y = n.y + (p.y - n.y) / n.d * BROD_OD_BRZEGU; } }
  const cx = (p.x / KOM) | 0, cy = (p.y / KOM) | 0;
  for (let ix = cx - 1; ix <= cx + 1; ix++) for (let iy = cy - 1; iy <= cy + 1; iy++) {
    const lista = siatka.get(ix * 1000 + iy); if (!lista) continue;
    for (const d of lista) {
      if (d.sekret && ZNIKNIETE_SEKRETY.has(d.sekret)) continue;       // audyt_v348: zebrana skrzynka nie ma już kolizji
      if (p.przeskok && d.niski) { if (p.promien && Math.hypot(p.x - d.x, p.y - d.y) < d.promien + 34) p.nadNiskim = d.y; continue; }   // v204: przewrót przeskakuje pniak, kłodę i krzak; v786: rysunek wie, że leci nad nim
      const dx = p.x - d.x, dy = p.y - d.y, q = Math.hypot(dx, dy), m = (bohater && CIASNO && d.niski && Math.hypot(d.x - OGNISKO.x, d.y - OGNISKO.y) < CIASNO ? r0 : r) + d.promien;
      if (q < m && q > 0.001) { const w = d.miekki ? Math.min(m, q + 8) : m; p.x = d.x + dx / q * w; p.y = d.y + dy / q * w; }   // v557: miekki = cokół Gwardii, obudzony posąg schodzi z niego, zamiast wyskoczyć
    }
  }
  for (let k = 0; k < 2; k++) {                                       // dwa razy: w rogu dwie ściany pchają naraz
    if (CHATA.wz) chataWzorca(p, r, bohater);
    for (const q of CHATA.sciany) odepchnijOdProstokata(p, q, r);
    for (const q of CHATA.sprzety) odepchnijOdProstokata(p, q, r);
    for (const b of BUDOWLE) if (b.prost) odepchnijOdProstokata(p, b.prost, r);   // v229: grobowiec
    for (const q of BUD_WIEL) if (p.x > q.x0 - r && p.x < q.x1 + r && p.y > q.y0 - r && p.y < q.y1 + r && !(p.przeskok && q.niski)) odepchnijOdWielokata(p, q.w, r);   // v253: podstawy budowli
    if (!CHATA.wz && !CHATA.drzwiOtwarte) {                                        // zamknięte drzwi: bohater w izbie zostaje w izbie, reszta na zewnątrz
      const q = CHATA.przejscie;                                       // (wcześniej wypychały zawsze na zewnątrz, więc z izby przechodziło się przez nie)
      if (p.x > q.x0 - r && p.x < q.x1 + r && p.y > q.y0 - r && p.y < q.y1 + r) p.y = p.wChacie ? q.y0 - r : q.y1 + r;
    }
  }
  for (const [a, b] of CHATA.ploty) odepchnijOdOdcinka(p, a, b, r + 6);   // plecionka ma grubość (audyt_v348 #4)
  if (CHATA.plotBok) { const w = CHATA.plotBok, n = najblizszyNaBrzegu(p, w);
    if (wWielokacie(p.x, p.y, w)) { const d = n.d || 1; p.x = n.x + (n.x - p.x) / d * r; p.y = n.y + (n.y - p.y) / d * r; }
    else if (n.d < r && n.d > 0.0001) { p.x = n.x + (p.x - n.x) / n.d * r; p.y = n.y + (p.y - n.y) / n.d * r; } }
  for (const t of RZECZY) if (t.promien) {
    const dx = p.x - t.x, dy = p.y - t.y, q = Math.hypot(dx, dy), m = r + t.promien;
    if (q < m && q > 0.001) { p.x = t.x + dx / q * m; p.y = t.y + dy / q * m; }
  }
  for (const t of TOTEMY) {
    if (t.wzorzec) continue;   // v590: kamień ma kształt we wzorcu
    const dx = p.x - t.x, dy = p.y - t.y, q = Math.hypot(dx, dy), m = r + t.promien;
    if (q < m && q > 0.001) { p.x = t.x + dx / q * m; p.y = t.y + dy / q * m; }
  }
  if (CHATA_WIEDZMY) {   // E0.3m: chata wiedźmy na palach i woda wokół niej (Bagno)
    const cw = CHATA_WIEDZMY;
    chataWiedzmyWzorca(p, r);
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
    let gx0 = 0, gy0 = 0, w = false;
    for (let k = 0; !plywa && k < 40 && glebia(p.x, p.y) > prog; k++) { gx0 = p.x; gy0 = p.y; w = true;
      const h = 6, gx = glebia(p.x + h, p.y) - glebia(p.x - h, p.y), gy = glebia(p.x, p.y + h) - glebia(p.x, p.y - h), gl = Math.hypot(gx, gy) || 1;
      p.x -= gx / gl * 5; p.y -= gy / gl * 5;
    }
    if (w && glebia(p.x, p.y) <= prog) for (let k = 0; k < 5; k++) { const x = (p.x + gx0) / 2, y = (p.y + gy0) / 2; if (glebia(x, y) > prog) { gx0 = x; gy0 = y; } else { p.x = x; p.y = y; } }   // v712: staje na samej linii brzegu; dotąd odskok o pełne 5 j. co klatkę trząsł bohaterem pchanym w wodę
  }
  for (const [a, b] of KLODY_WEDR) if (Math.abs(p.x - a.x) < 130 && Math.abs(p.y - a.y) < 60) odepchnijOdOdcinka(p, a, b, r + 3);   // v706
  for (const [a, b] of PLOTY_ZAKATKOW) odepchnijOdOdcinka(p, a, b, r + 4);   // v517 (K1.4): płot cmentarza
  for (const [a, b, t] of WZ_SCIANY) if (p.x > Math.min(a.x, b.x) - 60 && p.x < Math.max(a.x, b.x) + 60 && p.y > Math.min(a.y, b.y) - 60 && p.y < Math.max(a.y, b.y) + 60) odepchnijOdOdcinka(p, a, b, r + t);   // v552: płoty i mury z wzorców
  if (KOPIEC) for (const z of [...(KOPIEC.zderzenie ? [KOPIEC.zderzenie] : []), ...KOPIEC.boki, ...(KAMIEN_RYT ? [KAMIEN_RYT.zderzenie] : [])]) {   // kopiec i kamień: elipsy na ziemi (E0.3m: tylko Kurhan je ma)
    const dx = (p.x - z.x) / (z.rx + r), dy = (p.y - z.y) / (z.ry + r), q = Math.hypot(dx, dy);
    if (q < 1 && q > 0.0001) { p.x = z.x + dx / q * (z.rx + r); p.y = z.y + dy / q * (z.ry + r); }
  }
  const o = Math.hypot(p.x - OGNISKO.x, p.y - OGNISKO.y), mo = (bohater && CIASNO ? r0 : r) + OGNISKO.promien;
  if (bohater && M.ognisko && M.ognisko.krag) {   // v651: krąg kamieni leży na ziemi, więc widziany pod kątem jest spłaszczony: za ogniem jest więcej miejsca niż przy kole
    const [rx, ry, ox = 0, oy = 0] = M.ognisko.krag, kx = OGNISKO.x + ox, ky = OGNISKO.y + oy, dx = p.x - kx, dy = p.y - ky, e = Math.hypot(dx / (rx + r0), dy / (ry + r0 * 0.8)); if (e < 1 && e > 0.001) { p.x = kx + dx / e; p.y = ky + dy / e; }
  } else if (o < mo && o > 0.001) { p.x = OGNISKO.x + (p.x - OGNISKO.x) / o * mo; p.y = OGNISKO.y + (p.y - OGNISKO.y) / o * mo; }
  if (!(bohater && r0 === 14) && (r0 === 40 || ((r0 === 14 || r0 === 18) && !p.typ && !p.promien)) && WZORCE.length && !(r0 === 18 && (CHATA.wz && wIzbie(p) || CHATA_WIEDZMY && wIzbieWiedzmy(p)))) naWolnaZiemie(p);   // v652: pierwsza kartka zostaje w izbie (r 18), wcześniej lądowała na trawie za chatą   // v581: nie dla próbnych kroków bohatera przy ześlizgu   // v567: miejsce wstawania fali; v572: promień 14 (szermierz z ciemności wstawał w skale); v573: 18 (umarli wezwani przez Wędrowca wstawali w skale kopca i noc 4 się nie kończyła)
  p.x = Math.max(30, Math.min(SZER - 30, p.x)); p.y = Math.max(60, Math.min(WYS - 30, p.y));
  if (bohater && p.promien) { ostatniB.x = p.x; ostatniB.y = p.y; }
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
let wolneP = null, luzP = null, ziemiaP = null, odlP = null, odlKom = -1, odlP2 = null, odlKom2 = -1; const KUBLY = [];
function policzWolneP() {
  wolneP = new Uint8Array(PW * PH);
  const cw = CHATA_WIEDZMY, bylo = cw && cw.drzwiOtwarte;
  if (cw) cw.drzwiOtwarte = false;                       // drzwi zamknięte; ich odcinek zdejmujemy niżej, żeby było przejście
  const odc = cw && cw.drzwiOdc; if (cw) cw.drzwiOdc = [{ x: -9999, y: -9999 }, { x: -9998, y: -9999 }];
  for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) {
    const x = (i + 0.5) * DP, y = (j + 0.5) * DP; if (x < 30 || y < 60 || x > SZER - 30 || y > WYS - 30) continue;
    const q = { x, y }; zderzenia(q, 15, true);   // v565: 15 (było 12), bo potwory o promieniu 13–15 stawały w szparach, które na mapie dróg wyglądały na wolne; bohater ma 18
    if (Math.hypot(q.x - x, q.y - y) < 3 && !strefaChatyWiedzmy({ x, y })) wolneP[j * PW + i] = 1;   // v572: na pomost chaty wiedźmy potwory nie wchodzą (walka.js), a droga prowadziła przez niego i topielec stał na skraju do końca fali
  }
  if (cw) { cw.drzwiOdc = odc; cw.drzwiOtwarte = bylo; }
  // v566: małe wolne wysepki zamknięte w murach (do 40 pól) nie liczą się jako przejście: droga prowadziła do takiej kieszeni zamiast do celu
  let glowne = null;   // największy kawałek wolnej ziemi: tu mogą wstawać potwory
  { const znak = new Uint8Array(PW * PH), kol = [];
    for (let c = 0; c < PW * PH; c++) { if (!wolneP[c] || znak[c]) continue; kol.length = 0; kol.push(c); znak[c] = 1;
      for (let h = 0; h < kol.length; h++) { const i = kol[h] % PW, j = (kol[h] / PW) | 0; for (const [a, b] of SASIEDZI) { const n = krok(i, j, a, b); if (n >= 0 && !znak[n]) { znak[n] = 1; kol.push(n); } } }
      if (kol.length <= 40) for (const n of kol) wolneP[n] = 0; else if (kol.length > (glowne ? glowne.length : 0)) glowne = Int32Array.from(kol); } }
  // v555 (groby i mury mają teraz kolizję, a posągi i tędzy wrogowie stawali w szparach dla chudych): luzP = pole, wokół którego też jest wolno.
  // Droga przez pole przy ścianie kosztuje 3 zamiast 1, więc potwory trzymają się środka alejek, a szparą idą tylko, gdy innej drogi nie ma.
  luzP = new Uint8Array(PW * PH); for (let j = 1; j < PH - 1; j++) for (let i = 1; i < PW - 1; i++) { const c = j * PW + i; luzP[c] = wolneP[c] && wolneP[c - 1] && wolneP[c + 1] && wolneP[c - PW] && wolneP[c + PW] && wolneP[c - PW - 1] && wolneP[c - PW + 1] && wolneP[c + PW - 1] && wolneP[c + PW + 1] ? 1 : 0; }
  ziemiaP = new Uint8Array(PW * PH); if (glowne) for (const c of glowne) if (luzP[c]) ziemiaP[c] = 1;
}
// v567: miejsce, w którym wstaje fala (walka.js otworzPortal pyta o promień 40), nie może wypaść w skale ani pod murem: potwór stał tam
// do końca i fala się nie kończyła. Wtedy bierze najbliższe wolne miejsce, z którego da się dojść do reszty mapy.
function naWolnaZiemie(p) {
  if (!wolneP) policzWolneP();
  const i = (p.x / DP) | 0, j = (p.y / DP) | 0; if (ziemiaP[j * PW + i]) return; let naj = -1, nd = 1e9;
  for (let r = 1; r < 60 && r * r <= nd; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a += Math.abs(b) === r ? 1 : 2 * r) { const x = i + a, y = j + b, d = a * a + b * b; if (x >= 0 && y >= 0 && x < PW && y < PH && d < nd && ziemiaP[y * PW + x]) { nd = d; naj = y * PW + x; } }
  if (naj >= 0) { p.x = (naj % PW + 0.5) * DP; p.y = (((naj / PW) | 0) + 0.5) * DP; }
}
const SASIEDZI = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
function krok(i, j, a, b) { const n = (j + b) * PW + i + a; if (i + a < 0 || j + b < 0 || i + a >= PW || j + b >= PH || !wolneP[n]) return -1; if (a && b && (!wolneP[j * PW + i + a] || !wolneP[(j + b) * PW + i])) return -1; return n; }
function policzOdl(bi, bj, odlP, R) {
  odlP.fill(-1);
  // R: SPEC M1 (Sekcja 0): okno BFS ±75 pól (±1500 px) wokół bohatera zamiast całej mapy 8000×6000; v566: cała mapa tylko dla potworów spoza okna
  for (const q of KUBLY) if (q) q.length = 0; let ile = 0; const daj = (n, d) => { odlP[n] = d; (KUBLY[d] || (KUBLY[d] = [])).push(n); ile++; };
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const i = bi + a, j = bj + b; if (i >= 0 && j >= 0 && i < PW && j < PH && wolneP[j * PW + i] && odlP[j * PW + i] < 0) daj(j * PW + i, 0); }
  if (!ile) { let naj = -1, nd = 1e9;   // v566: cel (np. wędrowiec) stoi w zagłębieniu muru, bez wolnego pola obok: droga prowadzi do najbliższego wolnego pola, a nie donikąd
    for (let b = -8; b <= 8; b++) for (let a = -8; a <= 8; a++) { const i = bi + a, j = bj + b, d = a * a + b * b; if (i >= 0 && j >= 0 && i < PW && j < PH && d < nd && wolneP[j * PW + i]) { nd = d; naj = j * PW + i; } }
    if (naj >= 0) daj(naj, 0); }
  for (let d = 0; ile > 0; d++) { const kol = KUBLY[d]; if (!kol) continue;
    for (let h = 0; h < kol.length; h++) { const c = kol[h]; ile--; if (odlP[c] !== d) continue;   // v555: kubełki według kosztu (przy ścianie 3, w środku 1)
      const i = c % PW, j = (c / PW) | 0;
      for (const [a, b] of SASIEDZI) {
        const ni = i + a, nj = j + b;
        if (Math.abs(ni - bi) > R || Math.abs(nj - bj) > R) continue;
        const n = krok(i, j, a, b); if (n < 0) continue; const nd = d + (luzP[n] ? 1 : 3); if (odlP[n] < 0 || nd < odlP[n]) daj(n, nd);
      }
    }
  }
}
function widac(ax, ay, bx, by, gruby = false) {                          // prosta od potwora do bohatera idzie tylko po wolnych polach
  const d = Math.hypot(bx - ax, by - ay), n = Math.ceil(d / 10);
  for (let k = 1; k < n; k++) { const x = ax + (bx - ax) * k / n, y = ay + (by - ay) * k / n; const c = ((y / DP) | 0) * PW + ((x / DP) | 0); if (!wolneP[c] || (gruby && k < 13 && !luzP[c])) return false; }   // v555: tęgi wróg (promień > 15) potrzebuje luzu na najbliższych 120 j.
  return true;
}
// Punkt, ku któremu potwór ma iść, albo null: wtedy prosto na bohatera.
export function drogaPotwora(e, b) {
  if (!wolneP) policzWolneP();
  const bi = (b.x / DP) | 0, bj = (b.y / DP) | 0;
  const kom = bj * PW + bi;
  if (kom !== odlKom) {   // v566: dwie mapy na zmianę (bohater i wędrowiec), bo przy jednej liczyła się od nowa dla każdego potwora
    [odlP, odlP2] = [odlP2, odlP]; [odlKom, odlKom2] = [odlKom2, odlKom];
    if (kom !== odlKom) { odlKom = kom; odlP = odlP || new Int16Array(PW * PH); policzOdl(bi, bj, odlP, 75); }
  }
  const i = (e.x / DP) | 0, j = (e.y / DP) | 0, c = j * PW + i;
  if (i < 0 || j < 0 || i >= PW || j >= PH) return null;
  // v572: potwór trzyma się wybranej drogi, dopóki nie dojdzie do punktu (albo przez ułamek sekundy, gdy idzie prosto). Wcześniej wybierał od nowa w każdej klatce
  // i na granicy dwóch pól raz szedł w lewo, raz w prawo: stał w miejscu, a fala się nie kończyła. n: ile wywołań (klatek) trzyma wybór.
  const z = e.typ && e.obrana; if (odlP[c] >= 0 && odlP[c] <= 2) { e.obrana = null; return null; }
  if (z && z.n-- > 0) { if (z.prosto) return naWprost(e, b); if (Math.hypot(z.x - e.x, z.y - e.y) > 7) return z; }
  const wez = (n, o) => { if (o && e.typ) e.obrana = { ...o, n }; return o; }; e.obrana = null;
  if (odlP[c] < 0) {                                       // stoi na polu zajętym (przy ścianie, pod pniem): idzie na najlepsze wolne pole obok
    const naj = wolneObok(odlP, i, j, e, kom);
    return naj < 0 ? zDaleka(i, j, c, bi, bj, e) : wez(40, { x: (naj % PW + 0.5) * DP, y: (((naj / PW) | 0) + 0.5) * DP });
  }
  if (widac(e.x, e.y, b.x, b.y, (e.promien || 0) > 15)) { if (widac(e.x, e.y, b.x, b.y, true)) return null; if (!e.typ) return null; wez(25, { prosto: 1 }); return naWprost(e, b); }
  return wez(15, wDol(odlP, i, j, c));
}
// obok przeszkody potwór idzie do bohatera po prostej, a nie łukiem (walka.js zatacza łuk, gdy dostaje null), bo łuk wprowadzał go na przeszkodę
function naWprost(e, b) { const dx = b.x - e.x, dy = b.y - e.y, d = Math.hypot(dx, dy) || 1, m = Math.min(d, 120); return { x: e.x + dx / d * m, y: e.y + dy / d * m }; }
// Najlepsze wolne pole obok zajętego. v566: pole po drugiej stronie muru się nie liczy, bo potwór przy cienkim murku szedł na nie i stał w miejscu.
// v567: sprawdza to prosta od potwora do pola (nie same pola), a wynik pamięta, dopóki potwór stoi na tym samym polu i cel też.
const PRZY_MURZE = new WeakMap();
function prosto(e, n) {
  const x = (n % PW + 0.5) * DP, y = (((n / PW) | 0) + 0.5) * DP, d = Math.hypot(x - e.x, y - e.y), k = Math.ceil(d / 9), q = {}, r = Math.max(5, (e.promien || 8) - 3);   // v572: szparą, w której potwór się nie mieści, nie przejdzie (było 5 dla każdego)
  for (let s = 1; s < k; s++) { const px = e.x + (x - e.x) * s / k, py = e.y + (y - e.y) * s / k; q.x = px; q.y = py; zderzenia(q, r, true); if (Math.hypot(q.x - px, q.y - py) > 2) return false; }
  return true;
}
function wolneObok(T, i, j, e, klucz) {
  const c = j * PW + i, z = PRZY_MURZE.get(e); if (z && z.c === c && z.klucz === klucz && z.T === T) return z.naj;
  const L = []; for (let bb = -5; bb <= 5; bb++) for (let a = -5; a <= 5; a++) { const x = i + a, y = j + bb, n = y * PW + x; if (x >= 0 && y >= 0 && x < PW && y < PH && T[n] >= 0) L.push([Math.max(Math.abs(a), Math.abs(bb)) <= 2 ? T[n] : 1e6 + a * a + bb * bb, n]); }
  L.sort((a, b) => a[0] - b[0]); let naj = L.length ? L[0][1] : -1; for (const [, n] of L) if (prosto(e, n)) { naj = n; break; }
  PRZY_MURZE.set(e, { c, klucz, T, naj }); return naj;
}
function wDol(T, i, j, c) {
  let k = c, ki = i, kj = j;
  for (let s = 0, ile = luzP[c] ? 3 : 1; s < ile; s++) {   // trzy pola w dół odległości: gładszy skręt niż pole po polu; v566: przy samej ścianie po jednym, bo skrót przez róg zatrzymywał potwora
    let naj = -1;
    for (const [a, bb] of SASIEDZI) { const n = krok(ki, kj, a, bb); if (n >= 0 && T[n] >= 0 && T[n] < T[k] && (naj < 0 || T[n] < T[naj])) naj = n; }
    if (naj < 0) break; k = naj; ki = k % PW; kj = (k / PW) | 0;
  }
  return k === c ? null : { x: (ki + 0.5) * DP, y: (kj + 0.5) * DP };
}
// v566: potwór dalej niż okno (1500 j.) szedł prosto na bohatera i stawał pod murem albo na skraju urwiska, a fala nie mogła się skończyć.
// Teraz taki potwór ma drogę po całej mapie. Liczymy ją tylko wtedy, gdy ktoś jej potrzebuje, i na nowo dopiero, gdy bohater odejdzie o 600 j.
const DALEKIE = [];   // dwie mapy: osobno dla bohatera i dla wędrowca, który idzie gdzie indziej
function zDaleka(i, j, c, bi, bj, e) {
  let q = DALEKIE.find(o => Math.max(Math.abs(bi - o.i), Math.abs(bj - o.j)) <= 30);
  if (!q) { q = DALEKIE.length < 2 ? { t: new Int16Array(PW * PH) } : DALEKIE.shift(); q.i = bi; q.j = bj; policzOdl(bi, bj, q.t, Infinity); DALEKIE.push(q); }
  if (q.t[c] >= 0) return wDol(q.t, i, j, c);
  const naj = wolneObok(q.t, i, j, e, q.j * PW + q.i);
  return naj < 0 ? null : { x: (naj % PW + 0.5) * DP, y: (((naj / PW) | 0) + 0.5) * DP };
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
export const KARTKA_START = M.kartkaStart ? kopia(M.kartkaStart) : null;   // pierwsza kartka na bagnie: w izbie wiedźmy, przy stole (rozdzialy/bagno.js)
export const MIEJSCA = M.miejsca.map(zMapy);   // E0.3d–f: miejsca w plikach rozdziałów
// v231: noce Kurhanu etapami. Do każdej nocy trzeba obejrzeć tylko swój obóz; reszta mapy to opcja (zwiedzanie).
function miejscaNocy() {
  // plan 5.1–5.2: obóz bez „obejrzyj ognisko / drewno”; przed każdą nocą 2–3 miejsca do znalezienia po mapie, z historią i nagrodą
  // E0.3k: która noc dla którego miejsca i myśli przy ognisku i drewnie w rozdzialy/kurhan.js (mapa.noce)
  const { miejsca: NOC_MIEJSC, zawszeOpcja: ZAWSZE, ognisko: OGN, stos: STOS } = M.noce;
  for (const m of MIEJSCA) {
    if (m.id in NOC_MIEJSC) m.opcja = NOC_MIEJSC[m.id] !== NOC_KURHANU;
    else if (ZAWSZE.includes(m.id)) m.opcja = true;
    if (m.id === 'ognisko' && OGN[NOC_KURHANU]) m.mysl = OGN[NOC_KURHANU];
    if (m.id === 'stos' && STOS[NOC_KURHANU]) m.mysl = STOS[NOC_KURHANU];
    if (m.id === 'ognisko') { m.x = OGNISKO.x; m.y = OGNISKO.y + 20; }
    if (m.id === 'stos') { m.x = STOS_DREWNA.x; m.y = STOS_DREWNA.y; }
  }
}
if (M.noce) miejscaNocy();
// v241 (Patryk, 2 XII 23:35: „6–10 s czarnego ekranu przy przejściach między obozami, tak nie może być”): kolejna noc Kurhanu
// zaczyna się w tej samej grze, bez przeładowania strony. Obóz (ognisko, drewno, mgły, handlarz, miejsca do obejrzenia)
// przenosi się do następnego miejsca z OBOZY; świat i grafiki zostają. Zwraca przesunięcie ogniska (dla rysowania).
export function ustawNocKurhanu(n) {
  if (!OBOZY.length) return { dx: 0, dy: 0 };   // E0.3m: noce z wędrówką między obozami ma tylko Kurhan
  NOC_KURHANU = Math.max(1, Math.min(4, n));
  const o = OBOZY[NOC_KURHANU - 1], dx = o.x - OGNISKO.x, dy = o.y - OGNISKO.y;
  OGNISKO.x = o.x; OGNISKO.y = o.y;
  ustawOboz(NOC_KURHANU); const st = miejsceStosu(), stos = [st.x - STOS_DREWNA.x, st.y - STOS_DREWNA.y];   // v571: graty stoją w miejscach nowej nocy, a ich kolizje idą za nimi
  const kom = d => ((d.x / KOM) | 0) * 1000 + ((d.y / KOM) | 0), nowe = kolaObozu();
  OBOZ_KOLA.forEach((d, i) => { const l = siatka.get(kom(d)), j = l ? l.indexOf(d) : -1; if (j >= 0) l.splice(j, 1); d.x = nowe[i].x; d.y = nowe[i].y; const k = kom(d); (siatka.get(k) || siatka.set(k, []).get(k)).push(d); });
  START.x += dx; START.y += dy; STOS_DREWNA.x = st.x; STOS_DREWNA.y = st.y;
  for (const k in MGLY) { MGLY[k].x += dx; MGLY[k].y += dy; }
  const d = RZECZY.find(r => r.rys === 'drewno'); if (d) { d.x = STOS_DREWNA.x; d.y = STOS_DREWNA.y; }
  Object.assign(MIEJSCE_HANDLARZA, liczHandlarza());
  miejscaNocy();
  // przy nowym ognisku i drewnie nic nie rośnie (przy starcie strony pomijało je losowanie ozdób)
  const wolne = (x, y) => Math.hypot(x - OGNISKO.x, (y - OGNISKO.y) * 1.4) < 130 || Math.hypot(x - STOS_DREWNA.x, y - STOS_DREWNA.y) < 50;
  for (const l of siatka.values()) for (let i = l.length - 1; i >= 0; i--) if (l[i].niski && KRZAKI.includes(l[i]) && wolne(l[i].x, l[i].y)) l.splice(i, 1);
  for (const z of OZDOBY) if (wolne(z.x, z.y)) z.ukryta = true;
  dojscie = null;
  return { dx, dy, wolne, stos };
}
// v252: handlarz Kurhanu liczony jeszcze raz, kiedy siatka zderzeń już jest (obóz z dala od drogi stawia go na okręgu wokół ognia)
if (M.handlarzPrzyObozie) Object.assign(MIEJSCE_HANDLARZA, liczHandlarza());
