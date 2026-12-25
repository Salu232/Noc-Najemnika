// v681 (Sal, 24 XII: „animacje umiejętności, rzucania itp. można polepszyć”): efekty umiejętności i rzutów rysowane kodem.
// Sam obraz: czasy, zasięgi i obrażenia zostają w walka.js i dane.js.
const PERSP = 0.62, TAU = Math.PI * 2, los = (a, b) => a + Math.random() * (b - a);
// klatki filmu rzutu z Flow (24 kl., wyrzut to klatka 11); u: { t, wypusc, czas, od }
export function klatkaRzutu(L, u) {
  const W = 11, od = Math.min(u.od || 0, W), i = u.t < u.wypusc ? od + Math.floor((W - od) * u.t / u.wypusc) : W + Math.floor((L.length - 1 - W) * Math.min(1, (u.t - u.wypusc) / Math.max(0.01, u.czas - u.wypusc)));
  return L[Math.min(L.length - 1, i)];
}
// gest umiejętności: Grad noży to szybki wyrzut, Łańcuch i Ręka umarłych: moc z przeklętej pięści (arkusz klątwy, klatki 2–5)
export const GEST = { lancuch: { czas: 0.5, kl: [[0.05, 2], [0.26, 3], [0.4, 4], [9, 5]] }, reka: { czas: 0.62, kl: [[0.08, 1], [0.16, 2], [0.4, 3], [0.52, 4], [9, 5]] },
  dotyk: { czas: 0.95, trzyma: 0.4, rzut: true, kl: [[0.06, 20], [0.14, 19], [0.22, 18], [0.74, 16], [0.82, 19], [0.89, 20], [9, 23]] } };   // v701: dłoń na totemie i kamieniu: wyciągnięta ręka z klatek rzutu (numery w AB.rzut); trzyma: chwila, w której czas gestu stoi (scena przy kamieniu)
export const klatkaGestu = (G, t) => { for (const [k, i] of G.kl) if (t < k) return i; return 5; };

