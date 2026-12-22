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
const OBRAZ = POCZATEK + `
void main() {
  vec2 u = vD.xy; vec3 n = texture2D(uNurt, vec2(u.x, clamp(u.y, 0.003, 0.997) * 0.5)).rgb, m = texture2D(uNurt, vec2(u.x, 0.5 + clamp(u.y, 0.003, 0.997) * 0.5)).rgb;
  if (n.b < 0.01) discard;
  vec2 f = (n.rg - 0.5) * 3.2, q = u * uRozm; float los = texture2D(uSzum, vS / vec2(900.0, 640.0)).r * 1.5;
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
  float w = smoothstep(0.70, 0.64, b), a = smoothstep(1.02, 0.74, b) * smoothstep(0.0, 0.6, vD.z * 1.7 - (sz + 0.5) * 0.4 - v * v * 0.7); if (a < 0.01) discard;
  vec2 d = vN.xy * (1.0 - 0.5 * v * v) * 74.0; float t = uCzas * 0.62 + texture2D(uSzum, vS / vec2(900.0, 640.0)).r * 1.5, g = grzbiety(vS, d, t);
  vec3 c = plyn(vS, d, t, uRozm) * uTint * (0.84 + 0.30 * g); float gora = smoothstep(-0.2, 0.8, -vD.y * vN.z);                      // brzeg z tyłu rzuca cień na wodę
  c *= 1.0 - gora * 0.50 * smoothstep(0.30, 0.66, b) - 0.22 * smoothstep(0.40, 0.66, b);
  c += smoothstep(0.60, 0.80, g + 0.25 * s2) * smoothstep(0.52, 0.60, b) * smoothstep(0.69, 0.63, b) * vec3(0.20, 0.225, 0.23);         // piana przy samym brzegu
  vec3 z = mix(texture2D(uBloto, vec2(vS.x, vS.y / 0.62) / 470.0).rgb, texture2D(uBloto, vec2(vS.x, vS.y / 0.62) / 470.0, 3.5).rgb, 0.4) * uTint * mix(0.34, 0.74, smoothstep(0.70, 0.98, b)) * (0.8 + 0.5 * (sz + 0.5));
  gl_FragColor = vec4(mix(z, c, w) * a, a);
}`;

