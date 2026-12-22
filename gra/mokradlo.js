// v584 (Sal: „pomyśleć jak tamte wzbogacić”): żywa woda Bagna. Zamiast obrazu liczonego raz jest tafla, która faluje w miejscu: zmarszczki, odbłyski nieba,
// ciemne odbicie brzegu, płycizna, przez którą widać muł, i kożuchy rzęsy, które wolno dryfują. Linia wody bierze się z tego samego pola co kolizja
// (swiat.js, glebia), tylko bez desek, więc pod kładkami i pod chatą też jest woda. Ziemię wysp z mokrym brzegiem kładzie na to grunt.js.
import { szum } from './mgla.js';

// odległość do brzegu w j. świata (woda dodatnia, ląd ujemny), co k j.; ladowo(x, y) → true na lądzie
export function poleBrzegu(W, H, ladowo, k = 8) {
  const w = Math.ceil(W / k) + 1, h = Math.ceil(H / k) + 1, L = new Uint8Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) L[j * w + i] = ladowo(i * k, j * k) ? 1 : 0;
  const edt = cel => { const INF = 1e9, f = new Float64Array(w * h), n = Math.max(w, h), v = new Int32Array(n), z = new Float64Array(n + 1), g = new Float64Array(n), d = new Float64Array(n);   // dokładna odległość do pól == cel
    for (let i = 0; i < w * h; i++) f[i] = L[i] === cel ? 0 : INF;
    const wiersz = m => { let q = 0; v[0] = 0; z[0] = -INF; z[1] = INF; for (let i = 1; i < m; i++) { let s; do { const r = v[q]; s = (g[i] + i * i - g[r] - r * r) / (2 * i - 2 * r); } while (s <= z[q] && --q > -1); q++; v[q] = i; z[q] = s; z[q + 1] = INF; }
      q = 0; for (let i = 0; i < m; i++) { while (z[q + 1] < i) q++; d[i] = (i - v[q]) ** 2 + g[v[q]]; } };
    for (let i = 0; i < w; i++) { for (let j = 0; j < h; j++) g[j] = f[j * w + i]; wiersz(h); for (let j = 0; j < h; j++) f[j * w + i] = d[j]; }
    for (let j = 0; j < h; j++) { for (let i = 0; i < w; i++) g[i] = f[j * w + i]; wiersz(w); for (let i = 0; i < w; i++) f[j * w + i] = Math.sqrt(d[i]) * k; }
    return f; };
  const A = edt(1), B = edt(0), D = new Float32Array(w * h); for (let i = 0; i < w * h; i++) D[i] = L[i] ? -(B[i] - k / 2) : A[i] - k / 2;
  const od = (x, y) => { const u = Math.max(0, Math.min(w - 1.001, x / k)), v = Math.max(0, Math.min(h - 1.001, y / k)), i = u | 0, j = v | 0, a = u - i, b = v - j, q = j * w + i; return (D[q] * (1 - a) + D[q + 1] * a) * (1 - b) + (D[q + w] * (1 - a) + D[q + w + 1] * a) * b; };
  return { w, h, k, D, od };
}
export function teksturaPola(P, pole) {   // 128 = brzeg, 1 stopień = 1 j. świata
  const o = new Uint8Array(pole.w * pole.h * 4); for (let i = 0; i < pole.w * pole.h; i++) { o[i * 4] = Math.max(0, Math.min(255, Math.round(pole.D[i] + 128))); o[i * 4 + 3] = 255; }
  return P.Texture.fromBuffer(o, pole.w, pole.h, { wrapMode: P.WRAP_MODES.CLAMP, scaleMode: P.SCALE_MODES.LINEAR, mipmap: P.MIPMAP_MODES.OFF, alphaMode: P.ALPHA_MODES.NPM });
}
export const POLE_GLSL = `
uniform sampler2D uBrzeg; uniform vec3 uRamaB;
float brzeg(vec2 p) { return texture2D(uBrzeg, (p / uRamaB.z + 0.5) / uRamaB.xy).r * 255.0 - 128.0; }`;

