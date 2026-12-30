// v846 (Sal, Kurhan): część klimatu dla dużej mapy z lądem: miękki cień u podstawy murów, domów i cokołów oraz lasy zbite w ciemniejsze plamy.
// Włącza się wpisem `klimat: { teren: {} }` w rozdziale. Wszystko liczy się raz do małego obrazka i leży na ziemi, pod postaciami i bryłami.
import { rozmyj } from './klimat-woda.js';

const plotno = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
const naObraz = (P, w, h, K, alfa, [r, g, b]) => {
  const cv = plotno(w, h), c = cv.getContext('2d'), im = c.createImageData(w, h);
  for (let i = 0; i < w * h; i++) { const a = alfa(i); if (a <= 0.004) continue; im.data[i * 4] = r; im.data[i * 4 + 1] = g; im.data[i * 4 + 2] = b; im.data[i * 4 + 3] = Math.min(255, a * 255); }
  c.putImageData(im, 0, 0); const s = new P.Sprite(P.Texture.from(cv)); s.scale.set(K); s.eventMode = 'none'; return s;
};
const schodek = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// bryly: { wielokaty: [[[x, y]…]…], linie: [[x0, y0, x1, y1, r]…], kola: [[x, y, r]…] } w świecie
export function cienPodstaw(P, { W, H, bryly, PERSP, moc = 1, wnetrze = null, wewn = 0.3 }) {   // v855: wnetrze: obrysy skał i murów z wzorców; ich namalowana podstawa zostaje jasna, cień leży dopiero dookoła
  const K = 6, w = Math.ceil(W / K), h = Math.ceil(H / K), cv = plotno(w, h), g = cv.getContext('2d', { willReadFrequently: true });
  const warstwa = (gr, dy, r) => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(1 / K, 0, 0, 1 / K, 0, dy / K); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round';
    for (const L of bryly.wielokaty) { g.beginPath(); L.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fill(); g.lineWidth = gr; g.stroke(); }
    for (const [x0, y0, x1, y1, q] of bryly.linie) { g.lineWidth = q * 2 + gr; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
    for (const [x, y, q] of bryly.kola) { g.beginPath(); g.ellipse(x, y, q + gr / 2, (q + gr / 2) * PERSP, 0, 0, 7); g.fill(); }
    const d = g.getImageData(0, 0, w, h).data, a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] / 255; return rozmyj(a, w, h, r);
  };
  const styk = warstwa(12, 3, 2), duzy = warstwa(46, 12, 6);   // wąski, ciemny przy samym murze i szeroki, miękki dokoła
  let sr = null; if (wnetrze) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(1 / K, 0, 0, 1 / K, 0, 0); for (const L of wnetrze) { g.beginPath(); L.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fill(); }
    const d = g.getImageData(0, 0, w, h).data; sr = new Float32Array(w * h); for (let i = 0; i < sr.length; i++) sr[i] = d[i * 4 + 3] / 255; sr = rozmyj(sr, w, h, 1); }
  return naObraz(P, w, h, K, i => (1 - (1 - styk[i] * 0.55) * (1 - duzy[i] * 0.4)) * moc * (sr ? 1 - (1 - wewn) * sr[i] : 1), [3, 5, 8]);
}

// drzewa: [{ x, y, h }], drogi: [[{ x, y }…]…], wolne: [[x, y, r]…] (miejsca, które mają zostać jasne)
export function plamyLasu(P, { W, H, drzewa, drogi, wolne, PERSP, moc = 1 }) {
  const K = 16, w = Math.ceil(W / K), h = Math.ceil(H / K), cv = plotno(w, h), g = cv.getContext('2d', { willReadFrequently: true });
  const czytaj = r => { const d = g.getImageData(0, 0, w, h).data, a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] / 255; return rozmyj(a, w, h, r); };
  const czysto = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(1 / K, 0, 0, 1 / K, 0, 0); g.fillStyle = g.strokeStyle = '#fff'; g.globalAlpha = 1; };
  czysto(); g.globalAlpha = 0.5; for (const d of drzewa) { const r = 78 + Math.min(130, (d.h || 200) * 0.34); g.beginPath(); g.ellipse(d.x, d.y - 14, r, r * PERSP, 0, 0, 7); g.fill(); }
  const las = czytaj(3);
  czysto(); g.lineCap = g.lineJoin = 'round'; g.lineWidth = 210; for (const L of drogi) { g.beginPath(); L.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q.x, q.y)); g.stroke(); } for (const [x, y, r] of wolne) { g.beginPath(); g.ellipse(x, y, r, r * PERSP, 0, 0, 7); g.fill(); }
  const jasno = czytaj(4);
  const a = las.map((v, i) => schodek(0.1, 0.5, v) * (1 - 0.92 * jasno[i]));
  const sp = naObraz(P, w, h, K, i => a[i] * 0.58 * moc, [4, 8, 8]);
  sp.gestosc = (x, y) => a[Math.max(0, Math.min(h - 1, y / K | 0)) * w + Math.max(0, Math.min(w - 1, x / K | 0))];   // jak gęsty las stoi w tym miejscu (barwa strefy)
  return sp;
}
