// v567: żywy znak klątwy (fioletowa runa na progu Samotnej Chaty; dane w kurhan-wzorce.js: runy = [x, y, pół szer., pół wys., ile iskier]).
// Blask na ziemi oddycha, a z rytów unoszą się iskry. Rysuje się tylko to, co jest blisko kadru.
const TON = 0xa65cff, TON_ISKRY = 0xc79bff;
export function zrobRuny(P, T, WZORCE, blaski, aktorzy) {
  const L = [];
  for (const w of WZORCE) for (const [x, y, rx, ry, ile] of w.runy || []) {
    const s = new P.Sprite(T.cieplo); s.anchor.set(0.5); s.blendMode = P.BLEND_MODES.ADD; s.tint = TON; s.position.set(x, y); blaski.addChild(s);
    const iskry = Array.from({ length: ile || 0 }, (_, i) => { const q = new P.Sprite(T.iskra); q.anchor.set(0.5); q.blendMode = P.BLEND_MODES.ADD; q.tint = TON_ISKRY; q.visible = false; q.zIndex = y + ry * 0.4; aktorzy.addChild(q); return { q, f: i * 1.618 % 1, t: 2.4 + (i * 0.73 % 1) * 1.8, n: -1, x: 0, y: 0 }; });
    L.push({ x, y, rx, ry, s, iskry, sekret: w.zar && w.zar[5], f: x * 0.013 });
  }
  if (!L.length) return null;
  return { krok(czas, K, moc0, zgasl) {
    for (const r of L) {
      const moc = moc0 * (r.sekret && zgasl && zgasl(r.sekret) ? 0.3 : 1), blisko = r.x > K.L - 200 && r.x < K.P + 200 && r.y > K.G - 200 && r.y < K.D + 200; r.s.visible = blisko;
      if (!blisko) { for (const i of r.iskry) i.q.visible = false; continue; }
      const o = 0.72 + 0.2 * Math.sin(czas * 1.7 + r.f) + 0.08 * Math.sin(czas * 5.3 + r.f * 2);
      r.s.width = r.rx * 2.6 * (0.94 + 0.06 * o); r.s.height = r.ry * 2.6 * (0.94 + 0.06 * o); r.s.alpha = 0.62 * o * moc;
      for (const i of r.iskry) {
        const c = czas / i.t + i.f, n = Math.floor(c), u = c - n;
        if (n !== i.n) { i.n = n; const k = Math.sin(n * 12.9898 + i.f * 78.233) * 43758.5453, a = (k - Math.floor(k)) * Math.PI * 2, d = Math.sqrt(Math.abs(Math.sin(n * 7.13 + i.f * 31))) * 0.8; i.x = r.x + Math.cos(a) * r.rx * d; i.y = r.y + Math.sin(a) * r.ry * d; }
        i.q.visible = true; i.q.position.set(i.x + Math.sin(czas * 1.6 + i.f * 9) * 5 * u, i.y - u * (62 + i.f * 40)); i.q.scale.set((0.1 + 0.07 * i.f) * (1 - u * 0.5)); i.q.alpha = Math.min(1, u * 6) * (1 - u) * 0.95 * moc;
      }
    }
  } };
}
