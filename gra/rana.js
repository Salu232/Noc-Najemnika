// v807: portal Polany „Rana” (pomysł Sala, 28.12). Znak na dłoni pęka, krew pełznie po ziemi do miejsca bramy (v819), powietrze pęka, czarne palce rozrywają je na boki,
// w głębi ściana oczu patrzy na bohatera, a po wyjściu potworów czarna nić zszywa ranę. Klatki z filmów Sala (Flow): narzedzia/rana.py. Czasy w sekundach od otwarcia portalu (p.t).
export const RANA = { krew: 0.95, rozdarcie: 1.65, wysokosc: 250, zszycie: 1.7 };
const OGN = 56, ZYLA = { dl: 1000, wys: 104, ile: 4, skala: 0.62, plasko: 0.65, wsysa: 1.25 };   // ogniwa żyły krwi; pasek rysunku w px
const TAU = Math.PI * 2, gladko = q => q * q * (3 - 2 * q), do1 = q => Math.max(0, Math.min(1, q)), KW = 190, KH = 422, OTW = 32;
export function zrobKrew(P, BK, { aktorzy, ziemia }) {   // wspólne dla Rany (Polana) i Kręgu Topielców (Bagno)
  // v819 (Sal, 29.12: „ta krew mi nie pasuje, może inaczej”): krew nie leci już w powietrzu. Kapie z dłoni na ziemię i pełznie krętą żyłą do miejsca bramy, zrywami jak tętno,
  // a gdy brama się otwiera, ziemia wciąga ją do kałuży pod nią. Rysunek: narzedzia/krew_zyla.py. Ścieżka powstaje raz, przy otwarciu, i leży nieruchomo.
  function siatkaKrwi() {
    const v = new Float32Array(OGN * 4), uv = new Float32Array(OGN * 4), ix = []; for (let i = 0; i < OGN - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const m = new P.SimpleMesh(new P.Texture(BK), v, uv, new Uint16Array(ix)); m.autoUpdate = true; m.visible = false; m.uvB = m.geometry.getBuffer('aTextureCoord'); ziemia.addChild(m);
    m.kap = new P.Graphics(); aktorzy.addChild(m.kap); return m;
  }
  function sciezka(k, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = (y1 - y0) / ZYLA.plasko, L = Math.hypot(dx, dy) || 1, f1 = Math.random() * TAU, f2 = Math.random() * TAU, f3 = Math.random() * TAU, T = [], S = [0];
    for (let i = 0; i <= 80; i++) { const q = i / 80, o = Math.sin(Math.PI * q) ** 0.7 * L * (0.06 * Math.sin(q * 7 + f1) + 0.034 * Math.sin(q * 17 + f2) + 0.012 * Math.sin(q * 39 + f3)); T.push([x0 + dx * q - dy / L * o, y0 + (dy * q + dx / L * o) * ZYLA.plasko]); if (i) S.push(S[i - 1] + Math.hypot(T[i][0] - T[i - 1][0], T[i][1] - T[i - 1][1])); }
    k.zyla = { p: k.p, T, S, L: S[80], pas: Math.random() * ZYLA.ile | 0 };
  }
  function krew(k, t, hx, hy, zy, ex, ey) {   // dłoń (hx, hy), ziemia pod nią zy, miejsce bramy (ex, ey)
    const m = k.struga, g = m.kap; g.clear(); if (t <= 0 || !BK.valid) { m.visible = false; return; }
    if (!k.zyla || k.zyla.p !== k.p) sciezka(k, (hx * 2 + ex * 0.06) / 2.06, zy + 3, ex, ey + 4);
    for (let i = 0; i < 5; i++) { const s = t - i * 0.12, y = hy + 330 * s * s; if (s > 0 && y < zy + 3) { g.beginFill(0x5e0c0e, 0.95); g.drawEllipse(hx + (i * 7 % 5 - 2) * 0.7, y, 1.35, 1.7 + s * 6); g.endFill(); } }
    const { T, S, L, pas } = k.zyla, q = do1((t - 0.12) / (RANA.krew - 0.06)), glowa = L * (q + 0.042 * Math.sin(q * TAU * 3)), ogon = L * do1((t - RANA.krew - 0.25) / ZYLA.wsysa) ** 1.7;
    if (glowa < 2 || ogon > L - 3) { m.visible = false; return; }
    m.visible = true; const V = m.verticesBuffer.data, U = m.uvB.data, sk = Math.max(ZYLA.skala, L / (ZYLA.dl - 20)), pol = ZYLA.wys * sk * 0.5; let j = 0;
    for (let i = 0; i < OGN; i++) {
      const s = ogon + (glowa - ogon) * i / (OGN - 1); while (j < 79 && S[j + 1] < s) j++;
      const w = Math.max(0, Math.min(1, (s - S[j]) / (S[j + 1] - S[j] || 1))), A = T[j], B = T[j + 1], A0 = T[Math.max(0, j - 1)], B1 = T[Math.min(80, j + 2)], x = A[0] + (B[0] - A[0]) * w, y = A[1] + (B[1] - A[1]) * w;
      const tx = (B[0] - A0[0]) * (1 - w) + (B1[0] - A[0]) * w, ty = ((B[1] - A0[1]) * (1 - w) + (B1[1] - A[1]) * w) / ZYLA.plasko, d = Math.hypot(tx, ty) || 1, r = pol * Math.min(1, 0.06 + (glowa - s) / 46, 0.5 + (s - ogon) / 60), px = -ty / d * r, py = tx / d * r * ZYLA.plasko, a = i * 4;
      V[a] = x - px; V[a + 1] = y - py; V[a + 2] = x + px; V[a + 3] = y + py; U[a] = U[a + 2] = Math.min(0.998, (s / sk + 6) / ZYLA.dl); U[a + 1] = (pas + 0.02) / ZYLA.ile; U[a + 3] = (pas + 0.98) / ZYLA.ile;
    }
    m.uvB.update(); m.alpha = 0.95;
  }
  return { siatkaKrwi, krew };
}
export function zrobRane(P, { aktorzy, ziemia, ile, kleby, klebyZar }) {
  const tex = n => P.BaseTexture.from(new URL(`../grafika/${n}.webp`, import.meta.url).href);
  const siatka = (n, ileK, kol = 8) => { const b = tex(n); return Array.from({ length: ileK }, (_, k) => new P.Texture(b, new P.Rectangle(k % kol * KW, (k / kol | 0) * KH, KW, KH))); };
  const TO = siatka('rana-otwarcie', OTW), TL = siatka('rana-zyje', 32), TS = siatka('rana-zszycie', 40), TZ = siatka('rana-zrenice', 16), TK = new P.Texture(tex('rana-kaluza')), BK = tex('krew-zyla');
  const { siatkaKrwi, krew } = zrobKrew(P, BK, { aktorzy, ziemia });
  const S = RANA.wysokosc / KH, los = (a, b) => a + Math.random() * (b - a); let cisza = 0;
  const miejsca = Array.from({ length: ile }, () => {
    const k = new P.Container(); k.visible = false; aktorzy.addChild(k); k.kal = new P.Sprite(TK); k.kal.tint = 0xa89494; k.kal.anchor.set(0.5); k.kal.visible = false; ziemia.addChild(k.kal);
    const spr = (t, ax, ay) => { const s = new P.Sprite(t); s.anchor.set(ax, ay); k.addChild(s); return s; };
    k.dym = spr(kleby[0], 0.5, 0.934); k.dym.tint = 0x2c2220; k.dymZar = spr(klebyZar[0], 0.5, 0.934); k.dymZar.blendMode = P.BLEND_MODES.ADD; k.dymZar.tint = 0xb02418;
    k.r = spr(TO[0], 0.491, 0.955); k.z = spr(TZ[0], 0.491, 0.955); k.kr = new P.Graphics(); k.addChild(k.kr);
    k.struga = siatkaKrwi(); k.krople = []; return k;
  });
  return {
    gotowe: () => TO[0].baseTexture.valid && TZ[0].baseTexture.valid && TL[0].baseTexture.valid && TS[0].baseTexture.valid && TK.baseTexture.valid && BK.valid,
    cisza: () => cisza,   // 0…1: ogień przygasa
    nowa(p) { return !miejsca.some(k => k.p === p); },
    ruszaj(otwarte, dt, czas, b, lu, przejscia) {
      let c = 0;
      for (const p of otwarte) if (!p.zamyka && !miejsca.some(k => k.p === p)) { const k = miejsca.find(q => !q.p); if (k) { k.p = p; k.kon = 0; k.t = 0; k.faza = p.x % 6.28; k.zw = p.x * 7 % 2 < 1 ? 1 : -1; k.krople.length = 0; k.kier = null; k.faza = Math.random() * 3; k.bok = los(-1, 1); } }
      for (const k of miejsca) {
        const p = k.p; k.visible = k.kal.visible = !!p; if (!p) { k.struga.visible = false; continue; }
        const trwa = !p.zamyka && otwarte.includes(p); if (trwa) k.t = p.t; else { k.t += dt; k.kon += dt; }
        const t = k.t, e = do1(k.kon / RANA.zszycie), zn = do1((k.kon - RANA.zszycie) / 0.9); if (zn >= 1) { k.p = null; k.visible = k.kal.visible = k.struga.visible = false; continue; }
        k.position.set(p.x, p.y); k.zIndex = p.y - 3; k.struga.kap.zIndex = b.y + 1;
        krew(k, t, b.x + 19 * lu, b.y - 41, b.y, p.x, p.y);
        c = Math.max(c, do1(t / 0.5) * (1 - do1((t - RANA.krew - RANA.rozdarcie) / 0.6)));
        const u = t - RANA.krew, otw = do1(u / RANA.rozdarcie), pek = gladko(do1((u + 0.12) / 0.3)); k.r.visible = u > -0.12;
        // otwarcie: rysa, trzy szarpnięcia palców; potem pętla „żyje”; na koniec nić zszywa ranę
        const szarp = otw < 1 ? otw + 0.022 * Math.sin(otw * 19) : 1, kl = Math.floor(do1(szarp) * (OTW - 1));
        const oddech = Math.sin(czas * 2.6 + k.faza), drga = otw < 1 && u > 0 ? Math.sin(czas * 46) * 1.1 : 0;
        k.r.texture = k.kon > 0 ? TS[Math.floor(e * 39)] : otw >= 1 ? TL[Math.floor((u - RANA.rozdarcie) * 12) % 32] : TO[kl]; k.r.scale.set(S * k.zw * (1 + 0.018 * oddech * otw), S * pek * (1 + 0.007 * oddech)); k.r.x = drga; k.r.skew.x = 0.014 * Math.sin(czas * 1.3 + k.faza); k.r.y = 2 - (1 - pek) * RANA.wysokosc * 0.45; k.r.alpha = 1 - zn; k.r.tint = 0xe2d8d8;
        if (przejscia) { const w = przejscia.pcha(p); if (w > 0) { k.r.scale.x *= 1 + 0.2 * w; k.r.x += Math.sin(czas * 31) * 0.9 * w; } }   // v812: potwór rozpycha ją od środka
        // źrenice: 16 kierunków, skręcają po kolei w stronę bohatera; zaraz po otwarciu rozbiegane, potem wszystkie naraz łapią cel
        const oz = do1((u - RANA.rozdarcie * 0.93) / 0.16) * (k.kon > 0 ? do1(1 - k.kon / 0.16) : 1); k.z.visible = oz > 0;
        if (oz > 0) {
          const cel = Math.atan2(b.y - 40 - (p.y - RANA.wysokosc * 0.5), b.x - p.x), a = k.zw > 0 ? cel : Math.PI - cel; if (k.kier == null) k.kier = a + 2.4;
          const d = ((a - k.kier + Math.PI) % TAU + TAU) % TAU - Math.PI; k.kier += d * Math.min(1, dt * 7); k.z.texture = TZ[((Math.round(k.kier / TAU * 16) % 16) + 16) % 16];
          k.z.scale.copyFrom(k.r.scale); k.z.skew.x = k.r.skew.x; k.z.position.copyFrom(k.r.position); k.z.alpha = oz * k.r.alpha; k.z.tint = k.r.tint;
        }
        // popiół i dym Sala przy ziemi, za raną: dzięki nim rana stoi w świecie, a nie wisi jak naklejka
        const dw = do1((u - 0.35) / 0.9) * (1 - do1(k.kon / 1.4)), kd = Math.floor(u < 1.35 ? do1((u - 0.35)) * 20 : 20 + (u - 1.35) * 11 % 48); k.dym.visible = k.dymZar.visible = dw > 0;
        if (dw > 0) { const kk = Math.min(67, kd); k.dym.texture = kleby[kk]; k.dymZar.texture = klebyZar[kk]; k.dym.scale.set(0.86 * k.zw, 0.46); k.dymZar.scale.set(1.72 * k.zw, 0.92); k.dym.y = k.dymZar.y = 9; k.dym.alpha = 0.72 * dw; k.dymZar.alpha = 0.22 * dw; }
        // kałuża rośnie z krwi, która skapuje
        const kal = gladko(do1((u - 0.2) / 2.2)); k.kal.position.set(p.x + 3, p.y + 7); k.kal.scale.set((0.12 + 0.46 * kal) * k.zw, 0.12 + 0.42 * kal); k.kal.alpha = (u > 0.2 ? 0.9 : 0) * do1(kal * 6) * (1 - zn);
        const g = k.kr; g.clear(); if (otw > 0.4 && k.kon < 0.8 && Math.random() < dt * 7) k.krople.push({ x: los(-26, 26), y: -los(26, 78), v: 0, r: los(0.9, 1.9) });
        for (let i = k.krople.length - 1; i >= 0; i--) { const q = k.krople[i]; q.v += 520 * dt; q.y += q.v * dt; if (q.y > 6) { k.krople.splice(i, 1); continue; } g.beginFill(0x5e0c0e, 0.95); g.drawEllipse(q.x, q.y, q.r * 0.75, q.r * (1.1 + q.v / 260)); g.endFill(); }
      }
      cisza += (c - cisza) * Math.min(1, dt * 5);
    },
    moc(p) { const k = miejsca.find(q => q.p === p); return k ? do1((k.t - RANA.krew) / 0.9) * (1 - do1(k.kon / 0.9)) : 0; },
  };
}

// v812 (Sal: „to wychodzenie z kości mi się nie widzi”, potem: „Czarna sylwetka. Potwór wychodzi z Rany cały czarny, jak wycięty z cienia. Po pół sekundy czerń spływa i widać go normalnie, a pod nogami zostaje plama”).
// W środku rany widać go tylko w otworze, na tle oczu; rana wybrzusza się, potwór przechodzi przez brzegi i staje na ziemi. Wtedy czerń ścieka z niego smugami. walka.js zna tylko czas i miejsce (PORTAL.klab).
const OTWOR = [[45, 0], [75, 12], [110, 27], [150, 40], [200, 46], [250, 43], [290, 31], [330, 18], [366, 0]].map(([y, w]) => [(y - 403) * RANA.wysokosc / KH, w * RANA.wysokosc / KH]);   // otwór rany: wysokość nad ziemią i połowa szerokości
export function zrobPrzejscia(P, { aktorzy, ziemia, otwor = OTWOR, srodek = 118, start = 62, oczy = false, czern = 0x030204 }) {   // otwor, srodek, start: v815, krąg na Bagnie ma inny otwór
  const KOL = 18, SPLYWA = 0.55, CZERN = czern, PLAM = 14, los = (a, b) => a + Math.random() * (b - a), wolne = [], zywe = new Map(), W = 0.46;   // W: taka część czasu mija w środku rany
  const TK = new P.Texture(P.BaseTexture.from(new URL('../grafika/rana-kaluza.webp', import.meta.url).href)), plamy = Array.from({ length: PLAM }, () => { const s = new P.Sprite(TK); s.anchor.set(0.5); s.tint = 0x140c0e; s.visible = false; s.t = 1e9; ziemia.addChild(s); return s; }); let ktora = 0;
  const nowy = () => {
    const m = new P.Graphics(); m.beginFill(0xffffff); m.drawPolygon([...otwor.map(([y, w]) => [w, y]), ...otwor.slice(1, -1).reverse().map(([y, w]) => [-w, y])].flat()); m.endFill(); m.visible = false; m.pivot.set(0, -srodek);
    const g = new P.Graphics(), s = Array.from({ length: KOL * 2 }, () => { const q = new P.Sprite(new P.Texture(TK.baseTexture)); q.tint = CZERN; q.visible = false; aktorzy.addChild(q); return q; }); aktorzy.addChild(m, g); return { m, g, s, kr: [] };
  };
  const zwolnij = (e, c) => { c.g.clear(); c.m.visible = false; for (const q of c.s) q.visible = false; zywe.delete(e); wolne.push(c); };
  return {
    // ile rana jest rozpychana od środka (0…1), dla portalu p
    pcha(p) { let w = 0; for (const [e, c] of zywe) if (e.klab.x === p.x && e.klab.y === p.y && e.stan === 'wynurza') w = Math.max(w, Math.sin(Math.PI * do1(e.t / e.klab.czas / 0.86)) * c.d); return w; },
    wychodzi(p) { for (const [e] of zywe) if (e.klab.x === p.x && e.klab.y === p.y && e.stan === 'wynurza' && e.t / e.klab.czas < 0.82) return true; return false; },
    ruszaj(wrogowie, dt) {
      for (const s of plamy) if (s.visible) { s.t += dt; const r = gladko(do1(s.t / 0.8)); s.scale.set(s.d * (0.10 + 0.17 * r) * s.zw, s.d * (0.10 + 0.13 * r)); s.alpha = 0.85 * do1(s.t * 5) * (1 - do1((s.t - 4) / 11)); if (s.t > 15) s.visible = false; }
      for (const e of wrogowie) if (e.klab && !zywe.has(e) && !e.klab.byl && e.stan === 'wynurza') { e.klab.byl = true; const c = wolne.pop() || nowy(); c.kon = 0; c.px = undefined; c.kr.length = 0; c.d = e.typ.promien > 24 ? 2.3 : 1; { const z = Array.from({ length: 9 }, () => Math.random()); c.of = Array.from({ length: KOL }, (_, i) => { const q = i / KOL * 7, j = Math.floor(q), f = gladko(q - j); return z[j] * (1 - f) + z[j + 1] * f; }); } c.bl = Array.from({ length: 7 }, (_, i) => ({ s: i % 2 ? 1 : -1, r: 2 + Math.floor(Math.random() * 5), y: los(0.25, 0.85), x: los(-0.25, 0.25), z: los(0.45, 0.95), g: los(1.2, 2.6) })); zywe.set(e, c); }
      for (const [e, c] of zywe) {
        const w = e.stan === 'wynurza', jest = wrogowie.includes(e) && e.stan !== 'martwy';
        if (!w) { if (!c.kon && jest) { const s = plamy[ktora++ % PLAM]; s.t = 0; s.d = c.d > 1 ? 1.9 : 1; s.zw = Math.random() < 0.5 ? -1 : 1; s.position.set(e.x, e.y + 4); s.visible = true; } c.kon += dt; c.m.visible = false; }
        if (!jest || (!w && c.kon > SPLYWA + 0.7)) { zwolnij(e, c); continue; }
        const b = w ? do1((e.t / e.klab.czas - W) / (1 - W)) : 1, g = c.g; g.clear(); g.zIndex = Math.max(e.y, e.klab.y) + 0.7; if (c.px === undefined) continue;
        if (oczy && w && e.t / e.klab.czas < W + 0.12) { const u = e.t / e.klab.czas, j = do1((u - 0.05) / 0.12) * (1 - do1((u - W) / 0.12)) * (Math.sin(u * 37 + c.of[0] * 9) > -0.93 ? 1 : 0), ro = (1.2 + 1.5 * do1(u / W)) * (c.d > 1 ? 1.35 : 1), od = 3 + 3.5 * do1(u / W) * c.d ** 0.4, hx = c.px + 2 * Math.sin(u * 9), hy = c.py - c.h * 0.78; g.lineStyle(0); for (const sg of [-1, 1]) { g.beginFill(0x6e5c34, 0.35 * j); g.drawEllipse(hx + sg * od, hy, ro * 2.1, ro * 1.5); g.beginFill(0xc9bd8e, 0.9 * j); g.drawEllipse(hx + sg * od, hy, ro, ro * 0.62); g.endFill(); } }   // v815: gardło kręgu jest całe czarne, więc najpierw widać tylko ślepia, które podchodzą bliżej
        if (w && b > 0) for (const q of c.bl) {   // czarne błony między brzegiem rany a potworem: naciągają się i pękają
          const n = b / q.z; if (n >= 1) continue; const [oy, ow] = otwor[q.r], x0 = e.klab.x + q.s * ow * (1 + 0.2 * c.d), y0 = e.klab.y + oy, x1 = c.px + q.x * c.h, y1 = c.py - q.y * c.h;
          g.lineStyle(q.g * (1 - n * 0.75) * (c.d > 1 ? 1.5 : 1), 0x0c0608, 0.95); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + 16 * (1 - n), x1, y1);
        }
        g.lineStyle(0); const f = do1(c.kon / SPLYWA), ile = w ? (b > 0 ? 14 : 0) : f < 1 ? 60 : 12 * (1 - (c.kon - SPLYWA) / 0.7); if (Math.random() < dt * ile) c.kr.push({ x: c.px + los(-0.26, 0.26) * c.h, y: c.py - (w ? los(0.2, 0.7) : los(0.1, 0.75) * (1 - 0.7 * f)) * c.h, z: c.py + los(-2, 6), v: 0, vx: los(-14, 14), r: los(1, 2.4) });
        for (let i = c.kr.length - 1; i >= 0; i--) { const q = c.kr[i]; q.v += 560 * dt; q.y += q.v * dt; q.x += q.vx * dt; if (q.y > q.z) { c.kr.splice(i, 1); continue; } g.beginFill(0x0a0507, 0.95); g.drawEllipse(q.x, q.y, q.r * 0.8, q.r * (1.1 + q.v / 280)); g.endFill(); }
      }
    },
    // sprajt potwora (gotowy, tuż przed barwieniem): miejsce, wielkość i maska; zwraca 1, gdy ma być cały czarny
    ustaw(e, sp) {
      const c = zywe.get(e); if (!c) return 0;
      if (e.stan !== 'wynurza') {
        c.px = e.x; c.py = e.y; c.h = Math.abs(sp.height) || 80; const f = c.kon / SPLYWA, fr = sp.texture.frame, w = fr.width / KOL, ax = sp.anchor.x * fr.width, ay = sp.anchor.y * fr.height;
        for (let i = 0; i < c.s.length; i++) {   // czerń zjeżdża w dół w smugach, każda w swoim tempie; druga warstwa daje miękki brzeg
          const s = c.s[i], k = i % KOL, dal = i >= KOL ? 0.09 : 0, cz = do1(f * (1.0 + 0.55 * c.of[k]) - 0.28 * c.of[(k + 3) % KOL]) * 1.12 - dal, ciac = Math.min(1, Math.max(0, cz)) * fr.height; s.visible = f < 1.4 && ciac < fr.height - 2; if (!s.visible) continue;
          const T = s.texture; T.baseTexture = sp.texture.baseTexture; T.frame = new P.Rectangle(fr.x + k * w, fr.y + ciac, w, fr.height - ciac); T.updateUvs(); s.anchor.set((ax - k * w) / w, (ay - ciac) / (fr.height - ciac));
          s.position.copyFrom(sp.position); s.scale.copyFrom(sp.scale); s.rotation = sp.rotation; s.skew.copyFrom(sp.skew); s.zIndex = sp.zIndex + 0.008; s.alpha = dal ? 0.55 : 1;
        }
        return 0;
      }
      const u = e.t / e.klab.czas, a = gladko(do1(u / W)), b = do1((u - W) / (1 - W)), l = 1 - (1 - b) ** 2, p = e.klab, sk = (c.d > 1 ? 0.56 : 0.7) + (c.d > 1 ? 0.2 : 0.18) * a, s = sk + (1 - sk) * l, dx = sp.x - e.x, dy = sp.y - e.y;
      c.h = Math.abs(sp.height) || 80; const x = p.x + (e.x - p.x) * l, y = p.y - start + 34 * a + (e.y - p.y + start - 34) * l * l - 14 * Math.sin(Math.PI * l); c.px = x; c.py = y;
      sp.position.set(x + dx * s, y + dy * s); sp.scale.x *= s; sp.scale.y *= s; sp.zIndex = Math.max(p.y - 1, y); sp.alpha = do1(u / 0.14);
      if (b < 0.34) { const r = b / 0.34; c.m.visible = true; c.m.position.set(p.x, p.y - srodek); c.m.scale.set((1 + 0.2 * c.d) * (1 + r * r * 5), 1 + r * r * 3); sp.mask = c.m; } else c.m.visible = false;
      return 1;
    },
  };
}
