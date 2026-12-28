// v807: portal Polany „Rana” (pomysł Sala, 28.12). Znak na dłoni pęka, krew płynie w powietrzu do miejsca bramy, powietrze pęka, czarne palce rozrywają je na boki,
// w głębi ściana oczu patrzy na bohatera, a po wyjściu potworów czarna nić zszywa ranę. Klatki z filmów Sala (Flow): narzedzia/rana.py. Czasy w sekundach od otwarcia portalu (p.t).
export const RANA = { krew: 0.95, rozdarcie: 1.65, wysokosc: 250, zszycie: 1.7 };
const TAU = Math.PI * 2, gladko = q => q * q * (3 - 2 * q), do1 = q => Math.max(0, Math.min(1, q)), KW = 190, KH = 422, OTW = 32;
export function zrobRane(P, { aktorzy, ziemia, ile, kleby, klebyZar }) {
  const tex = n => P.BaseTexture.from(new URL(`../grafika/${n}.webp`, import.meta.url).href);
  const siatka = (n, ileK, kol = 8) => { const b = tex(n); return Array.from({ length: ileK }, (_, k) => new P.Texture(b, new P.Rectangle(k % kol * KW, (k / kol | 0) * KH, KW, KH))); };
  const TO = siatka('rana-otwarcie', OTW), TL = siatka('rana-zyje', 32), TS = siatka('rana-zszycie', 40), TZ = siatka('rana-zrenice', 16), TK = new P.Texture(tex('rana-kaluza'));
  const S = RANA.wysokosc / KH, los = (a, b) => a + Math.random() * (b - a); let cisza = 0;
  const miejsca = Array.from({ length: ile }, () => {
    const k = new P.Container(); k.visible = false; aktorzy.addChild(k); k.kal = new P.Sprite(TK); k.kal.tint = 0xa89494; k.kal.anchor.set(0.5); k.kal.visible = false; ziemia.addChild(k.kal);
    const spr = (t, ax, ay) => { const s = new P.Sprite(t); s.anchor.set(ax, ay); k.addChild(s); return s; };
    k.dym = spr(kleby[0], 0.5, 0.934); k.dym.tint = 0x2c2220; k.dymZar = spr(klebyZar[0], 0.5, 0.934); k.dymZar.blendMode = P.BLEND_MODES.ADD; k.dymZar.tint = 0xb02418;
    k.r = spr(TO[0], 0.491, 0.955); k.z = spr(TZ[0], 0.491, 0.955); k.kr = new P.Graphics(); k.addChild(k.kr);
    k.struga = new P.Graphics(); aktorzy.addChild(k.struga); k.krople = []; return k;
  });
  // Struga krwi: wstążka od dłoni do pęknięcia. Czoło biegnie szybciej niż ogon, więc krew naprawdę „odpływa” z dłoni.
  function struga(k, t, hx, hy, ex, ey, czas) {
    const g = k.struga, cz = gladko(do1(t / RANA.krew)), og = gladko(do1((t - 0.6) / 0.85)); g.clear(); if (t <= 0 || og >= 1) { g.visible = false; return; }
    g.visible = true; const dx = ex - hx, dy = ey - hy, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, f = k.faza;
    const pkt = s => { const o = Math.sin(Math.PI * s), w = (Math.sin(s * 9 - czas * 5 + f) * 9 + Math.sin(s * 21 - czas * 8 + f * 2) * 3.5) * o; return [hx + dx * s + nx * w, hy + dy * s + ny * w + 34 * o]; };
    const N = 40, ds = (cz - og) / N; if (ds <= 0) return;
    for (const [kol, gr, prz, al] of [[0x1c0304, 1.55, 0, 0.85], [0x5e0b0d, 1, 0, 1], [0xb4362e, 0.28, -0.9, 0.65]]) {
      let [x0, y0] = pkt(og); g.moveTo(x0, y0 + prz);
      for (let i = 1; i <= N; i++) { const s = og + ds * i, u = i / N, sz = (1 + 3.4 * Math.sin(Math.PI * Math.min(1, u * 0.96)) ** 0.7 + 1.2 * Math.sin(s * 34 - czas * 11 + f)) * gr; const [x, y] = pkt(s); g.lineStyle({ width: Math.max(0.7, sz), color: kol, alpha: al, cap: 'round', join: 'round' }); g.moveTo(x0, y0 + prz); g.lineTo(x, y + prz); x0 = x; y0 = y; }
    }
    g.lineStyle(0);
    for (let i = 0; i < 9; i++) { const s = og + (cz - og) * ((i * 0.137 + czas * 0.9 + f) % 1), [x, y] = pkt(s), od = Math.sin(i * 5.1 + czas * 4) * 11, r = 1 + (i % 3) * 0.6; g.beginFill(0x6a0c0e, 0.95); g.drawCircle(x + nx * od, y + ny * od, r); g.endFill(); }   // oderwane krople lecą obok
    const [cx, cy] = pkt(cz); if (cz < 1) { g.beginFill(0x8c1414, 1); g.drawEllipse(cx, cy, 4.2, 3.2); g.endFill(); g.beginFill(0xe87060, 0.8); g.drawCircle(cx - 1, cy - 1.2, 1); g.endFill(); }
  }
  return {
    gotowe: () => TO[0].baseTexture.valid && TZ[0].baseTexture.valid && TL[0].baseTexture.valid && TS[0].baseTexture.valid && TK.baseTexture.valid,
    cisza: () => cisza,   // 0…1: ogień przygasa
    nowa(p) { return !miejsca.some(k => k.p === p); },
    ruszaj(otwarte, dt, czas, b, lu) {
      let c = 0;
      for (const p of otwarte) if (!p.zamyka && !miejsca.some(k => k.p === p)) { const k = miejsca.find(q => !q.p); if (k) { k.p = p; k.kon = 0; k.t = 0; k.faza = p.x % 6.28; k.zw = p.x * 7 % 2 < 1 ? 1 : -1; k.krople.length = 0; k.kier = null; } }
      for (const k of miejsca) {
        const p = k.p; k.visible = k.kal.visible = !!p; if (!p) { k.struga.visible = false; continue; }
        const trwa = !p.zamyka && otwarte.includes(p); if (trwa) k.t = p.t; else { k.t += dt; k.kon += dt; }
        const t = k.t, e = do1(k.kon / RANA.zszycie), zn = do1((k.kon - RANA.zszycie) / 0.9); if (zn >= 1) { k.p = null; k.visible = k.kal.visible = k.struga.visible = false; continue; }
        k.position.set(p.x, p.y); k.zIndex = p.y - 3; k.struga.zIndex = Math.max(b.y, p.y) + 30;
        struga(k, t, b.x + 19 * lu, b.y - 41, p.x, p.y - RANA.wysokosc * 0.52, czas);
        c = Math.max(c, do1(t / 0.5) * (1 - do1((t - RANA.krew - RANA.rozdarcie) / 0.6)));
        const u = t - RANA.krew, otw = do1(u / RANA.rozdarcie), pek = gladko(do1((u + 0.12) / 0.3)); k.r.visible = u > -0.12;
        // otwarcie: rysa, trzy szarpnięcia palców; potem pętla „żyje”; na koniec nić zszywa ranę
        const szarp = otw < 1 ? otw + 0.022 * Math.sin(otw * 19) : 1, kl = Math.floor(do1(szarp) * (OTW - 1));
        const oddech = Math.sin(czas * 2.6 + k.faza), drga = otw < 1 && u > 0 ? Math.sin(czas * 46) * 1.1 : 0;
        k.r.texture = k.kon > 0 ? TS[Math.floor(e * 39)] : otw >= 1 ? TL[Math.floor((u - RANA.rozdarcie) * 12) % 32] : TO[kl]; k.r.scale.set(S * k.zw * (1 + 0.018 * oddech * otw), S * pek * (1 + 0.007 * oddech)); k.r.x = drga; k.r.skew.x = 0.014 * Math.sin(czas * 1.3 + k.faza); k.r.y = 2 - (1 - pek) * RANA.wysokosc * 0.45; k.r.alpha = 1 - zn; k.r.tint = 0xe2d8d8;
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
