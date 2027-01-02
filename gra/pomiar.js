// E0.1 (Etap 0, 12 XII, Patryk): tryb pomiarowy. Włącza się tylko z ?pomiar w adresie.
// Wyłącznie czyta stan gry (gra) i zdarzenia klatki. Niczego w grze nie zmienia, więc rozgrywka jest identyczna z pomiarem i bez.
// Co mierzy:
// - FPS i czasy klatek: średnia, najdłuższa klatka, p99, liczba klatek > 33 ms i > 50 ms (z czasem gry, kiedy była najdłuższa),
//   lista klatek > 50 ms z tym, co się wtedy działo (np. pierwszy raz na ekranie kolos); przerwy > 1 s (schowane okno) pomijane,
// - na każdą noc / falę: czas walki, monety, doświadczenie, Skaza (gra.przemiana), zabici, upadki, parowania,
// - fazy ciosu bohatera: ile realnie trwał zamach / ładowanie / cięcie / powrót dla każdego etapu serii.
// Jak odczytać:
// - w konsoli przeglądarki: __pomiar.raport() albo __pomiar.tabela(),
// - F9 zapisuje raport do pliku pomiar-noc-*.json (do wysłania Bratu),
// - F8 włącza i wyłącza mały licznik u góry ekranu (liczby bieżącej fazy: fala / przerwa; nowa faza = liczy od zera),
// - F7 zeruje cały pomiar.

import { klatkaGlebia25D } from './glebia25d.js';

const WLACZONY = typeof location !== 'undefined' && new URLSearchParams(location.search).has('pomiar');

const stan = {
  start: 0, ostatniaKlatka: 0, klatki: 0, sumaMs: 0, najdluzszaMs: 0, najdluzszaKiedy: null,
  ponad33: 0, ponad50: 0, okno: [], fps: 0,
  hist: new Uint32Array(251), // paczka FPS: czasy klatek co 1 ms (0..249, 250 = dłużej) do p99
  dlugie: [], // paczka FPS: klatki > 50 ms z tym, co było wtedy na ekranie (do 40 sztuk)
  przerwy: 0, // przerwy > 1 s (okno schowane, zminimalizowane): nie liczą się jako klatki
  typyWidziane: new Set(),
  odcinki: [], // zamknięte odcinki (fale / przerwy / noce)
  odcinek: null, // bieżący odcinek
  fazy: {}, // 'etap1.zamach' -> { n, suma, min, max }
  cios: null, // bieżąca faza ciosu bohatera { klucz, od }
  zdarzenia: {}, // licznik typów zdarzeń
  licznik: null,
};

const teraz = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const zaokr = (v, n = 2) => Math.round(v * 10 ** n) / 10 ** n;

function migawka(gra) {
  const s = gra.statystyki || {};
  return {
    monety: s.monety || 0, grosze: gra.grosze || 0, dosw: s.dosw || 0, skaza: gra.przemiana || 0,
    zabici: s.zabici || 0, upadki: s.upadki || 0, parowania: s.parowania || 0,
  };
}

function otworzOdcinek(gra) {
  stan.odcinek = { faza: gra.faza, etap: gra.etap, odCzasuGry: gra.czas || 0, odMs: teraz(), na: migawka(gra), klatki: 0, sumaMs: 0, najdluzszaMs: 0, ponad33: 0, ponad50: 0, hist: new Uint32Array(251) };
}

function zamknijOdcinek(gra) {
  const o = stan.odcinek; if (!o) return;
  const k = migawka(gra), r = {};
  for (const p of Object.keys(k)) r[p] = p === 'skaza' ? zaokr((k[p] - o.na[p]) * 100, 2) : k[p] - o.na[p];
  const wpis = {
    faza: o.faza, etap: o.etap, czasGry_s: zaokr((gra.czas || 0) - o.odCzasuGry), czasRealny_s: zaokr((teraz() - o.odMs) / 1000),
    monety: r.monety, dosw: r.dosw, skaza_pp: r.skaza, skaza_po_proc: zaokr(k.skaza * 100, 1), zabici: r.zabici, upadki: r.upadki, parowania: r.parowania,
    sredniaKlatka_ms: o.klatki ? zaokr(o.sumaMs / o.klatki, 1) : 0, najdluzszaKlatka_ms: zaokr(o.najdluzszaMs, 1), klatek_ponad33ms: o.ponad33, klatek_ponad50ms: o.ponad50,
    p99_ms: percentyl(o.hist, 0.99), fps_srednio: o.sumaMs ? zaokr(o.klatki * 1000 / o.sumaMs, 0) : 0,
  };
  stan.odcinki.push(wpis);
  if (o.faza === 'walka') console.log(`[pomiar] fala ${o.etap + 1}: ${wpis.czasGry_s} s walki, monety +${wpis.monety}, dośw. +${wpis.dosw}, Skaza ${wpis.skaza_pp >= 0 ? '+' : ''}${wpis.skaza_pp} pp (teraz ${wpis.skaza_po_proc}%), najdłuższa klatka ${wpis.najdluzszaKlatka_ms} ms`);
  stan.odcinek = null;
}

