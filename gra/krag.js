// v815: portal Bagna „Krąg Topielców” (pomysł i obrazki Sala, 28.12). Krew z dłoni płynie do miejsca, gdzie ziemia robi się czarną wodą. Z wody wystają ręce, w dwóch pchnięciach wstaje łuk ze zrośniętych ciał,
// a w nim jedno wielkie oko. Źrenica szuka bohatera, potem pęka i rozwiera się w gardło, którym wychodzą potwory. Na koniec łuk zapada się w wodę, a ręce jeszcze chwilę drapią taflę.
// Klatki robi narzedzia/krag.py z dwóch obrazków. Czasy w sekundach od otwarcia portalu (p.t). Ten sam interfejs co zrobRane.
import { zrobKrew, RANA } from './rana.js';
export const KRAG = { wstaje: 1.0, wstaje2: 2.05, peka: 2.2, otwarte: 2.85, zamyka: 0.3, tonie: 1.45, rece: 2.7, koniec: 3.6 };
const S = 0.1895, SX = 755, SY = 1905, x_ = x => (x - SX) * S, y_ = y => (y - SY) * S;   // piksele obrazka → świat; punkt portalu leży przy dolnym brzegu oka
const do1 = q => Math.max(0, Math.min(1, q)), gladko = q => q * q * (3 - 2 * q), los = (a, b) => a + Math.random() * (b - a);
const GLEB = 1420 * S;   // tak głęboko łuk siedzi pod wodą
const WEZ = [[-300, 1860], [60, 1862], [180, 1915], [310, 1948], [430, 1950], [540, 1928], [650, 1903], [760, 1896], [880, 1902], [1000, 1926], [1120, 1948], [1230, 1948], [1320, 1915], [1420, 1880], [1800, 1870]];   // linia wody w poprzek łuku, gdy wstaje i tonie
const linia = x => { let i = 0; while (i < WEZ.length - 2 && x > WEZ[i + 1][0]) i++; const [xa, ya] = WEZ[i], [xb, yb] = WEZ[i + 1]; return ya + (yb - ya) * gladko(do1((x - xa) / (xb - xa))); }, LIN = Array.from({ length: 71 }, (_, i) => { const x = -300 + i * 30; return [x, linia(x)]; });
const RECE = [[252, 1952, 194], [426, 1866, 130], [544, 1914, 264], [655, 1980, 204], [900, 1878, 172], [1047, 1930, 268], [1203, 1974, 208], [1393, 1920, 122], [477, 2034, 48], [977, 2032, 60]];   // środek, linia wody, wysokość
const ZOSTAJA = new Set([7, 8, 9]);   // te ręce są obok łuku, więc widać je cały czas
const PRZED = { pol: 640 * S, wys: 1290 * S, min: 0.24, srodek: 0.4, szybko: 9 };   // v836: połowa szerokości i wysokość łuku, krycie z bohaterem za nim
export const OTWOR_KREGU = [0, 0.13, 0.25, 0.38, 0.5, 0.63, 0.76, 0.88, 1].map(q => { const y = 1034 + q * 840; return [y_(y), Math.sqrt(Math.max(0, 1 - ((y - 1452) / 422) ** 2)) * 186 * S]; });
export function zrobKrag(P, { aktorzy, ziemia, ile }) {
  const tex = n => P.BaseTexture.from(new URL(`../grafika/${n}.webp`, import.meta.url).href), siatka = (n, ileK, kol, w, h) => { const b = tex(n); return Array.from({ length: ileK }, (_, k) => new P.Texture(b, new P.Rectangle(k % kol * w, (k / kol | 0) * h, w, h))); };
  const TL = siatka('krag-luk', 48, 8, 338, 380), TG = siatka('krag-gardlo', 16, 8, 160, 276), TW = siatka('krag-woda', 2, 1, 442, 98), BR = tex('krag-rece'), TZ = new P.Texture(tex('krag-zrenica')), TB = siatka('krag-bryzg', 2, 2, 84, 64), BK = tex('krew-zyla');
  const { siatkaKrwi, krew } = zrobKrew(P, BK, { aktorzy, ziemia }); let cisza = 0; const TINT = 0xc0c2be, SL = S / 0.27;
  const miejsca = Array.from({ length: ile }, () => {
    const k = new P.Container(); k.visible = false; aktorzy.addChild(k); k.w = new P.Container(); k.w.visible = false; ziemia.addChild(k.w);
    k.wody = TW.map(t => { const s = new P.Sprite(t); s.position.set(x_(20), y_(1800)); s.scale.set(S / 0.3003); s.tint = 0xc4ccd0; k.w.addChild(s); return s; }); k.fale = new P.Graphics(); k.w.addChild(k.fale);
    k.luk = new P.Container(); k.l = new P.Sprite(TL[0]); k.l.position.set(x_(120), y_(568)); k.l.scale.set(SL); k.l.tint = TINT;
    k.z = new P.Sprite(TZ); k.z.anchor.set(0.5); k.z.scale.set(SL * 1.11); k.z.tint = TINT; k.g = new P.Sprite(TG[0]); k.g.anchor.set(0.5, 0.571); k.g.tint = TINT; k.luk.addChild(k.l, k.z, k.g); k.addChild(k.luk);
    k.m = new P.Graphics(); k.m.beginFill(0xffffff); k.m.drawPolygon([x_(-300), y_(-200), ...LIN.flatMap(([x, y]) => [x_(x), y_(y)]), x_(1800), y_(-200)]); k.m.endFill(); k.m.visible = false; k.addChild(k.m);
    k.rece = RECE.map(([x, y], i) => { const s = new P.Sprite(new P.Texture(BR, new P.Rectangle(i * 70, 0, 70, 132))); s.anchor.set(0.5, 1); s.position.set(x_(x), y_(y)); s.scale.set(S / 0.2694); s.tint = TINT; s.f = i * 2.4; s.q = 0; k.addChild(s); return s; });
    k.bryzgi = Array.from({ length: 9 }, () => { const q = new P.Sprite(TB[0]); q.anchor.set(0.5, 0.94); q.tint = TINT; q.visible = false; q.t = 9; k.addChild(q); return q; }); k.kr = new P.Graphics(); k.addChild(k.kr); k.krople = []; k.banki = []; k.kola = []; k.struga = siatkaKrwi(); return k;
  });
  // ręka wychodzi spod wody od palców: widać tylko górną część klatki
  const reka = (s, i, q) => { s.visible = q > 0.04; if (!s.visible) return; const h = RECE[i][2] * 0.2694 + 1, T = s.texture, w = Math.max(2, h * Math.min(1, q)); T.frame = new P.Rectangle(i * 70, 132 - h, 70, w); T.updateUvs(); };
  return { arkusze: [TL[0].baseTexture, TG[0].baseTexture, TW[0].baseTexture, BR, TZ.baseTexture, TB[0].baseTexture, BK],   // v863: do wgrania zawczasu
    gotowe: () => TL[0].baseTexture.valid && TG[0].baseTexture.valid && TW[0].baseTexture.valid && BR.valid && TZ.baseTexture.valid && BK.valid,
    cisza: () => cisza,
    nowa(p) { return !miejsca.some(k => k.p === p); },
    ruszaj(otwarte, dt, czas, b, lu, przejscia) {
      let c = 0;
      for (const p of otwarte) if (!p.zamyka && !miejsca.some(k => k.p === p)) { const k = miejsca.find(q => !q.p); if (k) { k.p = p; k.kon = 0; k.t = 0; k.blady = 0; k.faza = Math.random() * 3; k.bok = los(-1, 1); k.zw = p.x * 7 % 2 < 1 ? 1 : -1; k.krople.length = k.banki.length = k.kola.length = 0; k.sx = k.sy = 0; } }
      for (const k of miejsca) {
        const p = k.p; k.visible = k.w.visible = !!p; if (!p) { k.struga.visible = false; continue; }
        const trwa = !p.zamyka && otwarte.includes(p); if (trwa) k.t = p.t; else { k.t += dt; if (k.kon > 0 || !przejscia?.wychodzi(p)) k.kon += dt; }   // łuk nie tonie, dopóki ktoś z niego wychodzi
        const t = k.t, n = k.kon; if (n >= KRAG.koniec) { k.p = null; k.visible = k.w.visible = k.struga.visible = false; continue; }
        k.position.set(p.x, p.y); k.zIndex = p.y - 3; k.scale.x = k.w.scale.x = k.zw; k.w.position.set(p.x, p.y); k.struga.kap.zIndex = b.y + 1;
        krew(k, t, b.x + 19 * lu, b.y - 41, b.y, p.x, p.y);
        c = Math.max(c, do1(t / 0.5) * (1 - do1((t - KRAG.otwarte) / 0.6)));
        // czarna woda rozlewa się tam, gdzie wsiąka krew
        const wo = gladko(do1((t - 0.45) / 0.75)), znw = 1 - do1((n - KRAG.rece - 0.1) / 0.8), wk = wo * (0.7 + 0.3 * gladko(znw)); k.w.scale.set(k.zw * (0.12 + 0.88 * wk), 0.12 + 0.88 * wk); k.wody[0].alpha = do1(wo * 5) * znw;
        // łuk: dwa pchnięcia w górę, na końcu tonie
        const u = do1((t - KRAG.wstaje) / (KRAG.wstaje2 - KRAG.wstaje)), w1 = 0.36 * gladko(do1(u / 0.4)) + 0.64 * (1 - (1 - do1((u - 0.46) / 0.54)) ** 3), to = do1((n - KRAG.zamyka) / (KRAG.tonie - KRAG.zamyka)), d = GLEB * (1 - w1 + to ** 1.7), idzie = (u > 0 && u < 1) || (to > 0 && to < 1);
        const stoi = d < GLEB - 1; k.luk.visible = stoi; k.wody[1].alpha = stoi ? do1((1 - d / GLEB) * 4) * znw : 0;
        if (stoi) {
          k.luk.y = d; k.luk.x = idzie ? Math.sin(czas * 41) * 1.1 : 0; k.luk.rotation = (idzie ? 0.012 * Math.sin(czas * 7) : 0) + 0.075 * to; if (d > 0.5) { k.m.visible = true; k.luk.mask = k.m; } else { k.luk.mask = null; k.m.visible = false; }
          k.l.texture = TL[Math.floor((czas * 12 + k.faza * 40) % 48)];
          // źrenica: rozbiegana, potem wbija się w bohatera, kurczy się i pęka
          const pe = (t - KRAG.peka) / (KRAG.otwarte - KRAG.peka), kl = Math.min(do1(pe), 1 - do1(n / KRAG.zamyka)), pcha = przejscia ? przejscia.pcha(p) : 0, dx = (b.x - p.x) * k.zw, dy = b.y - 40 - (p.y - 95), L = Math.hypot(dx, dy) || 1, szal = 1 - do1((t - KRAG.wstaje2 + 0.15) / 0.12), blisko = pe > -0.12 && n < KRAG.zamyka ? 0 : 1;
          const zx = (szal * Math.sin(czas * 19 + k.faza) + (1 - szal) * dx / L) * 13 * blisko, zy = (szal * Math.sin(czas * 23) + (1 - szal) * dy / L) * 17 * blisko; k.sx += (zx - k.sx) * Math.min(1, dt * 14); k.sy += (zy - k.sy) * Math.min(1, dt * 14);
          k.z.visible = kl <= 0; k.z.position.set(x_(757) + k.sx, y_(1352) + k.sy); k.z.scale.set(SL * 1.3 * (1 - 0.44 * (1 - blisko)));
          k.g.visible = kl > 0; if (kl > 0) { k.g.texture = TG[Math.min(15, Math.floor(kl * 15.99))]; const od = 0.012 * Math.sin(czas * 3.1 + k.faza) + 0.05 * pcha; k.g.scale.set(SL * (1 + od), SL * (1 + od * 0.5)); k.g.position.set(x_(765) + (pcha > 0 ? Math.sin(czas * 33) * 0.8 : 0), y_(1452)); }
        } else { k.luk.mask = null; k.m.visible = false; }
        // v836 (Sal, 30.12: „portal zasłania w niektórych momentach bohatera”): gdy bohater stoi za łukiem, łuk i ręce bledną, żeby było go widać
        const bok = Math.max(0, Math.abs(b.x - p.x) - 16) / PRZED.pol, za = stoi && b.y < p.y - 3 && bok < 1 && b.y > p.y + d - PRZED.wys * Math.sqrt(1 - bok * bok) + 12 ? 1 : 0;
        k.blady = (k.blady || 0) + (za - (k.blady || 0)) * Math.min(1, dt * PRZED.szybko); const kryje = 1 - (1 - PRZED.min) * k.blady; k.luk.alpha = kryje; k.z.alpha = k.g.alpha = 1 - (1 - PRZED.srodek) * k.blady;   // środek (oko i gardło) blednie mocniej niż łuk
        // ręce: wyłażą przed łukiem, łuk wciąga środkowe; na koniec wszystkie drapią taflę
        const zn = gladko(do1((n - KRAG.tonie + 0.35) / 0.35)) * (1 - gladko(do1((n - KRAG.rece + 0.35) / 0.5)));
        for (let i = 0; i < k.rece.length; i++) {
          const s = k.rece[i], op = 0.62 + 0.05 * (i * 7 % 5), wy = gladko(do1((t - op) / 0.38)), q = n > 0 ? Math.max(ZOSTAJA.has(i) ? 1 - do1((n - KRAG.rece + 0.2) / 0.5) : 0, zn) : ZOSTAJA.has(i) ? wy : wy * (1 - do1((t - KRAG.wstaje - 0.25) / 0.3));
          const szyb = n > KRAG.tonie - 0.4 ? 9 : 3.2, r = Math.sin(czas * szyb + s.f), dr = Math.max(0, Math.sin(czas * szyb * 0.5 + s.f * 1.7)) ** 3; s.rotation = r * (i > 7 ? 0.05 : 0.13); s.x = x_(RECE[i][0]) + dr * 5 * (i % 2 ? 1 : -1); reka(s, i, q * (1 - (i > 7 ? 0 : 0.28) * dr)); s.alpha = znw * kryje;
        }
        // bryzgi (z arkusza Sala): korony wody przy każdym pchnięciu i gdy łuk tonie
        const pchniecie = (u > 0 && u < 0.3) || (u > 0.44 && u < 0.74) ? 24 : to > 0.35 && to < 1 ? 20 : 0;
        for (const q of k.bryzgi) {
          if (q.t >= q.z || q.t === 9) { q.visible = false; if (pchniecie && Math.random() < dt * pchniecie / 4) { const x = los(150, 1340); q.t = 0; q.z = los(0.34, 0.55); q.texture = TB[Math.random() < 0.5 ? 0 : 1]; q.wx = los(0.42, 0.75) * (Math.random() < 0.5 ? -1 : 1); q.wy = los(0.5, 1.0); q.position.set(x_(x), y_(linia(x)) + los(0, 4)); q.rotation = (x - 745) / 700 * 0.35; } else { q.t = 9; continue; } }
          q.t += dt; const e = do1(q.t / q.z), w = Math.sin(Math.PI * Math.min(1, e * 1.04) ** 0.75); q.visible = true; q.scale.set(q.wx * (0.75 + 0.45 * e), Math.max(0.02, q.wy * w)); q.alpha = Math.min(1, w * 2.5);
        }
        // woda: spływa z łuku, bąble, kręgi
        const g = k.kr, f = k.fale; g.clear(); f.clear();
        if (stoi && d > 1) for (let i = 0; i < 26; i++) { const x = 150 + i * 47, sz = 1 - Math.abs(x - 745) / 700, h = d / GLEB; if (sz < h * 0.75) continue; const f1 = Math.sin(czas * 11 + i * 2.3), y = y_(linia(x)) + f1 * 1.1, w = 5 + 3 * Math.sin(i * 1.7 + czas * 5); g.lineStyle(1.1 + 0.5 * f1, i % 3 ? 0x1a1d1d : 0x6c736e, i % 3 ? 0.9 : 0.6); g.moveTo(x_(x) - w, y); g.quadraticCurveTo(x_(x), y - 2.4 - f1, x_(x) + w, y + 0.6); } g.lineStyle(0);   // woda burzy się przy samym łuku
        if (idzie && Math.random() < dt * 130) { const x = los(150, 1330), gora = 1905 - Math.sqrt(Math.max(0, 1 - ((x - 745) / 640) ** 2)) * 1290; k.krople.push({ x: x_(x), y: Math.min(-4, y_(gora) + d + los(0, 60)), v: 30, r: los(0.7, 1.7), z: y_(los(1880, 1970)) }); }
        else if (stoi && Math.random() < dt * 9) { const l = Math.random() < 0.5; k.krople.push({ x: x_(l ? los(170, 440) : los(1060, 1330)), y: los(-150, -40), v: 0, r: los(0.6, 1.2), z: y_(los(1890, 1960)) }); }
        for (let i = k.krople.length - 1; i >= 0; i--) { const q = k.krople[i]; q.v += 560 * dt; q.y += q.v * dt; if (q.y > q.z) { if (k.kola.length < 14) k.kola.push({ x: q.x, y: q.z, t: 0, r: los(4, 9) }); k.krople.splice(i, 1); continue; } g.beginFill(0x7d8278, 0.55); g.drawEllipse(q.x, q.y, q.r * 0.6, q.r * (1.4 + q.v / 110)); g.endFill(); }
        const wrze = wo > 0.5 && znw > 0.6 ? (idzie || (t > 0.6 && t < KRAG.wstaje) ? 26 : n > KRAG.tonie && n < KRAG.rece ? 14 : 1.6) : 0; if (Math.random() < dt * wrze) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()); k.banki.push({ x: Math.cos(a) * r * 108, y: 17 + Math.sin(a) * r * 17, t: 0, r: los(1.5, idzie || n > 0 ? 6 : 3.5), z: los(0.35, 0.8) }); }
        for (let i = k.banki.length - 1; i >= 0; i--) { const q = k.banki[i]; q.t += dt; if (q.t > q.z) { k.kola.push({ x: q.x, y: q.y, t: 0, r: q.r * 2.6 }); k.banki.splice(i, 1); continue; } const r = q.r * gladko(q.t / q.z); f.lineStyle(0.8, 0x4a4e4c, 0.8); f.beginFill(0x0b0c0d, 0.95); f.drawEllipse(q.x, q.y - r * 0.45, r, r * 0.86); f.endFill(); f.lineStyle(0); f.beginFill(0xaab0aa, 0.5); f.drawEllipse(q.x - r * 0.32, q.y - r * 0.85, r * 0.2, r * 0.13); f.endFill(); }
        for (let i = k.kola.length - 1; i >= 0; i--) { const q = k.kola[i]; q.t += dt; const e = q.t / 0.8; if (e >= 1) { k.kola.splice(i, 1); continue; } f.lineStyle(1, 0x767c78, 0.42 * (1 - e) * znw); f.drawEllipse(q.x, q.y, q.r * (0.4 + e), q.r * (0.4 + e) * 0.4); }
      }
      cisza += (c - cisza) * Math.min(1, dt * 5);
    },
    swieca: () => miejsca.filter(k => k.p).map(k => k.p),   // światło gaśnie razem z łukiem, a nie z chwilą zamknięcia portalu
    moc(p) { const k = miejsca.find(q => q.p === p); return k ? do1((k.t - KRAG.wstaje) / 0.9) * (1 - do1(k.kon / 1.2)) : 0; },
    wstrzas: KRAG.wstaje2 - 0.35,   // chwila, w której ekran lekko drży
  };
}