export function zrobEfektyUm(P, nad, ziemia, dym = () => 0) {
  const g = new P.Graphics(), z = new P.Graphics(); g.blendMode = P.BLEND_MODES.ADD; const gt = new P.Graphics(); nad.addChild(gt, g);   // v718: gt: atrament pod światłem
  ziemia.addChild(z);
  const zr = new P.Graphics(), zz = new P.Graphics(); zz.blendMode = P.BLEND_MODES.ADD; ziemia.addChild(zr, zz); const rysy = [], zyly = [], wbite = [], rozplaty = [], bryly = [], wiry = [], korony = [];   // v718: rysa po Rozpłataniu: tusz i pod nim żar
  const pioruny = [], smugi = [], tance = [], skoki = [], ciosy = []; let nr = 0;
  const zygzak = (a, b, roz) => { let L = [a, b]; for (let s = 0; s < 4; s++) { const N = [L[0]]; for (let i = 1; i < L.length; i++) { const p = L[i - 1], q = L[i], dx = q.x - p.x, dy = q.y - p.y, o = los(-1, 1) * roz; N.push({ x: (p.x + q.x) / 2 - dy * o, y: (p.y + q.y) / 2 + dx * o }, q); } L = N; } return L; };
  const linia = (G, L, sz, kol, al, zwez) => { for (let i = 1; i < L.length; i++) { const w = zwez ? sz * (1 - i / L.length) : sz; G.lineStyle({ width: Math.max(0.6, w), color: kol, alpha: al, cap: 'round', join: 'round' }); G.moveTo(L[i - 1].x, L[i - 1].y); G.lineTo(L[i].x, L[i].y); } };
  const klin = (G, x, y, kat, dl, sz, kol, al) => { const ux = Math.cos(kat), uy = Math.sin(kat) * PERSP, nx = -uy, ny = ux; G.lineStyle(0); G.beginFill(kol, al); G.drawPolygon([x, y, x - ux * dl * 0.25 + nx * sz, y - uy * dl * 0.25 + ny * sz * PERSP, x - ux * dl, y - uy * dl, x - ux * dl * 0.25 - nx * sz, y - uy * dl * 0.25 - ny * sz * PERSP]); G.endFill(); };
  // sierp zwężany ku ogonowi: łuk od a0 (ogon) do a1 (ostrze)
  const sierp = (G, x, y, R, a0, a1, gr, sp, kol, al) => { const n = 18; for (let i = 0; i < n; i++) { const p = i / n, q = (i + 1) / n, A = a0 + (a1 - a0) * p, B = a0 + (a1 - a0) * q, w0 = gr * p * (1.25 - p * p * 0.5), w1 = gr * q * (1.25 - q * q * 0.5); G.lineStyle(0); G.beginFill(kol, al * q * q);
    G.drawPolygon([x + Math.cos(A) * R, y + Math.sin(A) * R * sp, x + Math.cos(B) * R, y + Math.sin(B) * R * sp, x + Math.cos(B) * (R - w1), y + Math.sin(B) * (R - w1) * sp, x + Math.cos(A) * (R - w0), y + Math.sin(A) * (R - w0) * sp]); G.endFill(); } };
  // v718 (tusz i żar): wstęga wzdłuż łamanej L (w płaszczyźnie ziemi), najszersza niedaleko początku, ostra na końcach
  const wstega = (G, L, do_, sz, kol, al) => {
    const n = Math.max(2, Math.ceil((L.length - 1) * do_) + 1), A = [], B = [];
    for (let i = 0; i < n && i < L.length; i++) { const p = L[Math.max(0, i - 1)], q = L[Math.min(L.length - 1, i + 1)], d = Math.hypot(q.x - p.x, q.y - p.y) || 1, t = i / (n - 1), w = sz * L[i].w * Math.min(1, t * 7) * Math.pow(1 - t, 0.7); A.push(L[i].x - (q.y - p.y) / d * w, L[i].y + (q.x - p.x) / d * w * PERSP); B.unshift(L[i].x + (q.y - p.y) / d * w, L[i].y - (q.x - p.x) / d * w * PERSP); }
    const pkt = [...A]; for (let i = 0; i < B.length; i += 2) pkt.push(B[i], B[i + 1]); G.lineStyle(0); G.beginFill(kol, al); G.drawPolygon(pkt); G.endFill();
  };
  const pekniecie = (x, y, kat, dl, n, roz) => { const L = []; let bok = 0; for (let i = 0; i <= n; i++) { bok += los(-1, 1) * roz; bok *= 0.72; const d = dl * i / n; L.push({ x: x + Math.cos(kat) * d - Math.sin(kat) * bok, y: y + (Math.sin(kat) * d + Math.cos(kat) * bok) * PERSP, w: los(0.6, 1.25) }); } return L; };
  // v730 (Sal: „z tym wirem poprawić, bo tak to słabe”): strugi błota i piany zbiegają się po spirali z całego zasięgu do leja pod bohaterem
  const BLOTO = { tusz: 0x080b06, bloto: 0x2a311d, zielen: 0x5b6d3c, piana: 0xc3cfa4 };
  const spirala = (W, a, s, Rz) => { const r = 20 + (Rz - 20) * Math.pow(1 - s, 0.85), k = a - 3.1 * s - W.obrot; return [W.x + Math.cos(k) * r, W.y + Math.sin(k) * r * PERSP, r]; };
  const struga = (W, a, s0, s1, Rz, sz, kol, al, bok = 0) => {
    const n = 13, A = [], B = []; let px, py; s0 = Math.max(0, s0); s1 = Math.min(1, s1); if (s1 - s0 < 0.02) return;
    for (let i = 0; i <= n; i++) { const q = i / n, s = s0 + (s1 - s0) * q, [x, y, r] = spirala(W, a, s, Rz + bok), [x2, y2] = spirala(W, a, s + 0.01, Rz + bok), dx = x2 - x, dy = (y2 - y) / PERSP, d = Math.hypot(dx, dy) || 1, w = sz * Math.pow(Math.sin(Math.PI * Math.pow(q, 1.5)), 0.8) * (0.45 + 0.75 * r / Rz); A.push(x - dy / d * w, y + dx / d * w * PERSP); B.push([x + dy / d * w, y - dx / d * w * PERSP]); }
    for (let i = B.length - 1; i >= 0; i--) A.push(B[i][0], B[i][1]); zr.lineStyle(0); zr.beginFill(kol, al); zr.drawPolygon(A); zr.endFill();
  };
  // bryzg błota: kropla wyciągnięta wzdłuż lotu, tusz na brzegu, w środku muł i mokry połysk
  const kropla = (G, x, y, vx, vy, r, al) => { const v = Math.hypot(vx, vy) || 1, ux = vx / v, uy = vy / v, l = r * (1 + Math.min(3.4, v / 85)), O = (w, d) => { const o = []; for (let i = 0; i <= 6; i++) { const k = -Math.PI / 2 + Math.PI * i / 6, c = Math.cos(k) * w, s = Math.sin(k) * w; o.push(x + ux * c - uy * s, y + uy * c + ux * s); } o.push(x - ux * d * 0.45 - uy * w * 0.42, y - uy * d * 0.45 + ux * w * 0.42, x - ux * d, y - uy * d, x - ux * d * 0.45 + uy * w * 0.42, y - uy * d * 0.45 - ux * w * 0.42); return o; };
    G.lineStyle(0); G.beginFill(BLOTO.tusz, 0.9 * al); G.drawPolygon(O(r + 1.3, l + 3)); G.endFill(); G.beginFill(r < 3 ? 0xa9b584 : 0x464a31, al); G.drawPolygon(O(r * 0.8, l * 0.9)); G.endFill(); if (r > 2.6) { G.beginFill(BLOTO.piana, 0.35 * al); G.drawEllipse(x - r * 0.3, y - r * 0.38, r * 0.2, r * 0.13); G.endFill(); } };
  return {
    wDloni(x, y, s, q) { for (const k of [-0.45, 0, 0.45]) { const a = -Math.PI / 2 + k - s * 0.35, l = 13 * q; g.lineStyle({ width: 5, color: 0x7a38f0, alpha: 0.3 * q, cap: 'round' }); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.lineStyle({ width: 1.8, color: 0xe4d4ff, alpha: 0.9 * q, cap: 'round' }); g.moveTo(x + Math.cos(a) * 3, y + Math.sin(a) * 3); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } g.lineStyle(0); },
    wir(x, y, R, czas, wciaga) {
      wiry.push({ x, y, R, czas, wciaga, t: 0, obrot: 0, S: Array.from({ length: 11 }, (_, i) => ({ a: i / 11 * TAU + los(-0.2, 0.2), f: los(0, 1), v: los(0.85, 1.2), sz: los(0.7, 1.25) })),
        D: Array.from({ length: 26 }, () => ({ a: los(0, TAU), f: los(0, 1), v: los(0.8, 1.35), r: los(1.8, 4.4), z: los(4, 26), k: los(0, 6), patyk: Math.random() < 0.35 })) });
    },
    wirWybuch(x, y, R) {
      const J = []; for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + los(-0.2, 0.2), sila = los(0.7, 1.25), d = R * los(0.2, 0.42); for (let k = 0; k < 9; k++) { const q = k / 8, w = a + los(-0.09, 0.09), v = (50 + 130 * q) * sila; J.push({ x: Math.cos(w) * d, y: Math.sin(w) * d * PERSP, z: 0, vx: Math.cos(w) * v, vy: Math.sin(w) * v * PERSP, vz: (240 + 330 * q) * sila, r: (k % 3 === 2 ? los(1.3, 2.4) : los(2.4, 7)) * (1.2 - q * 0.55), t0: los(0, 0.05) }); } }
      korony.push({ x, y, R, t: 0, J });
      for (let i = 0; i < 14; i++) { const a = los(0, TAU), v = los(70, 260); bryly.push({ x: x + Math.cos(a) * 40, y: y + Math.sin(a) * 40 * PERSP, z: 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v * PERSP, vz: los(190, 420), r: los(2.4, 6.4), k: los(0, 6), vk: los(-9, 9), t: -los(0, 0.06), bloto: true }); }
    },
    // v718: rysa w ziemi od stóp w stronę ciosu; żarzy się w środku, dymi i stygnie na czarno
    rysa(x, y, kat, dl) {
      const L = pekniecie(x + Math.cos(kat) * 34, y + Math.sin(kat) * 34 * PERSP, kat, dl, 15, 9), boki = [];
      for (const i of [3, 5, 7, 9, 11]) { const p = L[i], s = (i % 4 === 1 ? 1 : -1); boki.push({ od: i / 15, L: pekniecie(p.x, p.y, kat + s * los(0.55, 1.05), los(22, 52), 5, 5) }); }
      rysy.push({ L, boki, t: 0, dymT: 0, iskry: Array.from({ length: 12 }, () => ({ i: (Math.random() * 13) | 0, vx: los(-34, 34), vy: los(-120, -40), t0: los(0, 0.25), czas: los(0.35, 0.8) })) }); if (rysy.length > 4) rysy.shift();
    },
    // v729 (Sal: „rozpłatanie słabo wygląda”): jedno ciężkie cięcie znad głowy: wąski łuk ostrza (tusz z żarzącym się brzegiem), a gdy miecz dojdzie do ziemi, pęka ona od stóp naprzód i wyrzuca bryły
    rozplat(b, kat, gdyUderzy) { rozplaty.push({ b, c: b.cios, kat, t: 0, po: 0, byl: false, gdyUderzy }); },
    lancuch(pkt) {   // v718: błyskawica idzie po żyłach atramentu; żyły zostają chwilę dłużej, a pod trafionym rozlewa się plama
      pioruny.push({ pkt, t: 0, od: -1, L: [] });
      const Z = pkt.slice(1).map((q, j) => { const p = pkt[j], L = zygzak(p, q, 0.16), od = []; for (let k = 2; k < L.length - 2; k += 2) if (Math.random() < 0.6) { const a = Math.atan2(q.y - p.y, q.x - p.x) + los(-1.1, 1.1), d = los(16, 44), s = L[k]; od.push(zygzak(s, { x: s.x + Math.cos(a) * d, y: s.y + Math.sin(a) * d }, 0.2)); } return { L, od }; });
      zyly.push({ Z, pkt, t: 0, plamy: pkt.slice(1).map(q => ({ x: q.x, y: q.y + 34, pt: Array.from({ length: 13 }, (_, i) => ({ a: i / 13 * TAU, r: los(0.55, 1.2) * (i % 3 ? 1 : 1.35) })) })) });
    },
    wbity(x, y, kat, z0) { wbite.push({ x, y, z: z0, kat, t: 0, pochyl: los(-0.25, 0.25), dymT: 0 }); if (wbite.length > 18) wbite.shift(); },   // v718: nóż z Gradu wbija się w ziemię, żarzy się i rozwiewa
    smuga(x, y, kat, dl) { for (let i = 0; i < 9; i++) smugi.push({ x: x + los(-10, 10), y: y - los(6, 74), kat, dl: dl * los(0.45, 1), v: los(260, 520), sz: los(1.2, 3.6), t: -i * 0.012, czas: los(0.24, 0.4), kol: i % 3 ? 0xd8c8a8 : 0xfff4dc }); },
    // v739: smugi dwóch nowych cięć serii: pchnięcie to wąskie ostrze światła wzdłuż ciosu, obrót to sierp idący za mieczem dookoła
    pchniecie(b, kat, dl) { ciosy.push({ b, c: b.cios, kat, dl, t: 0, x: b.x, y: b.y }); },
    obrotMiecza(b, strona, dl, p0) { ciosy.push({ b, c: b.cios, strona, dl, p0, t: 0, po: 0, obrot: true, x: b.x, y: b.y }); },
    // v737 (Sal: „ok” na styl „tusz i żar”): Taniec ostrzy: każde z trzech cięć zostawia w powietrzu łuk tuszu z żarzącym się brzegiem; dwa się krzyżują, trzeci zamyka je szeroko
    taniec(b, kat) {
      const o = tance[tance.length - 1], n = o && o.t < 0.7 ? (o.n + 1) % 3 : 0;
      tance.push({ b, c: b.cios, kat, n, t: 0, po: 0, x: b.x, y: b.y, isk: Array.from({ length: n === 2 ? 16 : 8 }, () => ({ p: los(0.35, 1), v: los(30, 130), vz: los(-70, 20), t0: los(0, 0.08), czas: los(0.22, 0.5) })) });
    },
    // v737: Doskok: za skaczącym ciągnie się wstęga tuszu, a w miejscu lądowania ziemia pęka w gwiazdę
    skok(b, kat) { skoki.push({ b, kat, t: 0, po: 0, L: [[b.x, b.y]], dymT: 0 }); },
    ladowanie(x, y, R, sucho) {
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + los(-0.2, 0.2), v = los(60, 190); bryly.push({ x: x + Math.cos(a) * 30, y: y + Math.sin(a) * 30 * PERSP, z: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v * PERSP, vz: los(130, 270), r: los(2, 5), k: los(0, TAU), vk: los(-9, 9), t: 0, zar: sucho && Math.random() < 0.35, bloto: !sucho }); }
      if (!sucho) return;
      const a0 = los(0, TAU); for (let i = 0; i < 6; i++) { const a = a0 + i / 6 * TAU + los(-0.22, 0.22), L = pekniecie(x + Math.cos(a) * 18, y + Math.sin(a) * 18 * PERSP, a, R * los(0.42, 0.72), 9, 8), p = L[4], s = i % 2 ? 1 : -1;
        rysy.push({ L, boki: [{ od: 0.4, L: pekniecie(p.x, p.y, a + s * los(0.6, 1), los(18, 34), 4, 4) }], t: 0, dymT: 0.2, zyje: 2.6, iskry: Array.from({ length: 4 }, () => ({ i: (Math.random() * 8) | 0, vx: los(-34, 34), vy: los(-120, -40), t0: los(0, 0.2), czas: los(0.3, 0.7) })) }); }
    },
    // doskok: b = bohater, q = 0…1 obrotu, krag = zasięg na ziemi
    obrot(b, q, krag) {
      const a1 = q * TAU * 1.25 - 0.4, a0 = a1 - Math.min(3.6, 0.6 + q * 7), al = q < 0.75 ? 1 : (1 - q) / 0.25, y = b.y - 44;   // v737: sierp tuszu z żarem zamiast białego
      sierp(zr, b.x, b.y, krag * 0.9, a0, a1, 36, PERSP, 0x0a0506, 0.5 * al); sierp(zr, b.x, b.y, krag * 0.89, a0 + 0.3, a1, 20, PERSP, 0x050203, 0.6 * al); sierp(zz, b.x, b.y, krag * 0.88, a0 + 0.7, a1, 9, PERSP, 0xe04810, 0.6 * al);
      sierp(gt, b.x, y, 94, a0, a1, 32, 0.5, 0x0a0506, 0.6 * al); sierp(gt, b.x, y, 93, a0 + 0.3, a1, 19, 0.5, 0x050203, 0.75 * al);
      sierp(g, b.x, y, 91, a0 + 0.45, a1, 13, 0.5, 0xd2380c, 0.6 * al); sierp(g, b.x, y, 90, a0 + 0.7, a1, 6.5, 0.5, 0xff8a3a, 0.85 * al); sierp(g, b.x, y, 89.5, a0 + 1, a1, 2.8, 0.5, 0xffeccb, al);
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
    czysc() { g.clear(); gt.clear(); z.clear(); zr.clear(); zz.clear(); },
    krok(dt) {
      nr++;
      for (let i = wiry.length - 1; i >= 0; i--) {   // v730
        const W = wiry[i]; W.t += dt; if (W.t >= W.czas) { wiry.splice(i, 1); continue; }
        const ssie = W.t < W.wciaga + 0.1, m = ssie ? 1 : Math.max(0, 1 - (W.t - W.wciaga - 0.1) / 0.7), al = Math.min(1, W.t / 0.12) * Math.min(1, (W.czas - W.t) / 0.45), Rz = W.R * (0.6 + 0.4 * m), tempo = 0.5 + 0.95 * m; W.obrot += dt * (0.8 + 2.4 * m);
        const dl = 0.42 + 0.1 * m;
        for (const s of W.S) s.f += dt * tempo * s.v;
        for (const s of W.S) { const q = (s.f % 1) * (1 + dl); struga(W, s.a, q - dl, q, Rz, 7 * s.sz, BLOTO.tusz, 0.34 * al); struga(W, s.a - 0.07, q - dl * 0.7, q - 0.05, Rz, 1.6 * s.sz, BLOTO.piana, 0.42 * al, 5); }
        for (const d of W.D) { d.f += dt * tempo * 1.25 * d.v; const f = d.f % 1, [x, y] = spirala(W, d.a, f, Rz), z0 = d.z * Math.sin(Math.PI * f) * (0.35 + 0.65 * m), a = al * Math.min(1, f * 6, (1 - f) * 5), G = y > W.y + 6 ? gt : zr, k = d.k + d.f * 9; zr.lineStyle(0); zr.beginFill(0, 0.3 * a); zr.drawEllipse(x, y, d.r * 1.2, d.r * 0.5); zr.endFill(); G.lineStyle(0);
          const c = Math.cos(k), s = Math.sin(k), O = l => l.flatMap(([u, v]) => [x + c * u - s * v, y - z0 + (s * u + c * v) * 0.8]); G.beginFill(BLOTO.tusz, a); G.drawPolygon(O(d.patyk ? [[-d.r * 3, -1.4], [d.r * 3, -0.8], [d.r * 3.2, 1], [-d.r * 2.8, 1.5]] : [[-d.r, -d.r * 0.5], [0, -d.r], [d.r, -d.r * 0.3], [d.r * 0.7, d.r * 0.8], [-d.r * 0.6, d.r * 0.8]])); G.endFill(); if (!d.patyk) { G.beginFill(BLOTO.zielen, 0.8 * a); G.drawPolygon(O([[-d.r * 0.5, -d.r * 0.4], [0, -d.r * 0.7], [d.r * 0.3, -d.r * 0.2]])); G.endFill(); } }
      }
      for (let i = korony.length - 1; i >= 0; i--) {   // v730: wybuch wiru: korona błota wokół bohatera i fala mułu po ziemi
        const K = korony[i]; K.t += dt; if (K.t > 1.3) { korony.splice(i, 1); continue; }
        for (const j of K.J) { if (K.t < j.t0) continue; if (!j.lezy) { j.vz -= 780 * dt; j.x += j.vx * dt; j.y += j.vy * dt; j.z += j.vz * dt; if (j.z < 0) { j.z = 0; j.lezy = K.t; } } const x = K.x + j.x, y = K.y + j.y;
          if (j.lezy) { const q = Math.min(1, (K.t - j.lezy) / 0.08), al = Math.min(1, (1.3 - K.t) / 0.4); zr.lineStyle(0); zr.beginFill(BLOTO.tusz, 0.7 * al); zr.drawEllipse(x, y, j.r * (1 + 0.9 * q), j.r * (0.5 + 0.3 * q)); zr.endFill(); zr.beginFill(BLOTO.bloto, 0.8 * al); zr.drawEllipse(x, y, j.r * (0.6 + 0.7 * q), j.r * (0.3 + 0.2 * q)); zr.endFill(); }
          else kropla(j.y > 4 ? gt : zr, x, y - j.z, j.vx, j.vy - j.vz, j.r, 1); }
        const b = Math.max(0, 1 - K.t / 0.16); if (b) { zz.lineStyle(0); for (const rr of [1, 0.72, 0.46]) { zz.beginFill(0x7fae4c, 0.16 * b); zz.drawEllipse(K.x, K.y, K.R * rr, K.R * rr * PERSP); zz.endFill(); } }
      }
      for (let i = rysy.length - 1; i >= 0; i--) {
        const R = rysy[i]; R.t += dt; const Z0 = R.zyje || 4.2; if (R.t < 0) continue; if (R.t > Z0) { rysy.splice(i, 1); continue; }
        const ros = Math.min(1, R.t / 0.13), zar = Math.pow(Math.max(0, 1 - R.t / 1.9), 1.4), tetno = 0.86 + 0.14 * Math.sin(R.t * 21), al = Math.min(1, (Z0 - R.t) / 1.6);
        const czesci = [{ L: R.L, r: ros, sz: 1 }, ...R.boki.filter(k => ros > k.od).map(k => ({ L: k.L, r: Math.min(1, (ros - k.od) * 3 + (R.t > 0.13 ? 1 : 0)), sz: 0.5 }))];
        for (const c of czesci) wstega(zr, c.L, c.r, 13 * c.sz, 0x0c0808, 0.42 * al);
        for (const c of czesci) wstega(zr, c.L, c.r, 7.5 * c.sz, 0x050304, 0.95 * al);
        if (zar > 0.02) for (const c of czesci) { wstega(zz, c.L, c.r, 17 * c.sz, 0xc02c08, 0.2 * zar * tetno); wstega(zz, c.L, c.r, 5 * c.sz, 0xff5a18, 0.85 * zar * tetno); wstega(zz, c.L, c.r, 2.2 * c.sz, 0xffd890, 0.9 * Math.max(0, zar * 1.5 - 0.5)); }
        for (const s of R.iskry) { const t = R.t - s.t0, q = t / s.czas; if (q < 0 || q >= 1) continue; const p = R.L[s.i]; g.lineStyle(0); g.beginFill(q < 0.5 ? 0xffb060 : 0xff5a20, 0.9 * (1 - q)); g.drawCircle(p.x + s.vx * t, p.y + s.vy * t + 60 * t * t, 1.7 * (1 - q * 0.5)); g.endFill(); }
        if (R.t < 2.4 && (R.dymT -= dt) <= 0) { R.dymT = 0.07 + R.t * 0.06; const p = R.L[(Math.random() * R.L.length * ros) | 0]; if (p) dym(p.x, p.y, R.t); }
      }
      for (let i = ciosy.length - 1; i >= 0; i--) {   // v739
        const T = ciosy[i], b = T.b, C = T.c, tnie = b.cios === C && C.faza === 'ciecie'; T.t += dt; if (tnie) { T.x = b.x; T.y = b.y; }
        if (T.obrot) {
          const pr = tnie ? Math.min(1, C.t / C.czasCiecia) : 1; if (!tnie) T.po += dt; const q = T.po / 0.16; if (q >= 1 || T.t > 1.2) { ciosy.splice(i, 1); continue; }
          const p0 = T.p0, pw = Math.min(1, pr * 1.12 + 0.1), a1 = p0 + T.strona * TAU * pw, a0 = a1 - T.strona * Math.min(TAU * pw, 2.5) * (1 - q), al = 1 - q, y = T.y - 42; if (Math.abs(a1 - a0) < 0.05) continue;
          sierp(zr, T.x, T.y, T.dl * 0.95, a0, a1, 24, PERSP, 0x0a0807, 0.3 * al); sierp(gt, T.x, y, T.dl * 0.86, a0, a1, 27, 0.5, 0x0c0b0d, 0.5 * al);
          sierp(g, T.x, y, T.dl * 0.86, a0, a1, 20, 0.5, 0x9fb2c8, 0.5 * al); sierp(g, T.x, y, T.dl * 0.855, a0 + T.strona * 0.5, a1, 7, 0.5, 0xffffff, 0.85 * al); continue;
        }
        const q = T.t / 0.2; if (q >= 1) { ciosy.splice(i, 1); continue; }
        const ux = Math.cos(T.kat), uy = Math.sin(T.kat) * PERSP, d = Math.hypot(ux, uy) || 1, nx = -uy / d, ny = ux / d, s = Math.min(1, q * 3.2), od = 34 + (T.dl - 60) * Math.max(0, q - 0.3) * 1.1, do_ = 34 + (T.dl - 30) * s, x0 = T.x, y0 = T.y - 40, al = 1 - q * q;
        const ostrze = (G, sz, kol, a) => { if (do_ - od < 6) return; const m = od + (do_ - od) * 0.72; G.lineStyle(0); G.beginFill(kol, a); G.drawPolygon([x0 + ux * od, y0 + uy * od, x0 + ux * m + nx * sz, y0 + uy * m + ny * sz, x0 + ux * do_, y0 + uy * do_, x0 + ux * m - nx * sz, y0 + uy * m - ny * sz]); G.endFill(); };
        ostrze(gt, 11, 0x0c0b0d, 0.5 * al); ostrze(g, 8, 0x9fb2c8, 0.55 * al); ostrze(g, 3.2, 0xffffff, 0.95 * al);
      }
      for (let i = tance.length - 1; i >= 0; i--) {   // v737
        const T = tance[i], b = T.b, C = T.c; T.t += dt; const tnie = C && b.cios === C && C.faza === 'ciecie', pr = tnie ? Math.min(1, 0.1 + C.t / (C.czasCiecia || 0.12) / 0.7) : 1; if (tnie) { T.x = b.x; T.y = b.y; } if (pr >= 1) T.po += dt;
        const t = T.po, ZY = T.n === 2 ? 0.5 : 0.62; if (t > ZY || T.t > 1.6) { tance.splice(i, 1); continue; }
        const k = Math.atan2(Math.sin(T.kat) * PERSP, Math.cos(T.kat)), lewo = Math.cos(k) < 0 ? -1 : 1, kier = (T.n === 1 ? -1 : 1) * lewo, prz = [-0.42, 0.42, 0][T.n] * lewo, Rr = [92, 96, 118][T.n], sp = [0.72, 0.72, 0.46][T.n], x0 = T.x + Math.cos(k) * 12, y0 = T.y - 46 + Math.sin(k) * 16;
        const zas = T.n === 2 ? 2.1 : 1.55, g1 = -zas + 2 * zas * Math.pow(pr, 1.4), g0 = -zas + 1.5 * zas * Math.pow(t / ZY, 1.6), al = Math.min(1, (ZY - t) / 0.26), cp = Math.cos(k + prz), sn = Math.sin(k + prz);
        const P2 = (a, d) => { const u = Math.cos(a * kier) * d, w = Math.sin(a * kier) * d * sp; return [x0 + u * cp - w * sn, y0 + u * sn + w * cp]; };
        const luk = (G, d, gr, kol, a, ogon = 0) => { const L = g0 + ogon * (g1 + zas) / (2 * zas); if (g1 - L < 0.05 || a <= 0) return; const A = [], B = [], m = 20; for (let q = 0; q <= m; q++) { const p = q / m, th = L + (g1 - L) * p, w = gr * Math.pow(Math.sin(Math.PI * Math.min(1, p * 0.62 + 0.02)), 1.1) * (p > 0.86 ? 0.25 + 0.75 * (1 - p) / 0.14 : 1); A.push(...P2(th, d)); B.push(P2(th, d - w)); } for (let q = m; q >= 0; q--) A.push(B[q][0], B[q][1]); G.lineStyle(0); G.beginFill(kol, a); G.drawPolygon(A); G.endFill(); };
        const gr = T.n === 2 ? 1.2 : 1, z1 = Math.max(0, 1 - t / 0.36), z2 = Math.max(0, 1 - t / 0.16);
        luk(gt, Rr + 4, 38 * gr, 0x0a0506, 0.55 * al); luk(gt, Rr + 3, 25 * gr, 0x050203, 0.85 * al, 0.25);
        luk(g, Rr + 1, 10 * gr, 0xd2380c, 0.6 * z1, 0.4); luk(g, Rr, 4.6 * gr, 0xff8a3a, 0.85 * z1, 0.6); luk(g, Rr - 0.5, 2.8 * gr, 0xffeccb, z2, 0.9);
        for (const q of T.isk) { const u = t - q.t0, w = u / q.czas; if (pr < 1 || w < 0 || w >= 1) continue; const a = -zas + 2 * zas * q.p, [x, y] = P2(a, Rr), [x2, y2] = P2(a, Rr + q.v * u); g.beginFill(w < 0.5 ? 0xffb060 : 0xff5a20, 0.9 * (1 - w)); g.drawCircle(x2, y2 + q.vz * u + 150 * u * u, 1.9 * (1 - w * 0.5)); g.endFill(); }
      }
      for (let i = skoki.length - 1; i >= 0; i--) {   // v737
        const Q = skoki[i], b = Q.b, leci = b.stan === 'doskok' && b.doskok && !b.doskok.trafil; Q.t += dt; if (!leci) Q.po += dt; if (Q.po > 0.55 || Q.t > 1.6) { skoki.splice(i, 1); continue; }
        const o = Q.L[Q.L.length - 1]; if (leci && Math.hypot(b.x - o[0], b.y - o[1]) > 7) Q.L.push([b.x, b.y]); if (Q.L.length < 2) continue;
        const al = Math.max(0, 1 - Q.po / 0.55), n = Q.L.length - 1, zz1 = Math.max(0, 1 - Q.po / 0.3), ux = Math.cos(Q.kat), uy = Math.sin(Q.kat);
        const tas = (h, bok, f) => { const L = []; for (let k = n; k >= 0; k--) { const p = 1 - k / n, [x, y] = Q.L[k]; L.push({ x: x - uy * bok * (1 - p * 0.6) - ux * 16, y: y - h * (1 - 0.35 * p) + ux * bok * PERSP * (1 - p * 0.6) + Math.sin(p * 4.4 + f + Q.po * 5) * 9 * p, w: 1 }); } if (L.length < 6) { const M = []; for (let k = 0; k < L.length - 1; k++) for (let e = 0; e < 3; e++) M.push({ x: L[k].x + (L[k + 1].x - L[k].x) * e / 3, y: L[k].y + (L[k + 1].y - L[k].y) * e / 3, w: 1 }); M.push(L[L.length - 1]); return M; } return L; };
        const dl = 1 - 0.4 * Q.po / 0.55;
        for (const [h, bok, f, sz, ile, zr0] of [[60, -3, 0, 8, 0.7, 0.25], [41, 5, 1.9, 15, 1, 1], [20, -4, 3.6, 6, 0.5, 0.2]]) { const L0 = tas(h, bok, f), L = L0.slice(0, Math.max(3, Math.ceil(L0.length * ile))); wstega(gt, L, dl, sz * 1.5, 0x0a0506, 0.45 * al); wstega(gt, L, dl, sz, 0x050203, 0.8 * al); if (zz1) { wstega(g, L, dl * 0.7, sz * 0.3, 0xd2380c, 0.6 * zz1 * zr0); wstega(g, L, dl * 0.5, sz * 0.12, 0xffa050, 0.8 * zz1 * zr0); } }
        const Z = tas(0, 0, 0); wstega(zr, Z, 1, 9, 0x050304, 0.5 * al);
      }
      for (let i = rozplaty.length - 1; i >= 0; i--) {   // v729
        const R = rozplaty[i], b = R.b, C = R.c; R.t += dt; const pr = C && b.cios === C && C.faza === 'ciecie' ? Math.min(1, 0.12 + C.t / (C.czasCiecia || 0.12) / 0.62) : 1; if (pr >= 1) R.po += dt; const t = R.po; if (t > 0.34 || R.t > 1.5) { rozplaty.splice(i, 1); continue; }   // łuk idzie za mieczem (także w chwili zatrzymania po trafieniu), gaśnie dopiero po uderzeniu
        const c = Math.cos(R.kat), s = c >= 0 ? 1 : -1, q = Math.pow(pr, 1.5), gas = Math.max(0, 1 - Math.max(0, t - 0.05) / 0.28);
        const rx = 0.2 + 0.8 * Math.abs(c), kx = b.x + c * 16, ky = b.y - 50 + Math.sin(R.kat) * 20, Rr = 96, a0 = -2.75 + 2.6 * (t / 0.34), a1 = -2.75 + 3.55 * q;
        const luk = (G, r, gr, kol, al, ogon = 0) => { const n = 22, L = Math.max(a0, a1 - 2.7) + ogon; if (a1 - L < 0.05) return; G.lineStyle(0); for (let k = 0; k < n; k++) { const p = k / n, w = (k + 1) / n, A = L + (a1 - L) * p, B = L + (a1 - L) * w, f = x => gr * Math.pow(x, 0.8) * (x > 0.9 ? (1 - x) / 0.1 * 0.75 + 0.25 : 1), P2 = (a, z) => [kx + s * Math.cos(a) * z * rx, ky + Math.sin(a) * z * 0.98]; G.beginFill(kol, al * Math.min(1, w * 1.5)); G.drawPolygon([...P2(A, r), ...P2(B, r), ...P2(B, r - f(w)), ...P2(A, r - f(p))]); G.endFill(); } };
        luk(gt, Rr + 4, 38, 0x0a0506, 0.62 * gas); luk(gt, Rr + 3, 23, 0x050203, 0.8 * gas, 0.35);
        const zr3 = Math.max(0, 1 - t / 0.24); luk(g, Rr + 1, 15, 0xd2380c, 0.6 * zr3, 0.5); luk(g, Rr, 7, 0xff8a3a, 0.85 * zr3, 0.8); luk(g, Rr - 0.5, 3.2, 0xffeccb, Math.max(0, 1 - t / 0.14), 1.1);
        if (pr >= 1 && !R.byl) { R.byl = true; const ux = c, uy = Math.sin(R.kat), sucho = !b.brodzi; if (sucho) this.rysa(b.x, b.y, R.kat, 185);   // w wodzie bez rysy i brył
          for (let k = 0; k < 15 && sucho; k++) { const d = 52 + 118 * (k / 15) + los(-8, 8), bok = los(-12, 12); bryly.push({ x: b.x + ux * d - uy * bok, y: b.y + (uy * d + ux * bok) * PERSP, z: 0, vx: ux * los(20, 90) - uy * bok * los(3, 7), vy: (uy * los(20, 90) + ux * bok * los(3, 7)) * PERSP, vz: los(130, 290), r: los(2.2, 6.2), k: los(0, TAU), vk: los(-9, 9), t: -k * 0.006, zar: Math.random() < 0.35 }); }
          if (R.gdyUderzy) R.gdyUderzy(b.x + ux * 60, b.y + uy * 60 * PERSP); }
      }
      for (let i = bryly.length - 1; i >= 0; i--) { const B = bryly[i]; B.t += dt; if (B.t < 0) continue; B.vz -= 760 * dt; B.x += B.vx * dt; B.y += B.vy * dt; B.z += B.vz * dt; B.k += B.vk * dt; if (B.z < 0) { if (B.vz < -90) { B.z = 0; B.vz *= -0.28; B.vx *= 0.5; B.vy *= 0.5; B.vk *= 0.5; } else { B.z = 0; B.vz = 0; B.vx = B.vy = B.vk = 0; } }
        if (B.t > 1.3) { bryly.splice(i, 1); continue; } const al = Math.min(1, (1.3 - B.t) / 0.35), G = B.z > 2 ? gt : zr, O = r => [0, 1.1, 2.3, 3.2, 4.4, 5.3].flatMap((a, j) => [B.x + Math.cos(a + B.k) * r * (j % 2 ? 1 : 0.72), B.y - B.z + Math.sin(a + B.k) * r * (j % 2 ? 0.8 : 0.62)]);
        zr.lineStyle(0); zr.beginFill(0x000000, 0.3 * al); zr.drawEllipse(B.x, B.y, B.r * 1.1, B.r * 0.45); zr.endFill(); G.lineStyle(0); G.beginFill(0x0d0908, al); G.drawPolygon(O(B.r + 1.2)); G.endFill(); G.beginFill(B.bloto ? 0x35401f : 0x3b2c22, al); G.drawPolygon(O(B.r * 0.72)); G.endFill(); if (B.zar && B.t < 0.6) { g.lineStyle(0); g.beginFill(0xff5a1c, 0.55 * (1 - B.t / 0.6)); g.drawPolygon(O(B.r * 0.55)); g.endFill(); } }
      for (let i = zyly.length - 1; i >= 0; i--) {
        const V = zyly[i]; V.t += dt; const trwa = 1.05 + V.Z.length * 0.05; if (V.t > trwa) { zyly.splice(i, 1); continue; }
        V.Z.forEach((o, j) => { const t = V.t - j * 0.05; if (t < 0) return; const q = t / 1.05, al = Math.min(1, (1 - q) * 1.8), gr = 1 - q * 0.55; if (al <= 0) return;
          linia(gt, o.L, 8 * gr, 0x0a0610, 0.9 * al); for (const w of o.od) linia(gt, w, 5 * gr, 0x0a0610, 0.85 * al, true);
          if (t > 0.3) { const zr2 = Math.max(0, 1 - (t - 0.3) / 0.5); linia(g, o.L, 1.6, 0x9a4cff, 0.55 * zr2); }
          const P0 = V.plamy[j], r = 24 * Math.min(1, t / 0.14) * (1 + q * 0.25); gt.lineStyle(0); zr.lineStyle(0); zr.beginFill(0x08050c, 0.72 * al); zr.drawPolygon(P0.pt.flatMap(s => [P0.x + Math.cos(s.a) * r * s.r, P0.y + Math.sin(s.a) * r * s.r * 0.5])); zr.endFill(); });
        gt.lineStyle(0);
      }
      for (let i = wbite.length - 1; i >= 0; i--) {
        const N = wbite[i]; N.t += dt; if (N.t > 1.9) { wbite.splice(i, 1); continue; } const pad = Math.min(1, N.t / 0.09), y = N.y - N.z * (1 - pad), q = N.t / 1.9, al = Math.min(1, (1 - q) * 2.2), zar = Math.max(0, 1 - N.t / 1.1);
        const k = pad < 1 ? Math.atan2(Math.sin(N.kat) * PERSP + 1.2, Math.cos(N.kat)) : Math.PI / 2 + N.pochyl - Math.cos(N.kat) * 0.5 + (N.t < 0.4 ? Math.sin(N.t * 70) * 0.09 * (1 - N.t / 0.4) : 0), c = Math.cos(k), s = Math.sin(k), O = l => l.flatMap(([a, b]) => [N.x + c * a - s * b, y + s * a + c * b]);
        if (pad >= 1) { zr.lineStyle(0); zr.beginFill(0x050304, 0.6 * al); zr.drawEllipse(N.x, N.y, 9, 3.6); zr.endFill(); }
        zr.beginFill(0x0c0810, al); zr.drawPolygon(O([[-30, -2.4], [-19, -2.4], [-18, -5], [-15.5, -5], [-15.5, -3], [1, -2.4], [1, 2.4], [-15.5, 3], [-15.5, 5], [-18, 5], [-19, 2.4], [-30, 2.4]])); zr.endFill();
        zr.beginFill(0x8f7ab8, 0.95 * al); zr.drawPolygon(O([[-15, -1.7], [0, -1.2], [0, 0], [-15, 0]])); zr.endFill();
        if (zar > 0) { zz.lineStyle(0); zz.beginFill(0xa050ff, 0.5 * zar); zz.drawPolygon(O([[-16, -2.6], [2, -2.2], [2, 2.2], [-16, 2.6]])); zz.endFill(); zz.beginFill(0x7a38f0, 0.16 * zar); zz.drawEllipse(N.x, N.y - 2, 17, 8); zz.endFill(); }
        if (pad >= 1 && (N.dymT -= dt) <= 0 && N.t < 1.5) { N.dymT = los(0.16, 0.3); dym(N.x, N.y - 14, 1); }
      }
      for (let i = pioruny.length - 1; i >= 0; i--) {   // błyskawica skacze od wroga do wroga (co 0,05 s), każdy odcinek drży i gaśnie
        const B = pioruny[i]; B.t += dt; if (B.t > 0.42 + B.pkt.length * 0.05) { pioruny.splice(i, 1); continue; }
        const nowe = Math.floor(B.t / 0.04); if (nowe !== B.od) { B.od = nowe; B.L = B.pkt.slice(1).map((q, j) => { const p = B.pkt[j], d = Math.hypot(q.x - p.x, q.y - p.y), L = zygzak(p, q, 0.24), od = L.filter((_, k) => k > 1 && k < L.length - 2 && Math.random() < 0.2).slice(0, 3).map(s => { const a = Math.atan2(q.y - p.y, q.x - p.x) + los(0.5, 1.1) * (Math.random() < 0.5 ? -1 : 1), dd = Math.min(46, d * 0.3) * los(0.6, 1.2); return zygzak(s, { x: s.x + Math.cos(a) * dd, y: s.y + Math.sin(a) * dd }, 0.3); }); return { L, od }; }); }
        B.L.forEach((o, j) => { const t = B.t - j * 0.05; if (t < 0) return; const al = Math.max(0, 1 - t / 0.4); if (!al) return;
          linia(g, o.L, 20, 0x4a18b0, 0.1 * al); linia(g, o.L, 8, 0x8a40ff, 0.24 * al); linia(g, o.L, 3.4, 0xb890ff, 0.6 * al); linia(g, o.L, 1.7, 0xffffff, al);
          for (const w of o.od) { linia(g, w, 5, 0x7a38f0, 0.3 * al, true); linia(g, w, 1.6, 0xe4d4ff, 0.85 * al, true); }
          const k = B.pkt[j + 1], r = 10 + t * 70; g.lineStyle(0); for (const rr of [28, 21, 14, 8]) { g.beginFill(0x7a38f0, 0.075 * al); g.drawCircle(k.x, k.y, rr * (0.5 + al * 0.5)); g.endFill(); } g.beginFill(0xf0e4ff, 0.7 * al * al); g.drawCircle(k.x, k.y, 7 * al); g.endFill();
          for (let n = 0; n < 6; n++) { const a = n * 1.05 + j; g.lineStyle(1.6 * al, 0xd0b0ff, 0.8 * al); g.moveTo(k.x + Math.cos(a) * r * 0.6, k.y + Math.sin(a) * r * 0.45); g.lineTo(k.x + Math.cos(a) * r * 1.25, k.y + Math.sin(a) * r * 0.95); } });
        g.lineStyle(0);
      }
      for (let i = smugi.length - 1; i >= 0; i--) { const s = smugi[i]; s.t += dt; if (s.t < 0) continue; const q = s.t / s.czas; if (q >= 1) { smugi.splice(i, 1); continue; } klin(g, s.x + Math.cos(s.kat) * s.v * s.t, s.y + Math.sin(s.kat) * PERSP * s.v * s.t, s.kat, s.dl * (0.5 + q * 0.5), s.sz, s.kol, 0.42 * (1 - q)); }
    },
  };
}
