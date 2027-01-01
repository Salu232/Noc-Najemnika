// v742 (Sal, 25 XII: „smugi, żeby pasowały do ruchu miecza i stylu naszego berserka”): smugi sześciu cięć i rozbryzgi z rysunków Gemini (narzedzia/animacje/smugi_gemini.py).
// Smuga jest narysowana prosto, jak wstążka. Tu wygina się ją po drodze, którą sztych idzie na rysunkach bohatera: osobno bok, góra i dół, lewa to odbicie.
// Sam obraz: czasy, zasięgi i rany zostają w walka.js i dane.js.
const PERSP = 0.62, TAU = Math.PI * 2, RAD = Math.PI / 180;
const RZAD = { skos: [0, 47], powrot: [51, 58], pchniecie: [113, 106], obrot: [223, 47], oddolu: [274, 98], finisz: [376, 114], ciezki: [0, 183, 1], szeroki: [187, 233, 1] };   // v745: ostatnie dwie w grafika/smugi-mocny.webp (narzedzia/animacje/smugi_mocny.py); reszta w grafika/smugi-ciec.webp: y, wysokość; szerokość 900
const PLAMA = { gwiazda: [0, 311], przebicie: [315, 201], tusz: [520, 302], ziemia: [826, 258], uderzenie: [1088, 179], zar: [1271, 282] };   // w grafika/rozbryzgi-ciec.webp: y, wysokość; szerokość 300
const GRUBOSC = { skos: 24, powrot: 30, pchniecie: 66, obrot: 26, oddolu: 50, finisz: 68, ciezki: 92, szeroki: 70 }, GASNIE = { skos: 0.2, powrot: 0.2, pchniecie: 0.28, obrot: 0.22, oddolu: 0.26, finisz: 0.34, ciezki: 0.36, szeroki: 0.26 };
// c: środek zamachu od stóp bohatera, k: kolejne [kąt w stopniach, promień] sztychu (rosnący kąt = zgodnie z zegarem). Policzone z manekinów, z których są pozy.
const DROGI = {
  skos: { bok: { c: [15, -55], k: [[205, 77], [288, 66], [373, 80]] }, gora: { c: [5, -60], k: [[-40, 48], [-115, 62], [-205, 74]] }, dol: { c: [5, -55], k: [[223, 75], [281, 52], [340, 60], [401, 70]] } },
  powrot: { bok: { c: [15, -42], k: [[203, 48], [288, 52], [365, 70], [388, 68]] }, gora: { c: [5, -60], k: [[154, 74], [215, 54], [285, 50], [338, 60], [384, 63]] }, dol: { c: [5, -55], k: [[5, 56], [38, 80], [90, 62], [168, 76]] } },
  oddolu: { bok: { c: [10, -50], k: [[142, 83], [72, 58], [5, 70], [-68, 80]] }, gora: { c: [5, -60], k: [[85, 72], [20, 50], [-33, 53], [-90, 80]] }, dol: { c: [5, -50], k: [[155, 69], [95, 46], [42, 46], [-10, 50], [-65, 66]] } },
  finisz: { bok: { c: [15, -60], k: [[216, 86], [287, 75], [345, 90], [401, 101]] }, gora: { c: [5, -70], k: [[200, 40], [280, 74], [340, 56], [395, 53]] }, dol: { c: [5, -60], k: [[243, 74], [290, 58], [360, 68], [426, 102]] } },
  // v745: atak z ładowania. Szeroki idzie nisko przed bohaterem i owija się za niego, ciężki spada znad głowy w ziemię
  szeroki: { bok: { c: [12, -52], k: [[150, 88], [110, 72], [54, 70], [9, 86], [-32, 82], [-79, 70], [-125, 62]] }, gora: { c: [5, -60], k: [[51, 86], [30, 82], [4, 74], [-32, 66], [-93, 62], [-139, 70], [-164, 78]] }, dol: { c: [5, -52], k: [[162, 86], [141, 82], [108, 68], [44, 66], [4, 74], [-20, 78], [-42, 70]] } },
  ciezki: { bok: { c: [12, -52], k: [[-140, 90], [-102, 102], [-70, 92], [-30, 90], [8, 92], [40, 106]] }, gora: { c: [5, -60], k: [[-120, 66], [-96, 86], [-73, 92], [-45, 90], [-10, 80], [28, 78]] }, dol: { c: [5, -52], k: [[-105, 96], [-79, 76], [-24, 66], [30, 70], [66, 102]] } },
};
const OBROT_OD = { bok: 0, gora: -60, dol: 60 }, WYPAD = { bok: [[57, -37], [104, -32]], gora: [[30, -68], [55, -88]], dol: [[29, -21], [53, -3]] };   // pierwsza poza pierścienia; dłoń i sztych w pełnym wypadzie
const OSTRZE = { bok: [[-2, -62, -50, -97], [-10, -57, -71, -68]], gora: [[5, -65, 44, -86], [2, -56, 47, -53]], dol: [[-10, -65, -45, -115], [-16, -62, -62, -94]] };   // v745: rękojeść i sztych na początku i na końcu ładowania
// v750 (plan animacji, krok 4): smugi potworów tym samym pędzlem. k: droga pięści, łapy albo łba w pikselach od stóp, zwróconych w prawo; gr: grubość; od: w której części skoku rusza; czas: s
const POTWOR = {
  kolos: { od: 0.13, czas: 0.08, gasnie: 0.28, r: 'powrot', ton: [0.72, 0.68, 0.62], smugi: [{ gr: 44, k: [[-60, -160], [-78, -118], [-66, -58], [-36, -8]] }, { gr: 54, k: [[62, -162], [88, -122], [84, -60], [56, -6]] }] },
  bestia: { od: 0.34, czas: 0.08, gasnie: 0.2, r: 'skos', ton: [0.66, 0.7, 0.72], smugi: [0, 1, 2].map(i => ({ gr: 15, po: i * 0.012, k: [[36 - i * 9, -72 + i * 6], [72 - i * 11, -56 + i * 6], [80 - i * 13, -26 + i * 4], [62 - i * 14, 0]] })) },
  pelzacz: { od: 0.08, czas: 0.12, gasnie: 0.24, r: 'powrot', ton: [0.58, 0.6, 0.55], smugi: [{ gr: 32, k: [[22, -90], [58, -86], [80, -52], [72, -8]] }] },
};
const gladko = (k, s) => { const n = k.length - 1, x = Math.min(n - 1e-6, Math.max(0, s * n)), i = Math.floor(x), t = x - i, p = j => k[Math.max(0, Math.min(n, j))], f = o => { const a = p(i - 1)[o], b = p(i)[o], c = p(i + 1)[o], d = p(i + 2)[o]; return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); }; return [f(0), f(1)]; };
const N = 64, M = 9;   // N odcinków wzdłuż drogi, M punktów w poprzek (przy dwóch brzegi ząbkowały na łuku)
const RZADKI = { powrot: 0.42, pchniecie: 0.3, oddolu: 0.42, obrot: 0.5 };   // v754 (uwaga Groka): środek białych łuków jak suchy pędzel, prześwituje przez niego ziemia
const GRUNT = { pekniecie: [0, 311], zarPek: [315, 311], bryzg: [630, 448] };   // v747: w grafika/grunt-mocny.webp (narzedzia/animacje/grunt_mocny.py): y, wysokość; szerokość 520
// v747 (Sal: „bardziej te smugi wtopić w otoczenie, na początku jest ucięte”): własny cieniownik smug i rozbryzgów. aKrycie: ile pędzla zostało w tym miejscu; ogon i koniec
// życia rwą się na suche pociągnięcia zamiast równej krawędzi i równej przezroczystości. Biel i szarość są przygaszone do nocy (uTon), żar i krew świecą jak na rysunku.
const VS = `attribute vec2 aVertexPosition; attribute vec2 aTextureCoord; attribute float aKrycie; uniform mat3 translationMatrix; uniform mat3 projectionMatrix; uniform vec4 uRama; varying vec2 vUv; varying vec2 vL; varying float vK;
void main() { gl_Position = vec4((projectionMatrix * translationMatrix * vec3(aVertexPosition, 1.0)).xy, 0.0, 1.0); vL = aTextureCoord; vUv = uRama.xy + aTextureCoord * uRama.zw; vK = aKrycie; }`;
const FS = `varying vec2 vUv; varying vec2 vL; varying float vK; uniform sampler2D uSampler; uniform vec3 uTon; uniform vec3 uBarwa; uniform vec2 uZiarno; uniform float uAlfa; uniform float uKrew; uniform float uRzad;
float los(vec2 p) { p = fract(p * vec2(0.1031, 0.1137)); p += dot(p, p.yx + 23.19); return fract((p.x + p.y) * p.x * 7.13); }
float szum(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(los(i), los(i + vec2(1.0, 0.0)), f.x), mix(los(i + vec2(0.0, 1.0)), los(i + vec2(1.0, 1.0)), f.x), f.y); }
void main() { vec4 c = texture2D(uSampler, vUv); vec3 k = c.rgb / max(c.a, 0.004); float n = 0.6 * szum(vL * uZiarno) + 0.4 * szum(vL * uZiarno * 2.3 + 7.0), sw = smoothstep(0.14, 0.42, max(k.r, max(k.g, k.b)) - min(k.r, min(k.g, k.b)));
  k = mix(k, vec3(k.r * 0.86, k.g * k.g * 0.42, k.b * 0.2 + 0.02), sw * uKrew); k *= mix(uTon, vec3(1.0), sw) * uBarwa; float mk = mix(0.44, 0.22, max(uKrew, smoothstep(0.1, 0.75, vK))), a = c.a * smoothstep(n - mk, n + mk, vK * (1.0 + 2.0 * mk) - mk) * mix(smoothstep(0.0, 0.45, vK), 1.0, uKrew) * uAlfa * (1.0 - (0.34 + uRzad * (0.55 + 0.9 * (szum(vec2(vL.x * 7.0, vL.y * 34.0)) - 0.5))) * (1.0 - sw) * smoothstep(0.35, 0.85, min(k.r, min(k.g, k.b)))); gl_FragColor = vec4(k * a, a); }`;
