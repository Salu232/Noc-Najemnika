// v565 (B4, wzorzec b4_stary_młyn_nad_zatoką.jpeg): koło wodne Starego Młyna obraca się. Namalowana tarcza jest rozwinięta do okręgu (narzedzia/plac/mlyn-czysc.py),
// a tutaj wraca na swoje pochylenie: tylna tarcza, dno bębna, łopatki, oś, przednia tarcza i podpora, która stoi. Po łopatkach spływa woda.
import { szum } from './mgla.js';
const WIERZCH = `
precision highp float;
attribute vec2 aVertexPosition; attribute vec4 aDane;
uniform mat3 projectionMatrix; uniform mat3 translationMatrix; varying vec4 vD;
void main() { vD = aDane; gl_Position = vec4((projectionMatrix * translationMatrix * vec3(aVertexPosition, 1.0)).xy, 0.0, 1.0); }`;
const POCZATEK = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec4 vD; uniform sampler2D uObraz; uniform float uFaza; uniform vec3 uTint;
`;
const PAS = POCZATEK + `void main() { gl_FragColor = vec4(texture2D(uObraz, vec2(vD.x + uFaza, vD.y)).rgb * uTint * vD.z, 1.0); }`;
const STRUGA = POCZATEK + `
void main() {   // vD: droga wody (j.), w poprzek −1..1, krycie
  float t = uFaza, a = texture2D(uObraz, vec2(vD.y * 0.10 + vD.w, vD.x / 210.0 - t * 0.95)).r, b = texture2D(uObraz, vec2(vD.y * 0.24 + 0.37 + vD.w, vD.x / 96.0 - t * 1.7)).g, s = a * 0.55 + b * 0.55;
  float k = smoothstep(0.42, 0.68, s) * (1.0 - smoothstep(0.45, 1.0, abs(vD.y) + (b - 0.5) * 0.7)) * vD.z; if (k < 0.01) discard;
  gl_FragColor = vec4(mix(vec3(0.46, 0.60, 0.65), vec3(0.90, 0.97, 1.0), smoothstep(0.50, 0.76, s)) * uTint * k, k);
}`;

export function zrobKolo(P, im, w, karta = true) {   // bez karty graficznej: same tarcze i podpora
  const K = w.kolo, bt = P.BaseTexture.from(im), C = new P.Container(), tint = w.tint || 0xffffff, T = new Float32Array([(tint >> 16 & 255) / 255, (tint >> 8 & 255) / 255, (tint & 255) / 255]), [ux, uy] = K.u, h = K.h, [ox, oy] = K.os;
  C.position.set(K.x, K.y); C.zIndex = K.z;
  const tarcza = (dx, dy, kol) => { const c = new P.Container(), s = new P.Sprite(new P.Texture(bt, new P.Rectangle(0, 0, 512, 512))); s.anchor.set(0.5); s.tint = kol; c.transform.setFromMatrix(new P.Matrix(ux / K.r, uy / K.r, 0, h / K.r, dx, dy)); c.addChild(s); C.addChild(c); return s; };
  const wytnij = ([x, y, a, b]) => { const c = document.createElement('canvas'); c.width = a; c.height = b; c.getContext('2d').drawImage(im, x, y, a, b, 0, 0, a, b); const q = new P.BaseTexture(c); q.wrapMode = P.WRAP_MODES.REPEAT; q.mipmap = P.MIPMAP_MODES.ON; return new P.Texture(q); };
  const siatka = (poz, dane, ind, sh) => { const m = new P.Mesh(new P.Geometry().addAttribute('aVertexPosition', new Float32Array(poz), 2).addAttribute('aDane', new Float32Array(dane), 4).addIndex(new Uint16Array(ind)), sh); m.eventMode = 'none'; return m; };
  // pas między tarczami: r (część promienia), na ile kawałków dzieli się obwód, które kąty widać (z zewnątrz albo od środka), jasność
  const pas = (r, ile, zew, wyc, jas) => { if (!karta) return null; const poz = [], dane = [], ind = [], n = 96; let j = 0, byl = false;
    for (let i = 0; i <= n; i++) { const f = i / n * Math.PI * 2, x = r * Math.cos(f) * ux, y = r * (Math.cos(f) * uy - Math.sin(f) * h), tx = -Math.sin(f) * ux, ty = -Math.sin(f) * uy - Math.cos(f) * h, wid = (tx * oy - ty * ox) * (zew ? 1 : -1) > -900; if (!wid) { byl = false; continue; }
      const l = jas(Math.sin(f), Math.cos(f)); poz.push(x + ox, y + oy, x, y); dane.push(i / n * ile, 0, l, 0, i / n * ile, 1, l, 0); if (byl) ind.push(j - 2, j - 1, j, j - 1, j + 1, j); j += 2; byl = true; }
    const u = { uObraz: wytnij(wyc), uFaza: 0, uTint: T }; C.addChild(siatka(poz, dane, ind, P.Shader.from(WIERZCH, PAS, u))); return { u, ile }; };
  const ciemny = (k => (Math.round((tint >> 16 & 255) * k) << 16) | (Math.round((tint >> 8 & 255) * k) << 8) | Math.round((tint & 255) * k))(0.52);
  const tyl = tarcza(ox, oy, ciemny), dno = pas(K.dno, 3, false, K.deski, (s, c) => 0.62 + 0.30 * Math.max(0, s)), zew = pas(1, 12, true, K.obrecz, s => 0.52 + 0.48 * Math.max(0, Math.min(1, (s + 0.55) / 1.1)));
  const os = new P.Graphics(), dl = Math.hypot(ox, oy), px = -oy / dl, py = ox / dl; for (const [r, kol] of [[17, 0x15110d], [15, 0x352c23], [7, 0x4c4033]]) { os.beginFill(kol); os.drawPolygon([ox + px * r, oy + py * r * 1.15, px * r, py * r * 1.15, -px * r, -py * r * 1.15, ox - px * r, oy - py * r * 1.15]); os.endFill(); } os.tint = tint; C.addChild(os);
  const przod = tarcza(0, 0, tint), [ax, ay, aw, ah, sx, sy, kx, ky] = K.podpora, pod = new P.Sprite(new P.Texture(bt, new P.Rectangle(ax, ay, aw, ah)));
  // woda na łopatkach i z otworu w murze: pas wzdłuż łamanej [x, y, pół szerokości]
  const S = P.Texture.fromBuffer(szum(), 256, 256, { wrapMode: P.WRAP_MODES.REPEAT, scaleMode: P.SCALE_MODES.LINEAR, mipmap: P.MIPMAP_MODES.OFF, alphaMode: P.ALPHA_MODES.NPM }), us = { uObraz: S, uFaza: 0, uTint: T };
  if (karta) K.strugi.forEach((L, nr) => { const poz = [], dane = [], ind = [], n = 40, D = [0]; for (let i = 1; i < L.length; i++) D.push(D[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); const cala = D[D.length - 1], pt = s => { let j = 0; while (j < D.length - 2 && D[j + 1] < s) j++; const k = (s - D[j]) / (D[j + 1] - D[j]); return [0, 1, 2].map(c => L[j][c] + (L[j + 1][c] - L[j][c]) * k); };
    for (let i = 0; i <= n; i++) { const s = cala * i / n, [x, y, p] = pt(s), a = pt(Math.max(0, s - 14)), b = pt(Math.min(cala, s + 14)), d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, k = Math.min(1, s / 26, (cala - s) / 16) * (nr ? 0.8 : 0.95);
      for (const v of [-1, 0, 1]) { poz.push(x + nx * p * v - K.x, y + ny * p * v - K.y); dane.push(s, v, k, nr * 0.31); } if (i) for (const v of [0, 1]) { const q = (i - 1) * 3 + v; ind.push(q, q + 3, q + 1, q + 3, q + 4, q + 1); } }
    C.addChildAt(siatka(poz, dane, ind, P.Shader.from(WIERZCH, STRUGA, us)), C.children.indexOf(os)); });
  pod.scale.set(kx, ky); pod.position.set(sx - K.x, sy - K.y); pod.tint = tint; C.addChild(pod);
  let kat = 0;
  return { C, tik(dt) { kat = (kat + dt * 0.46 * (1 + 0.05 * Math.sin(us.uFaza * 0.7))) % (Math.PI * 2); tyl.rotation = przod.rotation = -kat; if (karta) for (const q of [dno, zew]) q.u.uFaza = -kat / (Math.PI * 2) * q.ile; us.uFaza = (us.uFaza + dt) % 4000; } };
}
