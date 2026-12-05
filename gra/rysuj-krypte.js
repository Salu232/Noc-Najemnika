// Rozdział 4, część 1: rysowanie Krypty pod kopcem (dane w krypta.js, logika w walka.js: krypta()).
// Podłoga Atiego tylko w salach i korytarzach, dookoła czarna skała. Ściany z kawałków Atiego stawiane na brzegu przejścia:
// nad podłogą klif (stoi za bohaterem), pod nią i z boków niskie skały (zasłaniają go, kiedy podejdzie do brzegu).
// Świece, ołtarz i knoty Woskowych świecą (stemple w ciemności). Urny i znaki są zastępcze, dopóki Patryk nie przyśle grafik.
import { URNY, SALE, KORYTARZE, wKrypcie, REKWIZYTY_KRYPTY, SWIECE, SARKOFAGI, ZNAKI, URNA_R, SKRZYNIA_KAPLICY, LEZACY_WOSKOWY, KRATA, KR_SCHODY_DOL } from './krypta.js';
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
  for (const s of SALE) maska.drawRoundedRect(s.x0, s.y0, s.x1 - s.x0, s.y1 - s.y0, 30);
  maska.endFill();
  for (const k of KORYTARZE) {
    maska.lineStyle({ width: k.w, color: 0xffffff, cap: P.LINE_CAP ? P.LINE_CAP.ROUND : 'round', join: P.LINE_JOIN ? P.LINE_JOIN.ROUND : 'round' });
    maska.moveTo(k.pkt[0].x, k.pkt[0].y); for (const q of k.pkt.slice(1)) maska.lineTo(q.x, q.y);
  }
  swiat.addChild(maska); ziemia.mask = maska; ziemia.tileScale.set(0.85); ziemia.tint = 0xb8b4ae;
  // brzeg podłogi ciemnieje (miękki cień skały), żeby sale nie wyglądały jak wycięte nożyczkami
  const brzeg = new P.Graphics();
  for (let i = 0; i < 5; i++) {
    brzeg.lineStyle(26 - i * 4, 0x000000, 0.16);
    for (const s of SALE) brzeg.drawRoundedRect(s.x0 + 6 + i * 5, s.y0 + 6 + i * 5, s.x1 - s.x0 - 12 - i * 10, s.y1 - s.y0 - 12 - i * 10, 30);
  }
  brzeg.mask = null; swiat.addChildAt(brzeg, swiat.getChildIndex(ziemia) + 1);

  // ściany: siatka co 30 j., komórka poza przejściem z sąsiadem w przejściu to brzeg
  const KR = 30, brzegi = [];
  for (let y = -60; y < 3560; y += KR) for (let x = -60; x < 2760; x += KR) {
    if (wKrypcie(x, y)) continue;
    const dol = wKrypcie(x, y + KR), gora = wKrypcie(x, y - KR), lewo = wKrypcie(x - KR, y), prawo = wKrypcie(x + KR, y);
    if (!(dol || gora || lewo || prawo)) continue;
    brzegi.push({ x, y, rodzaj: dol ? 'klif' : gora ? 'dol' : 'bok' });
  }
  const postawione = [];
  const KLIFY = ['sciana-klif-1', 'sciana-klif-2', 'sciana-klif-1', 'sciana-klif-2', 'sciana-klif-3'], SKALY = ['skala-granica-1', 'skala-granica-2', 'skala-granica-1', 'skala-korzenie'];
  for (const r of ['klif', 'dol', 'bok']) for (const c of brzegi.filter(c => c.rodzaj === r)) {
    const odst = r === 'klif' ? 150 : r === 'dol' ? 115 : 95;
    if (postawione.some(p => p.r === r && Math.hypot((p.x - c.x) / (r === 'bok' ? 1.6 : 1), (p.y - c.y) * (r === 'bok' ? 1 : 2.2)) < odst)) continue;
    postawione.push({ ...c, r });
    if (r === 'klif') rys(KLIFY[(los() * KLIFY.length) | 0], c.x + (los() - 0.5) * 20, c.y + 22, 200 + los() * 40, { lustro: los() < 0.5, tint: 0x9a9aa4, z: c.y - 300 });
    else if (r === 'dol') rys(SKALY[(los() * SKALY.length) | 0], c.x + (los() - 0.5) * 20, c.y + 70, 170 + los() * 40, { lustro: los() < 0.5, tint: 0x8a8a94 });
    else rys(SKALY[(los() * 2) | 0], c.x, c.y + 50, 120 + los() * 30, { lustro: los() < 0.5, tint: 0x7c7c86 });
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
  const znakiG = new P.Graphics(); swiat.addChildAt(znakiG, swiat.getChildIndex(brzeg) + 1);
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
