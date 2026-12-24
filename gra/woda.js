// v563 (Sal: „zrób ruch wody i przy wodospadzie”): woda z wzorca B2 płynie. Nurt nie jest doklejoną smugą: przesuwa się sama namalowana woda.
// Każdy punkt zna kierunek (wz-mostek-nurt.webp), obraz wody jedzie nim w dwóch przesuniętych fazach, które się przenikają, więc piana i grzbiety
// płyną bez końca i bez skoków. Głazy, brzegi i mostek stoją, bo są poza maską wody. Reszta strumienia to wstęga na tej samej zasadzie, z kafla wody.
import { szum } from './mgla.js';
const F = 0.62;
const WIERZCH = `
precision highp float;
attribute vec2 aVertexPosition; attribute vec4 aDane; attribute vec3 aNurt;
uniform mat3 projectionMatrix; uniform mat3 translationMatrix;
varying vec2 vS; varying vec4 vD; varying vec3 vN;
void main() { vS = aVertexPosition; vD = aDane; vN = aNurt; gl_Position = vec4((projectionMatrix * translationMatrix * vec3(aVertexPosition, 1.0)).xy, 0.0, 1.0); }`;
const POCZATEK = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vS; varying vec4 vD; varying vec3 vN;
uniform sampler2D uWoda; uniform sampler2D uNurt; uniform sampler2D uSzum; uniform sampler2D uBloto; uniform float uCzas; uniform vec3 uTint; uniform vec2 uRozm;
// woda w punkcie q (j. obrazu) przesunięta o nurt d w dwóch fazach; wynik ostry także w połowie przenikania
vec3 plyn(vec2 q, vec2 d, float t, vec2 r) {
  float a = fract(t), b = fract(t + 0.5), w = abs(1.0 - 2.0 * a);
  vec3 c = mix(texture2D(uWoda, (q - d * (a - 0.5)) / r).rgb, texture2D(uWoda, (q - d * (b - 0.5)) / r).rgb, w), s = texture2D(uWoda, q / r, 4.0).rgb;
  return s + (c - s) / sqrt(w * w + (1.0 - w) * (1.0 - w));
}
float grzbiety(vec2 p, vec2 d, float t) { float a = fract(t), b = fract(t + 0.5), w = abs(1.0 - 2.0 * a); vec2 r = vec2(92.0, 40.0);
  return mix(texture2D(uSzum, (p - d * 1.35 * (a - 0.5)) / r).g, texture2D(uSzum, (p - d * 1.35 * (b - 0.5)) / r + 0.37).g, w); }
