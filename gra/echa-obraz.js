// v624 (ECHA_SNY_WYBORY §1): postacie ech. Szare, półprzezroczyste, bez twarzy; rysowane kodem na małych płótnach, bez plików graficznych.
// Miara: 1 jednostka = 1 piksel świata, (0, 0) to stopy, y w górę ujemne. Dorosły ma 78 jednostek, tyle co bohater.
import { SCENY, ECHA_LICZBY } from './echa.js';
import { ARKUSZE } from './echa-klatki.js';
export const KL = 2.5, SZER = 132, WYS = 128, STOPA = 112;   // płótno jednej postaci: gęstość, wymiary w jednostkach, wysokość linii stóp
const TAU = Math.PI * 2, zakres = (a, b, q) => Math.max(a, Math.min(b, q)), lerp = (a, b, q) => a + (b - a) * q;
let szum = null, dziury = null;   // popiół: ziarno i maski rozsypywania (8 progów)

function ziarno() {
  if (szum) return; const W = 256, los = (() => { let s = 7919; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const siatka = n => { const t = new Float32Array(n * n).map(los); return (x, y) => { const fx = x / W * n, fy = y / W * n, i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, g = (a, b) => t[((b + n) % n) * n + (a + n) % n], q = k => k * k * (3 - 2 * k); return lerp(lerp(g(i, j), g(i + 1, j), q(u)), lerp(g(i, j + 1), g(i + 1, j + 1), q(u)), q(v)); }; };
  const a = siatka(9), b = siatka(26), c = siatka(80), pole = new Float32Array(W * W);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) pole[y * W + x] = a(x, y) * 0.42 + b(x, y) * 0.34 + c(x, y) * 0.24;
  const plotno = f => { const k = document.createElement('canvas'); k.width = k.height = W; const o = k.getContext('2d'), d = o.createImageData(W, W); for (let i = 0; i < W * W; i++) { d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = 0; d.data[i * 4 + 3] = zakres(0, 255, f(pole[i]) * 255); } o.putImageData(d, 0, 0); return k; };
  szum = plotno(p => zakres(0, 0.5, (0.56 - p) * 2.4));
  dziury = Array.from({ length: 12 }, (_, i) => { const prog = 0.24 + i / 11 * 0.56; return plotno(p => (prog - p) * 14); });
}
// zgięcie kończyny z dwóch odcinków: zwraca [łokieć x, y, koniec x, y]
function staw(ax, ay, bx, by, l1, l2, w) {
  let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 0.01; const m = l1 + l2 - 0.3; if (d > m) { bx = ax + dx / d * m; by = ay + dy / d * m; dx = bx - ax; dy = by - ay; d = m; }
  const k = Math.atan2(dy, dx) + Math.acos(zakres(-1, 1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))) * w; return [ax + Math.cos(k) * l1, ay + Math.sin(k) * l1, bx, by];
}
// bryła: światło z lewej góry, ciemniej w dół i w prawo
function farba(o, x, y, r, jasny = 1) { const g = o.createLinearGradient(x - r, y - r, x + r * 0.9, y + r); const c = (a, b, d) => `rgb(${Math.round(a * jasny)},${Math.round(b * jasny)},${Math.round(d * jasny)})`; g.addColorStop(0, c(226, 232, 238)); g.addColorStop(0.45, c(164, 172, 182)); g.addColorStop(1, c(84, 91, 101)); return g; }
function odcinek(o, x1, y1, x2, y2, r1, r2, f) { const k = Math.atan2(y2 - y1, x2 - x1); o.beginPath(); o.arc(x1, y1, r1, k + TAU / 4, k - TAU / 4); o.arc(x2, y2, r2, k - TAU / 4, k + TAU / 4); o.closePath(); o.fillStyle = f || farba(o, (x1 + x2) / 2, (y1 + y2) / 2, Math.max(9, Math.hypot(x2 - x1, y2 - y1) * 0.6)); o.fill(); o.stroke(); }
const falda = (o, x1, y1, cx, cy, x2, y2, a = 0.3, w = 0.8) => { o.save(); o.strokeStyle = `rgba(24,28,35,${a})`; o.lineWidth = w; o.beginPath(); o.moveTo(x1, y1); o.quadraticCurveTo(cx, cy, x2, y2); o.stroke(); o.restore(); };