// p-ty percentyl czasu klatki z histogramu (co 1 ms): np. p99 = 99% klatek było krótszych
function percentyl(h, p) { let n = 0; for (const v of h) n += v; if (!n) return 0; let s = 0; for (let i = 0; i < h.length; i++) { s += h[i]; if (s >= n * p) return i + 1; } return h.length; }

function mierzCios(gra) {
  const b = gra.bohater, c = b && b.stan === 'cios' ? b.cios : null;
  const klucz = c ? `${c.mocny ? 'mocny' : 'etap' + (c.etap || 1)}.${c.faza}` : null;
  const t = gra.czas || 0;
  if (stan.cios && stan.cios.klucz !== klucz) {
    const d = t - stan.cios.od, f = stan.fazy[stan.cios.klucz] || (stan.fazy[stan.cios.klucz] = { n: 0, suma: 0, min: 1e9, max: 0 });
    f.n++; f.suma += d; f.min = Math.min(f.min, d); f.max = Math.max(f.max, d);
    stan.cios = null;
  }
  if (klucz && !stan.cios) stan.cios = { klucz, od: t };
}

function pokazLicznik() {
  if (typeof document === 'undefined') return;
  if (!stan.licznik) {
    const d = document.createElement('div');
    d.id = 'pomiar-licznik';
    d.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:6px;z-index:99999;font:12px/1.3 monospace;color:#e8e0c8;background:rgba(0,0,0,.6);padding:3px 6px;pointer-events:none;white-space:pre';
    d.textContent = 'pomiar…'; document.body.appendChild(d); stan.licznik = d; return;
  }
  stan.licznik.hidden = !stan.licznik.hidden;
}