const WIERZCH = `
precision highp float;
attribute vec2 aVertexPosition; uniform mat3 projectionMatrix; uniform mat3 translationMatrix; varying vec2 vS;
void main() { vS = aVertexPosition; gl_Position = vec4((projectionMatrix * translationMatrix * vec3(aVertexPosition, 1.0)).xy, 0.0, 1.0); }`;
const WODA = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vS; uniform sampler2D uWoda; uniform sampler2D uSzum; uniform sampler2D uMul; uniform sampler2D uRzesa; uniform float uCzas; uniform vec3 uTint;` + POLE_GLSL + `
vec2 fala(vec2 p, float t) { float a = texture2D(uSzum, p / vec2(230.0, 96.0) + vec2(t * 0.009, t * 0.016)).r - 0.5, b = texture2D(uSzum, p / vec2(124.0, 47.0) + vec2(-t * 0.013, t * 0.010) + 0.4).g - 0.5; return vec2(a * 15.0 + b * 7.0, a * 3.0 + b * 3.6); }
float blyski(vec2 p, float t) { return texture2D(uSzum, p / vec2(520.0, 58.0) + vec2(t * 0.008, -t * 0.006)).g * texture2D(uSzum, p / vec2(300.0, 40.0) + vec2(-t * 0.011, t * 0.009) + 0.3).r; }
void main() {
  vec2 p = vS; float t = uCzas, s1 = texture2D(uSzum, p / vec2(330.0, 215.0)).g - 0.5, s2 = texture2D(uSzum, p / vec2(71.0, 47.0)).r - 0.5, d0 = brzeg(p);
  if (d0 < -26.0) discard;
  float d = min(d0, brzeg(p - vec2(0.0, 13.0)) + 2.0) + s2 * 5.0; vec2 f = fala(p, t), R = vec2(717.0, 392.0);
  vec3 k1 = texture2D(uWoda, (p + f + vec2(t * 2.4, t * 0.5)) / R).rgb, k2 = texture2D(uWoda, (p * 1.27 - f * 1.2 + vec2(-t * 2.0, t * 0.4)) / R + 0.41).rgb, m = texture2D(uWoda, p / R, 5.0).rgb, c = m + (k1 - m) * 1.20 + (k2 - m) * 0.90;
  float gl = smoothstep(6.0, 118.0, d), duze = texture2D(uSzum, p / vec2(1500.0, 760.0) + vec2(t * 0.0012, 0.0)).r, torf = texture2D(uSzum, p / vec2(980.0, 610.0) + 0.7).b;
  c *= mix(1.20, 0.62, gl) * (0.78 + 0.46 * duze) * uTint; c = mix(c, c * vec3(1.16, 0.98, 0.68), smoothstep(0.40, 0.70, torf) * 0.8);                           // rdzawe, torfowe zatoki
  float skarpa = smoothstep(18.0, -26.0, brzeg(p - vec2(f.x * 1.6, 52.0)) + s2 * 16.0); c *= 1.0 - 0.50 * skarpa;                                                    // brzeg od północy odbija się ciemno
  c += smoothstep(0.24, 0.62, blyski(p + f, t)) * vec3(0.070, 0.092, 0.084) * (1.0 - 0.7 * skarpa);
  vec3 z = texture2D(uMul, vec2(p.x, p.y / 0.72) / 430.0 + f / 900.0).rgb * vec3(0.62, 0.58, 0.44) * (0.8 + 0.5 * (s1 + 0.5)); c = mix(z, c, mix(0.34, 1.0, smoothstep(2.0, 40.0, d + s1 * 16.0)));   // płycizna: widać muł
  // kożuch rzęsy: gęstszy w zatokach, drze się na brzegach i wolno płynie
  vec2 q = p + f * 0.5 + vec2(t * 1.1, t * 0.25); float g = texture2D(uSzum, q / vec2(610.0, 330.0) + 0.15).g + 0.34 * (texture2D(uSzum, q / vec2(118.0, 66.0)).r - 0.5) + 0.16 * (texture2D(uSzum, q / vec2(29.0, 17.0)).b - 0.5) + 0.10 * (1.0 - smoothstep(20.0, 130.0, d)) + 0.62 * (texture2D(uSzum, q / vec2(2300.0, 1500.0) + 0.55).r - 0.56);   // ostatni składnik: całe zatoki zarośnięte, reszta czysta
  vec3 rz = texture2D(uRzesa, vec2(q.x, q.y / 0.66) / 250.0).rgb; float kr = smoothstep(0.685, 0.725, g + (rz.g - 0.30) * 0.12);
  c *= 1.0 - 0.35 * smoothstep(0.62, 0.69, g) * (1.0 - kr); c = mix(c, mix(vec3(rz.g), rz, 0.72) * vec3(0.66, 0.70, 0.50), kr * 0.78 * smoothstep(3.0, 14.0, d));
  float lin = d - 8.0 - 2.6 * sin(t * 0.7 + s1 * 14.0); c += smoothstep(1.9, 0.0, abs(lin)) * smoothstep(-0.02, 0.2, s2) * vec3(0.12, 0.15, 0.13);                      // cienkie fale przy brzegu
  float lin2 = d - 24.0 - 5.0 * sin(t * 0.42 + s1 * 11.0 + 2.0); c += smoothstep(1.6, 0.0, abs(lin2)) * smoothstep(0.06, 0.26, s2) * vec3(0.06, 0.08, 0.07);
  gl_FragColor = vec4(c, 1.0);
}`;

export const fakturaKafla = (P, im) => { const b = new P.BaseTexture(im); b.wrapMode = P.WRAP_MODES.REPEAT; b.mipmap = P.MIPMAP_MODES.ON; return new P.Texture(b); };
export function zrobWodeBagna(P, { kafel, mul, rzesa, pole, polTex, W, H, tint = [0.80, 0.94, 0.80] }) {
  const u = { uWoda: fakturaKafla(P, kafel), uMul: fakturaKafla(P, mul), uRzesa: fakturaKafla(P, rzesa), uBrzeg: polTex, uRamaB: new Float32Array([pole.w, pole.h, pole.k]), uCzas: 0, uTint: new Float32Array(tint),
    uSzum: P.Texture.fromBuffer(szum(), 256, 256, { wrapMode: P.WRAP_MODES.REPEAT, scaleMode: P.SCALE_MODES.LINEAR, mipmap: P.MIPMAP_MODES.OFF, alphaMode: P.ALPHA_MODES.NPM }) };
  const g = new P.Geometry().addAttribute('aVertexPosition', new Float32Array([0, 0, W, 0, W, H, 0, H]), 2).addIndex(new Uint16Array([0, 1, 2, 0, 2, 3])), m = new P.Mesh(g, P.Shader.from(WIERZCH, WODA, u)); m.eventMode = 'none';
  return { m, tik(dt) { u.uCzas = (u.uCzas + dt) % 4000; } };
}

// Brzegi: szuwary i omszałe kamyki w wodzie przy samym lądzie (bez kolizji, bo bohater do wody nie wchodzi), a wzdłuż grobli kołki z żerdziami.
// omin(x, y): true tam, gdzie nic nie ma rosnąć (kładki, chata, przejścia); droga: gęsta łamana grobli [{x, y}]
export function posadzBrzeg({ pole, W, H, droga, omin }) {
  let z = 584; const l = () => { z = (z * 16807) % 2147483647; return z / 2147483647; }, szuwary = [], kolki = [], zerdzie = [], G = szum(), gest = (x, y) => G[((((y / 3.1) | 0) & 255) * 256 + (((x / 3.4) | 0) & 255)) * 4 + 1] / 255;
  for (let i = 0; i < 9000 && szuwary.length < 330; i++) {
    const x = 20 + l() * (W - 40), y = 30 + l() * (H - 40), d = pole.od(x, y), kam = l() < 0.2; if (d < (kam ? 9 : 1) || d > (kam ? 24 : 30) || omin(x, y)) continue;
    const g = gest(x, y); if (g < 0.46 && l() > 0.12) continue; const q = 26 + 70 * (1 - g); if (szuwary.some(s => Math.hypot(s.x - x, (s.y - y) * 1.5) < q)) continue;
    szuwary.push({ x: Math.round(x), y: Math.round(y), kam, nr: l(), sk: kam ? 0.26 + l() * 0.22 : 0.46 + l() * 0.34, odb: l() < 0.5 ? -1 : 1 });
  }
  for (const str of [-1, 1]) { let pop = null, nast = 0, droge = 0;
    for (let i = 1; i < droga.length; i++) { const a = droga[i - 1], b = droga[i], L = Math.hypot(b.x - a.x, b.y - a.y); if (!L) continue; const nx = -(b.y - a.y) / L * str, ny = (b.x - a.x) / L * str;
      for (; nast < droge + L; nast += 30) { const s = nast - droge, cx = a.x + (b.x - a.x) * s / L, cy = a.y + (b.y - a.y) * s / L; let o = 26; while (o < 74 && pole.od(cx + nx * o, cy + ny * o) < 1) o += 2;
        if (o >= 74 || o < 32) { pop = null; continue; } const p = { x: cx + nx * (o + 1), y: cy + ny * (o + 1) };
        if (l() > 0.14) kolki.push({ x: p.x + (l() - 0.5) * 3, y: p.y + (l() - 0.5) * 6, i: (l() * 6) | 0, sk: 0.46 + l() * 0.14, odb: l() < 0.5 ? -1 : 1 });
        if (pop && l() > 0.08) for (const [w, c] of [[-1.5, 1], [3, 0.72]]) zerdzie.push({ x: (p.x + pop.x) / 2 + nx * w, y: (p.y + pop.y) / 2 + ny * w + 2, kat: Math.atan2(p.y - pop.y, p.x - pop.x) + (l() - 0.5) * 0.07, dl: Math.hypot(p.x - pop.x, p.y - pop.y) + 9 + l() * 8, i: (l() * 3) | 0, c });
        pop = p; } droge += L; } }
  return { szuwary, kolki, zerdzie };
}
// drzewa odbite w wodzie: kopia do góry nogami pod ziemią wysp, faluje; tekstura dochodzi później, więc sprawdzana w biegu
export function zrobOdbicia(P, C, pary) {   // pary: [{ z: sprite drzewa, x, y }]
  const L = pary.map(({ z, x, y }, i) => { const s = new P.Sprite(P.Texture.EMPTY); s.position.set(x, y + 5); s.alpha = 0.42; C.addChild(s); return { s, z, f: i * 1.7 }; }); let t = 0;
  return dt => { t += dt; for (const o of L) { if (o.s.texture !== o.z.texture) { o.s.texture = o.z.texture; o.s.anchor.copyFrom(o.z.anchor); o.s.scale.set(o.z.scale.x, -Math.abs(o.z.scale.y) * 0.86); const c = o.z.tint; o.s.tint = (((c >> 16 & 255) * 0.62) << 16) | (((c >> 8 & 255) * 0.74) << 8) | ((c & 255) * 0.72); } o.s.skew.x = Math.sin(t * 0.9 + o.f) * 0.022 + Math.sin(t * 2.1 + o.f * 2) * 0.009; } };
}
