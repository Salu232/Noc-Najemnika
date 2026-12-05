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

  // Mury (Patryk i Ati, 5 XII: „proste, frontalne segmenty ścian zamiast ukośnych”, arkusz kopiec-mur-*). Obrys przejść (sale i korytarze
  // tylko w poziomie i pionie) liczony raz z maski co 2 jednostki, z niego odcinki brzegu:
  //  - góra: prosty mur w jednej linii, co jakiś czas wariant z niszą albo spękany (segmenty równej szerokości na całym odcinku),
  //  - boki: pionowy pas wierzchu muru, na zewnętrznych rogach narożnik 90° (prawy odbity w X),
  //  - dół: tylko niski murek obrzeża, nie zasłania posadzki ani bohatera,
  //  - posadzka lekko ciemnieje przy murze (u stóp górnej ściany mocniej), więc droga czyta się od razu.
  // Wszystko leży pod postaciami (bohater nigdy nie wchodzi za mur, bo za murem jest skała).
  {
    const SK = 0.5, W = Math.ceil(KR_SZER * SK), H = Math.ceil(KR_WYS * SK), PX = 1 / SK, AO = 16;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
    g.scale(SK, SK); g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineCap = 'butt'; g.lineJoin = 'miter';
    for (const s of SALE) g.fillRect(s.x0, s.y0, s.x1 - s.x0, s.y1 - s.y0);
    for (const k of KORYTARZE) { g.lineWidth = k.w; g.beginPath(); g.moveTo(k.pkt[0].x, k.pkt[0].y); for (const q of k.pkt.slice(1)) g.lineTo(q.x, q.y); g.stroke(); }
    const src = g.getImageData(0, 0, W, H).data, N = W * H, m = new Uint8Array(N);
    for (let i = 0; i < N; i++) m[i] = src[i * 4 + 3] > 127 ? 1 : 0;
    const M = (x, y) => x >= 0 && y >= 0 && x < W && y < H && m[y * W + x] === 1;
    // posadzka przy murze: dn = odległość w dół od muru nad nią, di = w poziomie do muru
    const dn = new Uint16Array(N), di = new Uint16Array(N);
    for (let x = 0; x < W; x++) { let c = 0; for (let y = 0; y < H; y++) { const i = y * W + x; c = m[i] ? c + 1 : 0; dn[i] = c; } }
    for (let y = 0; y < H; y++) { const r0 = y * W; let c = 0; for (let x = 0; x < W; x++) { const i = r0 + x; c = m[i] ? c + 1 : 0; di[i] = c; }
      c = 0; for (let x = W - 1; x >= 0; x--) { const i = r0 + x; c = m[i] ? c + 1 : 0; if (c < di[i]) di[i] = c; } }
    const out = g.createImageData(W, H), o = out.data;
    for (let i = 0; i < N; i++) if (m[i]) {
      const sG = dn[i] <= AO * 2 ? 0.6 * (1 - dn[i] / (AO * 2)) ** 1.6 : 0, sB = di[i] <= AO ? 0.4 * (1 - di[i] / AO) ** 2 : 0;
      o[i * 4 + 3] = Math.round(255 * Math.max(sG, sB));
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.putImageData(out, 0, 0);
    const cienMuru = new P.Sprite(P.Texture.from(cv)); cienMuru.scale.set(PX); swiat.addChildAt(cienMuru, swiat.getChildIndex(ziemia) + 1);

    // odcinki brzegu: góra (posadzka pod spodem), dół (posadzka nad), lewo/prawo (posadzka obok)
    const gora = [], dol = [], lewo = [], prawo = [], MIN = 6;
    for (let y = 0; y < H; y++) {
      let a = -1, b = -1;
      for (let x = 0; x <= W; x++) {
        const n = x < W && !M(x, y) && M(x, y + 1), sd = x < W && !M(x, y) && M(x, y - 1);
        if (n && a < 0) a = x; if (!n && a >= 0) { if (x - a >= MIN) gora.push({ x0: a * PX, x1: x * PX, y: (y + 1) * PX }); a = -1; }
        if (sd && b < 0) b = x; if (!sd && b >= 0) { if (x - b >= MIN) dol.push({ x0: b * PX, x1: x * PX, y: y * PX }); b = -1; }
      }
    }
    for (let x = 0; x < W; x++) {
      let a = -1, b = -1;
      for (let y = 0; y <= H; y++) {
        const l = y < H && !M(x, y) && M(x + 1, y), r = y < H && !M(x, y) && M(x - 1, y);
        if (l && a < 0) a = y; if (!l && a >= 0) { if (y - a >= MIN) lewo.push({ x: (x + 1) * PX, y0: a * PX, y1: y * PX }); a = -1; }
        if (r && b < 0) b = y; if (!r && b >= 0) { if (y - b >= MIN) prawo.push({ x: x * PX, y0: b * PX, y1: y * PX }); b = -1; }
      }
    }
    const muryC = new P.Container(); swiat.addChildAt(muryC, swiat.getChildIndex(cienMuru) + 1);
    const TP = tex('mur-prosty'), TN = tex('mur-nisza'), TS = tex('mur-pekniety'), TPion = tex('mur-pionowy'), TR = tex('mur-naroznik'), TD = tex('mur-dolny');
    const S = 130 / (TP.height || 249), FH = (TP.height || 249) * S, SW = (TPion.width || 55) * S, LIP = 26, TINT = 0xb4b4bc;
    const kaw = (t, x, y, w, h, o2 = {}) => { const sp = new P.Sprite(t); sp.anchor.set(o2.ax || 0, o2.ay || 0); sp.position.set(x, y); sp.width = w; sp.height = h; if (o2.lustro) sp.scale.x *= -1; sp.tint = TINT; muryC.addChild(sp); return sp; };
    // pionowy pas: środek wierzchu (bez górnej krawędzi i bez cegieł), kafle po ok. 110 j. łączą się bez szwu
    const TPionW = TPion.valid ? new P.Texture(TPion.baseTexture, new P.Rectangle(TPion.frame.x, TPion.frame.y + Math.round(TPion.frame.height * 0.12), TPion.frame.width, Math.round(TPion.frame.height * 0.4))) : TPion;
    const wierzch = (x0, x1, y0, y1, lustro) => { const L = y1 - y0, n = Math.max(1, Math.round(L / 110)), h = L / n; for (let i = 0; i < n; i++) kaw(TPionW, lustro ? x1 : x0, y0 + i * h, x1 - x0, h + 0.5, { lustro }); };
    const gornyNad = (x, y) => gora.find(q => Math.abs(q.y - y) < 4 && x >= q.x0 - SW - 4 && x <= q.x1 + SW + 4);
    const dolnyPod = (x, y) => dol.find(q => Math.abs(q.y - y) < 4 && x >= q.x0 - SW - 4 && x <= q.x1 + SW + 4);
    // murek obrzeża na dole
    for (const q of dol) { const L = q.x1 - q.x0 + SW * 2, n = Math.max(1, Math.round(L / 215)), w = L / n; for (let i = 0; i < n; i++) kaw(TD, q.x0 - SW + i * w, q.y - 8, w + 0.5, LIP + 14); }
    // górne ściany: równe segmenty, co kilka wariant (nisza, spękany) wybrany z położenia, więc zawsze ten sam
    for (const q of gora) {
      const L = q.x1 - q.x0 + SW * 2, n = Math.max(1, Math.round(L / (445 * S))), w = L / n;
      for (let i = 0; i < n; i++) { const h = ((q.x0 * 7 + q.y * 3 + i * 13) | 0) % 9, t = n > 1 && h === 4 ? TN : n > 1 && (h === 1 || h === 7) ? TS : TP;
        kaw(t, q.x0 - SW + i * w, q.y, w + 0.5, FH, { ay: 1 }); }
    }
    // boczne pasy: od wierzchu górnej ściany (jeśli jest nad nimi) do murka na dole
    for (const [lista, lewa] of [[lewo, true], [prawo, false]]) for (const q of lista) {
      const xs = lewa ? q.x - SW : q.x, y0 = gornyNad(lewa ? q.x - 2 : q.x + 2, q.y0) ? q.y0 - FH : q.y0, y1 = q.y1 + (dolnyPod(lewa ? q.x - 2 : q.x + 2, q.y1) ? LIP : 0);
      wierzch(xs, xs + SW, y0, y1, !lewa);
    }
    // narożniki 90° na zewnętrznych rogach u góry (lewy i odbity prawy)
    const KX = 55 / (TR.width || 345), KY = (TR.height ? 249 / TR.height : 0.69);
    for (const q of gora) {
      if (lewo.some(l => Math.abs(l.x - q.x0) < 5 && Math.abs(l.y0 - q.y) < 5)) kaw(TR, q.x0, q.y, (TR.width || 345) * S, (TR.height || 362) * S, { ax: KX, ay: KY });
      if (prawo.some(r => Math.abs(r.x - q.x1) < 5 && Math.abs(r.y0 - q.y) < 5)) kaw(TR, q.x1, q.y, (TR.width || 345) * S, (TR.height || 362) * S, { ax: KX, ay: KY, lustro: true });
    }
  }
  // pojedyncze skały tylko jako akcenty przy rogach i zawale (Patryk: „korytarz czysty i czytelny”)
  for (const [n, x, y, szer, lustro] of [['skala-korzenie', 1035, 285, 150, false], ['skala-granica-2', 1295, 300, 120, true], ['skala-granica-2', 412, 445, 110, false], ['skala-granica-1', 200, 1465, 130, false]])
    rys(n, x * 1.8, y * 1.8, szer, { lustro, tint: 0x8a8a94 });

  // Posadzka i światło (Patryk, 5 XII 23:42): poświata ołtarza i świec na posadzce, plamy wilgoci, pęknięcia, gruz i kości
  // przy murach, rozlany wosk i stary chodnik pod ołtarzem. Wszystko półprzezroczyste, pod postaciami.
  const kolo = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return P.Texture.from(c); })();
  const poswiaty = [];
  const detaleC = new P.Container(); swiat.addChildAt(detaleC, swiat.getChildIndex(ziemia) + 1);
  const plamy = new P.Graphics(), rysy = new P.Graphics(); try { plamy.filters = [new P.filters.BlurFilter(14, 3)]; } catch (e) { /* bez rozmycia */ }
  detaleC.addChild(plamy, rysy);
  const L2 = (() => { let z = 91; return () => { z = (z * 16807) % 2147483647; return z / 2147483647; }; })();
  const wSali = (x, y, m) => wKrypcie(x, y, m);
  for (const s of SALE) {
    const pole = (s.x1 - s.x0) * (s.y1 - s.y0);
    for (let i = 0; i < Math.round(pole / 160000); i++) {                     // zacieki wilgoci (częściej przy górnej ścianie)
      const x = s.x0 + 60 + L2() * (s.x1 - s.x0 - 120), y = s.y0 + 40 + L2() ** 1.8 * (s.y1 - s.y0 - 80);
      plamy.beginFill(0x05070a, 0.22 + L2() * 0.18); plamy.drawEllipse(x, y, 40 + L2() * 70, 18 + L2() * 30); plamy.endFill();
    }
    for (let i = 0; i < Math.round(pole / 110000); i++) {                     // pęknięcia płyt
      let x = s.x0 + 50 + L2() * (s.x1 - s.x0 - 100), y = s.y0 + 50 + L2() * (s.y1 - s.y0 - 100), a = L2() * 6.28;
      rysy.lineStyle(1.6, 0x0c0c10, 0.55); rysy.moveTo(x, y);
      for (let k = 0; k < 4; k++) { a += (L2() - 0.5) * 1.4; x += Math.cos(a) * (14 + L2() * 22); y += Math.sin(a) * (8 + L2() * 14); rysy.lineTo(x, y);
        if (L2() < 0.35) { rysy.moveTo(x, y); rysy.lineTo(x + Math.cos(a + 1.2) * 14, y + Math.sin(a + 1.2) * 8); rysy.moveTo(x, y); } }
    }
    for (let i = 0; i < Math.round((s.x1 - s.x0 + s.y1 - s.y0) / 150); i++) {   // gruz i kości przy murach
      const brzeg = L2() < 0.55 ? 0 : L2() < 0.5 ? 1 : 2, t = 0.05 + L2() * 0.9;
      const x = brzeg === 0 ? s.x0 + t * (s.x1 - s.x0) : brzeg === 1 ? s.x0 + 16 + L2() * 20 : s.x1 - 16 - L2() * 20, y = brzeg === 0 ? s.y0 + 14 + L2() * 22 : s.y0 + t * (s.y1 - s.y0);
      if (!wSali(x, y, 10)) continue;
      for (let k = 0; k < 3 + L2() * 4; k++) { const gx = x + (L2() - 0.5) * 46, gy = y + (L2() - 0.5) * 18, r = 3 + L2() * 6, c = L2() < 0.5 ? 0x4a4850 : 0x37363c;
        rysy.lineStyle(1, 0x111114, 0.8); rysy.beginFill(c, 0.95); rysy.drawPolygon([gx - r, gy, gx - r * 0.3, gy - r * 0.8, gx + r, gy - r * 0.2, gx + r * 0.4, gy + r * 0.6]); rysy.endFill(); }
      if (L2() < 0.4) { const bx = x + (L2() - 0.5) * 30, by = y + 4, a = L2() * 3.14;   // kość
        rysy.lineStyle(3, 0xb8b0a0, 0.75); rysy.moveTo(bx - Math.cos(a) * 12, by - Math.sin(a) * 5); rysy.lineTo(bx + Math.cos(a) * 12, by + Math.sin(a) * 5);
        rysy.lineStyle(0); rysy.beginFill(0xc8c0b0, 0.75); rysy.drawCircle(bx - Math.cos(a) * 12, by - Math.sin(a) * 5, 3); rysy.drawCircle(bx + Math.cos(a) * 12, by + Math.sin(a) * 5, 3); rysy.endFill(); }
    }
  }
  { const o = REKWIZYTY_KRYPTY.find(r => r.swieci);                         // pod ołtarzem: stary chodnik, rozlany wosk i niebieska poświata
    if (o) {
      const c = new P.Graphics(), w = 230, h = 250, x0 = o.x - w / 2, y0 = o.y - 30;
      c.beginFill(0x4a1a1c, 0.7); c.drawRect(x0, y0, w, h); c.endFill();
      c.lineStyle(3, 0x5a2a20, 0.5); c.drawRect(x0 + 14, y0 + 14, w - 28, h - 28); c.lineStyle(0);
      for (let i = 0; i < 9; i++) { c.beginFill(0x000000, 0.35); c.drawEllipse(x0 + L2() * w, y0 + h - L2() * 30, 10 + L2() * 16, 5 + L2() * 6); c.endFill(); }   // przetarcia
      for (let i = 0; i < 14; i++) { c.lineStyle(1.5, 0x3a1416, 0.5); const fx = x0 + 8 + i * (w - 16) / 13; c.moveTo(fx, y0 + h); c.lineTo(fx + (L2() - 0.5) * 6, y0 + h + 8 + L2() * 8); }   // frędzle
      c.lineStyle(0);
      for (let i = 0; i < 7; i++) { const wx = o.x + (L2() - 0.5) * 220, wy = o.y + 6 + L2() * 50; c.beginFill(0xcfc0a0, 0.35); c.drawEllipse(wx, wy, 8 + L2() * 14, 4 + L2() * 6); c.endFill(); }   // wosk
      detaleC.addChild(c);
      const p = new P.Sprite(kolo); p.anchor.set(0.5); p.position.set(o.x, o.y + 40); p.width = 560; p.height = 300; p.tint = 0x5a90ff; p.alpha = 0.55; p.blendMode = P.BLEND_MODES.ADD; detaleC.addChild(p);
      poswiaty.push({ sp: p, a: 0.55, f: 3.1 });
    }
  }
  // rekwizyty z krypta.js
  const cienieK = new P.Graphics(); try { cienieK.filters = [new P.filters.BlurFilter(9, 3)]; } catch (e) { /* bez rozmycia */ }
  swiat.addChildAt(cienieK, swiat.getChildIndex(ziemia) + 2);
  const sarkofagi = [], swiecace = [];
  let grobowiec = null;
  for (const r of REKWIZYTY_KRYPTY) {
    const sp = rys(r.rys, r.x, r.y, r.szer, { lustro: r.lustro, z: r.schody ? r.y - 260 : r.y, tint: r.swieci ? 0xc4c8d4 : 0xa4a8b6 });   // rekwizyty pod mrokiem: chłodny szarogranat (Patryk, plan wyglądu)
    if (!r.schody) {                                                    // głębia 2.5D (Patryk: „wygląda na wklejony”): cień pod podstawą i krótki cień w prawo-dół
      const w = r.prost ? r.prost[0] : r.kolo * 2.2, h = r.prost ? r.prost[1] : r.kolo * 0.9, cy = r.y - h * 0.45;
      cienieK.beginFill(0x000000, 0.5); cienieK.drawEllipse(r.x + w * 0.12, cy + h * 0.22, w * 0.62, h * 0.72);
      cienieK.beginFill(0x000000, 0.7); cienieK.drawEllipse(r.x, cy + h * 0.1, w * 0.56, h * 0.6); cienieK.endFill();
    }
    if (r.sarkofag != null) sarkofagi[r.sarkofag] = { sp, r };
    if (r.swieci) swiecace.push({ x: r.x, y: r.y - 60, kolor: r.swieci, s: stempel() });
    if (r.grobowiec) grobowiec = sp;
  }
  const texCaly = tex('sarkofag-caly'), texRozbity = tex('sarkofag-rozbity');
  for (const s of sarkofagi) if (s) s.sp.texture = texCaly;   // na początku wszystkie całe; pęknięte zmieniają się przy zasadzce
  // krata w wylocie sali zagadki
  const krata = rys('krata', KRATA.x, KRATA.y + 30, 190, { tint: 0xa0a0a8 });
  // skrzynia w kaplicy i „martwy” Woskowy
  const skrzyniaZ = tex('skrzynia-zamknieta'), skrzyniaO = tex('skrzynia-otwarta');   // skrzynia krypty od Atiego (5 XII)
  const skrzynia = new P.Sprite(skrzyniaZ); skrzynia.anchor.set(0.5, 0.9);
  skrzynia.scale.set(105 / (skrzyniaZ.width || 105)); skrzynia.tint = 0xc4c4cc; skrzynia.position.set(SKRZYNIA_KAPLICY.x, SKRZYNIA_KAPLICY.y); skrzynia.zIndex = SKRZYNIA_KAPLICY.y; aktorzy.addChild(skrzynia);
  cienieK.beginFill(0x000000, 0.65); cienieK.drawEllipse(SKRZYNIA_KAPLICY.x + 6, SKRZYNIA_KAPLICY.y - 4, 50, 18); cienieK.endFill();
  const lezy = new P.Sprite(); lezy.visible = false; aktorzy.addChild(lezy);
  const fw = filmW.woskowy;
  if (fw) { const k = fw.k[fw.anim.trup[0]]; lezy.texture = k.t; lezy.anchor.set(k.ax, k.ay); lezy.scale.set(-fw.skala, fw.skala); lezy.position.set(LEZACY_WOSKOWY.x, LEZACY_WOSKOWY.y); lezy.zIndex = LEZACY_WOSKOWY.y; lezy.tint = 0xb0b0b0; lezy.visible = true; }

  // znaki w posadzce: płyty z runą od Atiego, w środku wyryty symbol z notatki ojca; urny od Atiego z symbolem na pasie (5 XII)
  const plytyC = new P.Container(); swiat.addChildAt(plytyC, swiat.getChildIndex(ziemia) + 2);
  const TPoff = tex('plyta-runa-off'), TPon = tex('plyta-runa-on');
  const plyty = ZNAKI.map(z => { const sp = new P.Sprite(TPoff); sp.anchor.set(0.5, 0.5); sp.width = 128; sp.height = 128 * (TPoff.height || 315) / (TPoff.width || 420); sp.position.set(z.x, z.y + 4); sp.tint = 0xb0b0b8; plytyC.addChild(sp); return sp; });
  const znakiG = new P.Graphics(); swiat.addChildAt(znakiG, swiat.getChildIndex(plytyC) + 1);
  const symbol = (g, sym, x, y, r, kolor, a) => {
    g.lineStyle(Math.max(2, r * 0.14), kolor, a);
    if (sym === 'ksiezyc') { g.moveTo(x + Math.cos(Math.PI * 0.35) * r, y + Math.sin(Math.PI * 0.35) * r); g.arc(x, y, r, Math.PI * 0.35, Math.PI * 1.65); g.arc(x + r * 0.45, y, r * 0.75, Math.PI * 1.55, Math.PI * 0.45, true); }
    else if (sym === 'gwiazda') { for (let i = 0; i <= 5; i++) { const k = -Math.PI / 2 + i * Math.PI * 0.8; const px = x + Math.cos(k) * r, py = y + Math.sin(k) * r; if (i) g.lineTo(px, py); else g.moveTo(px, py); } }
    else { g.moveTo(x - r * 0.8, y + r * 0.8); g.lineTo(x - r * 0.8, y - r * 0.1); g.lineTo(x, y - r * 0.9); g.lineTo(x + r * 0.8, y - r * 0.1); g.lineTo(x + r * 0.8, y + r * 0.8); g.lineTo(x - r * 0.8, y + r * 0.8); }
  };
  const TU = tex('urna'), UW = 62, UH = UW * (TU.height || 420) / (TU.width || 325);
  const urny = URNY.map(() => { const c = new P.Container(), cien = new P.Graphics(), sp = new P.Sprite(TU), g = new P.Graphics();
    cien.beginFill(0x000000, 0.5).drawEllipse(3, -2, UW * 0.5, UW * 0.17).endFill(); sp.anchor.set(0.5, 0.97); sp.width = UW; sp.height = UH; sp.tint = 0xb8b8c0;
    c.addChild(cien, sp, g); aktorzy.addChild(c); return { c, g, sp }; });
  const rysujUrne = (g, sym, jasna, sp) => {
    g.clear();
    if (sp && TU.valid) { symbol(g, sym, 0, -UH * 0.42, UW * 0.17, jasna ? 0xcfeaff : 0x2c2a30, jasna ? 1 : 0.9); return; }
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
    g.position.set(q.x, q.y); g.zIndex = q.y; aktorzy.addChild(g);
    const p = new P.Sprite(kolo); p.anchor.set(0.5); p.position.set(q.x, q.y + 6); p.width = 230; p.height = 120; p.tint = 0xffa860; p.alpha = 0.22; p.blendMode = P.BLEND_MODES.ADD; detaleC.addChild(p); poswiaty.push({ sp: p, a: 0.22, f: 7 + i });   // ciepła plama światła świecy na posadzce
    return { x: q.x, y: q.y, s: stempel(), faza: i * 1.7 };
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
      { const t = K.skrzynia ? skrzyniaO : skrzyniaZ; if (skrzynia.texture !== t) { skrzynia.texture = t; skrzynia.scale.set(105 / (t.width || 105) * (K.skrzynia ? 1.05 : 1)); } }
      lezy.visible = !!fw && !(K.wosk && K.wosk.za <= 0);
      krataUp = K.zagadka ? Math.min(1, krataUp + dt * 0.6) : 0;
      krata.position.y = KRATA.y + 30 - krataUp * 150; krata.alpha = 1 - krataUp * 0.85; krata.zIndex = KRATA.y;
      if (grobowiec) grobowiec.tint = K.zagadka ? 0xffffff : 0xc8c8c8;
      // znaki w posadzce
      znakiG.clear();
      for (const z of ZNAKI) {
        const u = KRYPTA_STAN.urny.find(u => Math.hypot(u.x - z.x, u.y - z.y) < 30), dobra = u && u.sym === z.sym, jasny = K.zagadka || dobra;
        const pl = plyty[ZNAKI.indexOf(z)];
        if (pl && TPoff.valid) { pl.texture = jasny ? TPon : TPoff; pl.tint = jasny ? 0xffffff : 0xb0b0b8;
          znakiG.lineStyle(0); znakiG.beginFill(jasny ? 0xa8b4bc : 0x7c7c80).drawEllipse(z.x, z.y + 1, 30, 19).endFill();   // gładkie środkowe pole płyty zamiast runy Atiego
          symbol(znakiG, z.sym, z.x, z.y, 13, jasny ? 0xdff4ff : 0x2c2a30, jasny ? 1 : 0.85); continue; }
        znakiG.lineStyle(3, jasny ? 0xffc860 : 0x8a7c66, jasny ? 0.9 : 0.55); znakiG.drawEllipse(z.x, z.y, 46, 26);
        znakiG.lineStyle(1.5, jasny ? 0xffc860 : 0x6e6454, 0.5); znakiG.drawEllipse(z.x, z.y, 56, 32);
        symbol(znakiG, z.sym, z.x, z.y, 15, jasny ? 0xffd890 : 0x9a8c74, jasny ? 0.95 : 0.6);
      }
      KRYPTA_STAN.urny.forEach((u, i) => { const o = urny[i]; o.c.position.set(u.x, u.y); o.c.zIndex = u.y; rysujUrne(o.g, u.sym, u.naZnaku || K.zagadka, o.sp); });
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
      for (const p of poswiaty) p.sp.alpha = p.a * (0.88 + 0.12 * Math.sin(czas * p.f + p.a * 40));
      for (const s of swiecace) stawStempel(s.s, s.x, s.y, 210 * (0.94 + 0.06 * Math.sin(czas * 5)), 0.75);
      let i = 0;
      for (const e of gra.wrogowie) if (e.typ.swieci && e.stan !== 'martwy' && i < woskoweSwiatla.length) stawStempel(woskoweSwiatla[i++], e.x, e.y - 70, 150 * (0.9 + 0.1 * Math.sin(czas * 9 + i)), 0.7);
      for (const x of gra.wybuchy || []) if (i < woskoweSwiatla.length) stawStempel(woskoweSwiatla[i++], x.x, x.y - 30, 170, 0.9);   // knoty świecą przed wybuchem
      for (; i < woskoweSwiatla.length; i++) woskoweSwiatla[i].alpha = 0;
      void KR_SCHODY_DOL; void SARKOFAGI; void KORYTARZE;
    },
  };
}