`;
const NURT_GLSL = `
uniform sampler2D uPole; uniform vec4 uRama;
vec2 nurtJez(vec2 p) { vec2 v = texture2D(uPole, (p - uRama.xy) / uRama.zw).gb * 2.0 - 1.0; return length(v) < 0.012 ? vec2(0.0) : v; }
`;
const OBRAZ = POCZATEK + NURT_GLSL + `
uniform float uJez; uniform vec2 uRamaJez;
void main() {
  vec2 u = vD.xy; vec3 n = texture2D(uNurt, vec2(u.x, clamp(u.y, 0.003, 0.997) * 0.5)).rgb, m = texture2D(uNurt, vec2(u.x, 0.5 + clamp(u.y, 0.003, 0.997) * 0.5)).rgb;
  if (n.b < 0.01) discard;
  vec2 f = (n.rg - 0.5) * 3.2, q = u * uRozm; if (uJez > 0.0) { vec2 nj = nurtJez(vS); f = mix(f, nj, uJez * smoothstep(uRamaJez.x, uRamaJez.y, vS.y) * (1.0 - smoothstep(0.0, 0.5, m.r))); }   // v679: zatoka młyńska płynie tym samym nurtem co jezioro
  float los = texture2D(uSzum, vS / vec2(900.0, 640.0)).r * 1.5;
  vec3 c = plyn(q, f * 78.0, uCzas * 0.62 + los, uRozm); float g = grzbiety(vS, f * 78.0, uCzas * 0.62 + los);
  if (m.r > 0.01) c = mix(c, plyn(q, vec2(f.x * 20.0, 62.0), uCzas * 1.75 + texture2D(uSzum, vec2(vS.x / 150.0, 0.3)).g * 0.7, uRozm) * (0.94 + 0.16 * texture2D(uSzum, vec2(vS.x / 34.0, vS.y / 210.0 - uCzas * 0.95)).r), m.r);
  c *= uTint; float l = dot(c, vec3(0.33));
  c *= 0.86 + 0.28 * g; c += smoothstep(0.62, 0.86, g) * smoothstep(0.16, 0.46, l) * 0.16;      // grzbiety migoczą tam, gdzie woda i tak jest jasna
  gl_FragColor = vec4(c * n.b, n.b);
}`;
const WSTEGA = POCZATEK + `
void main() {
  if (vD.z < 0.01) discard;
  float sz = texture2D(uSzum, vS / vec2(310.0, 210.0)).g - 0.5, s2 = texture2D(uSzum, vS / vec2(74.0, 52.0)).r - 0.5, v = abs(vD.y), b = v + sz * 0.30 + s2 * 0.13;   // 1.0 = koniec siatki, woda do ok. 0.66
  float w = smoothstep(0.70, 0.64, b), uj = smoothstep(0.10, 0.62, vD.w + s2 * 0.4), a = smoothstep(1.02 - 0.34 * uj, 0.74 - 0.30 * uj, b) * smoothstep(0.0, 0.6, vD.z * 1.7 - (sz + 0.5) * 0.4 - v * v * 0.7); if (a < 0.01) discard; w = max(w, uj);   // uj: ujście do jeziora, bez błotnych boków
  vec2 d = vN.xy * (1.0 - 0.5 * v * v) * 74.0; float t = uCzas * 0.62 + texture2D(uSzum, vS / vec2(900.0, 640.0)).r * 1.5, g = grzbiety(vS, d, t);
  vec3 c = plyn(vS, d, t, uRozm) * uTint * (0.84 + 0.30 * g); float gora = smoothstep(-0.2, 0.8, -vD.y * vN.z);                      // brzeg z tyłu rzuca cień na wodę
  c *= 1.0 - gora * 0.50 * smoothstep(0.30, 0.66, b) - 0.22 * smoothstep(0.40, 0.66, b);
  c += smoothstep(0.60, 0.80, g + 0.25 * s2) * smoothstep(0.52, 0.60, b) * smoothstep(0.69, 0.63, b) * vec3(0.20, 0.225, 0.23);         // piana przy samym brzegu
  vec3 z = mix(texture2D(uBloto, vec2(vS.x, vS.y / 0.62) / 470.0).rgb, texture2D(uBloto, vec2(vS.x, vS.y / 0.62) / 470.0, 3.5).rgb, 0.4) * uTint * mix(0.34, 0.74, smoothstep(0.70, 0.98, b)) * (0.8 + 0.5 * (sz + 0.5));
  gl_FragColor = vec4(mix(z, c, w) * a, a);
}`;

// v564 (B3, Sal: ruch wody): tafla jeziora. Woda stoi, więc nic tu nie płynie w jedną stronę: namalowana powierzchnia lekko faluje w miejscu, przez nią
// sunie drobna zmarszczka i odbłysk nieba. Pole uPole (swiat.js, TAFLA) mówi, jak daleko do brzegu: stąd płycizna, głębia, mokre błoto i cień skarpy.
// v679 (Sal: „ta woda powinna płynąć w stronę ujścia”): nurt jeziora. Woda wpada progiem i kołem młyna oraz strumieniem, a wypada odpływem na dole mapy. Liczymy go raz, jak przepływ
// w korycie: kanał płynie szybko, szerokie jezioro wolno, zatoczki stoją, a przy brzegu woda skręca wzdłuż niego. Wynik w teksturze pola: r: odległość od brzegu, g i b: kierunek z siłą.
export const NURT_JEZIORA = { q: 2, razy: 260, sila: 0.62, max: 0.95 };
export function nurtJeziora(T, zrodla, ujscieY) {
  const { q, razy, sila, max } = NURT_JEZIORA, w = Math.ceil(T.w / q), h = Math.ceil(T.h / q), N = w * h, k = new Float32Array(N), fi = new Float32Array(N), src = new Float32Array(N), stale = new Uint8Array(N), F2 = F * F;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const n = j * w + i, d = T.woda[Math.min(T.h - 1, j * q) * T.w + Math.min(T.w - 1, i * q)]; if (d > -6 && i && j && i < w - 1 && j < h - 1) { k[n] = 0.12 + Math.min(1, Math.max(0, d) / 80); if (T.y0 + j * q * T.k > ujscieY) stale[n] = 1; } }
  for (const [x, y, ile] of zrodla) { const ci = Math.round((x - T.x0) / T.k / q), cj = Math.round((y - T.y0) / T.k / q); let naj = -1, m = 1e9; for (let j = Math.max(1, cj - 9); j < Math.min(h - 1, cj + 10); j++) for (let i = Math.max(1, ci - 9); i < Math.min(w - 1, ci + 10); i++) if (k[j * w + i]) { const o = (i - ci) ** 2 + (j - cj) ** 2; if (o < m) { m = o; naj = j * w + i; } } if (naj >= 0) src[naj] += ile; }
  const om = 2 / (1 + Math.sin(Math.PI / Math.max(w, h)));
  for (let t = 0; t < razy; t++) for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const n = j * w + i, c = k[n]; if (!c || stale[n]) continue; const a = Math.min(c, k[n + 1]), b = Math.min(c, k[n - 1]), d = Math.min(c, k[n + w]) * F2, e = Math.min(c, k[n - w]) * F2, S = a + b + d + e; if (S) fi[n] += om * ((a * fi[n + 1] + b * fi[n - 1] + d * fi[n + w] + e * fi[n - w] + src[n]) / S - fi[n]); }
  const vx = new Float32Array(N), vy = new Float32Array(N); let suma = 0, ile = 0;
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const n = j * w + i; if (!k[n]) continue; const g = m => k[m] ? fi[m] : fi[n]; vx[n] = (g(n - 1) - g(n + 1)) / 2; vy[n] = (g(n - w) - g(n + w)) / 2 * F2; if (T.y0 + j * q * T.k > ujscieY - 620 && T.y0 + j * q * T.k < ujscieY - 120 && T.woda[j * q * T.w + i * q] > 50) { suma += Math.hypot(vx[n], vy[n]); ile++; } }
  const sk = sila / (suma / (ile || 1) || 1), W = new Uint8Array(T.w * T.h * 4);
  for (let n = 0; n < N; n++) { const m = Math.hypot(vx[n], vy[n]) * sk; if (m) { const c = sk * (m > 0.5 ? (0.5 + (max - 0.5) * (1 - Math.exp((0.5 - m) / (max - 0.5)))) / m : 1) * (0.3 + 0.7 * Math.min(1, Math.max(0, T.woda[Math.min(T.h - 1, ((n / w) | 0) * q) * T.w + Math.min(T.w - 1, (n % w) * q)]) / 45));   /* przy brzegu wolniej */ vx[n] *= c; vy[n] *= c; } }
  for (let J = 0; J < T.h; J++) for (let I = 0; I < T.w; I++) { const u = Math.min(w - 1.001, I / q), v = Math.min(h - 1.001, J / q), i = u | 0, j = v | 0, a = u - i, b = v - j, n = j * w + i, z = L => (L[n] * (1 - a) + L[n + 1] * a) * (1 - b) + (L[n + w] * (1 - a) + L[n + w + 1] * a) * b, o = (J * T.w + I) * 4;
    W[o] = Math.max(0, Math.min(255, Math.round(T.woda[J * T.w + I] + 128))); W[o + 1] = Math.round((z(vx) * 0.5 + 0.5) * 255); W[o + 2] = Math.round((z(vy) * 0.5 + 0.5) * 255); W[o + 3] = 255; }
  return W;
}
const FALA = `
vec2 fala(vec2 p, float t) { float a = texture2D(uSzum, p / vec2(230.0, 96.0) + vec2(t * 0.011, t * 0.019)).r - 0.5, b = texture2D(uSzum, p / vec2(124.0, 47.0) + vec2(-t * 0.015, t * 0.012) + 0.4).g - 0.5; return vec2(a * 15.0 + b * 7.0, a * 3.0 + b * 3.6); }
float blyski(vec2 p, float t) { return texture2D(uSzum, p / vec2(520.0, 58.0) + vec2(t * 0.009, -t * 0.007)).g * texture2D(uSzum, p / vec2(300.0, 40.0) + vec2(-t * 0.012, t * 0.010) + 0.3).r; }   // długie, poziome odbłyski
`;
const TAFLA_SPOD = POCZATEK + FALA + NURT_GLSL + `
float pole(vec2 p) { return (texture2D(uPole, (p - uRama.xy) / uRama.zw).r - 0.5) * 256.0; }
void main() {
  vec2 p = vS; float t = uCzas, s1 = texture2D(uSzum, p / vec2(330.0, 215.0)).g - 0.5, s2 = texture2D(uSzum, p / vec2(71.0, 47.0)).r - 0.5, d = pole(p) + s1 * 26.0 + s2 * 6.0;
  float a = smoothstep(-74.0, -10.0, d + s2 * 16.0); if (a < 0.01) discard;                                                                       // v580: błoto wtapia się w trawę zamiast czarnej, poszarpanej kreski
  vec2 f = fala(p, t); vec3 k1 = texture2D(uWoda, (p + f + vec2(t * 3.2, t * 0.7)) / uRozm).rgb, k2 = texture2D(uWoda, (p * 1.27 - f * 1.2 + vec2(-t * 2.6, t * 0.5)) / uRozm + 0.41).rgb, m = texture2D(uWoda, p / uRozm, 5.0).rgb, c = m + (k1 - m) * 1.25 + (k2 - m) * 0.95;
  vec2 nj = nurtJez(p); float sn = length(nj), ns = smoothstep(0.03, 0.30, sn), nt = t * 0.62 + texture2D(uSzum, p / vec2(900.0, 640.0)).r * 1.5, gn = grzbiety(p, nj * 78.0, nt);   // v679: im mocniejszy nurt, tym mniej stojącej fali, a więcej wody płynącej do odpływu
  c = mix(c, plyn(p, nj * 78.0, nt, uRozm) * (0.84 + 0.32 * gn), ns);
  float gl = smoothstep(4.0, 125.0, d), duze = texture2D(uSzum, p / vec2(1500.0, 760.0) + vec2(t * 0.0012, 0.0)).r;
  c *= mix(1.18, 0.60, gl) * (0.80 + 0.42 * duze); c += vec3(0.020, 0.034, 0.042) * smoothstep(0.52, 0.80, duze);
  float skarpa = smoothstep(16.0, -26.0, pole(p - vec2(f.x * 1.6, 44.0)) + s2 * 16.0); c *= 1.0 - 0.52 * skarpa * smoothstep(-6.0, 10.0, d);           // brzeg od północy odbija się ciemno
  c += smoothstep(0.24, 0.62, blyski(p + f, t)) * vec3(0.070, 0.090, 0.098) * (1.0 - 0.7 * skarpa) * (1.0 - ns);
  c += smoothstep(0.60, 0.86, gn) * vec3(0.085, 0.105, 0.112) * ns * (0.45 + 0.75 * sn) * (1.0 - 0.6 * skarpa);
  float lin = d - 7.0 - 2.6 * sin(t * 0.7 + s1 * 14.0); c += smoothstep(1.9, 0.0, abs(lin)) * smoothstep(-0.02, 0.2, s2) * vec3(0.13, 0.155, 0.16);     // cienkie fale przy brzegu
  vec2 b = vec2(p.x, p.y / 0.62) / 470.0; vec3 z = mix(texture2D(uBloto, b).rgb, texture2D(uBloto, b, 3.5).rgb, 0.4) * mix(1.4, 0.62, smoothstep(-44.0, 2.0, d)) * (0.8 + 0.5 * (s1 + 0.5));
  float w = smoothstep(-3.0, 4.0, d) * mix(0.42, 1.0, smoothstep(0.0, 34.0, d + s1 * 12.0));                                                  // v580: płycizna, przez wodę przy brzegu widać dno
  gl_FragColor = vec4(mix(z * uTint, c * uTint, w) * a, a);
}`;
const TAFLA_WZOR = POCZATEK + FALA + NURT_GLSL + `
void main() {
  vec4 n = texture2D(uNurt, vD.xy); if (n.r < 0.01) discard;
  float t = uCzas, wol = 0.22 + 0.78 * n.g; vec2 f = fala(vS, t) * wol, q = vD.xy * uRozm; vec3 c = texture2D(uWoda, (q + f) / uRozm).rgb, s = texture2D(uWoda, (q + f) / uRozm, 3.0).rgb; c = s + (c - s) * 1.12;
  vec2 nj = nurtJez(vS) * wol; float sn = length(nj), ns = smoothstep(0.03, 0.26, sn), nt = t * 0.62 + texture2D(uSzum, vS / vec2(900.0, 640.0)).r * 1.5, gn = grzbiety(vS, nj * 78.0, nt); c = mix(c, plyn(q, nj * 40.0, nt, uRozm) * (0.88 + 0.24 * gn), ns);   // v679
  float l = dot(c, vec3(0.33)); c += smoothstep(0.24, 0.62, blyski(vS + f, t)) * smoothstep(0.05, 0.22, l) * vec3(0.10, 0.118, 0.126) * wol; c *= 0.95 + 0.12 * texture2D(uSzum, vS / vec2(420.0, 150.0) + vec2(t * 0.02, t * 0.008)).r;
  gl_FragColor = vec4(c * uTint * n.r, n.r);
}`;

// pkt: łamana strumienia z polem p (pół szerokości wody); wynik: siatka w widoku z góry, skrócona w pionie jak drogi
function wstega(pkt, koniec = 300, ujscie = 430, start = 80) {
  const q = pkt.map(p => ({ x: p.x, y: p.y / F, p: p.p })), S = [0]; for (let i = 1; i < q.length; i++) S.push(S[i - 1] + Math.hypot(q[i].x - q[i - 1].x, q[i].y - q[i - 1].y)); const L = S[S.length - 1];
  const n = Math.max(2, Math.round(L / 22)), P = []; let j = 0; for (let i = 0; i <= n; i++) { const s = L * i / n; while (j < S.length - 2 && S[j + 1] < s) j++; const k = (s - S[j]) / ((S[j + 1] - S[j]) || 1), z = c => q[j][c] + (q[j + 1][c] - q[j][c]) * k; P.push({ x: z('x'), y: z('y'), p: z('p'), s }); }
  const poz = [], dane = [], nurt = [], ind = [], R = [-1, -0.66, -0.33, 0, 0.33, 0.66, 1], okno = 6;
  P.forEach((z, i) => { const a = P[Math.max(0, i - okno)], b = P[Math.min(n, i + okno)], dl = Math.hypot(b.x - a.x, b.y - a.y) || 1, tx = (b.x - a.x) / dl, ty = (b.y - a.y) / dl, k = Math.min(1, z.s / start, (L - z.s) / koniec), uj = ujscie ? Math.max(0, 1 - (L - z.s) / ujscie) : 0;
    for (const r of R) { const o = r * z.p / 0.66 * (1 + 0.7 * uj * uj * uj); poz.push(z.x - ty * o, (z.y + tx * o) * F); dane.push(0, r, k, uj); nurt.push(tx, ty * F, tx >= 0 ? 1 : -1); }
    if (i) for (let r = 0; r < R.length - 1; r++) { const A = (i - 1) * R.length + r, B = i * R.length + r; ind.push(A, B, A + 1, B, B + 1, A + 1); } });
  return { poz: new Float32Array(poz), dane: new Float32Array(dane), nurt: new Float32Array(nurt), ind: new Uint16Array(ind) };
}

// woda na kostkach brodzącego: miękka plama w barwie nurtu z pianą, leży na butach postaci
function plamaWody(P) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d'); g.save(); g.scale(1, 0.5);
  const q = g.createRadialGradient(64, 70, 8, 64, 64, 62); q.addColorStop(0, 'rgba(48,61,66,0.97)'); q.addColorStop(0.5, 'rgba(48,61,66,0.86)'); q.addColorStop(1, 'rgba(48,61,66,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); g.restore();
  g.lineCap = 'round'; for (let i = 0; i < 15; i++) { const x = 26 + (i * 37 % 76), y = 20 + (i * 23 % 27), d = 7 + i * 13 % 12; g.strokeStyle = `rgba(206,222,226,${0.22 + (i % 4) * 0.1})`; g.lineWidth = 1.2 + (i % 3) * 0.6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + d * 0.5, y - 3 + (i % 3), x + d, y + 1 - (i % 2) * 2); g.stroke(); }
  return P.Texture.from(c);
}

const barwa = t => new Float32Array([(t >> 16 & 255) / 255, (t >> 8 & 255) / 255, (t & 255) / 255]);
const prostokat = (P, x, y, w, h, sh) => { const m = new P.Mesh(new P.Geometry().addAttribute('aVertexPosition', new Float32Array([x, y, x + w, y, x + w, y + h, x, y + h]), 2).addAttribute('aDane', new Float32Array([0, 0, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0]), 4).addAttribute('aNurt', new Float32Array(12), 3).addIndex(new Uint16Array([0, 1, 2, 0, 2, 3])), sh); m.eventMode = 'none'; return m; };

let jezioro = null;
const poleJeziora = (P, T) => jezioro && jezioro.T === T ? jezioro : (jezioro = { T, rama: new Float32Array([T.x0 - T.k / 2, T.y0 - T.k / 2, T.w * T.k, T.h * T.k]), pole: P.Texture.fromBuffer(nurtJeziora(T, T.zrodla || [], T.ujscieY ?? 1e9), T.w, T.h, { wrapMode: P.WRAP_MODES.CLAMP, scaleMode: P.SCALE_MODES.LINEAR, mipmap: P.MIPMAP_MODES.OFF, alphaMode: P.ALPHA_MODES.NPM }) });
// w: wzorzec z tafla (kurhan-wzorce.js), T: TAFLA ze swiat.js; kafelSk: rozmiar kafla w świecie
export function zrobTafle(P, obrazy, w, T, bloto, kafelSk = [717, 392]) {
  const WR = P.WRAP_MODES, fak = (o, zaw, mip = P.MIPMAP_MODES.ON) => { const b = new P.BaseTexture(o); b.wrapMode = zaw; b.mipmap = mip; return new P.Texture(b); }, I = n => obrazy['wz-' + w.id + '-' + n], bufor = (d, W, H, zaw) => P.Texture.fromBuffer(d, W, H, { wrapMode: zaw, scaleMode: P.SCALE_MODES.LINEAR, mipmap: P.MIPMAP_MODES.OFF, alphaMode: P.ALPHA_MODES.NPM });
  const S = bufor(szum(), 256, 256, WR.REPEAT), { pole, rama } = poleJeziora(P, T);
  const tint = barwa(w.tint), im = I('woda'), W = im.width * w.kx, H = im.height * w.ky, bw = (T.w - 1) * T.k, bh = (T.h - 1) * T.k, pusta = fak(I('nurt'), WR.CLAMP, P.MIPMAP_MODES.OFF), wspolne = { uSzum: S, uTint: tint, uCzas: 0 };
  const u1 = { ...wspolne, uWoda: fak(I('kafel'), WR.REPEAT), uNurt: pusta, uBloto: fak(bloto, WR.REPEAT), uPole: pole, uRama: rama, uRozm: new Float32Array(kafelSk) };
  const u2 = { ...wspolne, uPole: pole, uRama: rama, uWoda: fak(im, WR.CLAMP), uNurt: pusta, uBloto: S, uRozm: new Float32Array([W, H]) };
  const kregi = new P.Graphics(), K = w.tafla.kregi.map((q, i) => ({ x: q[0], y: q[1], r: q[2], f: (i * 0.37) % 1 }));   // powolne kręgi od słupów, łodzi i głazów
  return { spod: prostokat(P, T.x0, T.y0, bw, bh, P.Shader.from(WIERZCH, TAFLA_SPOD, u1)), obraz: prostokat(P, w.x, w.y, W, H, P.Shader.from(WIERZCH, TAFLA_WZOR, u2)), kregi, tik(dt) {
    for (const u of [u1, u2]) u.uCzas = (u.uCzas + dt) % 4000; kregi.clear();
    for (const k of K) { k.f = (k.f + dt / 5.2) % 1; for (const o of [0, 0.5]) { const q = (k.f + o) % 1, r = k.r * (0.9 + q * 0.75); kregi.lineStyle(1.3, 0xa9c0c8, 0.20 * Math.sin(Math.PI * q) * (1 - q * 0.4)); for (const [a, b] of [[0.25 + q * 0.5, 2.5 + q * 0.4], [3.5, 5.6 - q * 0.6]]) { kregi.moveTo(k.x + r * Math.cos(a), k.y / F + r * Math.sin(a)); kregi.arc(k.x, k.y / F, r, a, b); } } }
  } };
}

// stopa wodospadu: mgiełka i krople, które wyskakują z piany i opadają łukiem; [x, y, x, y, głębia]
function zrobBryzge(P, [ax, ay, bx, by, z], mgielka, gesto = 1) {
  const C = new P.Container(), opary = [], krople = []; if (z) C.zIndex = z;
  for (let i = 0; i < Math.round(7 * gesto); i++) { const s = new P.Sprite(mgielka[i % mgielka.length]); s.anchor.set(0.5); s.tint = 0xaec4cc; s.alpha = 0; C.addChild(s); opary.push({ s, f: i / 7 / gesto, u: (i * 0.37) % 1, v: 0.16 + (i % 3) * 0.03 }); }
  const kg = new P.Graphics(); C.addChild(kg); for (let i = 0; i < Math.round(26 * gesto); i++) krople.push({ f: Math.random(), u: Math.random(), vx: Math.random() - 0.45, h: 14 + Math.random() * 30, v: 1.3 + Math.random() * 0.7, r: 0.8 + Math.random() * 1.1 });
  return { C, tik(dt) {
    for (const o of opary) { o.f += dt * o.v; if (o.f > 1) { o.f -= 1; o.u = Math.random(); } const k = o.f; o.s.position.set(ax + (bx - ax) * o.u + k * 34, ay + (by - ay) * o.u - 4 - k * 46); o.s.width = 90 + k * 110; o.s.height = 46 + k * 62; o.s.alpha = 0.34 * Math.sin(Math.PI * k); }
    kg.clear(); for (const c of krople) { c.f += dt * c.v; if (c.f > 1) { c.f -= 1; c.u = Math.random(); } const k = c.f; kg.beginFill(0xdfeef4, 0.62 * (1 - k * k)); kg.drawCircle(ax + (bx - ax) * c.u + c.vx * 44 * k, ay + (by - ay) * c.u + 6 - c.h * 4 * k * (1 - k), c.r); kg.endFill(); }
  } };
}

// v679: część wzorca niżej niż doJeziora [od, do] (y świata) płynie nurtem jeziora
const wJez = (P, T, pusta, od) => T && od ? { uPole: poleJeziora(P, T).pole, uRama: poleJeziora(P, T).rama, uJez: 1, uRamaJez: new Float32Array(od) } : { uPole: pusta, uRama: new Float32Array([0, 0, 1, 1]), uJez: 0, uRamaJez: new Float32Array([0, 1]) };
// v565 (B4): woda z nurtem dla jednego wzorca (obraz + mapa nurtu) i bryzgi; bez wstęgi strumienia
export function zrobNurt(P, obrazy, w, mgielka, T = null) {   // T: TAFLA, gdy woda wzorca wpada do jeziora
  const WR = P.WRAP_MODES, fak = (o, mip) => { const b = new P.BaseTexture(o); b.wrapMode = WR.CLAMP; b.mipmap = mip; return new P.Texture(b); }, I = n => obrazy['wz-' + w.id + '-' + n], im = I('woda'), W = im.width * w.kx, H = im.height * w.ky;
  const S = P.Texture.fromBuffer(szum(), 256, 256, { wrapMode: WR.REPEAT, scaleMode: P.SCALE_MODES.LINEAR, mipmap: P.MIPMAP_MODES.OFF, alphaMode: P.ALPHA_MODES.NPM }), u = { uWoda: fak(im, P.MIPMAP_MODES.ON), uNurt: fak(I('nurt'), P.MIPMAP_MODES.OFF), uSzum: S, uBloto: S, uCzas: 0, uTint: barwa(w.tint), uRozm: new Float32Array([W, H]), ...wJez(P, T, S, w.doJeziora) };
  const bryzgi = (w.splywy || []).map((q, i) => zrobBryzge(P, q, mgielka, i ? 0.5 : 0.9));
  return { obraz: prostokat(P, w.x, w.y, W, H, P.Shader.from(WIERZCH, OBRAZ, u)), bryzgi, tik(dt) { u.uCzas = (u.uCzas + dt) % 4000; for (const b of bryzgi) b.tik(dt); } };
}

export function zrobWode(P, obrazy, w, strumyk, bloto, mgielka, odnogi = []) {
  const fak = (o, zaw, mip = P.MIPMAP_MODES.ON) => { const b = new P.BaseTexture(o); b.wrapMode = zaw; b.mipmap = mip; return new P.Texture(b); }, WR = P.WRAP_MODES;
  const T = P.Texture.fromBuffer(szum(), 256, 256, { wrapMode: WR.REPEAT, scaleMode: P.SCALE_MODES.LINEAR, mipmap: P.MIPMAP_MODES.OFF, alphaMode: P.ALPHA_MODES.NPM }), I = n => obrazy['wz-' + w.id + '-' + n];
  const t = w.tint, tint = new Float32Array([(t >> 16 & 255) / 255, (t >> 8 & 255) / 255, (t & 255) / 255]), UU = [], im = I('woda'), W = im.width * w.kx, H = im.height * w.ky;
  const nur = fak(I('nurt'), WR.CLAMP, P.MIPMAP_MODES.OFF), siatka = (g, sh) => { const m = new P.Mesh(new P.Geometry().addAttribute('aVertexPosition', g.poz, 2).addAttribute('aDane', g.dane, 4).addAttribute('aNurt', g.nurt, 3).addIndex(g.ind), sh); m.eventMode = 'none'; return m; };
  const u1 = { uWoda: fak(im, WR.CLAMP), uNurt: nur, uSzum: T, uBloto: T, uCzas: 0, uTint: tint, uRozm: new Float32Array([W, H]), ...wJez(P, null, T) }; UU.push(u1);
  const obraz = siatka({ poz: new Float32Array([w.x, w.y, w.x + W, w.y, w.x + W, w.y + H, w.x, w.y + H]), dane: new Float32Array([0, 0, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0]), nurt: new Float32Array(12), ind: new Uint16Array([0, 1, 2, 0, 2, 3]) }, P.Shader.from(WIERZCH, OBRAZ, u1));
  const u2 = { uWoda: fak(I('kafel'), WR.REPEAT), uNurt: nur, uSzum: T, uBloto: fak(bloto, WR.REPEAT), uCzas: 0, uTint: tint, uRozm: new Float32Array([704, 385]) }; UU.push(u2);
  const strumien = new P.Container(), shW = P.Shader.from(WIERZCH, WSTEGA, u2); strumien.addChild(siatka(wstega(strumyk), shW), ...odnogi.map(o => siatka(wstega(o, o.koniec ?? 90, 0, o.start ?? 150), shW)));
  const bry = zrobBryzge(P, w.splyw, mgielka), bryzga = bry.C;
  const plama = plamaWody(P), nogi = [];
  return { obraz, strumien, bryzga, wNurcie: [], brodza(C, czas) {   // wNurcie: kto w tej klatce stoi w wodzie
    const L = this.wNurcie; L.forEach((e, i) => { let s = nogi[i]; if (!s) { s = new P.Sprite(plama); s.anchor.set(0.5, 0.56); nogi.push(s); C.addChild(s); } const r = e.promien || 18, f = Math.sin(czas * 5.1 + i * 2) * 0.05; s.visible = true; s.position.set(e.x + Math.sin(czas * 3.3 + i) * 1.6, e.y - 5); s.width = r * (4.1 + f * 3); s.height = r * (1.5 + f); s.zIndex = e.y + 0.6; s.alpha = 0.92; });
    for (let i = L.length; i < nogi.length; i++) nogi[i].visible = false; L.length = 0;
  }, tik(dt) {
    for (const u of UU) u.uCzas = (u.uCzas + dt) % 4000;
    bry.tik(dt);
  } };
}
