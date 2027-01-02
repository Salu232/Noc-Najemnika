// v571 (Sal, wzorzec A1 Karawana): Kowal przy swoim kowadle. Stoi przy nim między falami (wtedy działa „E: Kowal”), na czas walki schodzi z placu. Kowadło zostaje zawsze.
// v817 (Sal i Ati, film z Flow): kuje naprawdę, dwa uderzenia i chwila oddechu, przy każdym lecą iskry. Klatki i samo kowadło robi narzedzia/plac/kowal_film.py. Skala: Kowal ma około 103 j. wzrostu (bohater 91).
const W = 200, H = 302, KOL = 9, ILE = 36, FPS = 12, SK = 0.43, STOPA = [128, 286], CIOS = [10, 22], ZELAZO = [104, 157];
export function zrobKowala(P, TEX_CIEN, tint = 0xb6b7b8) {
  const c = new P.Container(), czl = new P.Container(), cien = (x, y, w, h, a, g) => { const s = new P.Sprite(TEX_CIEN); s.anchor.set(0.5); s.width = w; s.height = h; s.alpha = a; s.position.set(x, y); g.addChild(s); };
  const plik = n => new URL(`../grafika/kurhan/${n}.webp`, import.meta.url).href, daj = (s, g) => { s.scale.set(SK); s.position.set(-STOPA[0] * SK, -STOPA[1] * SK); s.tint = tint; g.addChild(s); return s; };
  cien(0, -8, 84, 28, 0.8, c); cien(0, -6, 60, 16, 0.9, c); cien(-34, -10, 48, 17, 0.75, czl);
  daj(P.Sprite.from(plik('kowal-kuznia-film')), c); c.addChild(czl);
  const k = daj(new P.Sprite(P.Texture.EMPTY), czl), bt = P.BaseTexture.from(plik('kowal-kuje-film')), KL = [];
  const gotowe = () => { for (let i = 0; i < ILE; i++) KL.push(new P.Texture(bt, new P.Rectangle(i % KOL * W, (i / KOL | 0) * H, W, H))); k.texture = KL[0]; };
  if (bt.valid) gotowe(); else bt.once('loaded', gotowe);
  const isk = new P.Graphics(), I = []; isk.blendMode = P.BLEND_MODES.ADD; czl.addChild(isk); let jest = 1, f = 0, byla = 0;
  const zx = (ZELAZO[0] - STOPA[0]) * SK, zy = (ZELAZO[1] - STOPA[1]) * SK;
  return { c, krok(dt, czas, widac) {
    jest += ((widac ? 1 : 0) - jest) * Math.min(1, dt * 2.4); czl.alpha = jest; czl.visible = jest > 0.02; if (!czl.visible) { I.length = 0; return; }
    f = (f + dt * FPS) % ILE; const n = f | 0; if (KL.length) k.texture = KL[n];
    if (n !== byla) { byla = n; if (CIOS.includes(n)) for (let i = 0; i < 13; i++) { const a = -Math.PI * (0.08 + Math.random() * 0.84), v = 45 + Math.random() * 85; I.push({ x: zx, y: zy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, z: 0.28 + Math.random() * 0.4 }); } }
    isk.clear();
    for (let i = I.length - 1; i >= 0; i--) {
      const s = I[i]; s.t += dt; if (s.t > s.z) { I.splice(i, 1); continue; }
      s.vy += 260 * dt; s.x += s.vx * dt; s.y += s.vy * dt; const u = 1 - s.t / s.z;
      isk.lineStyle(1.3, u > 0.6 ? 0xffe2a0 : 0xff9a3c, u).moveTo(s.x, s.y).lineTo(s.x - s.vx * 0.03, s.y - s.vy * 0.03);
    }
  } };
}
