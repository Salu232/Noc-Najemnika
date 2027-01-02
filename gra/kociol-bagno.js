// v884 (Sal: „do bagna tylko nowy kocioł, bo ten pikselowo kiepski, i żeby normalnie wyglądał ten bulgoczący zielony wywar”): kocioł od Atiego na tarasie chaty wiedźmy.
// Obrazek ma gładki wywar; fale, bąble, krople i żar rysuje gra, więc wywar żyje.
const KOC = { x: 1755.5, y: 759.8, szer: 121.5, z: 749.2, wx: 1756.6, wy: 698.6, rx: 17.2, ry: 5.9 };   // stopy trójnogu, środek wywaru i jego promienie
const los = (a, b) => a + Math.random() * (b - a);
export const WYWAR = { x: KOC.wx, y: KOC.wy };
export function zrobKociolBagna(P, im, aktorzy, tint, przeswit, zarTex) {
  const bt = P.BaseTexture.from(im); bt.mipmap = P.MIPMAP_MODES.ON; bt.update();
  const s = new P.Sprite(new P.Texture(bt)); s.scale.set(KOC.szer / im.width, KOC.szer / im.width * 0.66 / 0.62); s.position.set(KOC.x - KOC.szer / 2, KOC.y - im.height * s.scale.y); s.zIndex = KOC.z; s.tint = tint; aktorzy.addChild(s);
  przeswit.dodaj(s, im, 0, 0, im.width, im.height, KOC.z, s.texture);
  const zar = new P.Sprite(zarTex); zar.anchor.set(0.5); zar.position.set(KOC.x + 1, KOC.y - 27); zar.width = 78; zar.height = 30; zar.tint = 0xff7a2a; zar.blendMode = P.BLEND_MODES.ADD; zar.zIndex = KOC.z + 0.05; aktorzy.addChild(zar);
  const g = new P.Graphics(); g.zIndex = KOC.z + 0.1; aktorzy.addChild(g);
  let bable = [], krople = [], nast = 0;
  return { krok(dt, czas) {
    zar.alpha = (0.34 + 0.07 * Math.sin(czas * 7.3) + 0.06 * Math.sin(czas * 11.9 + 1)) * s.alpha;
    g.alpha = s.alpha; g.clear(); g.lineStyle(0);
    const { wx, wy, rx, ry } = KOC;
    g.beginFill(0x6f8a2c, 0.62); g.drawEllipse(wx, wy, rx, ry); g.endFill();
    // jaśniejsze smugi krążą po wywarze, środek kipi najmocniej
    for (let i = 0; i < 3; i++) { const a = czas * 0.55 + i * 2.094, q = 0.42 + 0.08 * Math.sin(czas * 1.7 + i); g.beginFill(0x9bb544, 0.3); g.drawEllipse(wx + Math.cos(a) * rx * q, wy + Math.sin(a) * ry * q, rx * 0.36, ry * 0.3); g.endFill(); }
    g.beginFill(0xb4cc5c, 0.3 + 0.08 * Math.sin(czas * 3.1)); g.drawEllipse(wx + Math.sin(czas * 0.9) * 1.6, wy + 0.3, rx * 0.34, ry * 0.36); g.endFill();
    if ((nast -= dt) <= 0 && bable.length < 13) { nast = los(0.05, 0.16); const a = los(0, 6.283), m = Math.sqrt(Math.random()) * 0.8; bable.push({ x: Math.cos(a) * m * rx, y: Math.sin(a) * m * ry, t: 0, d: los(0.5, 1.25), r: Math.random() < 0.28 ? los(2.5, 3.5) : los(1, 2.1) }); }
    bable.sort((a, b) => a.y - b.y);
    for (const q of bable) {
      q.t += dt; const f = q.t / q.d, x = wx + q.x, y = wy + q.y;
      if (f < 0.82) {   // kopułka rośnie i drży: ciemny brzeg przy wywarze, jaśniejszy wierzch, mały odblask
        const r = q.r * Math.min(1, 0.3 + f * 1.1) * (1 + 0.05 * Math.sin(czas * 23 + q.x));
        g.beginFill(0x46591c, 0.75); g.drawEllipse(x, y + r * 0.28, r * 1.18, r * 0.58); g.endFill();
        g.beginFill(0x93ad3f, 0.95); g.drawEllipse(x, y - r * 0.18, r, r * 0.8); g.endFill();
        g.beginFill(0xbfd46c, 0.8); g.drawEllipse(x - r * 0.12, y - r * 0.42, r * 0.62, r * 0.42); g.endFill();
        g.beginFill(0xf1f7c8, 0.85); g.drawEllipse(x - r * 0.34, y - r * 0.55, r * 0.2, r * 0.15); g.endFill();
      } else {   // pęka: krąg na wywarze i parę kropel z dużego bąbla
        const u = Math.min(1, (f - 0.82) / 0.18); g.lineStyle(0.7, 0xcfe08a, 0.7 * (1 - u)); g.drawEllipse(x, y, q.r * (1 + u * 1.3), q.r * (0.42 + u * 0.5)); g.lineStyle(0);
        if (!q.pekl) { q.pekl = true; if (q.r > 2.4) for (let i = 0; i < 3; i++) krople.push({ x, y: y - 2, vx: los(-9, 9), vy: los(-34, -20), y1: y, r: los(0.45, 0.8) }); }
      }
    }
    bable = bable.filter(q => q.t < q.d);
    for (const k of krople) { k.vy += 120 * dt; k.x += k.vx * dt; k.y += k.vy * dt; g.beginFill(0xb4cc5c, 0.9); g.drawCircle(k.x, k.y, k.r); g.endFill(); }
    krople = krople.filter(k => k.y < k.y1);
  } };
}
