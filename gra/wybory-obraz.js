// v625 (ECHA_SNY_WYBORY §2): co widać po trzech wyborach: miska i świeca pod kapliczką, człowiek w czółnie, skrzynia i trzy groby przy wozie.
// Dane w rozdziale: rekwizytyWyborow: [{ plik, x, y, szer, kotwica: [x, y], tint, odbij, z, gdy: [flagi: wystarczy jedna], bez: [flagi: żadnej], noc, plomien: [x, y] }]
export function rysownikWyborow(P, { aktorzy, blaski, lista, noc = 0 }) {
  const rzeczy = []; let blask = null;
  const blaskT = () => { if (blask) return blask; const k = document.createElement('canvas'); k.width = k.height = 128; const o = k.getContext('2d'), g = o.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,196,110,0.9)'); g.addColorStop(0.3, 'rgba(255,140,50,0.34)'); g.addColorStop(1, 'rgba(255,110,30,0)'); o.fillStyle = g; o.fillRect(0, 0, 128, 128); return (blask = P.Texture.from(k)); };
  for (const r of lista) {
    if (r.noc && r.noc !== noc) continue;
    const s = P.Sprite.from(new URL('../grafika/' + r.plik, import.meta.url).href); s.anchor.set(...(r.kotwica || [0.5, 0.9])); s.position.set(r.x, r.y); s.zIndex = r.z ?? r.y; s.tint = r.tint ?? 0xffffff; s.visible = false; aktorzy.addChild(s);
    const skaluj = () => { const k = r.szer / s.texture.orig.width; s.scale.set(r.odbij ? -k : k, k); }; if (s.texture.baseTexture.valid) skaluj(); else s.texture.baseTexture.once('loaded', skaluj);
    let f = null, b = null; if (r.plomien) { f = new P.Graphics(); f.beginFill(0xffb347, 0.95).moveTo(0, 0).quadraticCurveTo(-2.3, -2.6, 0, -8.5).quadraticCurveTo(2.3, -2.6, 0, 0).endFill(); f.beginFill(0xfff2c4, 0.95).drawEllipse(0, -2.6, 0.9, 2.1).endFill(); f.position.set(...r.plomien); f.zIndex = (r.z ?? r.y) + 0.1; aktorzy.addChild(f); b = new P.Sprite(blaskT()); b.anchor.set(0.5); b.blendMode = P.BLEND_MODES.ADD; b.position.set(r.plomien[0], r.plomien[1] - 4); blaski.addChild(b); }
    rzeczy.push({ r, s, f, b });
  }
  return (gra, czas) => { const F = gra.poszlaki || []; for (const { r, s, f, b } of rzeczy) {
    const w = (!r.gdy || r.gdy.some(q => F.includes(q))) && !(r.bez || []).some(q => F.includes(q)); s.visible = w; if (!f) continue;
    f.visible = b.visible = w; if (w) { const p = 0.88 + 0.12 * Math.sin(czas * 7.1) * Math.sin(czas * 2.9 + 1); f.scale.set(0.92 + 0.1 * Math.sin(czas * 6.3), p); f.rotation = Math.sin(czas * 2.3) * 0.09; b.width = b.height = 92 * p; b.alpha = 0.55 * p; } } };
}
