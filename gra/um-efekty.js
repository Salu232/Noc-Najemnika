// v681 (Sal, 24 XII: „animacje umiejętności, rzucania itp. można polepszyć”): efekty umiejętności i rzutów rysowane kodem.
// Sam obraz: czasy, zasięgi i obrażenia zostają w walka.js i dane.js.
const PERSP = 0.62, TAU = Math.PI * 2, los = (a, b) => a + Math.random() * (b - a);
// klatki filmu rzutu z Flow (24 kl., wyrzut to klatka 11); u: { t, wypusc, czas, od }
export function klatkaRzutu(L, u) {
  const W = 11, od = Math.min(u.od || 0, W), i = u.t < u.wypusc ? od + Math.floor((W - od) * u.t / u.wypusc) : W + Math.floor((L.length - 1 - W) * Math.min(1, (u.t - u.wypusc) / Math.max(0.01, u.czas - u.wypusc)));
  return L[Math.min(L.length - 1, i)];
}
// gest umiejętności: Grad noży to szybki wyrzut, Łańcuch i Ręka umarłych: moc z przeklętej pięści (arkusz klątwy, klatki 2–5)
export const GEST = { grad: { rzut: true, czas: 0.42, wypusc: 0.05, od: 8 }, lancuch: { czas: 0.5, kl: [[0.05, 2], [0.26, 3], [0.4, 4], [9, 5]] }, reka: { czas: 0.62, kl: [[0.08, 1], [0.16, 2], [0.4, 3], [0.52, 4], [9, 5]] },
  dotyk: { czas: 0.95, trzyma: 0.4, rzut: true, kl: [[0.06, 20], [0.14, 19], [0.22, 18], [0.74, 16], [0.82, 19], [0.89, 20], [9, 23]] } };   // v701: dłoń na totemie i kamieniu: wyciągnięta ręka z klatek rzutu (numery w AB.rzut); trzyma: chwila, w której czas gestu stoi (scena przy kamieniu)
export const klatkaGestu = (G, t) => { for (const [k, i] of G.kl) if (t < k) return i; return 5; };

