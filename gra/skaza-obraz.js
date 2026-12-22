// v617 (Blok 2, Sal 22 XII): widoczna Skaza. Od progu 1 (25 %) spod stóp bohatera sączą się strużki tuszu, od progu 2 ziemia pod nim czernieje i pęka, na progu 3 zostawia smołę po każdym kroku.
// Czyta tylko gra.skazaProg i zdarzenie skaza_prog. Rysunki: Ati (skaza_struzki_vfx, skaza_cien_spod_stop), cięcie: narzedzia/skaza/skaza.py.
const PROG = [null,
  { co: 1.8, wys: [38, 54], alfa: 0.72, cien: [92, 0.5], slad: 0 },
  { co: 1.05, wys: [44, 66], alfa: 0.75, cien: [116, 0.62], slad: 0.3 },
  { co: 0.42, wys: [54, 84], alfa: 0.88, cien: [142, 0.8], slad: 0.55 },
];
export function zrobSkaze(P, cienie, aktorzy) {
  let T = null, C = null, od = 0, prog = 0, cW = 0, cA = 0, sx = null, sy = null, noga = 1, puls = 0;
  const wczytaj = (plik, n, ok) => { const im = new Image(); im.onload = () => { const bt = P.BaseTexture.from(im), w = im.width / n; ok(Array.from({ length: n }, (_, i) => new P.Texture(bt, new P.Rectangle(i * w, 0, w, im.height)))); }; im.src = 'grafika/vfx/' + plik; };
  wczytaj('skaza-struzki.webp', 6, t => { T = t; }); wczytaj('skaza-cien.webp', 3, t => { C = t; });
  const dol = new P.Container(); cienie.addChild(dol);
  const plamy = Array.from({ length: 14 }, () => { const s = new P.Sprite(); s.anchor.set(0.5); s.visible = false; s.t = 9; dol.addChild(s); return s; }), cien = new P.Sprite(); cien.anchor.set(0.5); cien.visible = false; dol.addChild(cien);
  const struzki = Array.from({ length: 14 }, () => { const s = new P.Sprite(); s.anchor.set(0.5, 0.985); s.visible = false; s.t = 9; s.czas = 1; aktorzy.addChild(s); return s; });
  // v621: znak na dłoni świeci w rytm serca (miękki, mały blask; tekstura rysowana raz)
  const pl = document.createElement('canvas'); pl.width = pl.height = 64; { const c = pl.getContext('2d'), gr = c.createRadialGradient(32, 32, 1, 32, 32, 31); gr.addColorStop(0, 'rgba(236,214,255,1)'); gr.addColorStop(0.22, 'rgba(170,110,255,.8)'); gr.addColorStop(1, 'rgba(90,30,190,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); }
  const znak = new P.Sprite(P.Texture.from(pl)); znak.anchor.set(0.5); znak.blendMode = P.BLEND_MODES.ADD; znak.visible = false; aktorzy.addChild(znak); let bije = 9;
  const rytm = t => { let m = 0; for (const [od, sila] of [[0.05, 1], [0.34, 0.7], [1.35, 1], [1.64, 0.7]]) { const q = t - od; if (q >= 0) m = Math.max(m, sila * Math.exp(-q * 5.5)); } return m; };
  const los = (a, b) => a + Math.random() * (b - a);
  function struzka(x, y, w, alfa, czas, kat = Math.random() * 6.283, r = los(8, 24)) {
    const s = struzki.find(q => !q.visible); if (!s || !T) return;
    s.visible = true; s.t = 0; s.czas = czas; s.alfa = alfa; s.w = w; s.lu = Math.random() < 0.5 ? -1 : 1; s.prz = los(-0.06, 0.06); s.position.set(x + Math.cos(kat) * r, y + 2 + Math.sin(kat) * r * 0.42); s.zIndex = s.y; s.alpha = 0;
  }
  return {
    wybuch(b, nowy, wczesniej) {   // próg w górę: tusz strzela dookoła; w dół: cień tylko blednie
      if (nowy <= wczesniej) return; puls = 1; for (let i = 0; i < 5 + nowy * 2; i++) struzka(b.x, b.y, los(66, 100), 0.92, los(0.7, 1.15), i / (5 + nowy * 2) * 6.283, los(20, 36));
    },
    koszt(b) { for (let i = 0; i < 5; i++) struzka(b.x, b.y, los(40, 62), 0.8, los(0.5, 0.75), i / 5 * 6.283 + 0.4, los(16, 28)); },   // v618: gdy zbiera Klątwę
    serce() { bije = 0; },
    krok(dt, b, p, ukryty, lu = 1) {   // lu: w którą stronę patrzy rysunek bohatera (dłoń ze znakiem jest po stronie, w którą patrzy)
      if (bije < 2.6) { bije += dt; const m = rytm(bije); znak.visible = !ukryty && m > 0.03; znak.alpha = Math.min(0.95, m); znak.scale.set(0.3 + m * 0.16); znak.position.set(b.x + 19 * lu, b.y - 41); znak.zIndex = b.y + 3; } else znak.visible = false;
      prog = ukryty || b.zycie <= 0 ? 0 : p; const U = PROG[prog];
      if (sx === null) { sx = b.x; sy = b.y; }
      const d = Math.hypot(b.x - sx, b.y - sy), stoi = !b.idzie && b.stan !== 'unik';
      if (d > 300) { sx = b.x; sy = b.y; }
      else if (d > 34) { if (U && U.slad && C && b.stan !== 'unik') { const s = plamy.find(q => !q.visible); if (s) { const n = Math.hypot(b.x - sx, b.y - sy) || 1, ux = (b.x - sx) / n, uy = (b.y - sy) / n; noga = -noga; s.texture = C[0]; s.visible = true; s.t = 0; s.alfa = U.slad; s.position.set(b.x - uy * 7 * noga, b.y + ux * 4 * noga); s.scale.set(34 / 215 * (prog === 3 ? 1.35 : 1)); } } sx = b.x; sy = b.y; }
      for (const s of plamy) if (s.visible) { s.t += dt; s.alpha = s.alfa * Math.max(0, 1 - s.t / 2.2); if (s.t > 2.2) s.visible = false; }
      // cień: pęknięcia rosną, gdy stoi, i kurczą się w ruchu
      puls = Math.max(0, puls - dt * 1.6); const [cw, ca] = U ? U.cien : [cW * 0.98, 0], cel = stoi ? 1 : 0.62, k = Math.min(1, dt * (stoi ? 2.4 : 6));
      cW += (cw * cel - cW) * k; cA += (ca * (stoi ? 1 : 0.5) - cA) * k; cien.visible = !!C && cA > 0.02;
      if (cien.visible) { if (U) cien.texture = C[prog - 1]; const q = cW * (1 + 0.03 * Math.sin(performance.now() / 520) + puls * 0.45); cien.width = q; cien.height = q * 0.56; cien.alpha = Math.min(1, cA + puls * 0.3); cien.position.set(b.x, b.y + 3); }
      if (U && T) { od -= dt * (stoi ? 1 : 1.35); if (od <= 0) { od = U.co * los(0.7, 1.3); struzka(b.x, b.y, los(...U.wys), U.alfa, los(1, 1.5)); } }
      for (const s of struzki) if (s.visible) { s.t += dt; const q = s.t / s.czas; if (q >= 1) { s.visible = false; continue; }
        s.texture = T[Math.min(5, Math.floor(q * 6))]; const h = s.w * (0.35 + 0.65 * Math.min(1, q * 3.2)); s.scale.set(s.lu * h / 300 * 0.95, h / 300); s.rotation = s.prz + Math.sin(s.t * 5 + s.x) * 0.035; s.alpha = s.alfa * Math.min(1, q * 7) * Math.min(1, (1 - q) * 2.6); }
    },
    stan: () => ({ prog, struzki: struzki.filter(s => s.visible).length, plamy: plamy.filter(s => s.visible).length, cien: cien.visible ? +cien.alpha.toFixed(2) : 0 }),   // do testów
  };
}
