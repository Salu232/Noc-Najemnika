// v845 (Sal: „głębia pionowa: woda i chata na palach”): część klimatu dla map z wodą. Włącza się wpisem `klimat: { woda: {} }` w rozdziale.
// Cień pod podestem, schodami i kładkami jest liczony raz do małego obrazka i leży na wodzie pod deskami; odbicia świateł to miękkie, porwane paski.

export const rozmyj = (a, w, h, r) => {   // dwa przebiegi średniej w obu kierunkach: miękki brzeg bez filtra karty
  const b = new Float32Array(a.length), n = 2 * r + 1;
  for (let raz = 0; raz < 2; raz++) {
    for (let y = 0; y < h; y++) { let s = 0; for (let x = -r; x <= r; x++) s += a[y * w + Math.min(w - 1, Math.max(0, x))]; for (let x = 0; x < w; x++) { b[y * w + x] = s / n; s += a[y * w + Math.min(w - 1, x + r + 1)] - a[y * w + Math.max(0, x - r)]; } }
    for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += b[Math.min(h - 1, Math.max(0, y)) * w + x]; for (let y = 0; y < h; y++) { a[y * w + x] = s / n; s += b[Math.min(h - 1, y + r + 1) * w + x] - b[Math.max(0, y - r) * w + x]; } }
  }
  return a;
};
// glebia(x, y, true): 0 na lądzie, rośnie w wodzie (bez kładek). chata: CHATA_WIEDZMY albo null
export function cienNaWodzie(P, { W, H, glebia, chata, kladki, PERSP }) {
  const K = 4, w = Math.ceil(W / K), h = Math.ceil(H / K), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d', { willReadFrequently: true });
  const warstwa = (maluj, r) => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(1 / K, 0, 0, 1 / K, 0, 0); g.fillStyle = g.strokeStyle = '#fff'; maluj(); const d = g.getImageData(0, 0, w, h).data, a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] / 255; return rozmyj(a, w, h, r); };
  const wielokat = (L, dx = 0, dy = 0) => { g.beginPath(); L.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q.x + dx, q.y + dy)); g.closePath(); g.fill(); };
  const pas = (a, b, szer, dx, dy) => { const L = Math.hypot(b.x - a.x, b.y - a.y), nx = -(b.y - a.y) / L * szer, ny = (b.x - a.x) / L * szer * PERSP; g.beginPath(); g.moveTo(a.x + nx + dx, a.y + ny + dy); g.lineTo(b.x + nx + dx, b.y + ny + dy); g.lineTo(b.x - nx + dx, b.y - ny + dy); g.lineTo(a.x - nx + dx, a.y - ny + dy); g.fill(); };
  const podest = chata && warstwa(() => wielokat(chata.pod, 0, 6), 5), rdzen = chata && warstwa(() => wielokat(chata.pod, 0, -26), 9);
  const schody = chata && warstwa(() => pas(chata.kladka.a, chata.kladka.b, 44, 4, 20), 3);
  const pale = chata && warstwa(() => { for (const p of chata.slupy) { g.beginPath(); g.ellipse(p.x + 3, p.y + 3, 27, 11, 0, 0, 7); g.fill(); } }, 1);
  const deski = warstwa(() => { for (const k of kladki) { const L = Math.hypot(k.b.x - k.a.x, k.b.y - k.a.y), ux = (k.b.x - k.a.x) / L * 26, uy = (k.b.y - k.a.y) / L * 26; pas({ x: k.a.x + ux, y: k.a.y + uy }, { x: k.b.x - ux, y: k.b.y - uy }, k.szer * 1.25, 6, 15); } }, 2);
  const im = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, a = podest ? podest[i] : 0, r = rdzen ? rdzen[i] : 0, s = schody ? schody[i] : 0, p = pale ? pale[i] : 0, d = deski[i]; if (a + r + s + p + d < 0.01) continue;
    const m = Math.min(1, Math.max(0, glebia(x * K, y * K, true) / 0.3));
    const v = 1 - (1 - a * (0.48 + 0.34 * m)) * (1 - r * 0.62) * (1 - s * (0.5 + 0.3 * m)) * (1 - p * 0.75 * m) * (1 - d * 0.9 * m);
    im.data[i * 4] = 1; im.data[i * 4 + 1] = 5; im.data[i * 4 + 2] = 5; im.data[i * 4 + 3] = v * 255;
  }
  g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(im, 0, 0);
  const sp = new P.Sprite(P.Texture.from(cv)); sp.scale.set(K); sp.eventMode = 'none'; return sp;
}

// Odbicie światła w wodzie: pionowy słup z porwanych, falujących pasków i słaba miękka poświata pod nimi. barwy: [jasna, ciemna]
export function odbicieSwiatla(pl, { x, y, dl, szer, moc, barwy, faza = 0 }, czas, widac) {
  const drga = 0.86 + 0.09 * Math.sin(czas * 6.3 + faza) + 0.05 * Math.sin(czas * 11.7 + faza * 3);
  for (let k = 0; k < 3; k++) { const yy = y + dl * (0.16 + 0.3 * k); if (widac(x, yy)) pl.d(x + Math.sin(czas * 0.9 + faza + k) * 3, yy, szer * (0.95 - 0.12 * k), dl * 0.2, barwy[1], moc * drga * (0.27 - 0.06 * k), true); }
  for (let s = 0, yy = y; yy < y + dl; s++, yy = y + s * 5.2) {
    const q = (yy - y) / dl, los = Math.sin(s * 12.9898 + faza * 7.1) * 0.5 + 0.5, f = czas * (1.5 + los * 0.8) + faza + s * 1.9, jest = Math.sin(f * 0.8 + los * 6) * 0.5 + 0.62;   // część pasków co chwilę gaśnie: odbicie jest porwane
    if (jest <= 0.12 || !widac(x, yy)) continue;
    const w = szer * (0.3 + 0.5 * los) * (0.75 + 0.25 * Math.sin(f)) * (1 - 0.35 * q), dx = Math.sin(czas * 1.7 + yy * 0.11 + faza) * (1.2 + q * 6) + (los - 0.5) * szer * 0.35;
    pl.d(x + dx, yy, w, 1.25 + 0.8 * los, q < 0.45 ? barwy[0] : barwy[1], moc * drga * Math.min(1, jest) * (1 - q) * 0.95, true);
  }
}
