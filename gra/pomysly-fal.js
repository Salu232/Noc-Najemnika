// v642 (PLAN_CALOSC_I_KOLEJNE_RUCHY §1, Sal 23 XII): każda fala Kurhanu ma swoją zasadę. Zasady wpisuje się w rozdzialy/kurhan.js:
//   fala:  wejscie: 'strony' (z dwóch stron naraz) | 'drzwi' (z drzwi domów) | 'kopiec' (od strony kopca)
//   grupa: pom: 'czai'   szermierz stoi za plecami innych i wchodzi, gdy bohater się odsłoni
//               'wladca' Całunnik, który rządzi falą (dwa razy więcej życia)
//               'kolo'   stoją w kole, dopóki żyje Całunnik; rzucają się, gdy złapie bohatera
//               'czolo'  posąg na czele rzędu, 'rzad' idą za nim gęsiego
//               'biegnie' umarlak biegnie, za to szybciej pada
import { ETAPY } from './dane.js';
import { BUDOWLE, DRZWI, OGNISKO, WEJSCIE_KOPCA, swiatPodstawy, zderzenia } from './swiat.js';

export const POMYSL = {
  strony: { rozrzut: 0.3, od: 300, do: 400 },
  drzwi: { od: 230, do: 950, ile: 4, przed: 46 },
  kopiec: { od: 430, do: 470 },
  czai: { pierscien: 285, zBliska: 130, wypad: 3.6, najdluzej: 9, odstep: 1.1, sila: 25, zostalo: 2 },
  kolo: { pierscien: 205, zBliska: 120, rzut: 2.6, szybciej: 1.5, znudzi: 11, wpadaja: 4 },
  rzad: { odstep: 50, posag: 1.55, najdluzej: 16, peka: 215, zBliska: 105 },
  wladca: { zycie: 2 },
  biegnie: { szybkosc: 1.65, zycie: 0.7 },
};

const fala = gra => ETAPY[gra.etap] || {};

let drzwiMiasta = null;
function drzwi() {   // punkt przed progiem każdego domu
  if (drzwiMiasta) return drzwiMiasta;
  drzwiMiasta = BUDOWLE.filter(b => /^dom-/.test(b.rys) && b.podst && DRZWI[b.rys]).map(b => {
    const [sc, gdzie] = DRZWI[b.rys], w = swiatPodstawy(b)[0], A = w[sc], B = w[(sc + 1) % w.length];
    const m = { x: A.x + (B.x - A.x) * gdzie, y: A.y + (B.y - A.y) * gdzie }, sx = w.reduce((s, p) => s + p.x, 0) / w.length, sy = w.reduce((s, p) => s + p.y, 0) / w.length;
    const d = Math.hypot(m.x - sx, m.y - sy) || 1, p = { x: m.x + (m.x - sx) / d * POMYSL.drzwi.przed, y: m.y + (m.y - sy) / d * POMYSL.drzwi.przed };
    zderzenia(p, 18); return p;
  });
  return drzwiMiasta;
}

export function zacznijPomysl(gra) { gra.pomysl = { os: Math.random() * Math.PI * 2, nr: 0, rzadOd: null, peklo: false, zlapalO: 0, wypadO: -9, czaj: 0 }; }

// Miejsce wyjścia grupki. null: zwykłe miejsce wokół bohatera.
export function miejscePomyslu(gra, sr) {
  const W = fala(gra).wejscie, P = gra.pomysl; if (!W || !P) return null;
  const nr = P.nr++;
  if (W === 'strony') {
    const S = POMYSL.strony, a = P.os + (nr % 2) * Math.PI + (Math.random() * 2 - 1) * S.rozrzut, d = S.od + Math.random() * (S.do - S.od);
    const c = { x: sr.x + Math.cos(a) * d, y: sr.y + Math.sin(a) * d * 0.75 }; zderzenia(c, 40);
    return Math.hypot(c.x - sr.x, c.y - sr.y) > 170 ? c : null;
  }
  if (W === 'drzwi') {
    const D = POMYSL.drzwi, l = drzwi().map(p => ({ p, d: Math.hypot(p.x - sr.x, p.y - sr.y) })).filter(o => o.d > D.od && o.d < D.do).sort((a, b) => a.d - b.d).slice(0, D.ile);
    return l.length ? { ...l[nr % l.length].p } : null;
  }
  if (W === 'kopiec' && WEJSCIE_KOPCA) {
    const K = POMYSL.kopiec, a = Math.atan2(WEJSCIE_KOPCA.y - sr.y, WEJSCIE_KOPCA.x - sr.x), doK = Math.hypot(WEJSCIE_KOPCA.x - sr.x, WEJSCIE_KOPCA.y - sr.y);
    if (doK < 260) return null;
    const d = Math.min(doK, K.od + Math.random() * (K.do - K.od)), c = { x: sr.x + Math.cos(a) * d, y: sr.y + Math.sin(a) * d }; zderzenia(c, 40);
    return Math.hypot(c.x - sr.x, c.y - sr.y) > 200 && Math.hypot(c.x - OGNISKO.x, c.y - OGNISKO.y) > 150 ? c : null;
  }
  return null;
}

