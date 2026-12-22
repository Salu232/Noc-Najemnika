// v618 (Blok 2, Sal 13 XII: „Klątwa dostaje osobne specjalne wyładowanie mocy”): najemnik zaciska przeklętą pięść i uwalnia czarny pierścień, zamiast wbijać miecz w ziemię.
// Sam obraz: czasy, zasięg i obrażenia zostają w KLATWA (dane.js) i walka.js. Rysunki: Ati (bohater_klatwa_wyladowanie, vfx_klatwa_wyladowanie), cięcie: narzedzia/klatwa/klatwa.py.
const PERSP = 0.62;
const KONCE = [0.05, 0.12, 0.25, 0.38, 0.5, 0.64], RX = [60, 79, 109, 115, 103, 106];   // koniec każdej klatki (s) i promień pierścienia na rysunku
export function klatkaKlatwy(t, K) {   // 0–2 zbiera moc w dłoni, 3 wyładowanie (równo z uderzKlatwa), 4 dym z dłoni, 5 powrót do miecza
  return t < K.ladowanie ? Math.min(2, Math.floor(t / K.ladowanie * 3)) : t < K.ladowanie + 0.22 ? 3 : t < K.ladowanie + K.uderzenie + 0.08 ? 4 : 5;
}
export function zrobKlatwe(P, ziemia, aktorzy) {
  let T = null; const im = new Image(); im.onload = () => { const bt = P.BaseTexture.from(im), w = im.width / 6; T = Array.from({ length: 6 }, (_, i) => new P.Texture(bt, new P.Rectangle(i * w, 0, w, im.height))); }; im.src = 'grafika/vfx/klatwa-pierscien.webp';
  const p = new P.Sprite(); p.anchor.set(0.5); p.visible = false; ziemia.addChild(p); let t = 9, R = 0;
  const odl = Array.from({ length: 26 }, () => { const g = new P.Graphics(), d = 7 + Math.random() * 11, s = d * 0.2; g.beginFill(0x5c4680, 0.55); g.drawPolygon([-d - 1.5, 0, 0, -s - 1.3, d + 2, 0, 0, s + 1.3]); g.endFill(); g.beginFill(0x0e0812); g.drawPolygon([-d, 0, 0, -s, d, 0, 0, s]); g.endFill(); g.visible = false; aktorzy.addChild(g); return g; });
  return {
    wybuch(x, y, zasieg) {
      t = 0; R = zasieg; p.position.set(x, y);
      odl.forEach((g, i) => { const a = (i + Math.random() * 0.7) / odl.length * 6.283, v = zasieg * (1.5 + Math.random() * 1.1); g.x0 = x + Math.cos(a) * 26; g.y0 = y + Math.sin(a) * 26 * PERSP; g.vx = Math.cos(a) * v; g.vy = Math.sin(a) * v * PERSP; g.h = 34 + Math.random() * 26; g.vh = 40 + Math.random() * 110; g.t = 0; g.czas = 0.34 + Math.random() * 0.22; g.visible = true; });
    },
    krok(dt) {
      if (t < 9) { t += dt; const i = KONCE.findIndex(k => t < k); p.visible = !!T && i >= 0; if (i < 0) t = 9; else if (T) { const q = Math.min(1, t / 0.42), r = 34 + (R * 0.94 - 34) * (1 - (1 - q) * (1 - q)); p.texture = T[i]; p.scale.set(r / RX[i], r / RX[i] * PERSP / 0.71); p.alpha = t < 0.4 ? 0.95 : 0.95 * (KONCE[5] - t) / (KONCE[5] - 0.4); } }
      for (const g of odl) if (g.visible) { g.t += dt; if (g.t >= g.czas) { g.visible = false; continue; } const q = 1 - g.t * 0.9; g.h = Math.max(0, g.h + g.vh * dt); g.vh -= 420 * dt; const x = g.x0 + g.vx * g.t * q, y = g.y0 + g.vy * g.t * q; g.position.set(x, y - g.h); g.zIndex = y; g.rotation = Math.atan2(g.vy - g.vh, g.vx); g.alpha = Math.min(1, (1 - g.t / g.czas) * 2.2); }
    },
    trwa: () => t < 9,
  };
}