// pkt: łamana strumienia z polem p (pół szerokości wody); wynik: siatka w widoku z góry, skrócona w pionie jak drogi
function wstega(pkt) {
  const q = pkt.map(p => ({ x: p.x, y: p.y / F, p: p.p })), S = [0]; for (let i = 1; i < q.length; i++) S.push(S[i - 1] + Math.hypot(q[i].x - q[i - 1].x, q[i].y - q[i - 1].y)); const L = S[S.length - 1];
  const n = Math.max(2, Math.round(L / 22)), P = []; let j = 0; for (let i = 0; i <= n; i++) { const s = L * i / n; while (j < S.length - 2 && S[j + 1] < s) j++; const k = (s - S[j]) / ((S[j + 1] - S[j]) || 1), z = c => q[j][c] + (q[j + 1][c] - q[j][c]) * k; P.push({ x: z('x'), y: z('y'), p: z('p'), s }); }
  const poz = [], dane = [], nurt = [], ind = [], R = [-1, -0.66, -0.33, 0, 0.33, 0.66, 1], okno = 6;
  P.forEach((z, i) => { const a = P[Math.max(0, i - okno)], b = P[Math.min(n, i + okno)], dl = Math.hypot(b.x - a.x, b.y - a.y) || 1, tx = (b.x - a.x) / dl, ty = (b.y - a.y) / dl, k = Math.min(1, z.s / 80, (L - z.s) / 170);
    for (const r of R) { const o = r * z.p / 0.66; poz.push(z.x - ty * o, (z.y + tx * o) * F); dane.push(0, r, k, 0); nurt.push(tx, ty * F, tx >= 0 ? 1 : -1); }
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

export function zrobWode(P, obrazy, w, strumyk, bloto, mgielka) {
  const fak = (o, zaw, mip = P.MIPMAP_MODES.ON) => { const b = new P.BaseTexture(o); b.wrapMode = zaw; b.mipmap = mip; return new P.Texture(b); }, WR = P.WRAP_MODES;
  const T = P.Texture.fromBuffer(szum(), 256, 256, { wrapMode: WR.REPEAT, scaleMode: P.SCALE_MODES.LINEAR, mipmap: P.MIPMAP_MODES.OFF, alphaMode: P.ALPHA_MODES.NPM }), I = n => obrazy['wz-' + w.id + '-' + n];
  const t = w.tint, tint = new Float32Array([(t >> 16 & 255) / 255, (t >> 8 & 255) / 255, (t & 255) / 255]), UU = [], im = I('woda'), W = im.width * w.kx, H = im.height * w.ky;
  const nur = fak(I('nurt'), WR.CLAMP, P.MIPMAP_MODES.OFF), siatka = (g, sh) => { const m = new P.Mesh(new P.Geometry().addAttribute('aVertexPosition', g.poz, 2).addAttribute('aDane', g.dane, 4).addAttribute('aNurt', g.nurt, 3).addIndex(g.ind), sh); m.eventMode = 'none'; return m; };
  const u1 = { uWoda: fak(im, WR.CLAMP), uNurt: nur, uSzum: T, uBloto: T, uCzas: 0, uTint: tint, uRozm: new Float32Array([W, H]) }; UU.push(u1);
  const obraz = siatka({ poz: new Float32Array([w.x, w.y, w.x + W, w.y, w.x + W, w.y + H, w.x, w.y + H]), dane: new Float32Array([0, 0, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0]), nurt: new Float32Array(12), ind: new Uint16Array([0, 1, 2, 0, 2, 3]) }, P.Shader.from(WIERZCH, OBRAZ, u1));
  const u2 = { uWoda: fak(I('kafel'), WR.REPEAT), uNurt: nur, uSzum: T, uBloto: fak(bloto, WR.REPEAT), uCzas: 0, uTint: tint, uRozm: new Float32Array([704, 385]) }; UU.push(u2);
  const strumien = siatka(wstega(strumyk), P.Shader.from(WIERZCH, WSTEGA, u2));
  // stopa wodospadu: mgiełka i krople, które wyskakują z piany i opadają łukiem
  const bryzga = new P.Container(), [ax, ay, bx, by] = w.splyw, opary = [], krople = [];
  for (let i = 0; i < 7; i++) { const s = new P.Sprite(mgielka[i % mgielka.length]); s.anchor.set(0.5); s.tint = 0xaec4cc; s.alpha = 0; bryzga.addChild(s); opary.push({ s, f: i / 7, u: (i * 0.37) % 1, v: 0.16 + (i % 3) * 0.03 }); }
  const kg = new P.Graphics(); bryzga.addChild(kg); for (let i = 0; i < 26; i++) krople.push({ f: Math.random(), u: Math.random(), vx: Math.random() - 0.45, h: 14 + Math.random() * 30, v: 1.3 + Math.random() * 0.7, r: 0.8 + Math.random() * 1.1 });
  const plama = plamaWody(P), nogi = [];
  return { obraz, strumien, bryzga, wNurcie: [], brodza(C, czas) {   // wNurcie: kto w tej klatce stoi w wodzie
    const L = this.wNurcie; L.forEach((e, i) => { let s = nogi[i]; if (!s) { s = new P.Sprite(plama); s.anchor.set(0.5, 0.56); nogi.push(s); C.addChild(s); } const r = e.promien || 18, f = Math.sin(czas * 5.1 + i * 2) * 0.05; s.visible = true; s.position.set(e.x + Math.sin(czas * 3.3 + i) * 1.6, e.y - 5); s.width = r * (4.1 + f * 3); s.height = r * (1.5 + f); s.zIndex = e.y + 0.6; s.alpha = 0.92; });
    for (let i = L.length; i < nogi.length; i++) nogi[i].visible = false; L.length = 0;
  }, tik(dt) {
    for (const u of UU) u.uCzas = (u.uCzas + dt) % 4000;
    for (const o of opary) { o.f += dt * o.v; if (o.f > 1) { o.f -= 1; o.u = Math.random(); } const k = o.f; o.s.position.set(ax + (bx - ax) * o.u + k * 34, ay + (by - ay) * o.u - 4 - k * 46); o.s.width = 90 + k * 110; o.s.height = 46 + k * 62; o.s.alpha = 0.34 * Math.sin(Math.PI * k); }
    kg.clear(); for (const c of krople) { c.f += dt * c.v; if (c.f > 1) { c.f -= 1; c.u = Math.random(); } const k = c.f; kg.beginFill(0xdfeef4, 0.62 * (1 - k * k)); kg.drawCircle(ax + (bx - ax) * c.u + c.vx * 44 * k, ay + (by - ay) * c.u + 6 - c.h * 4 * k * (1 - k), c.r); kg.endFill(); }
  } };
}
