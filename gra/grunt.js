// v583 (Sal: „pomyśleć jak tamte wzbogacić”): ziemia Polany w trzech rodzajach zamiast jednego kafla. Trawa na otwartej łące, ściółka pod drzewami,
// a przy ognisku, furtce i na ścieżkach wydeptana ziemia. Pole (liczone raz z mapy: drzewa, ognisko, ścieżki) mówi, co gdzie leży, a szum świata
// szarpie granice. Każdy kafel czytany jest dwa razy z przesunięciem, więc nie widać kratki. Kafle: narzedzia/polana/kafle.py.
import { szum } from './mgla.js';
import { POLE_GLSL } from './mokradlo.js';
const F = 0.62, WIERZCH = `
precision highp float;
attribute vec2 aVertexPosition; uniform mat3 projectionMatrix; uniform mat3 translationMatrix; varying vec2 vS;
void main() { vS = aVertexPosition; gl_Position = vec4((projectionMatrix * translationMatrix * vec3(aVertexPosition, 1.0)).xy, 0.0, 1.0); }`;
const KAWALEK = (mokro) => `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vS; uniform sampler2D uZiemia; uniform sampler2D uLaka; uniform sampler2D uLas; uniform sampler2D uPole; uniform sampler2D uSzum; uniform vec2 uMapa; uniform float uSkala; uniform vec4 uBarwa; uniform vec2 uCechy;${mokro ? POLE_GLSL : ''}
vec3 kafel(sampler2D t, vec2 p, float w) { return mix(texture2D(t, p / uSkala).rgb, texture2D(t, vec2(-p.x, p.y) / uSkala * 1.13 + vec2(0.37, 0.61)).rgb, w); }
void main() {${mokro ? ' float b0 = brzeg(vS); if (b0 > 34.0) discard;' : ''}
  vec3 n = texture2D(uSzum, vS / vec2(1150.0, 780.0)).rgb, m = texture2D(uSzum, vS / vec2(310.0, 205.0) + 0.3).rgb, d = texture2D(uSzum, vS / vec2(74.0, 48.0)).rgb, q = texture2D(uPole, vS / uMapa).rgb;
  float w = smoothstep(0.42, 0.58, m.b), szarp = (m.r - 0.5) * 0.46 + (d.g - 0.5) * 0.30;
  vec3 z = kafel(uZiemia, vS, w), l = kafel(uLaka, vS, w), s = kafel(uLas, vS, w);
  float jl = dot(l, vec3(0.33)), js = dot(s, vec3(0.33));
  l = mix(vec3(0.327, 0.340, 0.241), l, uCechy.x);                                          // v680: na Kurhanie trawa spokojniejsza (mniejszy kontrast źdźbeł)
  l = mix(vec3(jl), l, uBarwa.a) * uBarwa.rgb; s = mix(vec3(js), s, 0.80);                   // przygaszone: późna jesień, nie wiosenna łąka
  float las = smoothstep(0.34, 0.62, q.r + szarp * 0.9 + (js - 0.22) * 0.5);
  float dep = smoothstep(0.30, 0.62, q.g + szarp * 0.8 - (jl - 0.30) * 0.4);
  float lys = smoothstep(0.64, 0.80, uCechy.y + n.r + szarp * 0.55 - (jl - 0.30) * 0.6);                      // łysiny na łące, gdzie wyłazi sucha ziemia
  vec3 c = mix(l, z * vec3(0.92, 0.90, 0.86), lys * 0.85);
  c *= mix(vec3(0.86, 0.90, 0.92), vec3(1.14, 1.07, 0.94), smoothstep(0.30, 0.70, n.g));           // płaty zieleńsze i bardziej zeschłe
  c = mix(c, s, las);
  vec3 b = z * vec3(0.80, 0.72, 0.62) * (0.84 + 0.36 * m.g); c = mix(c, b, dep * 0.94);
  c *= 1.0 - 0.30 * smoothstep(0.0, 0.5, dep) * (1.0 - smoothstep(0.5, 1.0, dep));                 // ciemny skraj wydeptanego
  c *= (0.80 + 0.40 * n.b) * (0.90 + 0.20 * d.r);
  float a = 1.0;
${mokro ? `
  float e = b0 + (d.r - 0.5) * 7.0 + (m.g - 0.5) * 6.0, pol = brzeg(vS - vec2(0.0, 15.0)) + (d.g - 0.5) * 8.0;                   // e: ląd < 0; pol < 0: ląd zaraz na północ, czyli tu widać czoło skarpy
  vec3 mul = z * vec3(0.66, 0.58, 0.46) * (0.80 + 0.40 * m.g); c = mix(c, mul, smoothstep(-52.0, -14.0, e + (m.b - 0.5) * 34.0) * 0.86);      // rozmiękły, brunatny pas przy wodzie
  c *= 1.0 - 0.34 * smoothstep(-26.0, -3.0, e); c += vec3(0.075, 0.085, 0.075) * smoothstep(-9.0, -6.0, e) * smoothstep(-2.0, -5.0, e) * smoothstep(0.45, 0.7, d.b);   // mokry połysk na krawędzi
  float lad = smoothstep(1.5, -2.5, e), sk = (1.0 - lad) * smoothstep(2.0, -2.0, pol), h = clamp(-pol / 15.0, 0.0, 1.0);
  vec3 cz = texture2D(uZiemia, vec2(vS.x / 210.0, vS.y / 620.0)).rgb * vec3(0.46, 0.38, 0.29) * mix(0.50, 1.10, h) * (0.70 + 0.60 * texture2D(uSzum, vec2(vS.x / 23.0, vS.y / 170.0)).g);   // czoło skarpy: torf z pionowymi zaciekami
  c = mix(cz, c, lad); a = max(lad, sk);` : ''}
  gl_FragColor = vec4(c * a, a);
}`;

