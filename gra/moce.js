// v671 (PLAN_FALE_POLANA §2, Sal 23 XII: „potwory mocno określić mocą, czym się wyróżniają”): moce potworów z Polany.
// Włącza je cecha `moce` w rozdziale (gra/rozdzialy/polana.js). Liczby w dane.js (WATAHA). Tu sama logika, bez rysowania.
import { WATAHA, SKOK_BESTII, NIC, GORA, MOCE_TRUDNOSC, trudnosc } from './dane.js';
const moc = () => MOCE_TRUDNOSC[trudnosc()] || MOCE_TRUDNOSC.zwykla;   // v677

const ghulNaNogach = e => e.typ.nazwa === 'ghul' && e.zycie > 0 && e.stan !== 'martwy' && e.stan !== 'wynurza';

// Szał krwi: gdy tylu ghuli (szalOd) stanie blisko bohatera, wszystkie w pobliżu wpadają w szał (e.szal). Mija, gdy bohater się wyrwie albo zabije jednego.
export function szalGhuli(gra, dt, wolno) {
  const b = gra.bohater; let blisko = 0;
  for (const e of gra.wrogowie) if (ghulNaNogach(e)) { e.ghulD = Math.hypot(e.x - b.x, e.y - b.y); if (e.ghulD < WATAHA.promien && !e.naWedr) blisko++; }
  if (!gra.szal) {
    if (!wolno || blisko < moc().szalOd || gra.czas < (gra.szalPo || 0) || b.stan === 'upadl' || b.zycie <= 0) return;
    gra.szal = { luzem: 0 };
    let pierwszy = true;
    for (const e of gra.wrogowie) if (ghulNaNogach(e) && e.ghulD < WATAHA.zasieg) { e.szal = true; gra.zdarzenia.push({ typ: 'szal', x: e.x, y: e.y, pierwszy }); pierwszy = false; }
    return;
  }
  if (gra.szal.gasnie != null && (gra.szal.gasnie -= dt) <= 0) { koniecSzalu(gra); return; }   // v677: na Średniej szał trwa jeszcze chwilę po śmierci jednego
  gra.szal.luzem = blisko < moc().szalOd ? gra.szal.luzem + dt : 0;
  if (gra.szal.luzem > WATAHA.wyrwanie || !wolno || b.stan === 'upadl') { koniecSzalu(gra); return; }
  for (const e of gra.wrogowie) if (!e.szal && ghulNaNogach(e) && e.ghulD < WATAHA.promien) { e.szal = true; gra.zdarzenia.push({ typ: 'szal', x: e.x, y: e.y, pierwszy: false }); }
}
function koniecSzalu(gra) { gra.szal = null; gra.szalPo = gra.czas + WATAHA.przerwa; for (const e of gra.wrogowie) e.szal = false; }

// Padł ghul w szale: pozostałe odskakują na chwilę i szał gaśnie
export function padlGhul(gra, padly) {
  if (!gra.szal || padly.typ.nazwa !== 'ghul') return;
  for (const e of gra.wrogowie) {
    if (e === padly || !ghulNaNogach(e) || !e.szal || e.stan === 'skok' || e.stan === 'ogluszony') continue;
    e.cofka = WATAHA.cofka; e.stan = 'idzie'; e.t = 0; e.drzy = 0;
  }
  if (moc().szalGasnie && gra.szal.gasnie == null) gra.szal.gasnie = moc().szalGasnie; else koniecSzalu(gra);
  gra.zdarzenia.push({ typ: 'szal_koniec', x: padly.x, y: padly.y });
}