export function zrobSmugiCiec(P, nad, ziemia, { renderer = null, pyl = null, woda = null, scena = null } = {}) {
  const tex = {}, pl = {}, L = [], R = []; const S = { gotowe: false };
  const GL = !!renderer && renderer.type === P.RENDERER_TYPE.WEBGL, bg = P.BaseTexture.from(new URL('../grafika/grunt-mocny.webp', import.meta.url).href, { mipmap: P.MIPMAP_MODES.ON });
  const bs = P.BaseTexture.from(new URL('../grafika/smugi-ciec.webp', import.meta.url).href, { mipmap: P.MIPMAP_MODES.ON }), bm = P.BaseTexture.from(new URL('../grafika/smugi-mocny.webp', import.meta.url).href, { mipmap: P.MIPMAP_MODES.ON }), br = P.BaseTexture.from(new URL('../grafika/rozbryzgi-ciec.webp', import.meta.url).href, { mipmap: P.MIPMAP_MODES.ON });
  const spr = () => { if (!bs.valid || !br.valid || !bm.valid || !bg.valid || S.gotowe) return; for (const n in GRUNT) pl[n] = new P.Texture(bg, new P.Rectangle(0, GRUNT[n][0], 520, GRUNT[n][1])); for (const n in RZAD) tex[n] = new P.Texture(RZAD[n][2] ? bm : bs, new P.Rectangle(0, RZAD[n][0], 900, RZAD[n][1])); for (const n in PLAMA) pl[n] = new P.Texture(br, new P.Rectangle(0, PLAMA[n][0], 300, PLAMA[n][1])); S.gotowe = true; };
  for (const b of [bs, br, bm, bg]) { b.on('loaded', spr); b.on('error', () => console.warn('[v742] brak grafiki smug')); } spr();
  const idx = new Uint16Array(N * (M - 1) * 6); for (let i = 0; i < N; i++) for (let j = 0; j < M - 1; j++) { const n = i * M + j; idx.set([n, n + 1, n + M, n + 1, n + M + 1, n + M], (i * (M - 1) + j) * 6); }
  let program = null; const rgb = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255], TON = [0.8, 0.77, 0.71], STAL = [0.56, 0.54, 0.55];   // v752 (Sal: „musi być ten styl berserka”): atak z ładowania to ciemna stal, tusz i żar koloru krwi
  const siatka = (t, geo, ziarno, barwa, ton = TON, krew = 0, rzad = 0) => { const f = t.frame, B = t.baseTexture; program = program || P.Program.from(VS, FS, 'smugi-ciec');
    return new P.Mesh(geo, new P.Shader(program, { uSampler: B, uRama: new Float32Array([f.x / B.width, f.y / B.height, f.width / B.width, f.height / B.height]), uZiarno: new Float32Array(ziarno), uTon: new Float32Array(ton), uBarwa: new Float32Array(rgb(barwa)), uKrew: krew, uRzad: rzad, uAlfa: 1 })); };
  S.arkusze = [bs, bm, br, bg]; S.wzor = () => GL && S.gotowe ? new P.Shader(program = program || P.Program.from(VS, FS, 'smugi-ciec'), { uSampler: bs, uRama: new Float32Array(4), uZiarno: new Float32Array(2), uTon: new Float32Array(3), uBarwa: new Float32Array(3), uKrew: 0, uRzad: 0, uAlfa: 1 }) : null;   // v863: arkusze i program smug wgrywają się zawczasu; wcześniej przy pierwszym cięciu, 70–140 ms w środku walki
  // punkt drogi sztychu, s: 0…1
  const punkt = (w, s) => { if (w.k0) { const [x, y] = gladko(w.k0, s); return [x * w.znak, y]; }
    if (w.r === 'pchniecie') return [w.od[0] + (w.do[0] - w.od[0]) * s, w.od[1] + (w.do[1] - w.od[1]) * s];
    let x, y, c; if (w.r === 'obrot') { c = [0, -42]; const a = (OBROT_OD[w.kier] + 372 * s) * RAD, r = 84 * w.skala; x = Math.cos(a) * r; y = Math.sin(a) * r * 0.5; }
    else { const D = DROGI[w.r][w.kier], [a, r0] = gladko(D.k, s), r = (r0 - GRUBOSC[w.r] * 0.22) * w.skala; c = D.c; x = Math.cos(a * RAD) * r; y = Math.sin(a * RAD) * r; }
    const p = w.pochyl, q = Math.cos(p), z = Math.sin(p); return [w.znak * (c[0] + x * q - y * z), c[1] + x * z + y * q];
  };
  // r: które cięcie, kier: bok | gora | dol, znak: -1 = w lewo, kat: kierunek ciosu w świecie, zasieg: miecza w pikselach
  S.tnij = (b, r, kier, znak, kat, zasieg, barwa) => {
    if (!S.gotowe) return false; const pion = Math.atan2(Math.sin(kat) * PERSP, Math.abs(Math.cos(kat)));
    const w = { b, c: b.cios, r, kier, znak, kat, t: 0, po: 0, x: b.x, y: b.y, skala: Math.max(0.95, Math.min(1.25, zasieg / 110)), pochyl: kier === 'bok' ? pion * 0.45 : 0 };
    if (r === 'pchniecie') { const [d, s] = WYPAD[kier], m = Math.atan2(s[1] - d[1], (s[0] - d[0]) * znak), cel = Math.atan2(Math.sin(kat) * PERSP, Math.cos(kat)), k = m + Math.atan2(Math.sin(cel - m), Math.cos(cel - m)) * (kier === 'bok' ? 0.7 : 0.5), l = zasieg * (kier === 'bok' ? 1.4 : 1.1); w.od = [d[0] * znak - Math.cos(k) * 26, d[1] - Math.sin(k) * 26]; w.do = [w.od[0] + Math.cos(k) * l, w.od[1] + Math.sin(k) * l]; }
    // tuszowy brzeg ma być po zewnętrznej: sprawdzam raz, po której stronie drogi leży środek zamachu
    const g = r === 'pchniecie' ? null : r === 'obrot' ? [0, -42] : DROGI[r][kier].c, [ax, ay] = punkt(w, 0.48), [bx, by] = punkt(w, 0.52); w.str = g && (by - ay) * (g[0] * znak - ax) - (bx - ax) * (g[1] - ay) > 0 ? -1 : 1;
    const moc = r === 'ciezki' || r === 'szeroki'; zbuduj(w, moc ? 0xffffff : barwa, moc ? STAL : undefined, moc || r === 'finisz' ? 1 : 0); w.m.zIndex = b.y + (kier === 'dol' ? 46 : kier === 'gora' ? 0.5 : 24); return true;
  };
  // v750: smuga potwora. n: kolos | bestia | pelzacz (drogi wyżej) albo { ostrze | pazury, x, y, r, odDolu } dla reszty: łuk przed postacią. znak: -1 = w lewo
  S.odPotwora = n => POTWOR[n]?.od;
  S.potwor = (e, n, znak, z, o = {}) => { if (!S.gotowe) return false; const T = POTWOR[n] || { czas: 0.09, gasnie: 0.2, r: 'skos', ton: o.pazury ? [0.62, 0.5, 0.45] : [0.66, 0.7, 0.74], smugi: (o.pazury ? [-1, 0, 1] : [0]).map(i => ({ gr: o.pazury ? 12 : 21, po: (i + 1) * 0.012, k: (o.odDolu ? [50, 5, -45, -95, -125] : [-125, -95, -45, 5, 50]).map(a => [o.x + Math.cos(a * RAD) * o.r * (1 - 0.1 * Math.abs(i)), o.y + i * 13 + Math.sin(a * RAD) * o.r * 0.8]) })) };
    for (const p of T.smugi) { const w = { b: e, c: null, wl: T.czas, gas: T.gasnie, gr: p.gr, k0: p.k, r: T.r, znak, t: -(p.po || 0), po: 0, x: e.x, y: e.y, skala: 1, moc: 0.85 }, sr = p.k.reduce((a, q) => [a[0] + q[0] / p.k.length, a[1] + q[1] / p.k.length], [0, 0]), [ax, ay] = punkt(w, 0.48), [bx, by] = punkt(w, 0.52);
      w.str = (by - ay) * (sr[0] * znak - ax) - (bx - ax) * (sr[1] - ay) > 0 ? -1 : 1; zbuduj(w, o.barwa, o.barwa != null ? [1, 1, 1] : T.ton); w.m.zIndex = z; }
    return true; };
  const zbuduj = (w, barwa, ton, krew) => { const r = w.r; w.v = new Float32Array((N + 1) * M * 2); w.uv = new Float32Array((N + 1) * M * 2); w.k = new Float32Array((N + 1) * M).fill(1);
    if (GL) { w.g = new P.Geometry().addAttribute('aVertexPosition', new P.Buffer(w.v, false), 2).addAttribute('aTextureCoord', new P.Buffer(w.uv, false), 2).addAttribute('aKrycie', new P.Buffer(w.k, false), 1).addIndex(idx); w.m = siatka(tex[r], w.g, [5, RZAD[r][1] / 5], barwa ?? 0xffffff, ton, krew, RZADKI[r] || 0); }
    else { w.m = new P.SimpleMesh(tex[r], w.v, w.uv, idx, P.DRAW_MODES.TRIANGLES); w.m.autoUpdate = true; if (barwa != null) w.m.tint = barwa; }
    (scena || nad).addChild(w.m); L.push(w); uloz(w, 0.12, 0); };
  const uloz = (w, do_, od, q = 0) => { const ogon = 0.1 + 0.42 * (do_ - od), sz = (w.gr ?? GRUBOSC[w.r] * w.skala) / 2, e = 0.004; w.m.position.set(w.x, w.y);
    for (let i = 0; i <= N; i++) { const s = od + (do_ - od) * i / N, [x, y] = punkt(w, s), [x0, y0] = punkt(w, Math.max(0, s - e)), [x1, y1] = punkt(w, Math.min(1, s + e)), d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = (y1 - y0) / d * sz * w.str, ny = -(x1 - x0) / d * sz * w.str, g = GL ? Math.min(1, 0.62 + (s - od) / 0.3) : Math.min(1, 0.1 + (s - od) / 0.26), u = Math.max(0, 1 - (do_ - s)); const kr = Math.max(0, Math.min(1, (s - od) / ogon) * (1 - q * (1.25 - 0.45 * (s - od) / Math.max(0.05, do_ - od))) * (w.r === 'pchniecie' ? 1 : Math.min(1, 0.3 + (do_ - s) / 0.15))) * (w.r === 'obrot' ? 1 - 0.34 * Math.max(0, Math.min(1, (y + 46) / 34)) : 1);   // v754: przy obrocie część łuku przed bohaterem jest rzadsza, żeby nie zasłaniała dołu
      for (let j = 0; j < M; j++) { const h = (1 - 2 * j / (M - 1)) * g, n = i * M + j; w.v[n * 2] = x + nx * h; w.v[n * 2 + 1] = y + ny * h; w.uv[n * 2] = u; w.uv[n * 2 + 1] = 0.5 - h / 2; w.k[n] = kr; } }   // zwężenie przycina rysunek, a nie zgniata (zgnieciony ząbkował); rysunek nie ściska się, gdy smuga jest krótka: widać tyle ogona, ile już powstało
    if (GL) for (const b of w.g.buffers) { if (b.data !== idx && !b.index) b.update(); } else { w.m.vertices = w.v; w.m.uvBuffer.update(); } };
  // rozbryzg przy pierwszym trafieniu cięcia: x, y to miejsce rany, yz: ziemia pod wrogiem, kat: kierunek ciosu
  const KW = new Uint16Array([0, 1, 2, 1, 3, 2]), plama = (n, x, y, szer, czas, o = {}) => { const t = pl[n], W0 = t.frame.width, H0 = t.frame.height, ax = o.ax ?? 0.5, ay = o.ay ?? 0.5; let s, kr = null;
    if (GL) { kr = new P.Buffer(new Float32Array([1, 1, 1, 1]), false); s = siatka(t, new P.Geometry().addAttribute('aVertexPosition', new P.Buffer(new Float32Array([-ax * W0, -ay * H0, (1 - ax) * W0, -ay * H0, -ax * W0, (1 - ay) * H0, (1 - ax) * W0, (1 - ay) * H0])), 2).addAttribute('aTextureCoord', new P.Buffer(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1])), 2).addAttribute('aKrycie', kr, 1).addIndex(KW), [9, 9 * H0 / W0], o.barwa ?? 0xffffff, o.ton || TON, o.krew || 0); }
    else { s = new P.Sprite(t); s.anchor.set(ax, ay); if (o.barwa != null) s.tint = o.barwa; } if (o.dodaj) s.blendMode = P.BLEND_MODES.ADD; s.position.set(x, y); s.rotation = o.kat || 0; (o.dol ? ziemia : scena || nad).addChild(s); s.zIndex = (o.z ?? y) + 8; R.push({ s, kr, k: szer / W0, t: -(o.po || 0), czas, lustro: o.lustro ? -1 : 1, o }); s.visible = false; };
  S.traf = (r, x, y, yz, kat) => { if (!S.gotowe) return; const ek = Math.atan2(Math.sin(kat) * PERSP, Math.cos(kat)), los = Math.random() * TAU, tyl = Math.sin(kat) < -0.55 ? 1 : 0;
    if (r === 'pchniecie') plama('przebicie', x, y, 120, 0.2, { z: yz + 10, kat: ek, ax: 0.12 });
    else if (r === 'obrot') plama('tusz', x, y, 74, 0.2, { z: yz + 10, kat: los });
    else if (r === 'oddolu') plama('ziemia', x, yz + 4, 92, 0.3, { dol: Math.sin(kat) < -0.55, ay: 0.94, lustro: Math.cos(kat) < 0, z: yz + 10 });
    else if (r === 'finisz') { plama('uderzenie', x, yz + 2, 170, 0.42, { dol: true, ay: 0.62 }); plama('zar', x, y, Math.sin(kat) < -0.55 ? 78 : 96, 0.3, { krew: 1, z: yz + 10, kat: los }); }
    else if (r === 'szeroki') { plama('tusz', x, y - tyl * 12, tyl ? 60 : 96, 0.24, { z: yz + 10, kat: los }); plama('ziemia', x, yz + 4, 84, 0.3, { dol: Math.sin(kat) < -0.55, ay: 0.94, lustro: Math.cos(kat) < 0, z: yz + 10 }); }
    else if (r === 'ciezki') { plama('tusz', x, y - tyl * 16, tyl ? 62 : 110, 0.26, { z: yz + 10, kat: los }); plama('zar', x, y - tyl * 16, tyl ? 72 : 116, 0.36, { krew: 1, z: yz + 10, kat: los }); }
    else plama('gwiazda', x, y, r === 'powrot' ? 66 : 58, 0.14, { z: yz + 10, kat: los }); };
  // v745: ciężki cios bije w ziemię zawsze, także gdy nikogo nie trafi; x, y: miejsce uderzenia
  S.grunt = (x, y, kat, traf = false) => { if (!S.gotowe) return; const tyl = Math.sin(kat) < -0.55, lustro = Math.cos(kat) < 0;   // v747: rysy leżą w ziemi i zostają na chwilę, w szczelinach stygnie żar; bryzg jest z ziemi i pyłu, bez białego błysku i bez krwi
    if (woda && woda(x, y)) { plama('bryzg', x, y + 10, 150, 0.5, { dol: tyl, ay: 0.95, lustro, trwa: 0.25, rosnie: true, moc: 0.75, barwa: 0x86a8a4 }); if (pyl) pyl(x, y, kat, true); return; }   // w wodzie nie ma rys ani żaru: słup wody i kręgi
    plama('pekniecie', x, y + 2, 236, 2.6, { dol: true, ay: 0.6, lustro, stoi: 0.1, trwa: 0.45 });   // v754 (uwaga Groka): żar i czerwień w szczelinach tylko wtedy, gdy cios kogoś trafił; w pustą ziemię samo ciemne pęknięcie i pył
    if (traf) plama('zarPek', x, y + 2, 236, 1.25, { dol: true, ay: 0.6, lustro, stoi: 0.1, trwa: 0.12, dodaj: true, moc: 0.4, krew: 1, ton: [1, 1, 1], barwa: 0xffd0c0 });
    plama('bryzg', x, y + 10, 148, 0.5, { dol: tyl, ay: 0.95, lustro, trwa: 0.3, rosnie: true, moc: 0.95, ton: [0.95, 0.95, 0.95] }); if (pyl) pyl(x, y, kat); };
  // v754 (uwaga Groka): drobiny ziemi, drzazgi i krople tuszu strzelają w stronę cięcia na mgnienie przed pęknięciem
  const O = []; let gO = null; const DROB = [0x0b0a0a, 0x0b0a0a, 0x2a2119, 0x4a3b2b, 0x6b5a45];
  S.odlamki = (x, y, kat) => { if (!S.gotowe) return; const mokro = woda && woda(x, y); if (!gO) (scena || nad).addChild(gO = new P.Graphics()); gO.z0 = y + 30; for (let i = 0; i < 26; i++) { const a = kat + (Math.random() + Math.random() - 1) * 0.75, v = 120 + Math.random() * 300; O.push({ x: x - Math.cos(kat) * 14 + (Math.random() - 0.5) * 18, y: y + (Math.random() - 0.5) * 8, z: 2 + Math.random() * 8, vx: Math.cos(a) * v, vy: Math.sin(a) * v * PERSP, vz: 50 + Math.random() * 190, g: 0.9 + Math.random() * 1.9, kol: mokro ? (i % 2 ? 0x9db8b4 : 0x5f7a78) : DROB[i % 5], t: 0 }); } };
  const krokOdl = dt => { if (!O.length && !(gO && gO.pelne)) return; if (!gO) (scena || nad).addChild(gO = new P.Graphics()); gO.zIndex = Math.min(gO.z0 || 0, S.sufit - 0.4); gO.clear(); gO.pelne = O.length > 0;
    for (let i = O.length - 1; i >= 0; i--) { const p = O[i]; p.t += dt; const h = Math.exp(-dt * 2.2); p.vx *= h; p.vy *= h; p.vz -= 620 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.z <= 0 || p.t > 0.7) { O.splice(i, 1); continue; }
      const dx = p.vx * 0.028, dy = p.vy * 0.028 - p.vz * 0.028, l = Math.hypot(dx, dy) || 1, k = Math.max(1, 2.4 / l), x = p.x, y = p.y - p.z, bx = x - dx * k, by = y - dy * k, nx = -dy / l * p.g, ny = dx / l * p.g; gO.beginFill(p.kol, 0.92); gO.drawPolygon([bx, by, x - dx * 0.3 + nx, y - dy * 0.3 + ny, x, y, x - dx * 0.3 - nx, y - dy * 0.3 - ny]); gO.endFill(); } };
  // v745: ładowanie. Tusz i żar schodzą się z ziemi do ostrza, a przy pełnym ostrze się żarzy. n: naładowanie 0…1
  const D = []; let gD = null, nr = 0, peln = false;
  const ostrze = (kier, znak, n, u) => { const [a, b] = OSTRZE[kier], m = i => a[i] + (b[i] - a[i]) * Math.min(1, n), h = 0.25 + 0.75 * u; return [znak * (m(0) + (m(2) - m(0)) * h), m(1) + (m(3) - m(1)) * h]; };
  S.laduj = (b, kier, znak, n, dt) => { if (!S.gotowe) return; if (!gD) (scena || nad).addChild(gD = new P.Graphics()); gD.zIndex = b.y + 6;
    nr += dt * (26 + 34 * n); while (nr > 1) { nr--; const a = Math.random() * TAU, r = 42 + Math.random() * 46, u = Math.random(), tusz = Math.random() < 0.55 - 0.25 * n;
      D.push({ b, x: b.x + Math.cos(a) * r, y: b.y + Math.sin(a) * r * 0.55, kier, znak, n, u, t: 0, czas: 0.3 + Math.random() * 0.22, tusz, g: tusz ? 1.6 + Math.random() * 2 : 0.9 + Math.random() * 1.1, luk: (Math.random() - 0.5) * 46 }); }
    if (n >= 1 && !peln) { peln = true; const [x, y] = ostrze(kier, znak, 1, 1); plama('gwiazda', b.x + x, b.y + y, 62, 0.16, { z: b.y + 6, kat: Math.random() * TAU }); plama('zar', b.x + x * 0.8, b.y + y * 0.95, 58, 0.26, { krew: 1, z: b.y + 6, kat: Math.random() * TAU }); }
    if (n < 1) peln = false;
    if (n >= 1 && Math.random() < dt * 26) { const u = Math.random(), [x, y] = ostrze(kier, znak, 1, u); D.push({ b, x: b.x + x, y: b.y + y, wzlot: true, t: 0, czas: 0.45 + Math.random() * 0.3, g: 0.8 + Math.random() * 0.9, luk: (Math.random() - 0.5) * 22 }); } };
  const krokLad = dt => { if (!gD) return; gD.clear(); for (let i = D.length - 1; i >= 0; i--) { const p = D[i]; p.t += dt; const q = p.t / p.czas; if (q >= 1) { D.splice(i, 1); continue; }
      const gdzie = f => { if (p.wzlot) return [p.x + p.luk * f, p.y - 34 * f]; const e = f * f, [ox, oy] = ostrze(p.kier, p.znak, p.n, p.u), k = Math.sin(f * Math.PI) * p.luk; return [p.x + (p.b.x + ox - p.x) * e + k, p.y + (p.b.y + oy - p.y) * e]; };
      const [x, y] = gdzie(q), [x0, y0] = gdzie(Math.max(0, q - (p.wzlot ? 0.08 : 0.17))), a = Math.min(1, q * 5, (1 - q) * 4);
      const l = Math.hypot(x - x0, y - y0) || 1, ostro = (g, k, al, od) => { const nx = -(y - y0) / l * g, ny = (x - x0) / l * g, bx = x0 + (x - x0) * od, by = y0 + (y - y0) * od, mx = bx + (x - bx) * 0.7, my = by + (y - by) * 0.7; gD.beginFill(k, al); gD.drawPolygon([bx, by, mx + nx, my + ny, x, y, mx - nx, my - ny]); gD.endFill(); };   // pociągnięcie pędzla: cienki ogon, grubszy przód
      if (p.tusz) ostro(p.g * 0.75, 0x0b0a0a, a * 0.85, 0); else { ostro(p.g * 1.2, 0xa3120a, a * 0.7, 0); ostro(p.g * 0.6, 0xff5a34, a, 0.35); } } };
  S.sufit = Infinity;   // v754 (uwaga Groka): najniższa podstawa drzewa, które zasłania bohatera. Smugi i rozbryzgi rysują się pod jego koroną
  S.krok = dt => { krokLad(dt); krokOdl(dt); if (gD) gD.zIndex = Math.min(gD.zIndex, S.sufit - 0.4); for (const w of L) { w.z ??= w.m.zIndex; w.m.zIndex = w.wl ? w.z : Math.min(w.z, S.sufit - 0.4); } for (const p of R) if (!p.o.dol) { p.z ??= p.s.zIndex; p.s.zIndex = Math.min(p.z, S.sufit - 0.4); }
    for (let i = L.length - 1; i >= 0; i--) { const w = L[i], C = w.c, tnie = w.wl ? w.t < w.wl && w.b.stan !== 'martwy' : w.b.cios === C && C.faza === 'ciecie', pr = !tnie ? 1 : w.wl ? Math.min(1, 0.12 + Math.max(0, w.t) / w.wl) : Math.min(1, 0.12 + C.t / C.czasCiecia * (w.r === 'obrot' ? 0.9 : 1.15)); w.t += dt; if (tnie) { w.x = w.b.x; w.y = w.b.y; }
      if (w.wl && w.t < 0) { w.m.visible = false; continue; } w.m.visible = true; if (w.r === 'ciezki' && !w.bum) { const u = C.faza === 'ciecie' ? C.t / C.czasCiecia : C.faza === 'powrot' && w.b.cios === C ? 1 : 0, [gx] = punkt(w, 1), k = w.kat, x = w.x + (w.kier === 'bok' ? gx : Math.cos(k) * 60 + gx * 0.3), y = w.y + (w.kier === 'bok' ? Math.sin(k) * 40 : w.kier === 'dol' ? 44 : -34);
        if (u > 0.45 && !w.odl) { w.odl = true; S.odlamki(x, y, k); } if (u > 0.85) { w.bum = true; S.grunt(x, y, k, C.trafienia > 0); } } if (!tnie || pr >= 1) w.po += dt;
      const q = w.po / (w.gas ?? GASNIE[w.r]); if (q >= 1 || w.t > 1.4) { w.m.destroy(); L.splice(i, 1); continue; }
      uloz(w, pr, w.r === 'pchniecie' ? q * 0.5 : w.r === 'obrot' ? Math.max(0, pr - 0.78) + q * 0.6 : q * q * (GL ? 0.6 : 0.8), q); const al = Math.min(1, (1 - q) * (GL ? 4 : 2.2)) * (w.moc ?? 0.96) * Math.min(1, 0.55 + w.t * 12); if (GL) w.m.shader.uniforms.uAlfa = al; else w.m.alpha = al; }
    for (let i = R.length - 1; i >= 0; i--) { const p = R[i], o = p.o; p.t += dt; const q = p.t / p.czas; if (q >= 1) { p.s.destroy(); R.splice(i, 1); continue; } if (q < 0) continue;
      const w = o.stoi ? 0.82 + 0.18 * Math.min(1, p.t / o.stoi) : 0.62 + 0.38 * Math.min(1, q * 4) + 0.1 * q, k = p.k * w, od = o.trwa ?? 0.5, zn = Math.max(0, (q - od) / (1 - od)); p.s.visible = true;
      p.s.scale.set(k * p.lustro, k * (o.rosnie ? 0.55 + 0.45 * Math.min(1, p.t / 0.09) : 1)); const m = o.moc ?? 1;
      if (p.kr) { p.kr.data.fill(1 - zn * 0.92); p.kr.update(); p.s.shader.uniforms.uAlfa = m * Math.min(1, (1 - q) * 4); } else p.s.alpha = m * (1 - zn); }
  };
  return S;
}
