// v671 (PLAN_FALE_POLANA §2, Sal 23 XII: „potwory mocno określić mocą, czym się wyróżniają”): moce potworów z Polany.
// Włącza je cecha `moce` w rozdziale (gra/rozdzialy/polana.js). Liczby w dane.js (WATAHA). Tu sama logika, bez rysowania.
import { WATAHA, SKOK_BESTII } from './dane.js';

const ghulNaNogach = e => e.typ.nazwa === 'ghul' && e.zycie > 0 && e.stan !== 'martwy' && e.stan !== 'wynurza';

// Szał krwi: gdy WATAHA.od ghuli stanie blisko bohatera, wszystkie w pobliżu wpadają w szał (e.szal). Mija, gdy bohater się wyrwie albo zabije jednego.
export function szalGhuli(gra, dt, wolno) {
  const b = gra.bohater; let blisko = 0;
  for (const e of gra.wrogowie) if (ghulNaNogach(e)) { e.ghulD = Math.hypot(e.x - b.x, e.y - b.y); if (e.ghulD < WATAHA.promien && !e.naWedr) blisko++; }
  if (!gra.szal) {
    if (!wolno || blisko < WATAHA.od || gra.czas < (gra.szalPo || 0) || b.stan === 'upadl' || b.zycie <= 0) return;
    gra.szal = { luzem: 0 };
    let pierwszy = true;
    for (const e of gra.wrogowie) if (ghulNaNogach(e) && e.ghulD < WATAHA.zasieg) { e.szal = true; gra.zdarzenia.push({ typ: 'szal', x: e.x, y: e.y, pierwszy }); pierwszy = false; }
    return;
  }
  gra.szal.luzem = blisko < WATAHA.od ? gra.szal.luzem + dt : 0;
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
  koniecSzalu(gra);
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
  if (e.doszla) return;
  e.utkwila = true; e.odpoczynek = SKOK_BESTII.grzeznie; e.vx = e.vy = 0;
  gra.zdarzenia.push({ typ: 'utkwila', x: e.x, y: e.y, kat: e.kat });
}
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
