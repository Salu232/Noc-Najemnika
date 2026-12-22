// v619 (Blok 2: „czytelniejsza szarża”): po ziemi za szarżującym zostaje ciemna, porwana bruzda i kurz co kilka kroków, więc widać, skąd ruszył i dokąd doszedł. Sam obraz.
const PERSP = 0.62;
export function zrobSzarze(P, ziemia, kurz) {
  const g = new P.Graphics(); ziemia.addChild(g); let s = null; const los = (a, b) => a + Math.random() * (b - a);
  return {
    start(b, kat) { s = { x: b.x, y: b.y, kat, t: 0, dl: 0, k: 0, x1: b.x, y1: b.y, sz: Array.from({ length: 6 }, (_, i) => ({ w: (i - 2.5) * 8 + los(-2, 2), od: los(0, 22), do: los(0, 26), g: los(2.4, 5.6) })) }; kurz(b.x, b.y + 2, kat + Math.PI, 5, 1.3); },
    krok(dt, b) {
      if (!s) return; g.clear(); s.t += dt; if (s.t > 0.95) { s = null; return; }
      if (s.t < 0.34) { s.x1 = b.x; s.y1 = b.y; const d = Math.hypot(b.x - s.x, b.y - s.y); while (s.k < d - 26) { s.k += 26; const q = s.k / Math.max(1, d); kurz(s.x + (b.x - s.x) * q, s.y + (b.y - s.y) * q + 2, s.kat + Math.PI, 1, 1.15); } s.dl = d; }
      if (s.dl < 14) return; const al = Math.min(1, (0.95 - s.t) / 0.55), ux = (s.x1 - s.x) / s.dl, uy = (s.y1 - s.y) / s.dl;
      for (const q of s.sz) { const a = Math.min(q.od, s.dl * 0.3), e = s.dl - Math.min(q.do, s.dl * 0.3) - 8, nx = -uy * q.w, ny = ux * q.w * PERSP, x0 = s.x + ux * a + nx, y0 = s.y + uy * a + ny, x1 = s.x + ux * e + nx, y1 = s.y + uy * e + ny, hx = -uy * q.g, hy = ux * q.g * PERSP;
        g.beginFill(0x0a0706, 0.8 * al); g.drawPolygon([x0, y0, x0 + (x1 - x0) * 0.7 + hx, y0 + (y1 - y0) * 0.7 + hy, x1, y1, x0 + (x1 - x0) * 0.7 - hx, y0 + (y1 - y0) * 0.7 - hy]); g.endFill(); }
    },
  };
}