function zapiszPlik() {
  const blob = new Blob([JSON.stringify(raport(), null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = `pomiar-noc-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}.json`;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

export function raport() {
  const fazy = {};
  for (const [k, f] of Object.entries(stan.fazy)) fazy[k] = { razy: f.n, srednio_ms: Math.round(f.suma / f.n * 1000), min_ms: Math.round(f.min * 1000), max_ms: Math.round(f.max * 1000) };
  return {
    wersja: 1, adres: typeof location !== 'undefined' ? location.search : '',
    klatki: { razem: stan.klatki, srednia_ms: stan.klatki ? zaokr(stan.sumaMs / stan.klatki, 1) : 0, najdluzsza_ms: zaokr(stan.najdluzszaMs, 1), najdluzsza_kiedy: stan.najdluzszaKiedy, ponad33ms: stan.ponad33, ponad50ms: stan.ponad50, fps_teraz: stan.fps, p99_ms: percentyl(stan.hist, 0.99), przerwy_okna: stan.przerwy },
    dlugieKlatki: stan.dlugie.slice(),
    odcinki: stan.odcinki.slice(), fazyCiosu: fazy, zdarzenia: { ...stan.zdarzenia },
  };
}

export function pomiarWlaczony() { return WLACZONY; }

// Wołane raz na klatkę z main.js, po aktualizacji gry. zd = zdarzenia tej klatki (tylko do odczytu).
export function pomiarKlatki(gra, zd) {
  try { klatkaGlebia25D(gra, zd); } catch (e) { /* warstwa 2.5D nie może nigdy zablokować gry */ }
  if (!WLACZONY || !gra) return;
  const t = teraz();
  if (!stan.start) { stan.start = stan.ostatniaKlatka = t; otworzOdcinek(gra); return; }
  const ms = t - stan.ostatniaKlatka; stan.ostatniaKlatka = t;
  // paczka FPS (12 XII): przerwa > 1 s to schowane albo zminimalizowane okno (przeglądarka wtedy nie rysuje), a nie klatka gry
  if (ms > 1000) { stan.przerwy++; return; }
  stan.hist[Math.min(250, Math.floor(ms))]++; if (stan.odcinek) stan.odcinek.hist[Math.min(250, Math.floor(ms))]++;
  const nowe = []; for (const e of gra.wrogowie || []) { const n = e.typ && e.typ.nazwa; if (n && !stan.typyWidziane.has(n)) { stan.typyWidziane.add(n); nowe.push(n); } }
  if (ms > 50 && stan.dlugie.length < 40) stan.dlugie.push({ ms: zaokr(ms, 1), czasRealny_s: zaokr((t - stan.start) / 1000, 1), faza: gra.faza, etap: gra.etap, wrogow: (gra.wrogowie || []).length, nowiWrogowie: nowe.join(',') || undefined, zdarzenia: zd && zd.length ? [...new Set(zd.map(z => z.typ))].join(',') : undefined });
  stan.klatki++; stan.sumaMs += ms;
  if (ms > stan.najdluzszaMs) { stan.najdluzszaMs = ms; stan.najdluzszaKiedy = { czasRealny_s: zaokr((t - stan.start) / 1000, 1), faza: gra.faza, etap: gra.etap, wrogow: (gra.wrogowie || []).length }; }
  if (ms > 33) stan.ponad33++; if (ms > 50) stan.ponad50++;
  stan.okno.push(t); while (stan.okno.length && t - stan.okno[0] > 1000) stan.okno.shift(); stan.fps = stan.okno.length;
  const o = stan.odcinek;
  if (o) { o.klatki++; o.sumaMs += ms; if (ms > o.najdluzszaMs) o.najdluzszaMs = ms; if (ms > 33) o.ponad33++; if (ms > 50) o.ponad50++; }
  if (!o || o.faza !== gra.faza || o.etap !== gra.etap) { zamknijOdcinek(gra); otworzOdcinek(gra); }
  mierzCios(gra);
  if (zd) for (const z of zd) stan.zdarzenia[z.typ] = (stan.zdarzenia[z.typ] || 0) + 1;
  if (stan.licznik && !stan.licznik.hidden && stan.klatki % 15 === 0) {
    stan.licznik.textContent = `FPS ${stan.fps}  ta faza: najdłuższa ${zaokr(stan.odcinek ? stan.odcinek.najdluzszaMs : 0, 0)} ms  p99 ${stan.odcinek ? percentyl(stan.odcinek.hist, 0.99) : 0} ms  >50ms: ${stan.odcinek ? stan.odcinek.ponad50 : 0}\n${gra.faza} ${gra.etap + 1}  Skaza ${zaokr((gra.przemiana || 0) * 100, 1)}%  monety ${gra.grosze || 0}`;
  }
}

if (WLACZONY && typeof window !== 'undefined') {
  window.__pomiar = {
    raport, tabela: () => { const r = raport(); console.table(r.odcinki); console.table(r.fazyCiosu); if (r.dlugieKlatki.length) console.table(r.dlugieKlatki); return r.klatki; },
    zeruj: () => { const l = stan.licznik; Object.assign(stan, { start: 0, klatki: 0, sumaMs: 0, najdluzszaMs: 0, najdluzszaKiedy: null, ponad33: 0, ponad50: 0, okno: [], odcinki: [], odcinek: null, fazy: {}, cios: null, zdarzenia: {}, hist: new Uint32Array(251), dlugie: [], przerwy: 0, typyWidziane: new Set() }); stan.licznik = l; },
  };
  addEventListener('keydown', e => {
    if (e.code === 'F8') { e.preventDefault(); pokazLicznik(); }
    else if (e.code === 'F7') { e.preventDefault(); window.__pomiar.zeruj(); console.log('[pomiar] wyzerowany (F7)'); }
    else if (e.code === 'F9') { e.preventDefault(); zapiszPlik(); }
  });
  console.log('[pomiar] tryb pomiarowy włączony: F8 licznik, F7 zerowanie, F9 zapis raportu do pliku, w konsoli __pomiar.tabela()');
}
