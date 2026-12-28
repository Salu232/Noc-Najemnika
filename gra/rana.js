// v807: portal Polany „Rana” (pomysł Sala, 28.12). Znak na dłoni pęka, krew płynie w powietrzu do miejsca bramy, powietrze pęka, czarne palce rozrywają je na boki,
// w głębi ściana oczu patrzy na bohatera, a po wyjściu potworów czarna nić zszywa ranę. Klatki z filmów Sala (Flow): narzedzia/rana.py. Czasy w sekundach od otwarcia portalu (p.t).
export const RANA = { krew: 0.95, rozdarcie: 1.65, wysokosc: 250, zszycie: 1.7 };
const TAU = Math.PI * 2, gladko = q => q * q * (3 - 2 * q), do1 = q => Math.max(0, Math.min(1, q)), KW = 190, KH = 422, OTW = 32;
export function zrobRane(P, { aktorzy, ziemia, ile, kleby, klebyZar }) {
  const tex = n => P.BaseTexture.from(new URL(`../grafika/${n}.webp`, import.meta.url).href);
  const siatka = (n, ileK, kol = 8) => { const b = tex(n); return Array.from({ length: ileK }, (_, k) => new P.Texture(b, new P.Rectangle(k % kol * KW, (k / kol | 0) * KH, KW, KH))); };
  const TO = siatka('rana-otwarcie', OTW), TL = siatka('rana-zyje', 32), TS = siatka('rana-zszycie', 40), TZ = siatka('rana-zrenice', 16), TK = new P.Texture(tex('rana-kaluza')), BK = tex('rana-krew'), KK = [0, 1, 2, 3].map(i => new P.Texture(BK, new P.Rectangle(i * 96, 0, 96, 48))), KM = [0, 1, 2, 3].map(i => new P.Texture(BK, new P.Rectangle(i * 96, 48, 96, 48)));
  const S = RANA.wysokosc / KH, los = (a, b) => a + Math.random() * (b - a); let cisza = 0;
  const miejsca = Array.from({ length: ile }, () => {
    const k = new P.Container(); k.visible = false; aktorzy.addChild(k); k.kal = new P.Sprite(TK); k.kal.tint = 0xa89494; k.kal.anchor.set(0.5); k.kal.visible = false; ziemia.addChild(k.kal);
    const spr = (t, ax, ay) => { const s = new P.Sprite(t); s.anchor.set(ax, ay); k.addChild(s); return s; };
    k.dym = spr(kleby[0], 0.5, 0.934); k.dym.tint = 0x2c2220; k.dymZar = spr(klebyZar[0], 0.5, 0.934); k.dymZar.blendMode = P.BLEND_MODES.ADD; k.dymZar.tint = 0xb02418;
    k.r = spr(TO[0], 0.491, 0.955); k.z = spr(TZ[0], 0.491, 0.955); k.kr = new P.Graphics(); k.addChild(k.kr);
    k.struga = new P.Container(); aktorzy.addChild(k.struga); k.krew = Array.from({ length: 74 }, (_, i) => { const mgla = i < 22, s = new P.Sprite(mgla ? KM[i % 4] : KK[0]); s.anchor.set(0.5); k.struga.addChild(s); return { s, mgla }; }); k.krople = []; return k;
  });
  function losujKrew(k) {
    for (const q of k.krew) { const u = Math.random(), a = los(-Math.PI, 0.2), d = los(5, 17); Object.assign(q, { od: q.mgla ? los(0.12, 0.62) : 0.55 * u ** 1.2, wisi: los(0.16, 0.34), lot: los(0.5, 0.72), x: Math.cos(a) * d, y: Math.sin(a) * d * 1.2 - 3, f: los(0, TAU), bok: los(-1, 1) * (q.mgla ? 13 : 20) * Math.random(), wir: los(2, 8), r: q.mgla ? los(0.22, 0.42) : (Math.random() < 0.22 ? los(0.2, 0.27) : los(0.08, 0.17)) }); }
  }
  // v808 (Sal: „ta czerwona nić psuje”): krew z dłoni to osobne krople i mgiełka. Odrywają się od znaku, chwilę wiszą, drżąc, i dopiero wtedy coś wsysa je tam, gdzie pęknie powietrze.
  function krew(k, t, hx, hy, ex, ey, czas) {
    if (t <= 0 || t > RANA.krew + 0.6) { k.struga.visible = false; return; }
    k.struga.visible = true; const dx = ex - hx, dy = ey - hy, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const pkt = (q, s, w) => { const o = Math.sin(Math.PI * Math.min(1, s * 1.02)), z = q.bok * o + Math.sin(s * 7 + q.f) * q.wir * o; return [w[0] + (ex - w[0]) * s + nx * z, w[1] + (ey - w[1]) * s + ny * z + 26 * o]; };
    for (const q of k.krew) {
      const v = t - q.od, zy = v / (q.wisi + q.lot); if (v <= 0 || zy >= 1) { q.s.visible = false; continue; }
      const wz = do1(v / q.wisi), un = 1 - (1 - wz) ** 2, w = [hx + q.x * un + Math.sin(czas * 9 + q.f) * 0.9, hy + q.y * un + Math.cos(czas * 7 + q.f) * 0.9], l = do1((v - q.wisi) / q.lot), s = l * l * (0.35 + 0.65 * l);   // wsysanie: coraz szybciej
      const [x, y] = pkt(q, s, w), [x2, y2] = pkt(q, Math.min(1, s + 0.02), w), ped = do1(l * 1.5); q.s.visible = true; q.s.position.set(x, y); q.s.rotation = l > 0 ? Math.atan2(y2 - y, x2 - x) : q.f;
      const mal = l > 0.86 ? (1 - l) / 0.14 : 1, na = do1(v / 0.12);
      if (q.mgla) { q.s.scale.set(q.r * (0.5 + 1.1 * ped), q.r * (0.9 - 0.35 * ped)); q.s.alpha = 0.62 * na * mal * (0.5 + 0.5 * ped); }
      else { q.s.texture = KK[Math.min(3, Math.floor(ped * 3.99))]; q.s.scale.set(q.r * na * (0.6 + 0.4 * mal)); q.s.alpha = mal; }
    }
  }
  return {
    gotowe: () => TO[0].baseTexture.valid && TZ[0].baseTexture.valid && TL[0].baseTexture.valid && TS[0].baseTexture.valid && TK.baseTexture.valid && BK.valid,
    cisza: () => cisza,   // 0…1: ogień przygasa
    nowa(p) { return !miejsca.some(k => k.p === p); },
    ruszaj(otwarte, dt, czas, b, lu) {
      let c = 0;
      for (const p of otwarte) if (!p.zamyka && !miejsca.some(k => k.p === p)) { const k = miejsca.find(q => !q.p); if (k) { k.p = p; k.kon = 0; k.t = 0; k.faza = p.x % 6.28; k.zw = p.x * 7 % 2 < 1 ? 1 : -1; k.krople.length = 0; k.kier = null; losujKrew(k); } }
      for (const k of miejsca) {
        const p = k.p; k.visible = k.kal.visible = !!p; if (!p) { k.struga.visible = false; continue; }
        const trwa = !p.zamyka && otwarte.includes(p); if (trwa) k.t = p.t; else { k.t += dt; k.kon += dt; }
        const t = k.t, e = do1(k.kon / RANA.zszycie), zn = do1((k.kon - RANA.zszycie) / 0.9); if (zn >= 1) { k.p = null; k.visible = k.kal.visible = k.struga.visible = false; continue; }
        k.position.set(p.x, p.y); k.zIndex = p.y - 3; k.struga.zIndex = Math.max(b.y, p.y) + 30;
        krew(k, t, b.x + 19 * lu, b.y - 41, p.x, p.y - RANA.wysokosc * 0.52, czas);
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
