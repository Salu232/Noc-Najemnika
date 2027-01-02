// v668 (Sal, 23 XII: portale „jak się otwierają, to kiepsko, widać efekt wklejenia, nie ma tego rozdarcia tej ziemi”).
// Ziemia portalu rozchodzi się naprawdę. Kolejność warstw, od spodu:
//   1. grunt: zdjęcie prawdziwej ziemi z tego miejsca mapy, naciągnięte na dwa pasy; zewnętrzny brzeg stoi, a wewnętrzny odjeżdża od pęknięcia, więc nie ma żadnej krawędzi obrazka,
//   2. otchłań (grafika/portal-otchlan): stoi w miejscu, a rozchodzące się skiby ją odsłaniają jak okno,
//   3. brzegi (grafika/portal-brzegi): górna i dolna skiba z kamieniami i trawą jadą razem z gruntem; barwa dopasowana do ziemi pod nimi,
//   4. żar: ta sama otchłań drugi raz, świecąca, nad ciemnością nocy: mocno w chwili pęknięcia, potem ledwo tętni,
//   5. grudy: wyrwane kawałki ziemi, lecą łukiem i zostają obok, póki rana się nie zasklepi.
// Pęknięcie biegnie od środka ku końcom (0–0,45 s), potem ziemia puszcza od środka. Przy zamykaniu skiby schodzą się z powrotem i zostaje gasnąca blizna.
// Liczby pasów daje narzedzia/portal-rozdarcie.py (piksele grafiki 960 × 418).
export const KOL = [0,8,30,56,82,108,134,160,186,212,238,264,290,316,342,368,394,420,446,472,498,524,550,576,602,628,654,680,706,732,758,784,810,836,862,888,914,945,960];
export const GORA = [362,362,351,338,327,310,298,290,275,265,235,219,205,202,200,190,158,140,136,138,138,132,112,88,83,88,89,88,77,60,60,57,49,41,32,27,19,6,6], DOL = [362,362,355,347,340,333,331,325,319,316,316,299,289,287,292,291,291,297,284,261,255,253,257,257,254,238,167,162,156,151,103,96,87,73,52,38,23,6,6];
export const SCHODZI = [1,1,3,6,9,14,19,23,28,35,44,49,51,54,58,66,80,89,87,79,75,79,90,99,98,85,65,52,48,42,32,26,22,17,12,7,3,1,0], PODNOSI = [1,1,2,5,8,12,16,19,23,29,36,40,42,44,47,54,65,73,71,65,62,65,73,81,80,69,53,42,39,34,26,21,18,14,10,6,3,1,0];
const W = 960, H = 418, OX = 480, OY = 221, SK = 0.34, ZAPAS = 96, N = KOL.length;   // OX, OY: punkt portalu w grafice; ZAPAS: tyle px gruntu nad i pod grafiką też się rusza
const SLOTOW = 8, BLIZNA = 5, GRUDY = [[128, 205, 28, 20], [648, 26, 26, 16], [601, 301, 30, 18], [526, 307, 34, 23], [810, 143, 36, 18], [256, 360, 22, 14]];
const g01 = v => v < 0 ? 0 : v > 1 ? 1 : v, lagodnie = q => q * q * (3 - 2 * q);