// Bestie skaczą na zmianę: ta, która nie ma kolei, krąży w odległości skoku. null: może iść i skakać
function ruchBestii(gra, e, dx, dy, d, szyb) {
  if (d > SKOK_BESTII.krag + 60) return null;
  const zajete = gra.czas < (gra.skokBestiiPo || 0) || gra.wrogowie.some(o => o !== e && o.typ.nazwa === 'bestia' && (o.stan === 'zamach' || o.stan === 'skok'));
  if (!zajete) return null;
  if (!e.bok) e.bok = Math.random() < 0.5 ? -1 : 1;
  const r = Math.max(-1, Math.min(1, (d - SKOK_BESTII.krag) / 40));
  return { ax: (-dy / d * e.bok * 0.6 + dx / d * r * 0.6) * szyb, ay: (dx / d * e.bok * 0.6 + dy / d * r * 0.6) * szyb };
}
// Koniec skoku: jeśli nie doszła do bohatera (unik albo pudło), pazury grzęzną w ziemi
export function ladujeBestia(gra, e) {
  gra.skokBestiiPo = gra.czas + SKOK_BESTII.przerwa;
  if (e.doszla) { e.drugi = false; return; }
  if (!e.drugi && Math.random() < moc().drugiSkok) { e.drugi = true; e.stan = 'zamach'; e.t = e.typ.zamach * 0.2; e.celSkoku = null; return; }   // v677: odbija się i skacze jeszcze raz
  e.drugi = false;
  e.utkwila = true; e.odpoczynek = SKOK_BESTII.grzeznie; e.vx = e.vy = 0;
  gra.zdarzenia.push({ typ: 'utkwila', x: e.x, y: e.y, kat: e.kat });
}
// Nić Guślarza: łączy go z najsilniejszym potworem w pobliżu (e.nic), a ten dostaje połowę ran (podNicia)
const niePadl = e => e.zycie > 0 && e.stan !== 'martwy' && e.stan !== 'wynurza';
export function niciGuslarzy(gra, dt) {
  for (const e of gra.wrogowie) e.podNicia = false;
  for (const g of gra.wrogowie) {
    if (g.typ.nazwa !== 'wiedzma') continue;
    if (!niePadl(g)) { g.nici = null; continue; }
    if (!g.nici) { g.nici = []; g.nicZostalo = moc().nici; }
    g.nici = g.nici.filter(n => { const jest = niePadl(n.o) && Math.hypot(n.o.x - g.x, n.o.y - g.y) < NIC.zasieg * 1.25; if (!jest) { g.nicPo = gra.czas + NIC.nastepna; g.nicZostalo++; } return jest; });
    if (g.nicWroci && gra.czas > g.nicWroci) { g.nicWroci = 0; g.nicZostalo++; }
    if (g.nicZostalo > 0 && g.stan !== 'ogluszony' && gra.czas >= (g.nicPo || 0)) {
      let naj = null;
      for (const o of gra.wrogowie) if (o !== g && !o.typ.pocisk && !o.typ.boss && niePadl(o) && Math.hypot(o.x - g.x, o.y - g.y) < NIC.zasieg && !gra.wrogowie.some(x => x.nici && x.nici.some(n => n.o === o)) && (!naj || o.zycieMax > naj.zycieMax)) naj = o;
      if (naj) { g.nici.push({ o: naj, t: 0 }); g.nicZostalo--; g.nicPo = gra.czas + 0.6; gra.zdarzenia.push({ typ: 'nic', x: g.x, y: g.y }); }
    }
    for (const n of g.nici) { n.t = Math.min(1, n.t + dt / NIC.snuje); if (n.t >= 1) n.o.podNicia = true; }
  }
}
// Bohater zranił Guślarza: pęka jedna nić, a osłaniany się chwieje
export function pekaNic(gra, g) {
  const n = g.nici.shift(), o = n.o; if (moc().nicWraca) g.nicWroci = gra.czas + moc().nicWraca;
  if (n.t >= 1 && niePadl(o)) { o.podNicia = false; o.stan = 'ogluszony'; o.t = 0; o.ogluszCzas = NIC.chwieje; o.at = null; o.cel = null; o.lot = null; o.celSkoku = null; o.vx = o.vy = 0; }
  gra.zdarzenia.push({ typ: 'nic_pekla', x: g.x, y: g.y, x2: o.x, y2: o.y });
}
// Doskonały blok odsyła kulę do Guślarza
export function odbijKule(gra, p) {
  const b = gra.bohater, g = p.od; if (!g || !niePadl(g)) return;
  const k = Math.atan2(g.y - b.y, g.x - b.x), v = Math.hypot(p.vx, p.vy) * NIC.kula.szybciej;
  gra.pociski.push({ x: b.x + Math.cos(k) * 26, y: b.y + Math.sin(k) * 26, gus: true, odbita: true, od: g, z: 45, vx: Math.cos(k) * v, vy: Math.sin(k) * v, v, t: 0, zycie: 2.2, promien: p.promien, obrazenia: NIC.kula.rani });
}
// Kolos bije w ziemię: fala biegnie od niego kręgiem. splaszcz: spłaszczenie ziemi w tej kamerze; traf: trafBohatera z walka.js
export function celujePiesc(e, kat, d, dt) {   // v741: Kolos prowadzi krąg zwykłego ciosu za bohaterem, potem krąg staje
  if (e.t >= e.typ.zamach * moc().piesc) return;
  e.kat += Math.atan2(Math.sin(kat - e.kat), Math.cos(kat - e.kat)) * Math.min(1, dt * 4.5); const dl = Math.min(94, Math.max(62, d));
  e.cel = { x: e.x + Math.cos(e.kat) * dl, y: e.y + Math.sin(e.kat) * dl };
}
export function falaKolosa(gra, e) { e.falaTrafila = false; (gra.faleZiemi || (gra.faleZiemi = [])).push({ x: e.x, y: e.y, r: 24, od: e, obrazenia: e.obrazenia * GORA.obrazenia }); }
export function faleZiemi(gra, dt, splaszcz, traf) {
  const l = gra.faleZiemi; if (!l || !l.length) return;
  const b = gra.bohater, d = f => Math.hypot(b.x - f.x, (b.y - f.y) / splaszcz);
  for (const f of l) {
    const r0 = f.r; f.r += GORA.szybkosc * dt;
    if (!f.minela && d(f) <= f.r + b.promien && d(f) >= r0 - b.promien - 4) {
      f.minela = true; const k = Math.atan2(b.y - f.y, b.x - f.x);
      traf(gra, { x: b.x - Math.cos(k) * 30, y: b.y - Math.sin(k) * 30, typ: { ciezki: true }, obrazenia: f.obrazenia, vx: 0, vy: 0, stan: 'fala', falaOd: f.od });
    }
  }
  gra.faleZiemi = l.filter(f => f.r < GORA.zasieg);
}
// Pięści grzęzną; jeśli fala zwaliła bohatera, Kolos wyrywa je od razu
export function wbitePiesci(gra, e) {
  if (e.falaTrafila) { e.drugi = false; return; }
  if (moc().drugaFala && !e.drugi) { e.drugi = true; e.at = { ...e.typ.falaZiemi, zamach: GORA.drugi }; e.stan = 'zamach'; e.t = 0; e.cel = { x: e.x, y: e.y }; return; }   // v677
  e.drugi = false; e.utkwila = true; e.odpoczynek = moc().tkwi; e.vx = e.vy = 0; gra.zdarzenia.push({ typ: 'utkwila', x: e.x, y: e.y, kat: e.kat }); }