// drzewa: [{x, y, h}], sciezki: [{ pkt: [[x, y]…], szer }], place: [[x, y, r]…]; wynik: Mesh na całą mapę
export function zrobGrunt(P, { ziemia, laka, las, W, H, drzewa, sciezki = [], place = [], skala = 460, barwa = [0.88, 0.86, 0.84, 0.70], cechy = [1, 0], brzeg = null }) {   // brzeg: { pole, tex } z mokradlo.js: ziemia kończy się na linii wody
  const K = 16, w = Math.ceil(W / K), h = Math.ceil(H / K), R = new Float32Array(w * h), G = new Float32Array(w * h), o = new Uint8Array(w * h * 4);
  const plama = (T, x, y, r, sila, laczy) => { const x0 = Math.max(0, Math.floor((x - r) / K)), x1 = Math.min(w - 1, Math.ceil((x + r) / K)), y0 = Math.max(0, Math.floor((y - r * F) / K)), y1 = Math.min(h - 1, Math.ceil((y + r * F) / K));
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const e = Math.hypot((i + 0.5) * K - x, ((j + 0.5) * K - y) / F) / r; if (e >= 1) continue; const v = sila * (1 - e * e) * (1 - e * e), k = j * w + i; T[k] = laczy ? T[k] + v : Math.max(T[k], v); } };
  for (const d of drzewa) plama(R, d.x, d.y, 270, 0.62, true);
  for (const [x, y, r] of place) plama(G, x, y, r * 1.5, 1.5, false);
  for (const s of sciezki) for (let i = 1; i < s.pkt.length; i++) { const [ax, ay] = s.pkt[i - 1], [bx, by] = s.pkt[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 14)); for (let k = 0; k <= n; k++) plama(G, ax + (bx - ax) * k / n, ay + (by - ay) * k / n, s.szer, 1, false); }
  for (let i = 0; i < w * h; i++) { o[i * 4] = Math.min(255, R[i] * 255); o[i * 4 + 1] = Math.min(255, G[i] * 255); o[i * 4 + 3] = 255; }
  const buf = (d, a, b, zaw) => P.Texture.fromBuffer(d, a, b, { wrapMode: zaw, scaleMode: P.SCALE_MODES.LINEAR, mipmap: P.MIPMAP_MODES.OFF, alphaMode: P.ALPHA_MODES.NPM });
  const fak = im => { const b = new P.BaseTexture(im); b.wrapMode = P.WRAP_MODES.REPEAT; b.mipmap = P.MIPMAP_MODES.ON; return new P.Texture(b); };
  const g = new P.Geometry().addAttribute('aVertexPosition', new Float32Array([0, 0, W, 0, W, H, 0, H]), 2).addIndex(new Uint16Array([0, 1, 2, 0, 2, 3]));
  const m = new P.Mesh(g, P.Shader.from(WIERZCH, KAWALEK(!!brzeg), { ...(brzeg ? { uBrzeg: brzeg.tex, uRamaB: new Float32Array([brzeg.pole.w, brzeg.pole.h, brzeg.pole.k]) } : {}), uBarwa: new Float32Array(barwa), uCechy: new Float32Array(cechy), uZiemia: fak(ziemia), uLaka: fak(laka), uLas: fak(las), uPole: buf(o, w, h, P.WRAP_MODES.CLAMP), uSzum: buf(szum(), 256, 256, P.WRAP_MODES.REPEAT), uMapa: new Float32Array([w * K, h * K]), uSkala: skala }));
  m.eventMode = 'none'; return m;
}
