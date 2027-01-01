// v848 (Sal, Kurhan): światło i cień poszczególnych miejsc. Włącza się wpisem `klimat: { miejsca: {…} }` w rozdziale; wszystko leży na ziemi, pod postaciami i bryłami.
// czern: [{ pod: wielokąt, r, moc }] smolista czerń w dołach i sztolni; cienie: [{ x, y, od: [x, y], dl, szer, moc }] długi cień posągu od źródła światła;
// zaulki: { x, y, r, moc, lampy } przyciemnione przejścia przy murach; blyski: [{ x, y, rx, ry, ile, barwy, moc, bruk }] ogień na mokrym kamieniu;
// styki: [[x, y, rx, ry, moc]] miękki cień kontaktowy; poswiaty: [[x, y, rx, ry, barwa, moc]]; mgly: [{ sciezka: [[x, y]…], ile, szer, wys, moc, czas, barwa }] niska mgła, która płynie wzdłuż ścieżki
import { cienKonstrukcji, rozmyj } from './klimat-woda.js';

const schodek = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const naLiczby = (g, w, h) => { const d = g.getImageData(0, 0, w, h).data, a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] / 255; return a; };
const zObrazu = (P, g, w, h, alfa, x, y, K) => {
  const im = g.createImageData(w, h); for (let i = 0; i < w * h; i++) { im.data[i * 4] = 2; im.data[i * 4 + 1] = 4; im.data[i * 4 + 2] = 7; im.data[i * 4 + 3] = Math.max(0, Math.min(1, alfa(i))) * 255; }
  g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(im, 0, 0); const s = new P.Sprite(P.Texture.from(g.canvas)); s.position.set(x, y); s.scale.set(K); s.eventMode = 'none'; return s;
};
const plotno = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv.getContext('2d', { willReadFrequently: true }); };

// cień posągu: najpierw szeroki cokół, dalej wąska sylwetka z barkami i mieczem; im dalej, tym jaśniej i miękcej
function cienPosagu(P, { x, y, od, dl, szer = 44, moc = 0.7 }, PERSP) {
  const K = 3, Z = 40, L = Math.hypot(x - od[0], y - od[1]), ux = (x - od[0]) / L, uy = (y - od[1]) / L, nx = -uy, ny = ux;
  const x0 = x - dl - Z, y0 = y - dl - Z, w = Math.ceil((dl + Z) * 2 / K), h = w, g = plotno(w, h), pt = (t, b) => [(x + ux * dl * t + nx * b - x0) / K, (y + uy * dl * t + ny * b * PERSP - y0) / K];
  const rys = M => { g.beginPath(); M.forEach((q, i) => { const [a, b] = pt(q[0], q[1] * szer); g[i ? 'lineTo' : 'moveTo'](a, b); }); g.closePath(); g.fill(); };
  g.fillStyle = '#fff';
  rys([[-0.05, -0.95], [0.26, -0.98], [0.28, -0.6], [0.5, -0.62], [0.68, -0.86], [0.78, -0.78], [0.82, -0.36], [0.93, -0.38], [1, -0.16], [1, 0.18], [0.93, 0.38], [0.82, 0.36], [0.78, 0.78], [0.68, 0.86], [0.5, 0.62], [0.28, 0.6], [0.26, 0.98], [-0.05, 0.95]]);
  rys([[0.6, 0.6], [0.63, 0.66], [0.36, 1.35], [0.32, 1.25]]);   // miecz oparty o cokół
  const ostry = rozmyj(naLiczby(g, w, h), w, h, 1), miekki = rozmyj(ostry.slice(), w, h, 4);
  return zObrazu(P, g, w, h, i => { const t = ((x0 + (i % w) * K - x) * ux + (y0 + (i / w | 0) * K - y) * uy) / dl, m = schodek(0.2, 0.9, t); return (ostry[i] * (1 - m) + miekki[i] * m) * moc * (1 - 0.45 * schodek(0.2, 1.05, t)); }, x0, y0, K);
}

// zaułki: gdzie mury i domy stoją blisko siebie, tam ziemia ciemnieje; przy lampach i na otwartym placu zostaje jasno
function cienZaulkow(P, { x, y, r, moc = 0.6, lampy = [] }, bryly, PERSP) {
  const K = 8, x0 = x - r, y0 = y - r, w = Math.ceil(r * 2 / K), h = w, g = plotno(w, h); g.setTransform(1 / K, 0, 0, 1 / K, -x0 / K, -y0 / K); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round';
  for (const L of bryly.wielokaty) { g.beginPath(); L.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1])); g.closePath(); g.fill(); }
  for (const [ax, ay, bx, by, q] of bryly.linie) { g.lineWidth = q * 2 + 60; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); }
  const a = rozmyj(naLiczby(g, w, h), w, h, 11);
  return zObrazu(P, g, w, h, i => { const px = x0 + (i % w) * K, py = y0 + (i / w | 0) * K; let v = schodek(0.12, 0.5, a[i]) * moc * (1 - schodek(0.86, 1, Math.hypot(px - x, py - y) / r)); for (const [lx, ly, lr] of lampy) v *= 1 - 0.85 * (1 - schodek(0.35, 1, Math.hypot(px - lx, (py - ly) / PERSP) / lr)); return v; }, x0, y0, K);
}

