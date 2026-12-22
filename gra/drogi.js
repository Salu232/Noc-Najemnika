// v558 (Sal: „drogi niech będą takie”): drogi Kurhanu z Głównego Traktu Handlowego na wzorze samotnej chaty (narzedzia/plac/droga.py).
// Jeden długi pas (koleiny, błoto, kałuże, kępy trawy) układa się wzdłuż każdej drogi siatką w widoku z góry i dopiero potem skraca w pionie,
// więc droga w dół ekranu i droga w bok mają te same proporcje co na wzorze. Kałuże żyją: kręgi od deszczu i wolny połysk nieba.
import { szum } from './mgla.js';
const F = 0.62, KROK = 16, SZER = 244;   // skrót ziemi w pionie; co ile j. wierzchołki; szerokość całego pasa z trawiastym brzegiem przy skali 1
const WIERZCH = `
precision highp float;
attribute vec2 aVertexPosition; attribute vec3 aDane;
uniform mat3 projectionMatrix; uniform mat3 translationMatrix;
varying vec2 vS; varying vec3 vD;
void main() { vS = aVertexPosition; vD = aDane; gl_Position = vec4((projectionMatrix * translationMatrix * vec3(aVertexPosition, 1.0)).xy, 0.0, 1.0); }`;
const KAWALEK = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vS; varying vec3 vD;
uniform sampler2D uPas; uniform sampler2D uSzum; uniform float uCzas; uniform vec3 uTint; uniform vec3 uWoda;
float los(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
void main() {
  vec4 t = texture2D(uPas, vD.xy); if (t.a < 0.02 || vD.z < 0.01) discard;
  vec3 s = texture2D(uSzum, vS / vec2(820.0, 560.0)).rgb, s2 = texture2D(uSzum, vS / vec2(210.0, 150.0)).rgb;
  float a = smoothstep(0.12, 0.88, t.a * 1.25 - (s2.r - 0.42) * 0.7) * smoothstep(0.0, 0.7, vD.z * 1.7 - s2.g);   // brzeg i końce szarpie szum świata, więc pas się nie powtarza
  vec3 c = t.rgb / t.a; float w = smoothstep(-0.005, 0.05, c.b - c.r);
  c *= uTint * (0.84 + 0.32 * s.r) * mix(0.45, 1.0, smoothstep(0.2, 1.0, t.a));
  if (w > 0.01) {
    float f = 0.0;
    for (int i = 0; i < 2; i++) { vec2 q = vS / (i == 0 ? vec2(46.0, 29.0) : vec2(31.0, 19.0)) + float(i) * 0.37, k = floor(q); float h = los(k + float(i) * 17.0), z = fract(uCzas * (0.55 + 0.3 * h) + h * 7.0), d = length(fract(q) - 0.5 - (vec2(los(k + 3.1), los(k + 9.7)) - 0.5) * 0.4); f += smoothstep(0.055, 0.0, abs(d - z * 0.36)) * (1.0 - z) * step(0.35, h); }
    float p = texture2D(uSzum, vS / vec2(380.0, 170.0) + vec2(uCzas * 0.011, uCzas * 0.017)).g + texture2D(uSzum, vS / vec2(160.0, 80.0) - vec2(uCzas * 0.019, uCzas * 0.008)).r - 1.0;
    c = mix(c, c * uWoda + p * 0.10 + f * 0.085, w);
  }
  gl_FragColor = vec4(max(c, 0.0) * a, a);
}`;

// pkt: łamana drogi w j. świata; skala: 1 = trakt (ok. 150 j. błota), mniej = ścieżka; od: gdzie na pasie zaczyna; krycie(x, y, s, L): 0..1
function siatka(pkt, skala, od, krycie, dlPasa, wysPasa) {
  const q = pkt.map(p => ({ x: p.x, y: p.y / F })), S = [0]; for (let i = 1; i < q.length; i++) S.push(S[i - 1] + Math.hypot(q[i].x - q[i - 1].x, q[i].y - q[i - 1].y)); const L = S[S.length - 1];
  const n = Math.max(2, Math.round(L / KROK)), p = []; let j = 0;
  for (let i = 0; i <= n; i++) { const s = L * i / n; while (j < S.length - 2 && S[j + 1] < s) j++; const k = (s - S[j]) / ((S[j + 1] - S[j]) || 1); p.push({ x: q[j].x + (q[j + 1].x - q[j].x) * k, y: q[j].y + (q[j + 1].y - q[j].y) * k, s }); }
  const pol = SZER * skala / 2, okno = Math.max(2, Math.round(pol * 0.75 / KROK));   // kierunek wygładzony na długości połowy szerokości: na zakręcie pas się nie zawija
  const poz = [], dane = [], ind = [], R = [-1, -0.5, 0, 0.5, 1]; let u0 = 0, w = 0; const du = dlPasa * SZER / wysPasa * skala;
  const rzad = (i, u) => { const a = p[Math.max(0, i - okno)], b = p[Math.min(n, i + okno)], dl = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / dl, ny = (b.x - a.x) / dl, z = p[i];
    for (const r of R) { const x = z.x + nx * r * pol, y = (z.y + ny * r * pol) * F; poz.push(x, y); dane.push(u, 0.5 + r / 2, krycie(x, y, z.s, L)); } return w++; };
  let pop = rzad(0, (od % 1 + 1) % 1); u0 = (od % 1 + 1) % 1;
  const lacz = (a, b) => { for (let r = 0; r < R.length - 1; r++) { const A = a * R.length + r, B = b * R.length + r; ind.push(A, B, A + 1, B, B + 1, A + 1); } };
  for (let i = 1; i <= n; i++) { const u = u0 + (p[i].s - p[i - 1].s) / du, b = rzad(i, u); lacz(pop, b); pop = b; u0 = u; if (u >= 1) { u0 = u - 1; pop = rzad(i, u0); } }   // na końcu pasa wierzchołki się powtarzają
  return { poz: new Float32Array(poz), dane: new Float32Array(dane), ind: new Uint16Array(ind) };
}

export function zrobDrogi(P, obraz, drogi, tint) {   // drogi: [{ pkt, skala, od, krycie }]
  const bt = P.BaseTexture.from(obraz); bt.wrapMode = P.WRAP_MODES.REPEAT; bt.mipmap = P.MIPMAP_MODES.ON;
  const T = P.Texture.fromBuffer(szum(), 256, 256, { wrapMode: P.WRAP_MODES.REPEAT, scaleMode: P.SCALE_MODES.LINEAR, mipmap: P.MIPMAP_MODES.OFF, alphaMode: P.ALPHA_MODES.NPM });
  const U = { uPas: new P.Texture(bt), uSzum: T, uCzas: 0, uTint: new Float32Array([(tint >> 16 & 255) / 255, (tint >> 8 & 255) / 255, (tint & 255) / 255]), uWoda: new Float32Array([0.70, 0.77, 0.84]) };
  const sh = P.Shader.from(WIERZCH, KAWALEK, U), C = new P.Container();
  for (const d of drogi) { if (!d.pkt || d.pkt.length < 2) continue; const s = siatka(d.pkt, d.skala, d.od || 0, d.krycie, obraz.width, obraz.height);
    const m = new P.Mesh(new P.Geometry().addAttribute('aVertexPosition', s.poz, 2).addAttribute('aDane', s.dane, 3).addIndex(s.ind), sh); m.eventMode = 'none'; C.addChild(m); }
  return { C, krok: (czas) => { U.uCzas = czas % 4096; } };
}