// p: { bok: 0 bokiem … 1 przodem/tyłem, tyl, bx: biodra x, by: biodra (38 = stoi), sklon: pochylenie tułowia, glowa: [x, y] przesunięcie, prawa/lewa: dłoń [x, y] od stóp, nogaP/nogaL: stopa [x, y] }
// s: { stroj: 'fartuch' | 'suknia' | 'tunika' | 'szata' | 'zbroja', glowa: 'czapka' | 'chusta' | 'wlosy' | 'dlugie' | 'kaptur', reka: kolor prawego przedramienia, tega: szerokość }
export function postac(o, p, s) {
  const T = (s.tega || 1) * 1.1, bok = p.bok ?? 0, bx = p.bx || 0, by = -(p.by ?? 38), sk = p.sklon || 0, dl = 27;
  const rx = bx + Math.sin(sk) * dl, ry = by - Math.cos(sk) * dl, sz = lerp(3.2, 8.6, bok) * T, bd = lerp(1.8, 4.4, bok) * T;
  const nx = -Math.cos(sk), ny = -Math.sin(sk);   // w bok od kręgosłupa
  const barP = [rx - nx * sz, ry + 2.5 - ny * sz], barL = [rx + nx * sz, ry + 2.5 + ny * sz];   // „prawa” to ręka po prawej stronie obrazu
  const dP = p.prawa || [rx + 4, by + 4], dL = p.lewa || [rx - 4, by + 4], nP = p.nogaP || [bx + 4, 0], nL = p.nogaL || [bx - 4, 0];
  o.lineWidth = 0.7; o.strokeStyle = 'rgba(30,34,42,0.3)'; o.lineJoin = 'round';
  const dlugi = s.stroj === 'suknia' || s.stroj === 'szata';
  const noga = (hx, st, tyln) => { const [kx, ky, sx, sy] = staw(hx, by + 1, st[0], st[1] - 3, 18, 17.4, p.kolano ?? -1), f = tyln ? 0.72 : 0.9; odcinek(o, hx, by + 1, kx, ky, 5 * T, 3.9, farba(o, kx, ky, 12, f)); odcinek(o, kx, ky, sx, sy, 3.7, 2.7, farba(o, sx, sy, 12, f * 0.86)); odcinek(o, sx - 0.5, sy + 1.2, sx + (p.stopa ?? (bok > 0.6 ? 0.8 : 4.6)), sy + 2, 2.8, 2.1, farba(o, sx, sy, 7, f * 0.74)); return [kx, ky]; };
  const reka = (b, d, prawa) => {
    const [lx, ly, hx, hy] = staw(b[0], b[1], d[0], d[1], 14.5, 14, (prawa ? p.lokP : p.lokL) ?? (bok > 0.6 ? (b[0] > rx ? -1 : 1) : 1)), kol = prawa && s.reka;
    odcinek(o, b[0], b[1], lx, ly, (s.stroj === 'zbroja' ? 4.6 : 4) * T, 3.1, farba(o, lx, ly, 10, prawa ? 1 : 0.84));
    if (kol) { const q = p.czern ?? 1, c = k => `rgb(${Math.round(lerp(k[0], k[3], q))},${Math.round(lerp(k[1], k[4], q))},${Math.round(lerp(k[2], k[5], q))})`; o.fillStyle = c([250, 252, 255, 9, 9, 12]); o.save(); o.lineWidth = q > 0.5 ? 1.5 : 0.7; o.strokeStyle = q > 0.5 ? 'rgba(186,195,206,0.8)' : 'rgba(255,255,255,0.7)'; odcinek(o, lx, ly, hx, hy, 3.3, 2.5, o.fillStyle); o.beginPath(); o.ellipse(hx, hy, 3.1, 2.8, 0, 0, TAU); o.fillStyle = c([255, 255, 255, 5, 5, 8]); o.fill(); if (p.palce) for (let i = -1; i < 3; i++) odcinek(o, hx, hy, hx + i * 1.5, hy - 5.2 + Math.abs(i) * 0.7, 0.95, 0.7, o.fillStyle); o.restore(); }
    else { odcinek(o, lx, ly, hx, hy, 3.1, 2.3, farba(o, hx, hy, 9, prawa ? 0.98 : 0.82)); o.beginPath(); o.ellipse(hx, hy, 2.6, 2.4, 0, 0, TAU); o.fillStyle = farba(o, hx, hy, 4, 1.02); o.fill(); }
  };
  const plaszcz = () => { if (!s.plaszcz) return; const h = s.plaszcz, wx = (p.wiatr || 0); o.beginPath(); o.moveTo(rx - sz - 1.5, ry + 1); o.quadraticCurveTo(bx - sz - 7 - wx * 0.4, by - 4, bx - sz - 6 - wx, by + h); o.lineTo(bx - 1 - wx, by + h + 3); o.lineTo(bx + sz + 5 - wx * 0.6, by + h - 1); o.quadraticCurveTo(bx + sz + 5, by - 6, rx + sz + 1.5, ry + 1); o.closePath(); o.fillStyle = farba(o, bx, by, 26, 0.7); o.fill(); o.stroke(); falda(o, rx - 3, ry + 8, bx - 6, by, bx - 5 - wx, by + h - 2); falda(o, rx + 3, ry + 8, bx + 4, by, bx + 5 - wx, by + h - 2); };
  const tulow = () => {
    const w = (s.stroj === 'zbroja' ? 1.12 : 1) * lerp(6.6, 10, bok) * T, pas = lerp(5.8, 7.6, bok) * T, bi = lerp(6.8, 8.6, bok) * T;
    const dol = dlugi ? -(p.rabek ?? 4) : by + (s.stroj === 'zbroja' ? 11 : 15), rozp = dlugi ? lerp(10.5, 13, bok) * T : bi + 2.4, cx = dlugi ? (nP[0] + nL[0]) / 2 : bx + Math.sin(sk) * -2;
    o.beginPath(); o.moveTo(rx - w * 0.42, ry - 1.6); o.quadraticCurveTo(rx - w * 1.02, ry - 0.4, rx - w, ry + 5.5);
    o.quadraticCurveTo(lerp(rx, bx, 0.6) - pas * 0.94, lerp(ry, by, 0.6), bx - pas, by - 5); o.quadraticCurveTo(bx - bi * 1.05, by + 1, cx - rozp, dol); o.quadraticCurveTo(cx, dol + (dlugi ? 3.4 : 2.2), cx + rozp, dol);
    o.quadraticCurveTo(bx + bi * 1.05, by + 1, bx + pas, by - 5); o.quadraticCurveTo(lerp(rx, bx, 0.6) + pas * 0.94, lerp(ry, by, 0.6), rx + w, ry + 5.5); o.quadraticCurveTo(rx + w * 1.02, ry - 0.4, rx + w * 0.42, ry - 1.6); o.closePath();
    o.fillStyle = farba(o, lerp(rx, cx, 0.5), lerp(ry, dol, 0.45), Math.max(16, (dol - ry) * 0.55), s.stroj === 'szata' ? 0.8 : 0.94); o.fill(); o.stroke();
    if (dlugi) { for (const q of [-0.62, -0.24, 0.2, 0.58]) falda(o, bx + q * pas, by - 2, lerp(bx, cx, 0.5) + q * bi * 1.1, lerp(by, dol, 0.5), cx + q * rozp, dol + 1, 0.3, 1); }
    else for (const q of [-0.45, 0.1, 0.5]) falda(o, bx + q * pas, by - 2, bx + q * bi, by + 6, cx + q * rozp, dol, 0.28);
    falda(o, bx - pas, by - 5, bx, by - 2.6, bx + pas, by - 5, 0.55, 1.8);   // pas
    falda(o, rx - w * 0.5, ry + 5, rx - w * 0.2, ry + 13, bx - pas * 0.4, by - 7, 0.22);
    if (s.stroj === 'fartuch' && !p.tyl) { const fx = bok > 0.6 ? 0 : 2.6; o.beginPath(); o.moveTo(rx - w * 0.46 + fx, ry + 6); o.lineTo(rx + w * 0.62 + fx * 0.4, ry + 6); o.lineTo(bx + bi * 0.9 + fx * 0.6, by + 17); o.quadraticCurveTo(bx + fx, by + 19.5, bx - bi * 0.62 + fx, by + 17); o.closePath(); o.fillStyle = farba(o, bx, by, 24, 1.12); o.fill(); o.stroke(); falda(o, bx + fx - 1, by, bx + fx, by + 9, bx + fx - 2, by + 17, 0.22); }
    if (s.stroj === 'zbroja') { for (const z of [-1, 1]) { o.beginPath(); o.ellipse(rx + z * w * 0.98, ry + 4, 6.4, 5.2, z * 0.5, 0, TAU); o.fillStyle = farba(o, rx + z * w, ry + 3, 7, 1.05); o.fill(); o.stroke(); falda(o, rx + z * w - 5, ry + 5, rx + z * w, ry + 8, rx + z * w + 5, ry + 5, 0.45); } falda(o, rx, ry + 3, (rx + bx) / 2, (ry + by) / 2, bx, by - 6, 0.4); }
  };
  const glowa = () => {
    const g = p.glowa || [0, 0], x = rx + Math.sin(sk) * 7.5 + g[0], y = ry - 8.6 * Math.cos(sk * 0.7) + g[1], z = p.tyl ? -0.4 : 1;
    odcinek(o, rx, ry + 1, x - 0.6, y + 3, 3.4, 3, farba(o, rx, ry, 7, 0.8));
    if (s.glowa === 'dlugie' || s.glowa === 'chusta') { o.beginPath(); o.moveTo(x - 6, y - 2); o.quadraticCurveTo(x - 9.4, y + 8, x - 6.4 - (p.wiatr || 0) * 0.3, y + (s.glowa === 'chusta' ? 10 : 13)); o.lineTo(x + (p.tyl || bok > 0.6 ? 6.4 : 1), y + (s.glowa === 'chusta' ? 9 : 12)); o.quadraticCurveTo(x + (p.tyl || bok > 0.6 ? 8.6 : 2), y + 4, x + 5, y - 2); o.closePath(); o.fillStyle = farba(o, x, y + 4, 11, 0.72); o.fill(); o.stroke(); }
    o.beginPath(); o.ellipse(x, y, 5.7, 7, sk * 0.5, 0, TAU); o.fillStyle = farba(o, x, y, 7.4, p.tyl ? 0.82 : 1.08); o.fill(); o.stroke();
    if (!p.tyl) { const gr = o.createRadialGradient(x + (bok > 0.6 ? 0 : 2.4) + (p.wzrok || 0), y + 1.4, 0.4, x + (bok > 0.6 ? 0 : 2.2) + (p.wzrok || 0), y + 1.6, 5); gr.addColorStop(0, 'rgba(34,39,47,0.62)'); gr.addColorStop(1, 'rgba(34,39,47,0)'); o.beginPath(); o.ellipse(x, y, 5.5, 6.8, sk * 0.5, 0, TAU); o.fillStyle = gr; o.fill(); }   // zamiast twarzy pusty cień
    const wl = (d, c) => { o.beginPath(); o.moveTo(x - 6.2, y + d); o.quadraticCurveTo(x - 7.6, y - 8.6, x - 0.4, y - 8.4); o.quadraticCurveTo(x + 7, y - 8.6, x + 6 * z, y - 2.4); o.quadraticCurveTo(x + 1.5, y - (p.tyl ? 0 : 5.4), x - 6.2, y + d); o.closePath(); o.fillStyle = farba(o, x, y - 5, 8, c); o.fill(); o.stroke(); };
    if (s.glowa === 'czapka') { wl(-1, 0.74); o.beginPath(); o.ellipse(x - 0.6, y - 5.4, 7.2, 2.9, -0.1, 0, TAU); o.fillStyle = farba(o, x, y - 6, 8, 0.82); o.fill(); o.stroke(); }
    else if (s.glowa === 'chusta') wl(3, 0.98); else if (s.glowa === 'kaptur0') wl(4, 0.8); else wl(p.tyl ? 5 : 1.5, 0.7);
  };
  o.save(); if (p.pada) { o.translate(p.padaX || 0, 0); o.rotate(p.pada); }
  const tylP = bok < 0.6 ? false : !!p.przedCialem === false && p.tyl;   // ręka przed ciałem albo za nim
  if (p.tyl && bok > 0.6) { if (p.przed !== 'tyl') { reka(barP, dP, true); reka(barL, dL, false); } if (!dlugi) { noga(bx - bd, nL, false); noga(bx + bd, nP, false); } tulow(); plaszcz(); if (p.przed === 'tyl') { reka(barP, dP, true); reka(barL, dL, false); } glowa(); }
  else { plaszcz(); if (!tylP && bok < 0.6) reka(barL, dL, false); if (!dlugi) { noga(bx - bd, nL, true); noga(bx + bd, nP, false); } tulow(); if (bok >= 0.6) reka(barL, dL, false); if (p.glowaTyl) { glowa(); reka(barP, dP, true); } else { reka(barP, dP, true); glowa(); } }
  o.restore();
}
// Przedmioty trzymane i stojące (na tym samym płótnie co postać)
export const RZECZ = {
  worek(o, x, y, k = 0, sc = 1) { o.save(); o.translate(x, y); o.rotate(k); o.scale(sc, sc); o.beginPath(); o.moveTo(-13, 3); o.bezierCurveTo(-16, -9, -7, -11, 1, -9); o.bezierCurveTo(9, -11, 16, -8, 14, 2); o.bezierCurveTo(13, 9, 4, 9, -2, 8); o.bezierCurveTo(-9, 9, -13, 8, -13, 3); o.closePath(); o.fillStyle = farba(o, 0, 0, 14, 1.08); o.fill(); o.stroke(); falda(o, -9, -4, -4, 2, -8, 6); falda(o, 6, -7, 8, 0, 5, 6); falda(o, 12, -5, 15, -8, 17, -6, 0.5, 1.6); o.restore(); },
  miotla(o, x1, y1, x2, y2) { o.save(); o.strokeStyle = 'rgba(196,203,212,0.95)'; o.lineWidth = 1.7; o.beginPath(); o.moveTo(x1, y1); o.lineTo(x2, y2); o.stroke(); const k = Math.atan2(y2 - y1, x2 - x1); o.translate(x2, y2); o.rotate(k); o.lineWidth = 1; for (let i = -4; i <= 4; i++) { o.strokeStyle = i % 2 ? 'rgba(170,178,188,0.9)' : 'rgba(110,118,128,0.9)'; o.beginPath(); o.moveTo(-3, i * 0.35); o.quadraticCurveTo(4, i * 0.9, 9, i * 1.35); o.stroke(); } o.restore(); },
  kolyska(o, x, y, k) { o.save(); o.translate(x, y); o.rotate(k); o.beginPath(); o.moveTo(-17, -15); o.lineTo(16, -13); o.lineTo(12, -2); o.lineTo(-13, -3); o.closePath(); o.fillStyle = farba(o, 0, -8, 16, 0.86); o.fill(); o.stroke(); o.beginPath(); o.moveTo(-19, -23); o.quadraticCurveTo(-13, -26, -9, -15); o.lineTo(-13, -3); o.lineTo(-17, -5); o.closePath(); o.fillStyle = farba(o, -14, -14, 11, 1.05); o.fill(); o.stroke(); o.beginPath(); o.ellipse(1, -14.6, 13, 3.2, 0.05, 0, TAU); o.fillStyle = farba(o, 0, -15, 12, 1.2); o.fill(); falda(o, -12, -9, 0, -7, 13, -8, 0.4); o.lineWidth = 2; o.strokeStyle = 'rgba(180,188,198,0.95)'; o.beginPath(); o.arc(-1, -19, 21, 0.62, TAU / 2 - 0.62); o.stroke(); o.restore(); },
  pien(o, x, y) { o.beginPath(); o.moveTo(x - 9, y - 15); o.lineTo(x - 10.5, y); o.quadraticCurveTo(x, y + 4, x + 10.5, y); o.lineTo(x + 9, y - 15); o.closePath(); o.fillStyle = farba(o, x, y - 7, 13, 0.7); o.fill(); o.stroke(); o.beginPath(); o.ellipse(x, y - 15, 9.2, 3.4, 0, 0, TAU); o.fillStyle = farba(o, x, y - 15, 9, 1); o.fill(); o.stroke(); },
  lodz(o, x, y, k = 1) { o.save(); o.translate(x, y); o.scale(k, k); o.beginPath(); o.moveTo(-50, -17); o.quadraticCurveTo(-34, 5, -4, 6); o.quadraticCurveTo(28, 5, 47, -23); o.quadraticCurveTo(20, -10, 0, -10); o.quadraticCurveTo(-26, -10, -50, -17); o.closePath(); o.fillStyle = farba(o, 0, -4, 34, 0.82); o.fill(); o.stroke(); o.beginPath(); o.moveTo(-50, -17); o.quadraticCurveTo(-22, -26, 4, -23); o.quadraticCurveTo(30, -22, 47, -23); o.quadraticCurveTo(24, -10, 0, -10); o.quadraticCurveTo(-26, -10, -50, -17); o.closePath(); o.fillStyle = farba(o, 0, -18, 30, 0.5); o.fill(); o.stroke(); falda(o, -40, -11, -10, -1, 34, -13, 0.4, 1.1); falda(o, -30, -6, -6, 3, 26, -7, 0.35, 1); o.lineWidth = 2.2; o.strokeStyle = 'rgba(190,198,208,0.9)'; for (const [a, b, c, d] of [[-22, -21, -17, -11], [14, -22, 17, -12]]) { o.beginPath(); o.moveTo(a, b); o.lineTo(c, d); o.stroke(); } o.restore(); },
  noz(o, x, y, k) { o.save(); o.translate(x, y); o.rotate(k); o.fillStyle = 'rgba(240,244,250,0.95)'; o.beginPath(); o.moveTo(0, -1); o.lineTo(9, -0.4); o.lineTo(0, 1.4); o.closePath(); o.fill(); o.restore(); },
};
// Jedna klatka: czyści płótno, rysuje (rys), dziurawi popiołem. rozsyp 0…1: ile już zjadł wiatr. zanik: przy stopach mgła
export function plotnoEcha(k, rys, { rozsyp = 0, przes = 0, zanik = 16, odbij = 1, woda = 0 } = {}) {
  ziarno(); const o = k.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.clearRect(0, 0, k.width, k.height); if (rozsyp >= 1) return;
  o.setTransform(KL * odbij, 0, 0, KL, k.width / 2, STOPA * KL); rys(o);
  o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'destination-out'; const w = k.width, h = k.height;
  for (let y = -((przes * 0.6) % 256); y < h; y += 256) for (let x = 0; x < w; x += 256) o.drawImage(szum, x, y);
  if (zanik) { const g = o.createLinearGradient(0, (STOPA - zanik) * KL, 0, (STOPA + 5) * KL); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.72)'); o.fillStyle = g; o.fillRect(0, (STOPA - zanik) * KL, w, h); }
  if (woda) { const y = (STOPA - woda) * KL, g = o.createLinearGradient(0, y - 7 * KL, 0, y); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.9)'); o.fillStyle = g; o.fillRect(0, y - 7 * KL, w, h); }   // tafla: nogi giną miękko
  if (rozsyp > 0) { const i = Math.min(11, Math.floor(rozsyp * 12)); for (let y = 0; y < h; y += 256) for (let x = 0; x < w; x += 256) o.drawImage(dziury[i], x, y); }
  o.globalCompositeOperation = 'source-over';
}