export function falaZwalila(e) { e.falaTrafila = true; if (e.utkwila) { e.utkwila = false; e.drzy = 0; e.t = Math.max(e.t, e.odpoczynek - 0.4); } }
export const ruchMocy = (gra, e, ...r) => e.typ.nazwa === 'ghul' ? ruchGhula(gra, e, ...r) : e.typ.nazwa === 'bestia' ? ruchBestii(gra, e, ...r) : null;

// Ruch ghula, gdy nie idzie zwyczajnie: cofa się po śmierci druha albo, gdy został sam, krąży i zbiera odwagę. null: idzie jak zawsze
function ruchGhula(gra, e, dx, dy, d, szyb, dt) {
  if (e.typ.nazwa !== 'ghul') return null;
  if (e.cofka > 0) { e.cofka -= dt; return { ax: -dx / d * szyb * 0.9, ay: -dy / d * szyb * 0.9 }; }
  if (e.nauka > 0 || e.szal || d > WATAHA.sam.krag + 30) return null;
  if (gra.wrogowie.some(o => o !== e && ghulNaNogach(o) && Math.hypot(o.x - e.x, o.y - e.y) < WATAHA.sam.druh)) { e.krazy = null; return null; }
  if (e.krazy == null) e.krazy = WATAHA.sam.krazy[0] + Math.random() * (WATAHA.sam.krazy[1] - WATAHA.sam.krazy[0]);
  if (e.krazy <= 0) return null;                                          // zebrał się na odwagę; po ataku znów krąży (walka.js zeruje krazy przy skoku)
  e.krazy -= dt; if (!e.bok) e.bok = Math.random() < 0.5 ? -1 : 1;
  const ku = (d - WATAHA.sam.krag) / 40, r = Math.max(-1, Math.min(1, ku));
  return { ax: (-dy / d * e.bok * 0.75 + dx / d * r * 0.7) * szyb, ay: (dx / d * e.bok * 0.75 + dy / d * r * 0.7) * szyb };
}