export function zrobRozdarcia(P, { renderer, rodzic, blaski, grunt, odmiana = '', zar = 0x9a40ff }) {
  if (!P.SimpleMesh || !renderer || renderer.type !== P.RENDERER_TYPE.WEBGL) return null;   // bez WebGL zostaje stary obrazek
  const tex = n => P.Texture.from(new URL(`../grafika/${n}.webp`, import.meta.url).href), TO = tex('portal-otchlan' + odmiana), TB = tex('portal-brzegi');
  const ind = new Uint16Array((N - 1) * 6); for (let i = 0; i < N - 1; i++) ind.set([i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2], i * 6);
  const RW = Math.ceil(W * SK), RH = Math.ceil((H + 2 * ZAPAS) * SK), sloty = [];
  const pas = t => { const m = new P.SimpleMesh(t, new Float32Array(N * 4), new Float32Array(N * 4), ind, P.DRAW_MODES.TRIANGLES); m.autoUpdate = false; return m; };
  const nowy = () => {
    const c = new P.Container(), rt = P.RenderTexture.create({ width: RW, height: RH, resolution: 2 }), s = { c, rt, p: null, g1: pas(rt), g2: pas(rt), o: pas(TO), b1: pas(TB), b2: pas(TB), gr: [], z: pas(TO) };
    s.z.blendMode = P.BLEND_MODES.ADD; s.z.tint = zar; s.z.visible = false; blaski.addChild(s.z);
    c.addChild(s.g1, s.g2, s.o, s.b1, s.b2);
    c.visible = false; rodzic.addChild(c); sloty.push(s); return s;
  };
  // pas o wierzchołkach (x, góra) i (x, dół); w teksturze: ta sama kolumna, wiersze vg i vd
  const ustaw = (m, i, x, u, yg, yd, vg, vd) => { const V = m.geometry.getBuffer('aVertexPosition').data, U = m.geometry.getBuffer('aTextureCoord').data, k = i * 4; V[k] = V[k + 2] = (x - OX) * SK; V[k + 1] = (yg - OY) * SK; V[k + 3] = (yd - OY) * SK; U[k] = U[k + 2] = u; U[k + 1] = vg; U[k + 3] = vd; };
  const odswiez = m => { m.geometry.getBuffer('aVertexPosition').update(); m.geometry.getBuffer('aTextureCoord').update(); };
  function zdjecie(s, p) {
    const x0 = p.x - OX * SK, y0 = p.y - (OY + ZAPAS) * SK, M = new P.Matrix(1, 0, 0, 1, -x0, -y0); let czysc = true;
    for (const w of grunt()) if (w.visible && w.renderable && w.alpha > 0) { const m = new P.Matrix(); m.copyFrom(M); renderer.render(w, { renderTexture: s.rt, clear: czysc, transform: m }); czysc = false; }
    let t = 0xffffff;
    try {   // średnia barwa ziemi: skiby dostają jej odcień, więc zielona trawa nie świeci na brązowym placu
      const px = renderer.extract.pixels(s.rt, new P.Rectangle(RW * 0.2, RH * 0.2, RW * 0.6, RH * 0.6)); let r = 0, g = 0, b = 0, n = 0;
      for (let i = 0; i < px.length; i += 4 * 37) if (px[i + 3] > 200) { r += px[i]; g += px[i + 1]; b += px[i + 2]; n++; }
      if (n > 20) { const B = [78, 72, 48], q = [r / n, g / n, b / n].map((v, i) => Math.max(0.5, Math.min(1.25, 0.3 + 0.7 * v / B[i]))), mx = Math.max(1, ...q); t = q.reduce((a, v) => a * 256 + Math.round(255 * v / mx), 0); }
    } catch (e) { /* bez odczytu: barwa z grafiki */ }
    s.b1.tint = s.b2.tint = t; s.barwa = t;
  }
  function uklad(s, pre, otw, zam) {
    // pre 0–1: jak daleko dobiegło pęknięcie; otw 0–1 (z przestrzeleniem): jak bardzo ziemia puściła; zam 1–0: zamykanie
    const zas = 40 + pre * 460;
    for (let i = 0; i < N; i++) {
      const bok = Math.abs(KOL[i] - OX) / OX, x = Math.max(OX - zas, Math.min(OX + zas, KOL[i])), u = x / W;
      let e = Math.max(0.10 * g01((pre * 1.15 - bok) * 6), otw.v * lagodnie(g01((otw.q * 1.55 - bok) / 0.55))); if (zam < 1) e *= lagodnie(g01(zam * 1.7 - bok * 0.7));
      const dg = SCHODZI[i] * (1 - e), dd = PODNOSI[i] * (1 - e), yg = GORA[i] + dg, yd = DOL[i] - dd, sr = GORA[i] + SCHODZI[i] / 1.12, zg = GORA[i] - 150, zd = DOL[i] + 130, v = y => (y + ZAPAS) / (H + 2 * ZAPAS);
      ustaw(s.g1, i, x, u, Math.max(-ZAPAS, zg), yg, v(Math.max(-ZAPAS, zg)), v(sr)); ustaw(s.g2, i, x, u, yd, Math.min(H + ZAPAS, zd), v(sr), v(Math.min(H + ZAPAS, zd)));
      if (yd > yg) ustaw(s.o, i, x, u, yg - 7, yd + 7, (yg - 7) / H, (yd + 7) / H); else ustaw(s.o, i, x, u, sr, sr, sr / H, sr / H);
      if (yd > yg) ustaw(s.z, i, x, u, yg + 3, yd - 2, (yg + 3) / H, (yd - 2) / H); else ustaw(s.z, i, x, u, sr, sr, sr / H, sr / H);
      const pol = (GORA[i] + DOL[i]) / 2; ustaw(s.b1, i, x, u, dg, pol + dg, 0, pol / H); ustaw(s.b2, i, x, u, pol - dd, H - dd, pol / H, 1);
    }
    for (const m of [s.g1, s.g2, s.o, s.b1, s.b2, s.z]) odswiez(m);
  }
  function wyrzuc(s) {
    for (let k = 0; k < 11; k++) {
      let g = s.gr[k]; if (!g) { const [x, y, w, h] = GRUDY[k % GRUDY.length], sp = new P.Sprite(new P.Texture(TB.baseTexture, new P.Rectangle(x, y, w, h))); sp.anchor.set(0.5); s.c.addChild(sp); g = s.gr[k] = { sp }; }
      const a = Math.random() * Math.PI * 2, d = 70 + Math.random() * 75, q = (Math.random() - 0.5) * 0.7;
      Object.assign(g, { t: 0, T: 0.42 + Math.random() * 0.3, x0: q * 200, y0: -q * 78, x1: Math.cos(a) * d * 1.35, y1: Math.sin(a) * d * 0.6 + 6, w: 34 + Math.random() * 62, ob: (Math.random() - 0.5) * 14, sk: 0.42 + Math.random() * 0.4 }); g.sp.tint = s.barwa; g.sp.visible = true;
    }
    s.lecialo = true;
  }
  return {
    sloty,
    gotowe: () => TO.baseTexture.valid && TB.baseTexture.valid,
    // raz na klatkę dla otwartego portalu; o: rozdarcie z przestrzeleniem 0–1.18 (z rysowanie.js)
    klatka(p, zk, dt) {
      let s = p._roz; if (!s) { s = sloty.find(q => !q.p) || (sloty.length < SLOTOW ? nowy() : sloty.reduce((a, b) => (b.blizna || 0) > (a.blizna || 0) ? b : a)); if (s.p) s.p._roz = null; s.p = p; p._roz = s; s.blizna = 0; s.lecialo = false; s.stoi = false; for (const g of s.gr) g.sp.visible = false; s.c.position.set(p.x, p.y); s.z.position.set(p.x, p.y); s.c.alpha = 0; s.c.visible = true; zdjecie(s, p); }
      const pre = g01(p.t / 0.45), q = g01((p.t - 0.42) / 0.5), v = q < 1 ? lagodnie(q) * 1.12 : 1 + 0.12 * Math.max(0, 1 - (p.t - 0.92) / 0.22);
      s.c.alpha = Math.min(1, p.t / 0.1); s.zyje = true; s.faza = (s.faza || 0) + dt;
      s.z.visible = true; s.z.alpha = s.c.alpha * zk * (0.34 + 0.08 * Math.sin(s.faza * 2.7 + p.x) + 0.75 * Math.max(0, 1 - Math.abs(p.t - 0.6) / 0.28));
      if (!s.stoi || p.zamyka || p.t < 1.2) { uklad(s, 1 - (1 - pre) ** 2, { q, v }, zk); s.stoi = p.t > 1.2 && !p.zamyka; }
      if (!s.lecialo && p.t > 0.46) wyrzuc(s);
    },
    // co klatkę: grudy w locie i blizny po zamkniętych portalach
    ruszaj(dt) {
      for (const s of sloty) {
        if (!s.p) continue;
        for (const g of s.gr) if (g.sp.visible && g.t < g.T) { g.t = Math.min(g.T, g.t + dt); const q = g.t / g.T; g.sp.position.set(g.x0 + (g.x1 - g.x0) * q, g.y0 + (g.y1 - g.y0) * q - g.w * 4 * q * (1 - q)); g.sp.rotation = g.ob * (1 - q) * 0.4; g.sp.scale.set(g.sk * (1 + 0.5 * 4 * q * (1 - q) * 0.5)); }
        if (s.zyje) { s.zyje = false; continue; }
        if (!s.blizna) { uklad(s, 1, { q: 0, v: 0 }, 1); s.z.visible = false; }
        s.blizna += dt; s.c.alpha = g01((BLIZNA - s.blizna) / (BLIZNA - 1)); if (s.blizna > BLIZNA) { s.c.visible = false; s.p._roz = null; s.p = null; }
      }
    },
  };
}
