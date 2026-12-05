// Rozdział 4, część 1: rysowanie Krypty pod kopcem (dane w krypta.js, logika w walka.js: krypta()).
// Podłoga Atiego tylko w salach i korytarzach, dookoła mur z kamiennych bloków (liczony raz z kształtu przejść) i czerń.
// Świece, ołtarz i knoty Woskowych świecą (stemple w ciemności). Urny i znaki są zastępcze, dopóki Patryk nie przyśle grafik.
import { KR_SZER, KR_WYS, URNY, SALE, KORYTARZE, wKrypcie, REKWIZYTY_KRYPTY, SWIECE, SARKOFAGI, ZNAKI, URNA_R, SKRZYNIA_KAPLICY, LEZACY_WOSKOWY, KRATA, KR_SCHODY_DOL } from './krypta.js';
import { KRYPTA_STAN } from './swiat.js';
import { ARKUSZ_KOPCA } from './rekwizyty-kopca.js';

const los = (() => { let z = 7; return () => { z = (z * 16807) % 2147483647; return z / 2147483647; }; })();

export function przygotujKrypte(P, { swiat, ziemia, aktorzy, nad, stempel, obrazy, filmW, T }) {
  const arkusz = obrazy.rekwizyty ? P.BaseTexture.from(obrazy.rekwizyty) : null;
  const tex = (n) => { n = n.replace(/^kopiec-/, ''); const a = arkusz && ARKUSZ_KOPCA[n]; return a ? new P.Texture(arkusz, new P.Rectangle(a[0], a[1], a[2], a[3])) : P.Texture.EMPTY; };
  const rys = (n, x, y, szer, o = {}) => {
    const sp = new P.Sprite(tex(n)); sp.anchor.set(0.5, o.ay ?? 1); const s = szer / (sp.texture.width || 1);
    sp.scale.set(s * (o.lustro ? -1 : 1), s); sp.position.set(x, y); sp.zIndex = o.z ?? y; sp.tint = o.tint ?? 0xffffff; aktorzy.addChild(sp); return sp;
  };

  // czarne tło pod całą mapą i podłoga tylko tam, gdzie da się chodzić
  const tlo = new P.Graphics(); tlo.beginFill(0x030304).drawRect(-2000, -2000, 9000, 9000).endFill(); swiat.addChildAt(tlo, 0);
  const maska = new P.Graphics(); maska.beginFill(0xffffff);
  for (const s of SALE) maska.drawRect(s.x0, s.y0, s.x1 - s.x0, s.y1 - s.y0);
  maska.endFill();
  for (const k of KORYTARZE) {
    maska.lineStyle({ width: k.w, color: 0xffffff, cap: P.LINE_CAP ? P.LINE_CAP.BUTT : 'butt', join: P.LINE_JOIN ? P.LINE_JOIN.MITER : 'miter' });
    maska.moveTo(k.pkt[0].x, k.pkt[0].y); for (const q of k.pkt.slice(1)) maska.lineTo(q.x, q.y);
  }
  swiat.addChild(maska); ziemia.mask = maska; ziemia.tileScale.set(0.85); ziemia.tint = 0xb8b4ae;

  // Mury (Patryk, 5 XII: „proste, frontalne segmenty ścian zamiast ukośnych”). Jeden obraz liczony raz z kształtu przejść
  // (sale i korytarze tylko w poziomie i pionie):
  //  - górna ściana sali i korytarza: prosty mur na wprost z lekkim widokiem z góry, jaśniejsza krawędź wierzchu odcina go od czerni,
  //  - boczne ściany: wąskie, proste pasy wierzchu muru w dół ekranu,
  //  - dolna krawędź: tylko niski, cienki murek, nie zasłania podłogi ani bohatera,
  //  - posadzka przy murze lekko ciemnieje (u stóp górnej ściany mocniej), więc droga czyta się od razu.
  {
    const SK = 0.5, W = Math.ceil(KR_SZER * SK), H = Math.ceil(KR_WYS * SK);
    const FH = 60, CAP = 12, BOK = 11, LIP = 5, AO = 16;   // w pikselach obrazu (×2 = jednostki świata): lico 120, wierzch 24, bok 22, murek 10
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
    g.scale(SK, SK); g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineCap = 'butt'; g.lineJoin = 'miter';
    for (const s of SALE) g.fillRect(s.x0, s.y0, s.x1 - s.x0, s.y1 - s.y0);
    for (const k of KORYTARZE) { g.lineWidth = k.w; g.beginPath(); g.moveTo(k.pkt[0].x, k.pkt[0].y); for (const q of k.pkt.slice(1)) g.lineTo(q.x, q.y); g.stroke(); }
    const src = g.getImageData(0, 0, W, H).data, N = W * H, m = new Uint8Array(N);
    for (let i = 0; i < N; i++) m[i] = src[i * 4 + 3] > 127 ? 1 : 0;
    // dd: pikseli w dół do posadzki (lico nad posadzką), du: w górę do posadzki (murek pod nią), dh: w poziomie (boczne ściany),
    // di: w posadzce odległość do muru (cień przy ścianie), dn: w posadzce odległość w dół... w górę do muru nad nią (cień u stóp lica)
    const dd = new Uint16Array(N), du = new Uint16Array(N), dh = new Uint16Array(N), di = new Uint16Array(N), dn = new Uint16Array(N);
    const MAX = 60000;
    for (let x = 0; x < W; x++) {
      let a = MAX; for (let y = H - 1; y >= 0; y--) { const i = y * W + x; a = m[i] ? 0 : Math.min(MAX, a + 1); dd[i] = a; }
      let b = MAX, c = MAX; for (let y = 0; y < H; y++) { const i = y * W + x; b = m[i] ? 0 : Math.min(MAX, b + 1); du[i] = b; c = m[i] ? Math.min(MAX, c + 1) : 0; dn[i] = c; }
    }
    for (let y = 0; y < H; y++) {
      const r0 = y * W; let a = MAX, c = MAX;
      for (let x = 0; x < W; x++) { const i = r0 + x; a = m[i] ? 0 : Math.min(MAX, a + 1); dh[i] = a; c = m[i] ? Math.min(MAX, c + 1) : 0; di[i] = c; }
      a = MAX; c = MAX;
      for (let x = W - 1; x >= 0; x--) { const i = r0 + x; a = m[i] ? 0 : Math.min(MAX, a + 1); if (a < dh[i]) dh[i] = a; c = m[i] ? Math.min(MAX, c + 1) : 0; if (c < di[i]) di[i] = c; }
    }
    const out = g.createImageData(W, H), o = out.data, hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const kamien = (x, y, c0) => (c0 + 9 * hash(x >> 3, y >> 3)) * (0.93 + 0.07 * hash(x, y));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; let c = 0, a = 0, chl = 1.05;
      if (m[i]) {                                                     // posadzka: tylko przyciemnienie przy murze
        const pion = Math.min(dn[i], AO * 2), bok = Math.min(di[i], du[i] < MAX ? MAX : MAX);
        const sGora = dn[i] <= AO * 2 ? 0.55 * (1 - dn[i] / (AO * 2)) ** 1.6 : 0, sBok = di[i] <= AO ? 0.35 * (1 - di[i] / AO) ** 2 : 0;
        a = Math.round(255 * Math.max(sGora, sBok)); void pion; void bok;
        o[i * 4 + 3] = a; continue;
      }
      const v = dd[i];
      if (v <= FH && dh[i] > 0) {                                      // lico górnej ściany: bloki kamienia, równe rzędy
        const row = Math.floor((v - 1) / 9), off = (row % 2) * 16, col = Math.floor((x + off) / 32), fy = (v - 1) % 9, fx = (x + off) % 32;
        const spoina = fy === 8 || fx === 0, jas = 0.75 + 0.25 * hash(col, row);
        c = spoina ? 24 : (66 + 24 * jas) * (0.93 + 0.07 * hash(x, y));
        if (!spoina && fy === 7) c += 10;                               // dolna krawędź bloku jaśniejsza (światło z dołu, od posadzki)
        if (!spoina && hash(col * 7, row * 3) < 0.1 && hash(x >> 2, y >> 2) < 0.3) c *= 0.72;   // wykruszenia
        c *= 0.6 + 0.4 * (1 - v / FH);                                  // im wyżej, tym ciemniej
        if (v <= 3) c *= 0.55 + 0.15 * v;                               // styk z posadzką
        a = 255;
      } else if (v > FH && v <= FH + CAP) {                            // wierzch górnej ściany: jasna krawędź od frontu, dalej ciemniej
        const q = v - FH; c = kamien(x, y, 44) + (q <= 2 ? 46 - q * 12 : 0) - q * 0.8; a = 255;
      } else if (dh[i] <= BOK) {                                        // boczna ściana: wąski pas wierzchu muru prosto w dół
        c = kamien(x, y, 40) + (dh[i] <= 2 ? 34 - dh[i] * 10 : 0) - dh[i] * 0.8; a = 255;
      } else if (du[i] <= LIP) {                                        // dolna krawędź: niski, cienki murek
        c = kamien(x, y, 46) + (du[i] <= 1 ? 30 : 0); a = 255;
      } else if (v <= FH + CAP + 6 || dh[i] <= BOK + 6 || du[i] <= LIP + 6) {   // miękkie przejście w czerń
        c = 12; a = 150; chl = 1.1;
      }
      o[i * 4] = c * 0.97; o[i * 4 + 1] = c * 0.96; o[i * 4 + 2] = c * chl; o[i * 4 + 3] = a;
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.putImageData(out, 0, 0);
    const mury = new P.Sprite(P.Texture.from(cv)); mury.scale.set(1 / SK); swiat.addChildAt(mury, swiat.getChildIndex(ziemia) + 1);
  }

  // rekwizyty z krypta.js
  const sarkofagi = [], swiecace = [];
  let grobowiec = null;
  for (const r of REKWIZYTY_KRYPTY) {
    const sp = rys(r.rys, r.x, r.y, r.szer, { lustro: r.lustro, z: r.schody ? r.y - 260 : r.y });
    if (r.sarkofag != null) sarkofagi[r.sarkofag] = { sp, r };
    if (r.swieci) swiecace.push({ x: r.x, y: r.y - 60, kolor: r.swieci, s: stempel() });
    if (r.grobowiec) grobowiec = sp;
  }
  const texCaly = tex('sarkofag-caly'), texRozbity = tex('sarkofag-rozbity');
  for (const s of sarkofagi) if (s) s.sp.texture = texCaly;   // na początku wszystkie całe; pęknięte zmieniają się przy zasadzce
  // krata w wylocie sali zagadki
  const krata = rys('krata', KRATA.x, KRATA.y + 30, 190, { tint: 0xa0a0a8 });
  // skrzynia w kaplicy i „martwy” Woskowy
  const skrzyniaZ = obrazy['skrzynia-zamknieta'], skrzyniaO = obrazy['skrzynia-otwarta'];
  const skrzynia = new P.Sprite(skrzyniaZ ? P.Texture.from(skrzyniaZ) : P.Texture.EMPTY); skrzynia.anchor.set(0.5, 0.85);
  skrzynia.scale.set(95 / (skrzynia.texture.width || 95)); skrzynia.position.set(SKRZYNIA_KAPLICY.x, SKRZYNIA_KAPLICY.y); skrzynia.zIndex = SKRZYNIA_KAPLICY.y; aktorzy.addChild(skrzynia);
  const lezy = new P.Sprite(); lezy.visible = false; aktorzy.addChild(lezy);
  const fw = filmW.woskowy;
  if (fw) { const k = fw.k[fw.anim.trup[0]]; lezy.texture = k.t; lezy.anchor.set(k.ax, k.ay); lezy.scale.set(-fw.skala, fw.skala); lezy.position.set(LEZACY_WOSKOWY.x, LEZACY_WOSKOWY.y); lezy.zIndex = LEZACY_WOSKOWY.y; lezy.tint = 0xb0b0b0; lezy.visible = true; }

  // znaki w posadzce i urny (zastępcze, rysowane kodem)
  const znakiG = new P.Graphics(); swiat.addChildAt(znakiG, swiat.getChildIndex(ziemia) + 2);
  const symbol = (g, sym, x, y, r, kolor, a) => {
    g.lineStyle(Math.max(2, r * 0.14), kolor, a);
    if (sym === 'ksiezyc') { g.moveTo(x + Math.cos(Math.PI * 0.35) * r, y + Math.sin(Math.PI * 0.35) * r); g.arc(x, y, r, Math.PI * 0.35, Math.PI * 1.65); g.arc(x + r * 0.45, y, r * 0.75, Math.PI * 1.55, Math.PI * 0.45, true); }
    else if (sym === 'gwiazda') { for (let i = 0; i <= 5; i++) { const k = -Math.PI / 2 + i * Math.PI * 0.8; const px = x + Math.cos(k) * r, py = y + Math.sin(k) * r; if (i) g.lineTo(px, py); else g.moveTo(px, py); } }
    else { g.moveTo(x - r * 0.8, y + r * 0.8); g.lineTo(x - r * 0.8, y - r * 0.1); g.lineTo(x, y - r * 0.9); g.lineTo(x + r * 0.8, y - r * 0.1); g.lineTo(x + r * 0.8, y + r * 0.8); g.lineTo(x - r * 0.8, y + r * 0.8); }
  };
  const urny = URNY.map(() => { const c = new P.Container(); const g = new P.Graphics(); c.addChild(g); aktorzy.addChild(c); return { c, g }; });
  const rysujUrne = (g, sym, jasna) => {
    g.clear();
    g.beginFill(0x000000, 0.35).drawEllipse(0, 0, URNA_R * 1.1, URNA_R * 0.45).endFill();
    g.beginFill(0x5a4a3c).lineStyle(2, 0x2a2018, 1);
    g.moveTo(-URNA_R * 0.55, 0); g.bezierCurveTo(-URNA_R * 1.25, -URNA_R * 0.9, -URNA_R * 0.9, -URNA_R * 2.1, -URNA_R * 0.4, -URNA_R * 2.3);
    g.lineTo(-URNA_R * 0.5, -URNA_R * 2.75); g.lineTo(URNA_R * 0.5, -URNA_R * 2.75); g.lineTo(URNA_R * 0.4, -URNA_R * 2.3);
    g.bezierCurveTo(URNA_R * 0.9, -URNA_R * 2.1, URNA_R * 1.25, -URNA_R * 0.9, URNA_R * 0.55, 0); g.closePath(); g.endFill();
    g.lineStyle(0); g.beginFill(0x7a6650, 0.5).drawEllipse(-URNA_R * 0.35, -URNA_R * 1.3, URNA_R * 0.22, URNA_R * 0.6).endFill();
    symbol(g, sym, 0, -URNA_R * 1.25, URNA_R * 0.42, jasna ? 0xffd27a : 0xd8cbb0, jasna ? 1 : 0.85);
  };
  // świece: kikut wosku i płomień z gifa (plomyk), światło w ciemności
  const swiece = SWIECE.map((q, i) => {
    const g = new P.Graphics(); g.beginFill(0xe8dcc0).drawRoundedRect(-4, -18, 8, 18, 2).endFill(); g.beginFill(0xd8ccb0).drawEllipse(0, 0, 9, 4).endFill();
    g.position.set(q.x, q.y); g.zIndex = q.y; aktorzy.addChild(g); return { x: q.x, y: q.y, s: stempel(), faza: i * 1.7 };
  });
  const woskoweSwiatla = Array.from({ length: 8 }, () => stempel());
  // ostrzeżenia i wybuchy wosku, pył z sarkofagów
  const efektyG = new P.Graphics(); nad.addChild(efektyG);
  const efekty = [];
  let krataUp = 0;

  return {
    klatka(gra, dt, czas, zdarzenia) {
      const K = gra.krypta || {};
      for (const z of zdarzenia) {
        if (z.typ === 'woskZaraz') efekty.push({ x: z.x, y: z.y, r: z.r, t: 0, czas: z.za, rodzaj: 'krag' });
        if (z.typ === 'woskWybuch') efekty.push({ x: z.x, y: z.y, r: z.r, t: 0, czas: 0.45, rodzaj: 'wybuch' });
        if (z.typ === 'sarkofag') efekty.push({ x: z.x, y: z.y, r: 90, t: 0, czas: 0.8, rodzaj: 'pyl' });
        if (z.typ === 'zagadka') efekty.push({ x: z.x, y: z.y, r: 160, t: 0, czas: 1.2, rodzaj: 'blysk' });
      }
      for (const s of sarkofagi) if (s && K.pekniete && K.pekniete[s.r.sarkofag]) s.sp.texture = texRozbity;
      skrzynia.texture = K.skrzynia && skrzyniaO ? P.Texture.from(skrzyniaO) : skrzyniaZ ? P.Texture.from(skrzyniaZ) : P.Texture.EMPTY;
      lezy.visible = !!fw && !(K.wosk && K.wosk.za <= 0);
      krataUp = K.zagadka ? Math.min(1, krataUp + dt * 0.6) : 0;
      krata.position.y = KRATA.y + 30 - krataUp * 150; krata.alpha = 1 - krataUp * 0.85; krata.zIndex = KRATA.y;
      if (grobowiec) grobowiec.tint = K.zagadka ? 0xffffff : 0xc8c8c8;
      // znaki w posadzce
      znakiG.clear();
      for (const z of ZNAKI) {
        const u = KRYPTA_STAN.urny.find(u => Math.hypot(u.x - z.x, u.y - z.y) < 30), dobra = u && u.sym === z.sym, jasny = K.zagadka || dobra;
        znakiG.lineStyle(3, jasny ? 0xffc860 : 0x8a7c66, jasny ? 0.9 : 0.55); znakiG.drawEllipse(z.x, z.y, 46, 26);
        znakiG.lineStyle(1.5, jasny ? 0xffc860 : 0x6e6454, 0.5); znakiG.drawEllipse(z.x, z.y, 56, 32);
        symbol(znakiG, z.sym, z.x, z.y, 15, jasny ? 0xffd890 : 0x9a8c74, jasny ? 0.95 : 0.6);
      }
      KRYPTA_STAN.urny.forEach((u, i) => { const o = urny[i]; o.c.position.set(u.x, u.y); o.c.zIndex = u.y; rysujUrne(o.g, u.sym, u.naZnaku || K.zagadka); });
      // efekty
      efektyG.clear();
      for (let i = efekty.length - 1; i >= 0; i--) {
        const e = efekty[i]; e.t += dt; const q = e.t / e.czas; if (q >= 1) { efekty.splice(i, 1); continue; }
        if (e.rodzaj === 'krag') { efektyG.lineStyle(4, 0x9cd0ff, 0.4 + 0.5 * q); efektyG.drawEllipse(e.x, e.y, e.r, e.r * 0.62); efektyG.beginFill(0x8cc8ff, 0.12 + 0.2 * q).drawEllipse(e.x, e.y, e.r * q, e.r * q * 0.62).endFill(); }
        if (e.rodzaj === 'wybuch') { efektyG.beginFill(0xe8f0ff, 0.7 * (1 - q)).drawEllipse(e.x, e.y - 20, e.r * (0.6 + q), e.r * (0.6 + q) * 0.62).endFill(); }
        if (e.rodzaj === 'pyl') { efektyG.beginFill(0x9a9488, 0.16 * (1 - q)).drawEllipse(e.x, e.y - 30 - 40 * q, e.r * (0.5 + q), e.r * (0.3 + 0.5 * q)).endFill(); }
        if (e.rodzaj === 'blysk') { efektyG.beginFill(0xffd890, 0.45 * (1 - q)).drawEllipse(e.x, e.y, e.r * (0.4 + q), e.r * (0.4 + q) * 0.62).endFill(); }
      }
      void T;
    },
    swiatla(gra, czas, stawStempel, plomyk) {
      swiece.forEach((s, i) => { const m = 0.9 + 0.08 * Math.sin(czas * 7 + s.faza) + 0.05 * Math.sin(czas * 13.3 + s.faza); stawStempel(s.s, s.x, s.y - 20, 170 * m, 0.8); if (plomyk) plomyk(s.x, s.y - 18, 13, i, 0.9); });
      for (const s of swiecace) stawStempel(s.s, s.x, s.y, 210 * (0.94 + 0.06 * Math.sin(czas * 5)), 0.75);
      let i = 0;
      for (const e of gra.wrogowie) if (e.typ.swieci && e.stan !== 'martwy' && i < woskoweSwiatla.length) stawStempel(woskoweSwiatla[i++], e.x, e.y - 70, 150 * (0.9 + 0.1 * Math.sin(czas * 9 + i)), 0.7);
      for (const x of gra.wybuchy || []) if (i < woskoweSwiatla.length) stawStempel(woskoweSwiatla[i++], x.x, x.y - 30, 170, 0.9);   // knoty świecą przed wybuchem
      for (; i < woskoweSwiatla.length; i++) woskoweSwiatla[i].alpha = 0;
      void KR_SCHODY_DOL; void SARKOFAGI; void KORYTARZE;
    },
  };
}
