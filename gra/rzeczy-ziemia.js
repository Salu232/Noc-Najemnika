// v791 (ekonomia, krok 3, Sal 27 XII): smolna pochodnia wbita w ziemię i krąg soli. Logika: walka.js (gra.pochodnie, gra.sol).
// O: { ziemiaC, aktorzy, blaski, cieplo: tekstura blasku, stempel, plomyk(x, y, szer, faza, alfa), iskry(x, y), obloczek }
import { HANDLARZ } from './dane.js';
export function zrobRzeczyZiemi(P, O) {
  const R = HANDLARZ.rzuty, ILE = 4; if (!R.pochodnia && !R.sol) return null;
  const tex = P.Texture.from(new URL('../grafika/pochodnia-ziemia.webp', import.meta.url).href), WYS = 78;   // v792: grafika Sala (240 px), głowica niezapalona, ogień dokłada gra
  const cien = plamaCienia(P), poch = R.pochodnia ? Array.from({ length: ILE }, () => {
    const c = new P.Container(), s = new P.Sprite(tex), k = new P.Sprite(cien), bl = new P.Sprite(O.cieplo); s.anchor.set(0.49, 0.955); k.anchor.set(0.5); k.width = 42; k.height = 13; k.position.set(0, 1); k.alpha = 0.6; c.addChild(k, s); c.visible = false; O.aktorzy.addChild(c);
    bl.anchor.set(0.5); bl.blendMode = P.BLEND_MODES.ADD; bl.tint = 0xffa050; bl.visible = false; O.blaski.addChild(bl); return { c, s, bl, st: O.stempel(), dymi: 0 };
  }) : [];
  let sol = null, solT = 9, byla = null;
  if (R.sol) { const t = teksturaSoli(P); sol = new P.Sprite(t); sol.anchor.set(0.5); sol.visible = false; O.ziemiaC.addChild(sol); }
  const sw = { dopal: [] };
  return {
    // zrodla światła dla postaci: [x, y, promień, moc]
    swiatla: gra => (gra.pochodnie || []).map(p => [p.x, p.y - 40, 300, 0.8]),
    krok(gra, czas, dt, staw) {
      const l = gra.pochodnie || [];
      poch.forEach((q, i) => {
        const p = l[i], jest = !!p && !gra.wnetrze; if (!jest && q.p && q.dymi <= 0 && q.c.visible) { q.dymi = 2.2; q.p = null; }
        if (jest && q.p !== p) { q.p = p; q.dymi = 0; }
        const gasnie = !jest && q.dymi > 0; if (gasnie) { q.dymi -= dt; if (Math.random() < dt * 9) O.obloczek(q.c.x + (Math.random() - 0.5) * 8, q.c.y - WYS, (Math.random() - 0.5) * 12, -26 - Math.random() * 20, 1.2, 5 + Math.random() * 5, 1 + Math.random() * 0.6, 0.4, 0x8a8480, false); }
        q.c.visible = jest || gasnie; q.bl.visible = jest; if (!q.c.visible) { staw(q.st, 0, 0, 1, 0); return; }
        if (gasnie) { q.s.tint = 0x6a6a6a; q.c.alpha = Math.min(1, q.dymi); staw(q.st, 0, 0, 1, 0); return; }
        const w = gra.czas - p.t, wb = Math.min(1, w / 0.16), g = Math.min(1, w / 0.5), m = (0.9 + Math.sin(czas * 11.3 + i * 2) * 0.06 + Math.sin(czas * 7.1 + 3 * i) * 0.05) * g;
        q.s.tint = 0xffffff; q.c.alpha = 1; q.c.position.set(p.x, p.y); q.c.zIndex = p.y; if (tex.valid) { const k = WYS / tex.height; q.s.scale.set(k); } q.s.y = -26 * (1 - wb); q.s.rotation = (i % 2 ? -0.025 : 0.03) + Math.sin(w * 40) * 0.05 * Math.max(0, 1 - w / 0.3);
        staw(q.st, p.x, p.y - 20, R.pochodnia.zasieg * 1.05 * m, 0.88); q.bl.position.set(p.x, p.y - WYS + 4); q.bl.width = q.bl.height = 150 * m; q.bl.alpha = 0.55 * Math.max(0.3, (gra.mroczek || 0) / 0.8);
        O.plomyk(p.x + 1, p.y - WYS + 9, 46 * m, i + 5, 0.9 * g); if (Math.random() < dt * 1.6) O.iskry(p.x, p.y - WYS, p.y + 1);
      });
      if (sol) {
        const S = gra.sol; if (S) { byla = S; solT = 0; } else solT += dt; const zn = solT < 0.45 && byla; sol.visible = !!S || !!zn; if (!sol.visible) { byla = null; return; }
        const q = S || byla, r = R.sol.promien, wej = Math.min(1, q.t / 0.22), k = S ? 0.55 + 0.45 * wej : 1 + solT * 0.35, mig = S && R.sol.trwa - q.t < 1.5 ? 0.62 + 0.38 * Math.sin(czas * 16) : 1;
        sol.position.set(q.x, q.y); sol.width = r * 2.16 * k; sol.height = r * 2.16 * k * 0.62; sol.alpha = (S ? wej * mig : 1 - solT / 0.45) * 0.92;
      }
    },
  };
}
function plamaCienia(P) { const c = document.createElement('canvas'); c.width = 64; c.height = 32; const x = c.getContext('2d'); x.scale(1, 0.5); const g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(8,6,8,0.85)'); g.addColorStop(1, 'rgba(8,6,8,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return P.Texture.from(c); }
// sól: nierówna obręcz z ziaren, miejscami grubsza, z rozsypanymi drobinami po obu stronach
function teksturaSoli(P) {
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); let z = 11; const l = () => (z = (z * 16807) % 2147483647) / 2147483647;
  const R = N / 2 / 1.08; for (let i = 0; i < 6200; i++) {
    const a = l() * Math.PI * 2, g = 9 + 5 * Math.sin(a * 5 + 1) + 4 * Math.sin(a * 11 + 2), d = R + Math.sin(a * 3) * 3 + (l() + l() + l() - 1.5) * g * (l() < 0.12 ? 3.4 : 1), s = 0.7 + l() * 2.1, j = 185 + (l() * 65 | 0);
    x.fillStyle = `rgba(${j},${j - 3},${j - 12},${0.5 + l() * 0.5})`; x.beginPath(); x.ellipse(N / 2 + Math.cos(a) * d, N / 2 + Math.sin(a) * d, s, s * 1.5, 0, 0, 7); x.fill();
  }
  return P.Texture.from(c);
}