// ---- na mapie: sprite'y w warstwie aktorów, światło w warstwie blasków, płatki popiołu
export function rysownikEch(P, { aktorzy, blaski, okna = {}, dzien = () => 0, sciana = () => 1 }) {
  const obrazy = {};   // v710: arkusze rozpakowane zawczasu, żeby pierwsza klatka sceny nie szarpnęła
  for (const n of Object.keys(ARKUSZE)) { const im = new Image(); im.onload = () => { (typeof createImageBitmap === 'function' ? createImageBitmap(im) : Promise.resolve(im)).catch(() => im).then(b => { obrazy[n] = b; }); }; im.src = new URL(`../grafika/kurhan/echo-${n}.webp`, import.meta.url).href; }
  const pula = []; let grafika = null, popiol = null, ostatnio = -9, id = null; const platki = [];
  const wez = i => { while (pula.length <= i) { const k = document.createElement('canvas'); k.width = SZER * KL; k.height = WYS * KL; const t = P.Texture.from(k), a = new P.Sprite(t), b = new P.Sprite(t); for (const s of [a, b]) { s.anchor.set(0.5, STOPA / WYS); s.visible = false; } b.blendMode = P.BLEND_MODES.ADD; aktorzy.addChild(a); blaski.addChild(b); pula.push({ k, t, a, b }); } return pula[i]; };
  const schowaj = () => { for (const p of pula) p.a.visible = p.b.visible = false; if (grafika) grafika.visible = false; };
  return function klatka(gra, czas, dt) {
    const e = gra.echo; if (popiol) { popiol.clear(); for (let i = platki.length - 1; i >= 0; i--) { const f = platki[i]; if ((f.z -= dt) <= 0) { platki.splice(i, 1); continue; } f.x += f.vx * dt; f.y += f.vy * dt; f.vx += 14 * dt; f.vy -= 9 * dt; popiol.beginFill(f.c, Math.min(1, f.z / f.z0 * 1.6) * 0.75).drawRect(f.x + Math.sin(czas * 5 + f.f) * 2, f.y, f.r, f.r * 0.7).endFill(); } }
    if (!e || !SCENY[e.id]) { if (id) { schowaj(); id = null; } return; }
    id = e.id; const S = SCENY[e.id], nowa = czas - ostatnio > 1 / 26 || czas < ostatnio; if (nowa) ostatnio = czas;
    if (!popiol) { popiol = new P.Graphics(); popiol.zIndex = 1e6; aktorzy.addChild(popiol); }
    const wej = Math.min(1, e.t / ECHA_LICZBY.wejscie), kon = Math.max(0, Math.min(1, (e.t - S.sypie[0]) / (S.sypie[1] - S.sypie[0]))), wsp = Math.max(kon, e.stan === 'rozsypka' ? e.q : 0);
    let i = 0;
    for (const w of S.kto) {
      if (w.tylko && !obrazy[S.obraz]) continue;
      const r = w.ruch(e.t), p = wez(i++), roz = Math.max(wsp, r.sypie || 0), sk = (w.s.skala || 1) * (w.rzecz ? 1 : 1.08), x = e.x + w.x + (r.dx || 0), y = e.y + w.y + (r.dy || 0), al = (r.alfa ?? 1) * wej * (roz > 0.85 ? (1 - roz) / 0.15 : 1);
      p.a.visible = p.b.visible = al > 0.01; if (!p.a.visible) continue;
      const im = r.kl && obrazy[S.obraz];
      if (nowa) { plotnoEcha(p.k, o => {
        if (im) { o.imageSmoothingQuality = 'high';
          for (const [n, a, dx = 0, dy = 0, rot = 0, ox = 0, oy = 0] of r.kl) { if (a <= 0.01) continue; const [ax, ay, aw, ah, cx, cy] = ARKUSZE[S.obraz].klatki[n]; o.save(); o.globalAlpha = Math.min(1, a); o.translate(dx + ox, dy + oy); o.rotate(rot); o.drawImage(im, ax, ay, aw, ah, cx / KL - SZER / 2 - ox, cy / KL - STOPA - oy, aw / KL, ah / KL); o.restore(); } return; }
        if (r.woda) { o.beginPath(); o.rect(-80, -140, 160, 140 - r.woda); o.clip(); }
        const rz = pod => { for (const [n, ...l] of r.rzeczy || []) { const jest = l[l.length - 1] === 'pod' || n === 'lodz' && false; if (jest === pod) RZECZ[n](o, ...l.filter(q => q !== 'pod')); } };
        rz(true); if (w.rzecz) rz(false);
        if (!r.bezPostaci) { o.save(); o.translate(r.postacDx || 0, r.postacDy || 0); o.scale(sk, sk); if (w.rzecz) { o.beginPath(); o.rect(-40, -80, 80, 80 + 3); o.clip(); } postac(o, r.poza, w.s); if (!w.rzecz) rz(false); o.restore(); }
        if (w.rzecz && !r.bezPostaci) { o.save(); o.beginPath(); o.rect(-60, -15 + (r.rzeczy[0][2] || 0), 120, 40); o.clip(); rz(false); o.restore(); }
      }, { rozsyp: roz, przes: (e.t * 9 + i * 71) % 256, zanik: im ? 5 : r.zanik ?? lerp(15, 3, Math.min(1, r.poza.pada || 0)), odbij: im ? r.odbijKl || 1 : r.odbij || 1, woda: r.woda || 0 }); p.t.update(); }
      for (const [s, a] of im ? [[p.a, 0.8], [p.b, 0.1]] : [[p.a, 0.74], [p.b, 0.2]]) { s.scale.set((im && w.wiel || 1) / KL); s.position.set(x, y + (r.woda || 0)); s.tint = im ? 0xa9b6c6 : 0xffffff; s.alpha = al * a * (1 - 0.42 * dzien()) * (0.94 + 0.06 * Math.sin(czas * 7 + i)); } p.a.zIndex = y + (w.nad || 0);
      if (roz > 0.02 && roz < 0.95 && Math.random() < dt * 60) { const z0 = 1.1 + Math.random() * 1.2; platki.push({ x: x + (Math.random() - 0.5) * 26 * sk, y: y - Math.random() * 72 * sk * (r.poza.pada ? 0.3 : 1), vx: 6 + Math.random() * 16, vy: -8 - Math.random() * 22, z: z0, z0, r: 0.8 + Math.random() * 1.3, f: Math.random() * 6, c: [0x9aa1a9, 0x757c85, 0xbcc3ca][Math.random() * 3 | 0] }); }
    }
    for (; i < pula.length; i++) pula[i].a.visible = pula[i].b.visible = false;
    // lina dzwonu i okiennice
    if (S.lina || S.okiennice) { if (!grafika) { grafika = new P.Graphics(); aktorzy.addChild(grafika); } grafika.visible = true; grafika.clear(); grafika.alpha = wej * (1 - wsp) * (0.8 - 0.25 * dzien()) * (S.okiennice && (okna[e.id] || [])[0] ? sciana(okna[e.id][0]) : 1);   // v897: okna bledną razem ze ścianą domu, nie wiszą w powietrzu
     
      if (S.lina) { const l = S.lina, sam = e.t > l.puszcza, c = Math.sin(e.t * Math.PI * 2 / 2.2), x = e.x + l.x, y = e.y + l.y, [ux, h] = obrazy[S.obraz] ? l.dlon(e.t) : [0, -72 - c * 13]; grafika.zIndex = y - 2; grafika.lineStyle(1.7, 0xc4cbd3, 0.9).moveTo(x + 2, y - 330).quadraticCurveTo(x + (sam ? Math.sin(e.t * 2.4) * 5 : 0), y - 200, x + ux, y + h).quadraticCurveTo(x + (sam ? Math.sin(e.t * 2.4 + 1) * 9 : 2), y + h + 25, x + (sam ? Math.sin(e.t * 2.4 + 1.6) * 7 : 1), y + h + 46); }
      if (S.okiennice) { grafika.zIndex = 1e5; (okna[e.id] || []).forEach(([wx, wy, sz, wys, sko], n) => { const q = Math.max(0, Math.min(1, (e.t - (S.okiennice[n] ?? 99)) / 0.9)), q2 = q * q * (3 - 2 * q), pt = (u, v) => [wx + u * sz, wy + v * wys + u * sz * sko], wiel = (l, k, a) => grafika.lineStyle(0).beginFill(k, a).drawPolygon(l.flat()).endFill();
        wiel([pt(0, 0), pt(1, 0), pt(1, 1), pt(0, 1)], 0xc9d2dc, 0.2 * (1 - q2) + 0.03); if (q < 0.98) { const g = pt(0.5, 0.4), m = 0.55 * (1 - q2); grafika.beginFill(0x10141a, m).drawEllipse(g[0], g[1], sz * 0.12, wys * 0.105).endFill(); wiel([[-0.06, 0.06], [0.06, 0.06], [0.1, 0.15], [0.28, 0.22], [0.34, 0.34], [0.35, 0.58], [-0.35, 0.58], [-0.34, 0.34], [-0.28, 0.22], [-0.1, 0.15]].map(([u, v]) => pt(0.5 + u, 0.4 + v)), 0x10141a, m); }   // v897 (film Sala, 54:44): głowa i barki zamiast dwóch jasnych kółek
        const s = 0.5 * (0.18 + 0.82 * q2), o = 0.5 * 0.42 * (1 - q2); wiel([pt(0, 0), pt(s - (1 - q2) * 0.32, -o * 0.3), pt(s - (1 - q2) * 0.32, 1 + o * 0.5), pt(0, 1)], 0x939ba5, 0.62); wiel([pt(1, 0), pt(1 - s + (1 - q2) * 0.32, o * 0.3), pt(1 - s + (1 - q2) * 0.32, 1 + o * 0.9), pt(1, 1)], 0x7d858f, 0.62); grafika.lineStyle(0.8, 0x20242b, 0.7); for (const u of [0.17, 0.34, 0.66, 0.83]) if (q > 0.6) grafika.moveTo(...pt(u, 0)).lineTo(...pt(u, 1)); grafika.moveTo(...pt(s, 0.3)).lineTo(...pt(0, 0.3)).moveTo(...pt(s, 0.72)).lineTo(...pt(0, 0.72)); }); }
    } else if (grafika) grafika.visible = false;
  };
}
