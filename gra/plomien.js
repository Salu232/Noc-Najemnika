// v559 (Sal: „żeby ten ogień wyglądał żywiej, jak się pali”, „żeby lekko to światło się poruszało, tylko zmniejszyć ten blask”):
// żywe płomienie w koszach lokacji z wzorców i ruchome, przygaszone światło z uchylonych wrót Grobowca. Dane: w.plomienie i w.blask (narzedzia/plac/wzorzec.py).
// Płomień to szum lecący w górę: języki się rozdwajają, gasną i sypią iskrami. Stoi za przodem kosza, więc pręty go przykrywają, a postać za koszem widać przez ogień.
import { DZIEN } from './klimat.js';
import { szum } from './mgla.js';
import { NOC_KURHANU } from './swiat.js';
const W0 = `
precision highp float;
attribute vec2 aVertexPosition; attribute vec3 aDane; uniform mat3 projectionMatrix; uniform mat3 translationMatrix; varying vec3 vD; varying vec2 vS;
void main() { vD = aDane; vS = aVertexPosition; gl_Position = vec4((projectionMatrix * translationMatrix * vec3(aVertexPosition, 1.0)).xy, 0.0, 1.0); }`;
const POCZ = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 vD; varying vec2 vS; uniform sampler2D uSzum; uniform float uCzas;
`;
const OGIEN = POCZ + `
uniform float uMoc;
float los(float n) { return fract(sin(n * 91.345) * 4371.13); }
void main() {
  float y = vD.y, s = vD.z, t = uCzas;
  float a = texture2D(uSzum, vec2(vD.x * 0.20 + s * 0.37, y * 0.30 - t * 0.55)).r - 0.5, b = texture2D(uSzum, vec2(vD.x * 0.42 - s * 0.21, y * 0.55 - t * 0.98)).g - 0.5, w = texture2D(uSzum, vec2(s * 0.13 + 0.07, t * 0.10)).b - 0.5;
  float wys = 0.92 + 0.45 * (texture2D(uSzum, vec2(t * 0.23, s * 0.31)).r - 0.5), yy = y / wys, X = vD.x + a * 1.15 * yy + w * 0.8 * yy * yy;
  float sz = 0.70 * pow(max(0.0, 1.0 - yy), 0.72) * smoothstep(-0.06, 0.16, yy) + 0.015, d = 1.0 - abs(X) / sz;
  float f = d * 0.95 + b * 1.7 * smoothstep(0.12, 0.9, yy) - yy * 0.30 + 0.10; f = mix(f, floor(f * 8.0) / 8.0, 0.35);
  float al = smoothstep(0.04, 0.30, f) * smoothstep(1.12, 0.9, yy) * smoothstep(0.0, 0.05, y - 0.20 * X * X);   // v897: dół płomienia zaokrąglony, a nie ucięty w poprzek
  vec3 c = mix(vec3(0.62, 0.10, 0.02), vec3(0.98, 0.40, 0.05), smoothstep(0.08, 0.40, f)); c = mix(c, vec3(1.0, 0.74, 0.24), smoothstep(0.36, 0.72, f)); c = mix(c, vec3(1.0, 0.93, 0.66), smoothstep(0.72, 1.05, f) * (1.0 - yy * 0.7));
  vec4 o = vec4(c * al, al * 0.9);
  for (int i = 0; i < 4; i++) { float k = float(i), z = t * (0.30 + 0.12 * los(k + s)) + los(k * 3.0 + s), q = fract(z), h = los(floor(z) + k * 7.0 + s);
    vec2 p = vec2((h - 0.5) * 0.9 + sin(q * 7.0 + h * 9.0) * 0.16 * q, 0.55 + q * 1.35); float r = length((vec2(vD.x, y) - p) * vec2(0.5, 1.15)); float e = smoothstep(0.034, 0.008, r) * (1.0 - q) * step(0.25, h); o += vec4(vec3(1.0, 0.55, 0.16) * e, e * 0.5); }
  gl_FragColor = o * uMoc;
}`;
const BLASK = POCZ + `
uniform sampler2D uTlo; uniform vec4 uRama;
void main() {
  vec4 k = texture2D(uTlo, (vS - uRama.xy) / uRama.zw); vec3 c = k.rgb / max(k.a, 0.01); float l = dot(c, vec3(0.3, 0.5, 0.2)), t = uCzas;
  float e = smoothstep(0.20, 0.50, l) * smoothstep(-0.03, 0.07, c.b - c.r) * vD.z;   // tylko tam, gdzie Sal namalował zimne światło
  vec2 q = vS / vec2(300.0, 210.0) + vec2(t * 0.035, -t * 0.055);
  float n = texture2D(uSzum, q).r * 0.62 + texture2D(uSzum, q * 2.1 + vec2(t * 0.03, -t * 0.02)).g * 0.5, sm = 0.5 + 0.5 * sin((vS.x * 0.62 + vS.y * 0.30) * 0.045 + texture2D(uSzum, vec2(t * 0.02, 0.3)).r * 9.0);
  float m = e * (smoothstep(0.36, 0.80, n) * 0.26 + sm * 0.07) * (0.85 + 0.15 * sin(t * 0.8)); gl_FragColor = vec4(vec3(0.52, 0.70, 0.80) * m, 0.0);
}`;
// v878: miękka poświata ognia (Kurhan): okrągła, bez próbek z ekranu, lekko drga razem z płomieniem
const LUNA = POCZ + `
uniform float uDz;
void main() {
  float r = length(vD.xy), t = uCzas + vD.z * 7.0, m = max(0.0, 1.0 - r); m = m * m * (0.35 + 0.65 * m);
  float dr = 0.90 + 0.10 * sin(t * 7.3) * sin(t * 4.1 + 1.0) + 0.05 * sin(t * 13.0);
  gl_FragColor = vec4(mix(vec3(0.60, 0.15, 0.0), vec3(1.0, 0.40, 0.04), m) * m * 0.60 * dr, m * 0.34) * (1.0 - 0.8 * uDz);   // v882: zasłania trochę szarości pod spodem, więc blask jest pomarańczowy, a nie mleczny
}`;
function kwadrat(P, x0, y0, x1, y1, dane) { return new P.Geometry().addAttribute('aVertexPosition', new Float32Array([x0, y0, x1, y0, x1, y1, x0, y1]), 2).addAttribute('aDane', new Float32Array(dane), 3).addIndex(new Uint16Array([0, 1, 2, 0, 2, 3])); }

export function zrobPlomienie(P, wzorce, obrazy, aktorzy, luna) {
  const L = wzorce.filter(w => w.plomienie || w.blask); if (!L.length) return null;
  const T = P.Texture.fromBuffer(szum(), 256, 256, { wrapMode: P.WRAP_MODES.REPEAT, scaleMode: P.SCALE_MODES.LINEAR, mipmap: P.MIPMAP_MODES.OFF, alphaMode: P.ALPHA_MODES.NPM }), UU = [], M = [];
  const dodaj = (geo, sh, z, tryb) => { const m = new P.Mesh(geo, sh); m.zIndex = z; m.eventMode = 'none'; if (tryb != null) m.blendMode = tryb; aktorzy.addChild(m); M.push(m); return m; };
  const U = { uSzum: T, uCzas: 0, uMoc: 1, uDz: 0 }, WN = []; UU.push(U); const sh = P.Shader.from(W0, OGIEN, U), shL = luna ? P.Shader.from(W0, LUNA, U) : null; let nr = 0;
  const wlasny = (id, nr) => { const u = { uSzum: T, uCzas: 0, uMoc: 1 }; UU.push(u); WN.push({ id, nr, u }); return P.Shader.from(W0, OGIEN, u); };   // v566: łuczywo na ścianie, która przygasa po wejściu do środka, gaśnie razem z nią
  for (const w of L) {
    for (const [x, y, pol, wys, linia, wn, noc] of w.plomienie || []) { const s = (nr++ * 1.37) % 5 + 0.2, a = 1.15, g = 1.9; const m = dodaj(kwadrat(P, x - pol * a, y - wys * g, x + pol * a, y, [-a, g, s, a, g, s, a, 0, s, -a, 0, s]), wn == null ? sh : wlasny(w.id, wn), linia - 0.6); m.os = { x, y: y - wys / 2, r: 160 }; m.noc = noc; if (shL && wn == null && wys > 20) { const R = wys * 2.3, c = y - wys * 0.45, l = dodaj(kwadrat(P, x - R, c - R, x + R, c + R, [-1, -1, s, 1, -1, s, 1, 1, s, -1, 1, s]), shL, linia - 0.5, P.BLEND_MODES.ADD); l.os = { x, y: c, r: R }; l.noc = noc; } }   // v571: noc = ogień tylko w tej nocy (kuźnia polowa w obozie 1)
    const im = obrazy['wz-' + w.id]; if (!w.blask || !im) continue;
    const [x0, y0, x1, y1, linia] = w.blask, Ub = { uSzum: T, uCzas: 0, uTlo: P.Texture.from(im), uRama: new Float32Array([w.x, w.y, im.width * w.kx, im.height * w.ky]) }; UU.push(Ub);
    const N = 6, poz = [], dane = [], ind = [], kr = (q) => Math.min(1, Math.min(q, N - q)); for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { poz.push(x0 + (x1 - x0) * i / N, y0 + (y1 - y0) * j / N); dane.push(0, 0, kr(i) * (j === 0 ? 0.6 : j === N ? 0 : 1)); }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; ind.push(a, a + 1, a + N + 2, a, a + N + 2, a + N + 1); }
    dodaj(new P.Geometry().addAttribute('aVertexPosition', new Float32Array(poz), 2).addAttribute('aDane', new Float32Array(dane), 3).addIndex(new Uint16Array(ind)), P.Shader.from(W0, BLASK, Ub), linia + 0.5, P.BLEND_MODES.ADD).os = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, r: 320 };
  }
  for (const [x, y, R, linia] of (shL && luna.length ? luna : [])) { const s = (nr++ * 1.37) % 5; dodaj(kwadrat(P, x - R, y - R * 0.72, x + R, y + R * 0.72, [-1, -1, s, 1, -1, s, 1, 1, s, -1, 1, s]), shL, linia, P.BLEND_MODES.ADD).os = { x, y, r: R }; }   // v878 (Ati: „wyprana poświata ogniska”): nasycony pomarańcz przy ognisku
  return { wnetrza: WN, krok(czas, k) { for (const u of UU) { u.uCzas = czas % 2048; u.uDz = DZIEN.ile; } for (const m of M) m.visible = (!m.noc || m.noc === NOC_KURHANU) && m.os.x > k.L - m.os.r && m.os.x < k.P + m.os.r && m.os.y > k.G - m.os.r && m.os.y < k.D + m.os.r; } };
}
