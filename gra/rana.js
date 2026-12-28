// v807: portal Polany „Rana” (pomysł Sala, 28.12). Znak na dłoni pęka, krew płynie w powietrzu do miejsca bramy, powietrze pęka, czarne palce rozrywają je na boki,
// w głębi ściana oczu patrzy na bohatera, a po wyjściu potworów czarna nić zszywa ranę. Klatki z filmów Sala (Flow): narzedzia/rana.py. Czasy w sekundach od otwarcia portalu (p.t).
export const RANA = { krew: 0.95, rozdarcie: 1.65, wysokosc: 250, zszycie: 1.7 };
const OGN = 26;   // ogniwa strugi krwi
const TAU = Math.PI * 2, gladko = q => q * q * (3 - 2 * q), do1 = q => Math.max(0, Math.min(1, q)), KW = 190, KH = 422, OTW = 32;
export function zrobRane(P, { aktorzy, ziemia, ile, kleby, klebyZar }) {
  const tex = n => P.BaseTexture.from(new URL(`../grafika/${n}.webp`, import.meta.url).href);
  const siatka = (n, ileK, kol = 8) => { const b = tex(n); return Array.from({ length: ileK }, (_, k) => new P.Texture(b, new P.Rectangle(k % kol * KW, (k / kol | 0) * KH, KW, KH))); };
  const TO = siatka('rana-otwarcie', OTW), TL = siatka('rana-zyje', 32), TS = siatka('rana-zszycie', 40), TZ = siatka('rana-zrenice', 16), TK = new P.Texture(tex('rana-kaluza')), BK = tex('rana-krew');
  const S = RANA.wysokosc / KH, los = (a, b) => a + Math.random() * (b - a); let cisza = 0;
  const miejsca = Array.from({ length: ile }, () => {
    const k = new P.Container(); k.visible = false; aktorzy.addChild(k); k.kal = new P.Sprite(TK); k.kal.tint = 0xa89494; k.kal.anchor.set(0.5); k.kal.visible = false; ziemia.addChild(k.kal);
    const spr = (t, ax, ay) => { const s = new P.Sprite(t); s.anchor.set(ax, ay); k.addChild(s); return s; };
    k.dym = spr(kleby[0], 0.5, 0.934); k.dym.tint = 0x2c2220; k.dymZar = spr(klebyZar[0], 0.5, 0.934); k.dymZar.blendMode = P.BLEND_MODES.ADD; k.dymZar.tint = 0xb02418;
    k.r = spr(TO[0], 0.491, 0.955); k.z = spr(TZ[0], 0.491, 0.955); k.kr = new P.Graphics(); k.addChild(k.kr);
    k.struga = siatkaKrwi(); aktorzy.addChild(k.struga); k.krople = []; return k;
  });
  // v809 (Sal: „może zróbmy grafikę pod to”): krew z dłoni to jego film z Flow. Struga zawsze ma tę samą długość i proporcje, niczego nie naciągam: jej ostrze wychodzi ze znaku na dłoni,
  // leci łukiem do miejsca bramy, a za nim odrywają się ostatnie krople. Widać tylko kawałek między dłonią a bramą, resztę wsysa pęknięte powietrze.
  function siatkaKrwi() {
    const v = new Float32Array(OGN * 4), uv = new Float32Array(OGN * 4), ix = []; for (let i = 0; i < OGN - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const m = new P.SimpleMesh(new P.Texture(BK), v, uv, new Uint16Array(ix)); m.autoUpdate = true; m.visible = false; m.uvB = m.geometry.getBuffer('aTextureCoord'); return m;
  }
  function krew(k, t, hx, hy, ex, ey) {
    const m = k.struga, dx = ex - hx, dy = ey - hy, L = Math.hypot(dx, dy) || 1, D = Math.max(190, Math.min(430, L * 0.85)), CZAS = RANA.krew + 0.62, h = (L + D) * (t / CZAS) ** Math.max(1, Math.log(L / (L + D)) / Math.log(RANA.krew / CZAS));
    if (t <= 0 || t >= CZAS || !BK.valid) { m.visible = false; return; }
    m.visible = true; const s0 = Math.max(0, h - D), s1 = Math.min(L, h), nx = -dy / L, ny = dx / L, kl = Math.floor((t * 1.35 + k.faza) * 24) % 72, ku = kl % 8, kv = Math.floor(kl / 8), sz = D * 96 / 504, V = m.verticesBuffer.data, U = m.uvB.data;
    const pkt = s => { const q = s / L, o = Math.sin(Math.PI * q) * Math.min(1, L / 420), z = (k.bok * 16 + 7 * Math.sin(q * 6 + t * 4 + k.faza)) * o; return [hx + dx * q + nx * z, hy + dy * q + ny * z + 26 * o]; };
    for (let i = 0; i < OGN; i++) {
      const s = s0 + (s1 - s0) * i / (OGN - 1), [x, y] = pkt(s), [xa, ya] = pkt(Math.max(0, s - 3)), [xb, yb] = pkt(Math.min(L, s + 3)), dl = Math.hypot(xb - xa, yb - ya) || 1, u = Math.max(0.002, Math.min(0.998, 1 - (h - s) / D));
      const g = sz * 0.5 * Math.min(1, 0.25 + s / 34, 0.12 + (L - s) / 46), px = -(yb - ya) / dl * g, py = (xb - xa) / dl * g, j = i * 4;   // zwęża się przy znaku na dłoni i tam, gdzie ją wsysa
      V[j] = x - px; V[j + 1] = y - py; V[j + 2] = x + px; V[j + 3] = y + py; U[j] = U[j + 2] = (ku + u) / 8; U[j + 1] = (kv + 0.01) / 9; U[j + 3] = (kv + 0.99) / 9;
    }
    m.uvB.update(); m.alpha = do1(t / 0.08);
  }
  return {
    gotowe: () => TO[0].baseTexture.valid && TZ[0].baseTexture.valid && TL[0].baseTexture.valid && TS[0].baseTexture.valid && TK.baseTexture.valid && BK.valid,
    cisza: () => cisza,   // 0…1: ogień przygasa
    nowa(p) { return !miejsca.some(k => k.p === p); },
    ruszaj(otwarte, dt, czas, b, lu) {
      let c = 0;
      for (const p of otwarte) if (!p.zamyka && !miejsca.some(k => k.p === p)) { const k = miejsca.find(q => !q.p); if (k) { k.p = p; k.kon = 0; k.t = 0; k.faza = p.x % 6.28; k.zw = p.x * 7 % 2 < 1 ? 1 : -1; k.krople.length = 0; k.kier = null; k.faza = Math.random() * 3; k.bok = los(-1, 1); } }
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

// v810 (Sal: „potwory wypadają w kłębie śluzu i popiołu i składają sobie kości, zanim wstaną”). Film i obrazek Sala: kłąb śluzu i kości.
// Lot z rany (0,2 s), plaśnięcie, kości drgają i wskakują na miejsce, potwór wyłazi z kłębu, kłąb zapada się i wsiąka. walka.js zna tylko czas (PORTAL.klab), reszta jest tutaj.
export function zrobKlaby(P, { aktorzy }) {
  const los = (a, b) => a + Math.random() * (b - a);
  const B = P.BaseTexture.from('grafika/rana-klab.webp'), T = Array.from({ length: 52 }, (_, i) => new P.Texture(B, new P.Rectangle(i % 8 * 288, Math.floor(i / 8) * 176, 288, 176)));
  const LOT = 0.22, SKLAD = 0.34, wolne = [], zywe = new Map();   // SKLAD: po takiej części czasu potwór zaczyna wychodzić z kłębu
  const nowy = () => { const c = new P.Container(); c.s = new P.Sprite(T[0]); c.s.anchor.set(0.5, 0.74); c.s.tint = 0xb4a89c; c.g = new P.Graphics(); c.addChild(c.s, c.g); aktorzy.addChild(c); c.kr = []; return c; };
  return {
    gotowe: () => B.valid,
    // jaka część potwora tkwi jeszcze w śluzie (0…1); 1 = nie widać go wcale
    wSluzie(e) { if (!e.klab || e.stan !== 'wynurza') return 0; const q = do1((e.t / e.klab.czas - SKLAD) / (0.9 - SKLAD)); return 1 - q * q * (3 - 2 * q); },
    ruszaj(wrogowie, dt) {
      for (const e of wrogowie) if (e.klab && !zywe.has(e) && !e.klab.byl && e.stan === 'wynurza') { e.klab.byl = true; const c = wolne.pop() || nowy(); c.t = 0; c.kon = 0; c.kr.length = 0; c.plas = false; c.zw = Math.random() < 0.5 ? -1 : 1; c.ob = los(-2.6, 2.6); c.x0 = e.klab.x; c.y0 = e.klab.y - RANA.wysokosc * 0.36; c.x1 = e.x; c.y1 = e.y; c.sk = (e.typ.promien > 24 ? 0.78 : e.typ.promien > 15 ? 0.48 : 0.42); c.nr = Math.floor(Math.random() * 4); zywe.set(e, c); }
      for (const [e, c] of zywe) {
        const rosnie = e.stan === 'wynurza'; c.t = rosnie ? e.t : c.t + dt; if (!rosnie) c.kon += dt;
        if (c.kon > 1.5 || (!rosnie && !wrogowie.includes(e) && c.kon > 1.5)) { c.visible = false; zywe.delete(e); wolne.push(c); continue; }
        c.visible = true; const l = do1(c.t / LOT), s = c.s, lad = c.t - LOT, D = c.sk;
        if (l < 1) { c.position.set(c.x0 + (c.x1 - c.x0) * l, c.y0 + (c.y1 - c.y0) * l * l - 26 * Math.sin(Math.PI * l)); c.zIndex = Math.max(c.y1, e.klab.y) + 1; s.texture = T[48 + c.nr]; s.anchor.set(0.5, 0.62); s.rotation = c.ob * (1 - l) * 0.8; const r = D * (0.42 + 0.58 * l); s.scale.set(r * c.zw * 0.94, r * 1.1); s.alpha = do1(l * 6); }
        else {
          c.position.set(c.x1, c.y1 + 5); c.zIndex = c.y1 + 0.6; s.anchor.set(0.5, 0.74); s.rotation = 0;
          if (!c.plas) { c.plas = true; for (let i = 0; i < 16; i++) { const a = los(-Math.PI, 0), v = los(50, 190) * (0.6 + D * 0.7); c.kr.push({ x: los(-20, 20) * D * 2, y: -4, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: los(1, 2.9), k: Math.random() < 0.25 ? 0xb9a57c : 0x2f2a25 }); } }
          const kl = lad < e.klab.czas - 0.5 ? 6 + lad / (e.klab.czas - 0.5) * 25 : 31 + (lad - e.klab.czas + 0.5) * 16, sp = 1 - Math.exp(-lad * 9) * Math.cos(lad * 24) * 0.34, z = gladko(do1(c.kon / 0.8));   // plaśnięcie: spłaszcza się i odbija; potem wsiąka
          s.texture = T[Math.min(47, Math.floor(kl))]; s.scale.set(D * c.zw * (2 - sp) * (1 + 0.10 * z), D * sp * (1 - 0.72 * z)); s.alpha = 1 - do1((c.kon - 0.4) / 0.8);
        }
        const g = c.g; g.clear(); for (let i = c.kr.length - 1; i >= 0; i--) { const q = c.kr[i]; q.vy += 620 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y > 8) { c.kr.splice(i, 1); continue; } g.beginFill(q.k, 0.95); g.drawEllipse(q.x, q.y, q.r, q.r * 0.8); g.endFill(); }
      }
    },
  };
}