export function zrobMiejsca(P, M, { plamki, bryly, bruk, mgla, PERSP }) {
  const C = new P.Container(), staleC = new P.Container(), ogienC = new P.Container(), swiatloC = new P.Container(), mglaC = new P.Container(); C.eventMode = 'none'; C.addChild(staleC, ogienC, swiatloC, mglaC);
  const zaulki = M.zaulki ? staleC.addChild(cienZaulkow(P, M.zaulki, bryly, PERSP)) : null;
  for (const q of M.czern || []) staleC.addChild(cienKonstrukcji(P, q, () => 1));
  if (M.styki) { const g = plotno(64, 64), r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(0.45, 'rgba(0,0,0,0.72)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = P.Texture.from(g.canvas);
    for (const [x, y, rx, ry, a] of M.styki) { const s = new P.Sprite(t); s.anchor.set(0.5); s.position.set(x, y); s.width = rx * 2; s.height = ry * 2; s.alpha = a; staleC.addChild(s); } }   // v853: cień kontaktowy rekwizytów
  for (const q of M.cienie || []) ogienC.addChild(cienPosagu(P, q, PERSP));
  const pl = plamki(P, swiatloC), los = (n, k) => { const v = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  // miejsca błysków są stałe (kamienie), rusza się tylko ich jasność
  const blyski = (M.blyski || []).map((b, n) => { const L = []; for (let i = 0; L.length < b.ile && i < b.ile * 6; i++) { const k = los(n + 1, i) * 6.2832, d = Math.sqrt(los(n + 40, i)), x = b.x + Math.cos(k) * d * b.rx, y = b.y + b.ry * 0.55 + Math.sin(k) * d * b.ry; if (b.bruk && !bruk(x, y)) continue; if (b.bez && ((x - b.bez[0]) / b.bez[2]) ** 2 + ((y - b.bez[1]) / b.bez[3]) ** 2 < 1) continue; L.push([x, y, 7 + los(n, i + 90) * 11, (1 - d) * 0.75 + 0.25, los(n, i + 7) * 6.28]); } return { ...b, L }; });
  const kleby = []; for (const m of M.mgly || []) {
    const S = m.sciezka, dl = [0]; for (let i = 1; i < S.length; i++) dl.push(dl[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]));
    for (let i = 0; i < m.ile; i++) { const s = new P.Sprite(mgla[i % mgla.length]); s.anchor.set(0.5); s.tint = m.barwa || 0xa9bcc6; mglaC.addChild(s); kleby.push({ s, m, S, dl, f: i / m.ile, b: los(i, 3) - 0.5, skala: 0.8 + los(i, 5) * 0.5 }); }
  }
  return { C, krok({ czas, kam, moc, dzien = 0 }) {
    const wDzien = 1 - 0.68 * dzien; if (zaulki) zaulki.alpha = 1 - 0.6 * dzien;   // v898: w dzień mgła z krypty i zimna poświata tylko lekko, bez białej plamy na schodach
    const widac = (x, y, r) => Math.abs(x - kam.kx) < kam.vw / kam.zz / 2 + r && Math.abs(y - kam.ky) < kam.vh / kam.zz / 2 + r;
    ogienC.alpha = 0.93 + 0.05 * Math.sin(czas * 3.1) + 0.02 * Math.sin(czas * 7.7);
    pl.od();
    if (moc > 0.02) {
      (M.poswiaty || []).forEach(([x, y, rx, ry, barwa, sila], i) => { if (widac(x, y, rx * 2)) pl.d(x, y, rx, ry, barwa, sila * moc * (1 - 0.86 * dzien) * (0.88 + 0.12 * Math.sin(czas * 1.3 + i * 2)), true); });
      blyski.forEach((b, n) => { if (!widac(b.x, b.y, 400)) return; const og = 0.84 + 0.1 * Math.sin(czas * 6.1 + n * 2.3) + 0.06 * Math.sin(czas * 11.3 + n);
        pl.d(b.x, b.y + b.ry * 0.4, b.rx * 0.95, b.ry * 0.8, b.barwy[1], b.moc * moc * og * 0.26, true);
        for (const [x, y, sz, q, f] of b.L) { const a = b.moc * moc * og * q * (0.62 + 0.38 * Math.sin(czas * (1.6 + (f % 1)) + f)); if (a > 0.03) { pl.d(x, y, sz * 1.5, sz * 0.5, b.barwy[1], a * 0.45, true); pl.d(x, y - 1, sz * 0.8, 1.7, b.barwy[0], a, true); } } });
    }
    pl.reszta();
    for (const k of kleby) { const t = (k.f + czas / k.m.czas) % 1, L = k.dl[k.dl.length - 1] * t; let i = 1; while (i < k.S.length - 1 && k.dl[i] < L) i++;
      const q = (L - k.dl[i - 1]) / (k.dl[i] - k.dl[i - 1]), x = k.S[i - 1][0] + (k.S[i][0] - k.S[i - 1][0]) * q, y = k.S[i - 1][1] + (k.S[i][1] - k.S[i - 1][1]) * q, r = k.skala * (0.75 + 0.6 * t);
      k.s.visible = widac(x, y, k.m.szer); if (!k.s.visible) continue;
      k.s.position.set(x + k.b * k.m.szer * 0.5, y + k.b * k.m.wys * 0.35 + Math.sin(czas * 0.4 + k.f * 9) * 4); k.s.width = k.m.szer * r; k.s.height = k.m.wys * r; k.s.alpha = k.m.moc * wDzien * Math.sin(Math.PI * t) * (0.85 + 0.15 * Math.sin(czas * 0.6 + k.f * 12)); }
  } };
}
