// v570 (B5, SPEC: „opary z szybu mają być zimne i dominujące”): zimny opar, który wypływa z szybu kopalni po torach, rozlewa się i rozpływa na placu.
// Dane we wzorcu (w.opary: [skąd x, y, dokąd x, y, moc], narzedzia/plac/kopalnia.py). Kłęby sortują się z postaciami (zIndex = y ziemi), więc bohater brodzi w mgle.
const ILE = 13, SEK = 9.5;
export function zrobOpary(P, tekstury, WZORCE, aktorzy) {
  const L = [];
  for (const w of WZORCE) for (const [ax, ay, bx, by, moc] of w.opary || []) for (let i = 0; i < ILE; i++) {
    const s = new P.Sprite(tekstury[i % tekstury.length]); s.anchor.set(0.5); s.tint = 0xa6bccb; s.alpha = 0; s.visible = false; aktorzy.addChild(s);
    L.push({ s, ax, ay, bx, by, moc: moc * (w.oparyMoc ?? 1), f: i / ILE, bok: ((i * 0.618) % 1 - 0.5) * 2, v: 0.85 + (i * 0.37 % 1) * 0.3 });
  }
  if (!L.length) return null;
  return { krok(dt, czas, K, moc) {   // K: kadr w świecie
    for (const o of L) {
      o.f = (o.f + dt * o.v / SEK) % 1; const k = o.f, s = o.s, x = o.ax + (o.bx - o.ax) * k + o.bok * (12 + 95 * k * k) + Math.sin(czas * 0.5 + o.bok * 7) * 10 * k, y = o.ay + (o.by - o.ay) * k - o.bok * (4 + 34 * k * k);
      s.visible = x > K.L - 220 && x < K.P + 220 && y > K.G - 160 && y < K.D + 160; if (!s.visible) continue;
      s.position.set(x, y - 20 - 10 * k); s.width = 120 + 210 * k; s.height = 62 + 58 * k; s.zIndex = y + 6;
      s.alpha = o.moc * moc * 0.5 * Math.min(1, k * 5) * (1 - k) ** 0.85;
    }
  } };
}
