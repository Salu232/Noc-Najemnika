// Rozdział 4, część 1: rysowanie Krypty pod kopcem (dane w krypta.js, logika w walka.js: krypta()).
// Podłoga Atiego tylko w salach i korytarzach, dookoła mur z kamiennych bloków (liczony raz z kształtu przejść) i czerń.
// Świece, ołtarz i knoty Woskowych świecą (stemple w ciemności). Urny i znaki są zastępcze, dopóki Patryk nie przyśle grafik.
import { KR_SZER, KR_WYS, URNY, SALE, KORYTARZE, wKrypcie, REKWIZYTY_KRYPTY, SWIECE, POCHODNIE, KORZENIE, LANCUCHY, SARKOFAGI, ZNAKI, URNA_R, SKRZYNIA_KAPLICY, LEZACY_WOSKOWY, KRATA, KR_SCHODY_DOL } from './krypta.js';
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

  const nisze = []; let naMurze = null, FHm = 130;   // wnęki w murze (świece) i warstwa rzeczy na murze (pochodnie)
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
    const muryC = new P.Container(); swiat.addChildAt(muryC, swiat.getChildIndex(cienMuru) + 1); naMurze = new P.Container(); swiat.addChildAt(naMurze, swiat.getChildIndex(muryC) + 1);
    const TP = tex('mur-prosty'), TN = tex('mur-nisza'), TS = tex('mur-pekniety'), TPion = tex('mur-pionowy'), TR = tex('mur-naroznik'), TD = tex('mur-dolny');
    const S = 130 / (TP.height || 249), FH = (TP.height || 249) * S, SW = (TPion.width || 55) * S, LIP = 26, TINT = 0xb4b4bc; FHm = FH;
    const kaw = (t, x, y, w, h, o2 = {}) => { const sp = new P.Sprite(t); sp.anchor.set(o2.ax || 0, o2.ay || 0); sp.position.set(x, y); sp.width = w; sp.height = h; if (o2.lustro) sp.scale.x *= -1; sp.tint = TINT; muryC.addChild(sp); return sp; };
    // pionowy pas: środek wierzchu (bez górnej krawędzi i bez cegieł), kafle po ok. 110 j. łączą się bez szwu
    const TPionW = TPion.valid ? new P.Texture(TPion.baseTexture, new P.Rectangle(TPion.frame.x, TPion.frame.y + Math.round(TPion.frame.height * 0.12), TPion.frame.width, Math.round(TPion.frame.height * 0.4))) : TPion;
    const wierzch = (x0, x1, y0, y1, lustro) => { const L = y1 - y0, n = Math.max(1, Math.round(L / 110)), h = L / n; for (let i = 0; i < n; i++) kaw(TPionW, lustro ? x1 : x0, y0 + i * h, x1 - x0, h + 0.5, { lustro }); };
    const gornyNad = (x, y) => gora.find(q => Math.abs(q.y - y) < 4 && x >= q.x0 - SW - 4 && x <= q.x1 + SW + 4);
    const dolnyPod = (x, y) => dol.find(q => Math.abs(q.y - y) < 4 && x >= q.x0 - SW - 4 && x <= q.x1 + SW + 4);
    // murek obrzeża na dole
    const murPod = (q) => gora.some(g2 => g2.y > q.y && g2.y - q.y < FH + LIP + 12 && g2.x0 < q.x1 + SW && g2.x1 > q.x0 - SW);   // pod spodem wysoki mur sali: murek zbędny (Patryk: „nie nakładamy murku na mur północny”)
    for (const q of dol) { if (murPod(q)) continue; const L = q.x1 - q.x0 + SW * 2, n = Math.max(1, Math.round(L / 215)), w = L / n; for (let i = 0; i < n; i++) kaw(TD, q.x0 - SW + i * w, q.y - 8, w + 0.5, LIP + 14); }
    // górne ściany: równe segmenty, co kilka wariant (nisza, spękany) wybrany z położenia, więc zawsze ten sam
    for (const q of gora) {
      // wewnętrzny róg (korytarz z góry wchodzi do sali): ściana kończy się równo z brzegiem korytarza, bez zakładki w przejście
      const wL = prawo.some(r => Math.abs(r.x - q.x0) < 5 && Math.abs(r.y1 - q.y) < 5) ? 0 : SW, wP = lewo.some(l => Math.abs(l.x - q.x1) < 5 && Math.abs(l.y1 - q.y) < 5) ? 0 : SW;
      const L = q.x1 - q.x0 + wL + wP, n = Math.max(1, Math.round(L / (445 * S))), w = L / n;
      for (let i = 0; i < n; i++) { const h = ((q.x0 * 7 + q.y * 3 + i * 13) | 0) % 9, t = n > 1 && h === 4 ? TN : n > 1 && (h === 1 || h === 7) ? TS : TP;
        kaw(t, q.x0 - wL + i * w, q.y, w + 0.5, FH, { ay: 1 }); if (t === TN) nisze.push({ x: q.x0 - wL + (i + 0.5) * w, y: q.y }); }
    }
    // boczne pasy: od wierzchu górnej ściany (jeśli jest nad nimi) do murka na dole
    for (const [lista, lewa] of [[lewo, true], [prawo, false]]) for (const q of lista) {
      // na dole korytarza, który wchodzi do sali od góry, pas kończy się na wierzchu ściany sali (Patryk: „nie może być słup i belka naraz”), więc razem robią róg
      const wSciane = gora.some(g2 => Math.abs(g2.y - q.y1) < 5 && Math.abs((lewa ? g2.x1 : g2.x0) - q.x) < 5);
      const xs = lewa ? q.x - SW : q.x, y0 = gornyNad(lewa ? q.x - 2 : q.x + 2, q.y0) ? q.y0 - FH : q.y0;
      let y1 = wSciane ? q.y1 - FH + 6 : q.y1 + (dolnyPod(lewa ? q.x - 2 : q.x + 2, q.y1) && !murPod({ x0: xs, x1: xs + SW, y: q.y1 }) ? LIP : 0);
      for (const g2 of gora) if (g2.x0 - SW < xs + SW - 2 && g2.x1 + SW > xs + 2 && g2.y - FH > y0 + 10 && g2.y - FH < y1) y1 = g2.y - FH + 6;   // nie tnie cegieł ściany poziomej
      if (y1 - y0 > 8) wierzch(xs, xs + SW, y0, y1, !lewa);
    }
    // narożniki 90° na zewnętrznych rogach u góry (lewy i odbity prawy)
    const KX = 55 / (TR.width || 345), KY = (TR.height ? 249 / TR.height : 0.69);
    for (const q of gora) {
      if (lewo.some(l => Math.abs(l.x - q.x0) < 5 && Math.abs(l.y0 - q.y) < 5)) kaw(TR, q.x0, q.y, (TR.width || 345) * S, (TR.height || 362) * S, { ax: KX, ay: KY });
      if (prawo.some(r => Math.abs(r.x - q.x1) < 5 && Math.abs(r.y0 - q.y) < 5)) kaw(TR, q.x1, q.y, (TR.width || 345) * S, (TR.height || 362) * S, { ax: KX, ay: KY, lustro: true });
    }
    // pełna czerń poza przejściami i murami (Patryk, 6 XII: „wszystko poza obrysem ścian zalane czernią”), nad ciemnością i mgłą świata
    const UP = Math.ceil(FH / PX) + 2, DN = Math.ceil((LIP + 8) / PX), BOK = Math.ceil((SW + 3) / PX), A = new Uint8Array(N), B2 = new Uint8Array(N);
    for (let x = 0; x < W; x++) { let ost = -1e9; for (let y = H - 1; y >= 0; y--) { if (m[y * W + x]) ost = y; if (ost - y <= UP) A[y * W + x] = 1; }
      ost = -1e9; for (let y = 0; y < H; y++) { if (m[y * W + x]) ost = y; if (y - ost <= DN) A[y * W + x] = 1; } }
    for (let y = 0; y < H; y++) { const r0 = y * W; let ost = -1e9; for (let x = 0; x < W; x++) { if (A[r0 + x]) ost = x; if (x - ost <= BOK) B2[r0 + x] = 1; }
      ost = 1e9; for (let x = W - 1; x >= 0; x--) { if (A[r0 + x]) ost = x; if (ost - x <= BOK) B2[r0 + x] = 1; } }
    const cv2 = document.createElement('canvas'); cv2.width = W; cv2.height = H; const g3 = cv2.getContext('2d'), sk = g3.createImageData(W, H), sd = sk.data;
    for (let i = 0; i < N; i++) if (!B2[i]) { sd[i * 4] = sd[i * 4 + 1] = sd[i * 4 + 2] = 0; sd[i * 4 + 3] = 255; }
    g3.putImageData(sk, 0, 0);
    const skala = new P.Sprite(P.Texture.from(cv2)); skala.scale.set(PX); skala.tint = 0x000000; nad.addChildAt(skala, 0);
    const ramka = new P.Graphics(); ramka.beginFill(0x000000).drawRect(-3000, -3000, KR_SZER + 6000, 3000).drawRect(-3000, KR_WYS, KR_SZER + 6000, 3000).drawRect(-3000, 0, 3000, KR_WYS).drawRect(KR_SZER, 0, 3000, KR_WYS).endFill(); nad.addChildAt(ramka, 0);
  }
  // pojedyncze skały tylko jako akcenty przy rogach i zawale (Patryk: „korytarz czysty i czytelny”)
  for (const [n, x, y, szer, lustro] of [['skala-granica-2', 1295, 300, 120, true], ['skala-granica-2', 412, 445, 110, false], ['skala-granica-1', 200, 1465, 130, false]])
    rys(n, x * 1.8, y * 1.8, szer, { lustro, tint: 0x8a8a94 });

  // Posadzka i światło (Patryk, 5 XII 23:42): poświata ołtarza i świec na posadzce, plamy wilgoci, pęknięcia, gruz i kości
  // przy murach, rozlany wosk i stary chodnik pod ołtarzem. Wszystko półprzezroczyste, pod postaciami.
  const kolo = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return P.Texture.from(c); })();
  const poswiaty = [];
  const detaleC = new P.Container(); swiat.addChildAt(detaleC, swiat.getChildIndex(ziemia) + 1);
  // Nakładki od Atiego (arkusz kopiec-*, 5 XII): przyciemnione pod mrok sali (tint) i z miękkim cieniem kontaktowym u podstawy.
  const cienieD = new P.Graphics(); try { cienieD.filters = [new P.filters.BlurFilter(10, 3)]; } catch (e) { /* bez rozmycia */ }
  const naklC = new P.Container(); detaleC.addChild(cienieD, naklC);
  const L2 = (() => { let z = 91; return () => { z = (z * 16807) % 2147483647; return z / 2147483647; }; })();
  const nakl = (n, x, y, szer, o = {}) => {
    const t = tex(n), sp = new P.Sprite(t); sp.anchor.set(0.5); const sk = szer / (t.width || szer);
    sp.scale.set(sk * (o.lustro ? -1 : 1), sk * (o.splaszcz || 1)); sp.position.set(x, y); sp.rotation = o.rot || 0;
    sp.tint = o.tint ?? 0x8e92a0; sp.alpha = o.a ?? 0.9; naklC.addChild(sp);
    if (o.cien) { const h = (t.height || szer) * sk * (o.splaszcz || 1); cienieD.beginFill(0x000000, o.cien); cienieD.drawEllipse(x + 4, y + h * 0.18, szer * 0.5, h * 0.42); cienieD.endFill(); }
    return sp;
  };
  // gdzie nie kłaść: rekwizyty, urny, znaki, skrzynia, świece
  const zajete = [...REKWIZYTY_KRYPTY.map(r => ({ x: r.x, y: r.y - 30, r: (r.prost ? r.prost[0] : (r.kolo || 60) * 2) * 0.75 })),
    ...URNY.map(u => ({ x: u.x, y: u.y, r: 80 })), ...ZNAKI.map(z => ({ x: z.x, y: z.y, r: 95 })), { x: SKRZYNIA_KAPLICY.x, y: SKRZYNIA_KAPLICY.y, r: 90 }];
  const wolne = (x, y, m) => wKrypcie(x, y, m) && !zajete.some(z => Math.hypot(z.x - x, z.y - y) < z.r + m);
  const poloz = (n, s, ile, szer, o, gdzie) => { for (let i = 0, prob = 0; i < ile && prob < 60; prob++) {
    const [x, y] = gdzie(s); if (!wolne(x, y, szer * 0.35)) continue;
    const sw = szer * (0.8 + L2() * 0.4); nakl(n, x, y, sw, { ...o, lustro: L2() < 0.5, rot: (o.obrot || 0) * (L2() - 0.5) }); zajete.push({ x, y, r: sw * 0.45 }); i++; } };
  for (const s of SALE) {
    if (s.id === 'oboz') continue;                                         // przy ognisku czysto
    const pole = (s.x1 - s.x0) * (s.y1 - s.y0), W = s.x1 - s.x0, H = s.y1 - s.y0;
    poloz('plama-wilgoci', s, Math.max(1, Math.round(pole / 170000)), 230, { a: 0.55, tint: 0x6a6e7a, splaszcz: 0.7 },   // zacieki: częściej pod górną ścianą
      () => [s.x0 + 90 + L2() * (W - 180), s.y0 + 70 + L2() ** 1.8 * (H - 140)]);
    poloz('pekniecie-podlogi', s, Math.max(1, Math.round(pole / 190000)), 150, { a: 0.8, splaszcz: 0.75, obrot: 0.6 },
      () => [s.x0 + 80 + L2() * (W - 160), s.y0 + 80 + L2() * (H - 160)]);
    poloz('kosci-gruz', s, Math.max(1, Math.round((W + H) / 420)), 120, { a: 0.9, tint: 0x7c7e8a, cien: 0.5 },   // gruz z kośćmi pod murami
      () => { const b = L2(); return b < 0.5 ? [s.x0 + 70 + L2() * (W - 140), s.y0 + 45] : [b < 0.75 ? s.x0 + 60 : s.x1 - 60, s.y0 + 80 + L2() * (H - 160)]; });
  }
  { const o = REKWIZYTY_KRYPTY.find(r => r.swieci);                         // pod ołtarzem: kamienny podest, chodnik przed nim, rozlany wosk i niebieska poświata
    if (o) {
      cienieD.beginFill(0x000000, 0.55); cienieD.drawEllipse(o.x, o.y - 14, 190, 78); cienieD.endFill();   // szeroki cień okluzji: podest i ołtarz siedzą w posadzce
      nakl('podest-kamienny', o.x, o.y - 26, 300, { a: 1, tint: 0x9ea2b0, cien: 0.7, splaszcz: 0.62 });
      nakl('dywan-podarty', o.x, o.y + 88, 240, { a: 0.95, tint: 0xa8989c, splaszcz: 0.8 });
      nakl('kaluza-wosku', o.x + 128, o.y + 24, 115, { a: 0.72, tint: 0x86848e, splaszcz: 0.8 });
      nakl('kaluza-wosku', o.x - 124, o.y + 40, 80, { a: 0.65, tint: 0x7e7c86, splaszcz: 0.8, lustro: true });
      const p = new P.Sprite(kolo); p.anchor.set(0.5); p.position.set(o.x, o.y + 40); p.width = 560; p.height = 300; p.tint = 0x5a90ff; p.alpha = 0.4; p.blendMode = P.BLEND_MODES.ADD; detaleC.addChild(p);
      poswiaty.push({ sp: p, a: 0.4, f: 3.1 });
    }
  }
  // rekwizyty z krypta.js
  const cienieK = new P.Graphics(); try { cienieK.filters = [new P.filters.BlurFilter(9, 3)]; } catch (e) { /* bez rozmycia */ }
  swiat.addChildAt(cienieK, swiat.getChildIndex(ziemia) + 2);
  const sarkofagi = [], swiecace = [], snopy = [];
  let grobowiec = null;
  for (const r of REKWIZYTY_KRYPTY) {
    const sp = rys(r.rys, r.x, r.y, r.szer, { ay: r.ay, lustro: r.lustro, z: r.schody ? r.y - 260 : r.y, tint: r.oltarz ? 0x99a0b0 : 0xa4a8b6 });   // rekwizyty pod mrokiem: chłodny szarogranat (Patryk, plan wyglądu)
    if (!r.schody) {                                                    // głębia 2.5D (Patryk: „wygląda na wklejony”): cień pod podstawą i krótki cień w prawo-dół
      const w = r.prost ? r.prost[0] : r.kolo * 2.2, h = r.prost ? r.prost[1] : r.kolo * 0.9, cy = r.y - h * 0.45;
      cienieK.beginFill(0x000000, 0.5); cienieK.drawEllipse(r.x + w * 0.12, cy + h * 0.22, w * 0.62, h * 0.72);
      cienieK.beginFill(0x000000, 0.7); cienieK.drawEllipse(r.x, cy + h * 0.1, w * 0.56, h * 0.6); cienieK.endFill();
    }
    if (r.sarkofag != null) sarkofagi[r.sarkofag] = { sp, r };
    if (r.swieci) swiecace.push({ x: r.x, y: r.y - 60, kolor: r.swieci, s: stempel() });
    if (r.grobowiec) grobowiec = sp;
    if (r.snop) snopy.push({ x: r.x, y: r.y });
  }
  const texRozbity = tex('sarkofag-uchylony');   // przy zasadzce wieko pękniętych się odsuwa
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
  // Światła z animacji Atiego (6 XII, instrukcja Patryka): świece z kapiącym woskiem (chłodny błękit) na rogach podestu, w kątach sali konduktu
  // i we wnękach muru; pochodnie (ciepły akcent) parami na ścianach północnych przy wejściach. Każde zaczyna od innej klatki,
  // pod każdym miękka plama światła na posadzce (ADD) i ciemny cień u podstawy.
  const KL_SW = Array.from({ length: 8 }, (_, i) => tex('swieca-' + i)), KL_PO = Array.from({ length: 8 }, (_, i) => tex('pochodnia-' + i));
  const plama = (x, y, w, h, kol, a, f, gdzie = detaleC) => { const p = new P.Sprite(kolo); p.anchor.set(0.5); p.position.set(x, y); p.width = w; p.height = h; p.tint = kol; p.alpha = a; p.blendMode = P.BLEND_MODES.ADD; gdzie.addChild(p); poswiaty.push({ sp: p, a, f }); return p; };
  const swiece = [];
  const dodajSwiece = (x, y, szer, gdzie, z) => {
    const sp = new P.Sprite(KL_SW[0]); sp.anchor.set(0.5, 0.97); const k = szer / (KL_SW[0].width || 97); sp.scale.set(k); sp.position.set(x, y); sp.zIndex = z ?? y; sp.tint = 0xc8ccd8; gdzie.addChild(sp);
    if (gdzie === aktorzy) { cienieK.beginFill(0x000000, 0.6); cienieK.drawEllipse(x + 2, y - 2, szer * 0.55, szer * 0.16); cienieK.endFill(); }
    plama(x, y + 4, szer * 4.2, szer * 2, 0x5a8cff, 0.3, 4 + swiece.length * 0.7);
    swiece.push({ x, y, sp, k: KL_SW, f0: los() * 8, s: stempel(), r: 150, faza: swiece.length * 1.7 });
  };
  for (const q of SWIECE) dodajSwiece(q.x, q.y, 44, aktorzy);
  for (const n of nisze) dodajSwiece(n.x, n.y - FHm * 0.16, 30, naMurze || aktorzy, n.y);
  for (const q of POCHODNIE) {
    const y = q.y - FHm * 0.57, sp = new P.Sprite(KL_PO[0]); sp.anchor.set(0.5, 0.7); const k = 58 / (KL_PO[0].width || 68); sp.scale.set(k); sp.position.set(q.x, y); (naMurze || aktorzy).addChild(sp);
    plama(q.x, y - 10, 260, 230, 0xff9a48, 0.42, 6.5 + q.x % 3, naMurze || detaleC);   // ciepło na cegłach
    plama(q.x, q.y + 34, 300, 120, 0xff9a48, 0.26, 6.1 + q.x % 2);                      // i na posadzce pod murem
    swiece.push({ x: q.x, y: y - 14, sp, k: KL_PO, f0: los() * 8, s: stempel(), r: 250, faza: q.x });
  }
  // korzenie przy murze: lekko różna skala i odbicie, miękki cień kontaktowy pod spodem, na murze (zachodzą na cegły)
  for (const q of KORZENIE) {
    const t = tex('krypta-korzenie-sciana'), sp = new P.Sprite(t); sp.anchor.set(0.5, 0.62); const k = q.szer / (t.width || 420) * (0.9 + los() * 0.2);
    sp.scale.set(k * (q.lustro ? -1 : 1), k); sp.position.set(q.x, q.y + 20); sp.tint = 0x8e929e; cienieD.beginFill(0x000000, 0.45); cienieD.drawEllipse(q.x, q.y + 34, q.szer * 0.42, q.szer * 0.16); cienieD.endFill(); (naMurze || detaleC).addChild(sp);
  }
  // snopy światła z góry (ADD, słabe, powoli oddychają) na ołtarz i monolit
  const snopyS = snopy.map((q, i) => { const t = tex('vfx-snop-swiatla'), sp = new P.Sprite(t); sp.anchor.set(0.62, 0.9); const k = 300 / (t.height || 420); sp.scale.set(k); sp.position.set(q.x, q.y + 10); sp.blendMode = P.BLEND_MODES.ADD; sp.alpha = 0.3; nad.addChild(sp); return { sp, f: 1.3 + i * 0.2 }; });
  // łańcuchy z całunami na pierwszym planie: nad postaciami, przygasają, gdy bohater stoi pod nimi, ledwo się kołyszą
  const lancuchy = LANCUCHY.map(q => { const t = tex('krypta-lancuchy-fg'), sp = new P.Sprite(t); sp.anchor.set(0.5, 0); const k = q.szer / (t.width || 335); sp.scale.set(k); sp.position.set(q.x, q.y - FHm); sp.tint = 0x6a6a74; nad.addChild(sp);
    return { sp, x0: q.x - q.szer / 2, x1: q.x + q.szer / 2, y0: q.y - FHm, y1: q.y - FHm + (t.height || 420) * k + 60, a: 1 }; });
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
      for (const z of snopyS) z.sp.alpha = 0.3 + 0.05 * Math.sin(czas * 1.4 + z.f);
      { const b = gra.bohater; for (const l of lancuchy) { const pod = b.x > l.x0 && b.x < l.x1 && b.y > l.y0 && b.y < l.y1 + 40; l.a += ((pod ? 0.45 : 1) - l.a) * 0.08; l.sp.alpha = l.a; l.sp.rotation = Math.sin(czas * 0.8 + l.x0) * 0.03; } }
      for (const s of swiece) { const m = 0.9 + 0.08 * Math.sin(czas * 7 + s.faza) + 0.05 * Math.sin(czas * 13.3 + s.faza); stawStempel(s.s, s.x, s.y - 20, s.r * m, 0.8); s.sp.texture = s.k[((czas * 9 + s.f0) | 0) % 8]; }
      void plomyk;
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