// Nowy potwór dostaje swoją rolę.
export function dajRole(gra, e, pom) {
  if (!pom) return e; e.pom = pom; e.pomOd = gra.czas;
  if (pom === 'biegnie') { e.szybkosc *= POMYSL.biegnie.szybkosc; e.zycie = e.zycieMax = Math.max(1, Math.round(e.zycie * POMYSL.biegnie.zycie)); e.biegnie = true; e.pom = null; }
  if (pom === 'wladca') { e.zycie *= POMYSL.wladca.zycie; e.zycieMax = e.zycie; e.pom = null; }
  if (pom === 'czolo' || pom === 'rzad') { const P = gra.pomysl; if (P.rzadOd == null || P.peklo) { P.rzadOd = gra.czas; P.peklo = false; P.numer = 0; } e.wRzedzie = P.numer++; }
  return e;
}

const zywy = o => o.stan !== 'martwy' && o.zycie > 0;
const odslonil = b => b.zycie > 0 && ((b.stan === 'cios' && b.cios && (b.cios.mocny || b.cios.faza === 'laduje')) || b.stan === 'zachwiany' || b.chwyt > 0 || b.sila < POMYSL.czai.sila || b.flash > 0.05);

// Ruch według zasady. null: idzie i bije jak zawsze. Inaczej { ax, ay } i w tej chwili nie zaczyna ciosu.
export function ruchPomyslu(gra, e, b, dx, dy, d, szyb) {
  const P = gra.pomysl; if (!P || !e.pom || gra.faza !== 'walka') return null;
  const T = gra.czas;
  if (e.pom === 'czai') {
    const C = POMYSL.czai; if (T < (e.wypadDo || 0)) return null;
    if (e.wypadDo) { e.wypadDo = 0; e.pomOd = T; }
    const inni = gra.wrogowie.filter(o => o !== e && o.pom !== 'czai' && !o.typ.duch && zywy(o));
    if (inni.length <= C.zostalo) { if (!gra.kolejka.length || inni.length === 0) return null; }
    if (d < C.zBliska || T - e.pomOd > C.najdluzej || (d < C.pierscien + 90 && T - P.wypadO > C.odstep && odslonil(b))) {
      e.wypadDo = T + C.wypad; P.wypadO = T; gra.zdarzenia.push({ typ: 'postawa', x: e.x, y: e.y, niska: false, maly: true, kat: Math.atan2(dy, dx) }); return null;
    }
    // miejsce za plecami pozostałych, patrząc od bohatera
    let sx = 0, sy = 0; for (const o of inni) { sx += o.x - b.x; sy += o.y - b.y; }
    const a0 = inni.length && Math.hypot(sx, sy) > 20 ? Math.atan2(sy, sx) : Math.atan2(-dy, -dx), a = a0 + (e.bok || 1) * 0.35 + Math.sin(T * 0.7 + e.anim) * 0.15;
    return doPunktu(e, b.x + Math.cos(a) * C.pierscien, b.y + Math.sin(a) * C.pierscien, szyb * 0.85, 26);
  }
  if (e.pom === 'kolo') {
    const K = POMYSL.kolo;
    if (!gra.wrogowie.some(o => o.typ.nazwa === 'calunnik' && zywy(o))) { if (gra.kolejka.some(q => q.typ === 'calunnik' && q.gdy == null)) return trzymaKolo(gra, e, b, dx, dy, d, szyb); e.pom = null; return null; }
    if (b.chwyt > 0) P.zlapalO = T;
    if (T - (P.zlapalO || -99) < K.rzut) { if (d < 95) return null; const f = szyb * K.szybciej / d; return { ax: dx * f, ay: dy * f, bije: true }; }
    if (!P.koloOd) P.koloOd = T;
    const od = T - Math.max(P.koloOd, P.zlapalO || 0) - K.znudzi;
    if (od > 0) { if (od > K.wpadaja) { P.koloOd = T; } return null; }
    return trzymaKolo(gra, e, b, dx, dy, d, szyb);
  }
  if (e.pom === 'czolo' || e.pom === 'rzad') {
    const R = POMYSL.rzad, rz = gra.wrogowie.filter(o => o.wRzedzie != null && o.pom && zywy(o)).sort((a, c) => a.wRzedzie - c.wRzedzie), L = rz[0];
    if (!P.peklo && (T - P.rzadOd > R.najdluzej || !L || L.pom !== 'czolo' || Math.hypot(L.x - b.x, L.y - b.y) < R.peka)) P.peklo = true;
    if (P.peklo) { e.pom = null; return null; }
    if (d < R.zBliska) { e.pom = null; return null; }
    if (e === L) { const f = szyb * R.posag / d; return { ax: dx * f, ay: dy * f }; }
    const przed = rz[rz.indexOf(e) - 1]; if (!przed) return null;
    const ux = przed.x - b.x, uy = przed.y - b.y, ud = Math.hypot(ux, uy) || 1;
    return doPunktu(e, przed.x + ux / ud * R.odstep, przed.y + uy / ud * R.odstep, Math.min(szyb * 1.25, L.szybkosc * R.posag * 1.35), 8);
  }
  return null;
}
function trzymaKolo(gra, e, b, dx, dy, d, szyb) {
  const K = POMYSL.kolo; if (d < K.zBliska) return null;
  if (d > K.pierscien + 60) return null;                                    // z daleka podchodzi jak zawsze
  const r = (d - K.pierscien) / 60, st = e.bok || 1;                        // na pierścieniu krąży powoli
  return { ax: (dx / d) * szyb * r - (dy / d) * szyb * 0.4 * st, ay: (dy / d) * szyb * r + (dx / d) * szyb * 0.4 * st };
}
function doPunktu(e, x, y, v, blisko) {
  const ux = x - e.x, uy = y - e.y, u = Math.hypot(ux, uy); if (u < 3) return { ax: 0, ay: 0 };
  const f = v * Math.min(1, u / blisko) / u; return { ax: ux * f, ay: uy * f };
}