export function zrobEfektyUm(P, nad, ziemia) {
  const g = new P.Graphics(), z = new P.Graphics(); g.blendMode = P.BLEND_MODES.ADD; nad.addChild(g); ziemia.addChild(z);
  const pioruny = [], smugi = []; let nr = 0;
  const zygzak = (a, b, roz) => { let L = [a, b]; for (let s = 0; s < 4; s++) { const N = [L[0]]; for (let i = 1; i < L.length; i++) { const p = L[i - 1], q = L[i], dx = q.x - p.x, dy = q.y - p.y, o = los(-1, 1) * roz; N.push({ x: (p.x + q.x) / 2 - dy * o, y: (p.y + q.y) / 2 + dx * o }, q); } L = N; } return L; };
  const linia = (G, L, sz, kol, al, zwez) => { for (let i = 1; i < L.length; i++) { const w = zwez ? sz * (1 - i / L.length) : sz; G.lineStyle({ width: Math.max(0.6, w), color: kol, alpha: al, cap: 'round', join: 'round' }); G.moveTo(L[i - 1].x, L[i - 1].y); G.lineTo(L[i].x, L[i].y); } };
  const klin = (G, x, y, kat, dl, sz, kol, al) => { const ux = Math.cos(kat), uy = Math.sin(kat) * PERSP, nx = -uy, ny = ux; G.lineStyle(0); G.beginFill(kol, al); G.drawPolygon([x, y, x - ux * dl * 0.25 + nx * sz, y - uy * dl * 0.25 + ny * sz * PERSP, x - ux * dl, y - uy * dl, x - ux * dl * 0.25 - nx * sz, y - uy * dl * 0.25 - ny * sz * PERSP]); G.endFill(); };
  // sierp zwężany ku ogonowi: łuk od a0 (ogon) do a1 (ostrze)
  const sierp = (G, x, y, R, a0, a1, gr, sp, kol, al) => { const n = 18; for (let i = 0; i < n; i++) { const p = i / n, q = (i + 1) / n, A = a0 + (a1 - a0) * p, B = a0 + (a1 - a0) * q, w0 = gr * p * (1.25 - p * p * 0.5), w1 = gr * q * (1.25 - q * q * 0.5); G.lineStyle(0); G.beginFill(kol, al * q * q);
    G.drawPolygon([x + Math.cos(A) * R, y + Math.sin(A) * R * sp, x + Math.cos(B) * R, y + Math.sin(B) * R * sp, x + Math.cos(B) * (R - w1), y + Math.sin(B) * (R - w1) * sp, x + Math.cos(A) * (R - w0), y + Math.sin(A) * (R - w0) * sp]); G.endFill(); } };
  return {
    lancuch(pkt) { pioruny.push({ pkt, t: 0, od: -1, L: [] }); },
    smuga(x, y, kat, dl) { for (let i = 0; i < 9; i++) smugi.push({ x: x + los(-10, 10), y: y - los(6, 74), kat, dl: dl * los(0.45, 1), v: los(260, 520), sz: los(1.2, 3.6), t: -i * 0.012, czas: los(0.24, 0.4), kol: i % 3 ? 0xd8c8a8 : 0xfff4dc }); },
    // doskok: b = bohater, q = 0…1 obrotu, krag = zasięg na ziemi
    obrot(b, q, krag) {
      const a1 = q * TAU * 1.25 - 0.4, a0 = a1 - Math.min(3.6, 0.6 + q * 7), al = q < 0.75 ? 1 : (1 - q) / 0.25;
      sierp(z, b.x, b.y, krag * 0.86, a0, a1, 30, PERSP, 0xcfc4ae, 0.34 * al); sierp(z, b.x, b.y, krag * 0.86, a0 + 0.3, a1, 9, PERSP, 0xfff6e2, 0.6 * al);
      sierp(g, b.x, b.y - 44, 88, a0, a1, 26, 0.5, 0x8ea6c4, 0.42 * al); sierp(g, b.x, b.y - 44, 88, a0 + 0.5, a1, 7, 0.5, 0xffffff, 0.75 * al);
    },
    pocisk(G, r, czas) {   // bomba: gliniany garnek z lontem, obraca się w locie; nóż: klinga z rękojeścią, obraca się i zostawia smugę
      const y = r.y - r.z; G.lineStyle(0); G.beginFill(0x000000, 0.32); G.drawEllipse(r.x, r.y, 9, 4); G.endFill();
      const obr = (kat, pkt) => pkt.flatMap(([px, py]) => [r.x + Math.cos(kat) * px - Math.sin(kat) * py, y + Math.sin(kat) * px + Math.cos(kat) * py]);
      if (r.id === 'bomba') {
        const kat = r.t * 9 * ((r.x1 ?? 1) < (r.x0 ?? 0) ? -1 : 1) * (r.t < 0.6 ? 1 : 0) + (r.t < 0.6 ? 0 : 0.35);
        G.beginFill(0x120d0a, 1); G.drawPolygon(obr(kat, [[-4, -11], [4, -11], [5, -8], [10, -3], [10, 4], [6, 9], [-6, 9], [-10, 4], [-10, -3], [-5, -8]])); G.endFill();
        G.beginFill(0x5c3c28, 1); G.drawPolygon(obr(kat, [[-3, -9.5], [3, -9.5], [4, -7], [8.5, -2.5], [8.5, 3.5], [5, 7.5], [-5, 7.5], [-8.5, 3.5], [-8.5, -2.5], [-4, -7]])); G.endFill();
        G.beginFill(0x95683f, 0.8); G.drawPolygon(obr(kat, [[-6.5, -2], [-3, -5.5], [-1.5, -2], [-4.5, 3.5]])); G.endFill();
        G.beginFill(0x2c1c12, 1); G.drawPolygon(obr(kat, [[-8.5, 0], [8.5, 0], [8.5, 2], [-8.5, 2]])); G.endFill();
        const [lx, ly] = obr(kat, [[1, -15]]); const m = 0.8 + Math.random() * 0.5; g.lineStyle(0); g.beginFill(0xff7a20, 0.3); g.drawCircle(lx, ly, 9 * m); g.endFill(); g.beginFill(0xffe0a0, 0.95); g.drawCircle(lx, ly, 2.6 * m); g.endFill();
        for (let i = 0; i < 4; i++) { const a = los(0, TAU), d = los(4, 11); g.lineStyle(1.1, 0xffb050, 0.8); g.moveTo(lx + Math.cos(a) * d * 0.4, ly + Math.sin(a) * d * 0.4); g.lineTo(lx + Math.cos(a) * d, ly + Math.sin(a) * d); } g.lineStyle(0);
      } else {
        const kl = Math.atan2(Math.sin(r.kat) * PERSP, Math.cos(r.kat)), ux = Math.cos(kl), uy = Math.sin(kl), w = r.widmo, dl = Math.min(74, 14 + r.t * 900);
        klin(g, r.x, y, r.kat, dl, w ? 4.2 : 2.4, w ? 0x8a50e0 : 0xb8c4d4, w ? 0.6 : 0.4); if (w) { g.beginFill(0xa070ff, 0.18); g.drawEllipse(r.x, y, 17, 11); g.endFill(); }
        G.beginFill(0x100c10, 1); G.drawPolygon(obr(kl, [[-14, -2.6], [-3, -2.6], [-2, -4.4], [0, -3.4], [15, -0.6], [18, 0.8], [14, 3], [0, 3.4], [-2, 4.4], [-3, 2.6], [-14, 2.6]])); G.endFill();
        G.beginFill(w ? 0xd8c4ff : 0xc9d2dc, 1); G.drawPolygon(obr(kl, [[0, -2.2], [14, 0], [16, 0.9], [0, 2.2]])); G.endFill(); G.beginFill(w ? 0xffffff : 0xf4f8ff, 0.9); G.drawPolygon(obr(kl, [[0, -2.2], [14, 0], [0, -0.5]])); G.endFill();
        G.beginFill(w ? 0x5a3c8c : 0x5a3820, 1); G.drawPolygon(obr(kl, [[-13, -1.6], [-3, -1.6], [-3, 1.6], [-13, 1.6]])); G.endFill();
      }
    },
    czysc() { g.clear(); z.clear(); },
    krok(dt) {
      nr++;
      for (let i = pioruny.length - 1; i >= 0; i--) {   // błyskawica skacze od wroga do wroga (co 0,05 s), każdy odcinek drży i gaśnie
        const B = pioruny[i]; B.t += dt; if (B.t > 0.42 + B.pkt.length * 0.05) { pioruny.splice(i, 1); continue; }
        const nowe = Math.floor(B.t / 0.04); if (nowe !== B.od) { B.od = nowe; B.L = B.pkt.slice(1).map((q, j) => { const p = B.pkt[j], d = Math.hypot(q.x - p.x, q.y - p.y), L = zygzak(p, q, 0.24), od = L.filter((_, k) => k > 1 && k < L.length - 2 && Math.random() < 0.2).slice(0, 3).map(s => { const a = Math.atan2(q.y - p.y, q.x - p.x) + los(0.5, 1.1) * (Math.random() < 0.5 ? -1 : 1), dd = Math.min(46, d * 0.3) * los(0.6, 1.2); return zygzak(s, { x: s.x + Math.cos(a) * dd, y: s.y + Math.sin(a) * dd }, 0.3); }); return { L, od }; }); }
        B.L.forEach((o, j) => { const t = B.t - j * 0.05; if (t < 0) return; const al = Math.max(0, 1 - t / 0.4); if (!al) return;
          linia(g, o.L, 20, 0x4a18b0, 0.13 * al); linia(g, o.L, 9, 0x8a40ff, 0.32 * al); linia(g, o.L, 4, 0xb890ff, 0.7 * al); linia(g, o.L, 1.7, 0xffffff, al);
          for (const w of o.od) { linia(g, w, 5, 0x7a38f0, 0.3 * al, true); linia(g, w, 1.6, 0xe4d4ff, 0.85 * al, true); }
          const k = B.pkt[j + 1], r = 10 + t * 70; g.lineStyle(0); for (const rr of [28, 21, 14, 8]) { g.beginFill(0x7a38f0, 0.075 * al); g.drawCircle(k.x, k.y, rr * (0.5 + al * 0.5)); g.endFill(); } g.beginFill(0xf0e4ff, 0.7 * al * al); g.drawCircle(k.x, k.y, 7 * al); g.endFill();
          for (let n = 0; n < 6; n++) { const a = n * 1.05 + j; g.lineStyle(1.6 * al, 0xd0b0ff, 0.8 * al); g.moveTo(k.x + Math.cos(a) * r * 0.6, k.y + Math.sin(a) * r * 0.45); g.lineTo(k.x + Math.cos(a) * r * 1.25, k.y + Math.sin(a) * r * 0.95); } });
        g.lineStyle(0);
      }
      for (let i = smugi.length - 1; i >= 0; i--) { const s = smugi[i]; s.t += dt; if (s.t < 0) continue; const q = s.t / s.czas; if (q >= 1) { smugi.splice(i, 1); continue; } klin(g, s.x + Math.cos(s.kat) * s.v * s.t, s.y + Math.sin(s.kat) * PERSP * s.v * s.t, s.kat, s.dl * (0.5 + q * 0.5), s.sz, s.kol, 0.42 * (1 - q)); }
    },
  };
}
