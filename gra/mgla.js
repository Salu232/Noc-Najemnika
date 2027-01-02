// v555 (Sal 22 XII: „da się zrobić, żeby ta mgła żyła na cmentarzu, poruszała się?”): żywa mgła lokacji z wzorców.
// Poziome pasy co 56 j. ziemi sortują się z postaciami (zIndex = y ziemi), więc mgła jest i przed bohaterem, i za nim. W każdym pasie szum
// płynie z wiatrem i zawija się; gęstość z mapy wzorca (w.gestosc, narzedzia/plac/wzorzec.py: tam, gdzie Sal namalował mgłę).
// Bohater i wrogowie rozpychają ją (dziury w wierzchołkach), po bohaterze zostaje ślad, który zamyka się w ok. 3 s. Przy ogniu mgła jest ciepła.
// v556 (Sal: „mleczne plamy”, „świeci jaśniej niż nagrobki”): słabsza o 38%, kolor chłodny, przygaszony szaro-niebieski, ciemniejszy od kamienia.
const DZIUR = 14, SWIATEL = 6, PAS = 56, NAD = 124, POD = 20, KOL = 32, RZEDY = [0, 0.14, 0.4, 0.7, 1];
const WIERZCH = `
precision highp float;
attribute vec2 aVertexPosition; attribute vec3 aDane;
uniform mat3 projectionMatrix; uniform mat3 translationMatrix;
uniform vec4 uDziury[${DZIUR}]; uniform vec4 uSwiatla[${SWIATEL}];
varying vec2 vS; varying vec4 vD; varying vec2 vP;
void main() {
  vec2 z = vec2(aVertexPosition.x, aDane.x); float g = 1.0, c = 0.0; vec2 p = vec2(0.0);
  for (int i = 0; i < ${DZIUR}; i++) { vec4 q = uDziury[i]; if (q.w < 0.01) continue; vec2 d = (z - q.xy) * vec2(1.0, 1.75) / q.z; float k = exp(-dot(d, d)) * q.w; g *= 1.0 - k; p += d * k; }
  for (int i = 0; i < ${SWIATEL}; i++) { vec4 q = uSwiatla[i]; if (q.w < 0.01) continue; vec2 d = (z - q.xy) * vec2(1.0, 1.5) / q.z; c += exp(-dot(d, d)) * q.w; }
  vS = vec2(aVertexPosition.x, aVertexPosition.y * 1.35 + aDane.x * 1.9) / 640.0;
  vD = vec4(aDane.y, aDane.z * g, min(c, 1.0), 0.0); vP = p * 0.1;
  gl_Position = vec4((projectionMatrix * translationMatrix * vec3(aVertexPosition, 1.0)).xy, 0.0, 1.0);
}`;
const KAWALEK = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vS; varying vec4 vD; varying vec2 vP;
uniform sampler2D uSzum; uniform vec4 uCzas; uniform vec4 uCzas2; uniform vec3 uKolor; uniform vec3 uCieply; uniform float uSila;
void main() {
  if (vD.y < 0.01) discard;
  vec2 w = texture2D(uSzum, vS * 0.8 + uCzas2.xy).gb - 0.5;
  float n = texture2D(uSzum, vS + w * 0.2 - vP + uCzas.xy).r, m = texture2D(uSzum, vS * 2.3 + w * 0.34 - vP * 1.6 + uCzas.zw).g;
  float a = smoothstep(0.30, 0.80, n * 0.68 + m * 0.42 - 0.05 + (vD.y - 0.5) * 0.22);
  float szczyt = 0.34 + 0.72 * n * n + 0.18 * m, pr = smoothstep(0.0, 0.15, vD.x) * (1.0 - smoothstep(szczyt * 0.25, szczyt, vD.x));
  float al = min(a * pr * vD.y * uSila * 0.62, 0.5);   // v556 (Sal): 38% słabsza, żeby nakładające się pasy nie robiły mlecznych plam
  vec3 k = mix(uKolor * (0.82 + 0.36 * m), uCieply, vD.z * 0.75);
  gl_FragColor = vec4(k * al, al);
}`;

// kafelkowany szum 256×256: R gęstość (duże kłęby), G drobniejszy, B do zawijania
export function szum() {
  let z = 20261222; const los = () => { z = (z * 1664525 + 1013904223) >>> 0; return z / 4294967296; };
  const N = 256, o = new Uint8Array(N * N * 4), kanal = (okt, k) => {
    const s = new Float32Array(N * N); let amp = 1;
    for (const f of okt) {   // szum gradientowy o okresie f, więc brzegi pasują do siebie
      const gx = new Float32Array(f * f), gy = new Float32Array(f * f); for (let i = 0; i < f * f; i++) { const a = los() * Math.PI * 2; gx[i] = Math.cos(a); gy[i] = Math.sin(a); }
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const u = x / N * f, v = y / N * f, i = u | 0, j = v | 0, a = u - i, b = v - j, i1 = (i + 1) % f, j1 = (j + 1) % f, A = a * a * a * (a * (a * 6 - 15) + 10), B = b * b * b * (b * (b * 6 - 15) + 10);
        const g = (p, q, c, d) => gx[q * f + p] * c + gy[q * f + p] * d, t0 = g(i, j, a, b), t1 = g(i1, j, a - 1, b), t2 = g(i, j1, a, b - 1), t3 = g(i1, j1, a - 1, b - 1);
        s[y * N + x] += amp * ((t0 + (t1 - t0) * A) * (1 - B) + (t2 + (t3 - t2) * A) * B);
      }
      amp *= 0.52;
    }
    let sr = 0, od = 0; for (const q of s) sr += q; sr /= s.length; for (const q of s) od += (q - sr) ** 2; od = Math.sqrt(od / s.length) || 1;
    for (let i = 0; i < s.length; i++) o[i * 4 + k] = Math.max(0, Math.min(255, 128 + (s[i] - sr) / od * 50));
  };
  kanal([4, 8, 16, 32], 0); kanal([7, 14, 28, 56], 1); kanal([5, 10, 20], 2); for (let i = 3; i < o.length; i += 4) o[i] = 255;
  return o;
}

export function zrobMgle(P, wzorce, aktorzy) {
  const L = wzorce.filter(w => w.gestosc); if (!L.length) return null;
  const T = P.Texture.fromBuffer(szum(), 256, 256, { wrapMode: P.WRAP_MODES.REPEAT, scaleMode: P.SCALE_MODES.LINEAR, mipmap: P.MIPMAP_MODES.OFF, alphaMode: P.ALPHA_MODES.NPM });
  const U = { uSzum: T, uDziury: new Float32Array(DZIUR * 4), uSwiatla: new Float32Array(SWIATEL * 4), uCzas: new Float32Array(4), uCzas2: new Float32Array(4), uKolor: new Float32Array([0.36, 0.43, 0.50]), uCieply: new Float32Array([0.46, 0.33, 0.24]), uSila: 1 };
  const sh = P.Shader.from(WIERZCH, KAWALEK, U), slad = []; let ost = 0;
  const pasy = L.flatMap(w => {
    const G = w.gestosc, o = [], ile = (x, y) => {   // gęstość z siatki, między komórkami płynnie
      const u = Math.max(0, Math.min(G.w - 1.001, (x - G.x) / G.k - 0.5)), v = Math.max(0, Math.min(G.h - 1.001, (y - G.y) / G.k - 0.5)), i = u | 0, j = v | 0, a = u - i, b = v - j, q = (p, r) => G.d.charCodeAt(r * G.w + p) - 48;
      return ((q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b) / 9 * (w.mglaMoc ?? 1); };
    // pas mgły leży cały przed murem albo cały za nim: tam, gdzie linia płotu przecina pas, mgła rzednie do zera, żeby nie było pionowego cięcia
    const przyMurze = (x, y) => { let m = 1; for (const q of w.linie || []) for (let i = 1; i < q.length; i++) { const [a, b] = q[i - 1][0] < q[i][0] ? [q[i - 1], q[i]] : [q[i], q[i - 1]]; if (x < a[0] - 16 || x > b[0] + 16 || b[0] - a[0] < 1) continue;
      const d = Math.min(1, Math.abs(y - (a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))))) / 58); m = Math.min(m, d * d * (3 - 2 * d)); } return m; };
    for (let y = G.y + PAS / 2; y < G.y + G.h * G.k; y += PAS) {
      const n = Math.ceil(G.w * G.k / KOL), gest = Array.from({ length: n + 1 }, (_, i) => ile(G.x + i * KOL, y) * przyMurze(G.x + i * KOL, y)); let a = gest.findIndex(q => q > 0.02), b = n; if (a < 0) continue; while (gest[b] <= 0.02) b--;
      a = Math.max(0, a - 1); b = Math.min(n, b + 1); const R = RZEDY.length, m = b - a + 1, poz = new Float32Array(m * R * 2), dane = new Float32Array(m * R * 3), ind = new Uint16Array((m - 1) * (R - 1) * 6); let t = 0;
      for (let i = 0; i < m; i++) for (let r = 0; r < R; r++) { const k = i * R + r, h = RZEDY[r]; poz[k * 2] = G.x + (a + i) * KOL; poz[k * 2 + 1] = y + POD - h * (POD + NAD); dane[k * 3] = y; dane[k * 3 + 1] = h; dane[k * 3 + 2] = i === 0 || i === m - 1 ? 0 : gest[a + i];
        if (i < m - 1 && r < R - 1) { ind.set([k, k + 1, k + R, k + 1, k + R + 1, k + R], t); t += 6; } }
      const s = new P.Mesh(new P.Geometry().addAttribute('aVertexPosition', poz, 2).addAttribute('aDane', dane, 3).addIndex(ind), sh); s.zIndex = y; s.eventMode = 'none'; aktorzy.addChild(s);
      o.push({ s, w, x0: poz[0], x1: poz[(m - 1) * R * 2], y });
    }
    return o;
  });
  // widok: { L, P, G, D } brzegi ekranu w świecie; sila 0..1
  return { pasy, U, krok(dt, czas, sila, widok, b, wrogowie) {
    let jest = false, blisko = null; for (const p of pasy) { const v = sila > 0.01 && p.x1 > widok.L && p.x0 < widok.P && p.y + POD > widok.G && p.y - NAD < widok.D; p.s.visible = v; if (v) { jest = true; blisko = p.w; } }
    for (const q of slad) q.t += dt; while (slad.length && slad[0].t > 3) slad.shift();
    if (!jest) { slad.length = 0; return; }
    if (czas - ost > 0.26 || czas < ost) { const o = slad[slad.length - 1]; if (!o || Math.hypot(o.x - b.x, o.y - b.y) > 22) slad.push({ x: b.x, y: b.y, t: 0 }); ost = czas; if (slad.length > 8) slad.shift(); }
    const D = U.uDziury; D.fill(0); let i = 0; const daj = (x, y, r, s) => { if (i < DZIUR) { D[i * 4] = x; D[i * 4 + 1] = y; D[i * 4 + 2] = r; D[i * 4 + 3] = s; i++; } };
    daj(b.x, b.y + 6, b.stan === 'cios' || b.stan === 'unik' ? 118 : 84, 0.86);
    for (const q of slad) { const k = 1 - q.t / 3; daj(q.x, q.y, 58 + q.t * 16, 0.6 * k * k * (3 - 2 * k)); }
    const E = wrogowie.filter(e => e.stan !== 'martwy' && Math.abs(e.x - b.x) < 900 && Math.abs(e.y - b.y) < 600); if (E.length > DZIUR - i) E.sort((p, q) => Math.hypot(p.x - b.x, p.y - b.y) - Math.hypot(q.x - b.x, q.y - b.y));
    for (const e of E) daj(e.x, e.y + 4, Math.max(52, (e.promien || 20) * 2.6), 0.7);
    const S = U.uSwiatla; S.fill(0); if (blisko) blisko.swiatla.slice(0, SWIATEL).forEach(([x, y, , moc], k) => { S[k * 4] = x; S[k * 4 + 1] = y; S[k * 4 + 2] = 150; S[k * 4 + 3] = Math.min(1, moc || 0.8) * (0.86 + 0.14 * Math.sin(czas * 7.1 + k * 2)); });
    const f = v => v - Math.floor(v);   // wiatr w lewo: kłęby 26 j./s, drobne 41 j./s, zawijanie pod prąd
    U.uCzas[0] = f(czas * 26 / 640); U.uCzas[1] = f(czas * 0.006); U.uCzas[2] = f(czas * 41 * 2.3 / 640); U.uCzas[3] = f(-czas * 0.011);
    U.uCzas2[0] = f(-czas * 0.013); U.uCzas2[1] = f(czas * 0.009); U.uSila = sila;
  } };
}
