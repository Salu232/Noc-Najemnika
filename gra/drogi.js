// v560 (Sal: drogi „z wzoru chaty”, ale „nie pasują”, gdy leżały kolorową łatą): błoto to kafel z gry (droga-k3a.png) przyklejony do świata,
// a pas kurhan/koleiny.webp (narzedzia/plac/koleiny.py) mówi tylko, gdzie biegną koleiny i gdzie stoi woda. Siatka układa się wzdłuż drogi w widoku z góry
// i dopiero potem skraca w pionie, więc koleiny idą za każdym zakrętem. Kałuże żyją: kręgi od deszczu i wolny połysk nieba.
import { szum } from './mgla.js';
const F = 0.62, KROK = 16, SZER = 230;   // skrót ziemi w pionie; co ile j. wierzchołki; szerokość całego pasa z miękkim brzegiem przy skali 1
const WIERZCH = `
precision highp float;
attribute vec2 aVertexPosition; attribute vec3 aDane; attribute vec4 aBok;
uniform mat3 projectionMatrix; uniform mat3 translationMatrix;
varying vec2 vS; varying vec3 vD; varying vec4 vB;
void main() { vS = aVertexPosition; vD = aDane; vB = aBok; gl_Position = vec4((projectionMatrix * translationMatrix * vec3(aVertexPosition, 1.0)).xy, 0.0, 1.0); }`;
const KAWALEK = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vS; varying vec3 vD; varying vec4 vB;
uniform vec2 uKafel; uniform float uMal; uniform float uKaluza; uniform float uGladko; uniform vec3 uNiebo;
uniform sampler2D uPas; uniform sampler2D uBloto; uniform sampler2D uSzum; uniform float uCzas; uniform vec3 uTint;
float los(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
// v651: źdźbła trawy na brzegu: trójkątne ostrza różnej wysokości, 0..1
float ostrze(vec2 p, float sz) { float x = p.x / sz + sin(p.y / 19.0) * 0.35, i = floor(x), h = los(vec2(i, floor(p.y / 44.0 + los(vec2(i, 3.0))))); return h * (1.0 - abs(fract(x) - 0.5) * 2.0); }
void main() {
  if (vD.z < 0.01) discard; vec2 vP = vec2(vD.x, clamp(vD.y, 0.01, 0.99));   // v800: pas sięga dalej niż rysunek kolein
  vec3 s = texture2D(uSzum, vS / vec2(820.0, 560.0)).rgb, s2 = texture2D(uSzum, vS / vec2(230.0, 150.0)).rgb, s3 = texture2D(uSzum, vS / (uKaluza > 0.5 ? vec2(64.0, 42.0) : vec2(38.0, 64.0))).rgb;   // v860: w Kurhanie skraj bez pionowych kresek

  float v = abs(vD.y - 0.5) * 2.0, b = v + (s.g - 0.5) * 0.40 + (s2.r - 0.5) * 0.30 + (s3.r - 0.5) * 0.20;   // brzeg szarpie szum świata: nigdzie się nie powtarza
  float a = smoothstep(0.90, 0.62, b) * smoothstep(0.0, 0.7, vD.z * 1.7 - s2.g), o = 0.0, brz = v;
  if (uMal > 0.5) {   // v651 (Sal: „nie pasuje do podłoża”): brzeg jak malowany: trawa wchodzi na błoto ostrymi źdźbłami od dołu, skraj ma ciemny kontur zamiast rozmycia
    o = uKaluza > 0.5 ? clamp(0.5 + (s3.g - 0.5) * 1.6, 0.0, 1.0) : max(ostrze(vS, 5.0), ostrze(vS + vec2(31.0, 11.0), 3.4) * 0.8);   // v896: na Kurhanie skraj drogi bez pionowych ząbków „grzebienia”, miękki szum zamiast źdźbeł
    float v2 = abs(vD.y - 0.5 + 20.0 * o / 0.62 * vB.y * vB.z) * 2.0;
    b = max(v, v2) + (s.g - 0.5) * 0.60 + (s2.r - 0.5) * 0.40 + (s3.r - 0.5) * 0.16 + (o - 0.35) * 0.05 + (0.24 - dot(texture2D(uBloto, vS / uKafel).rgb, vec3(0.333))) * 0.9 + (0.5 - min(1.0, vD.z * 1.7 - s2.g * 0.6)) * 0.5 * step(vD.z, 0.98);
    a = uKaluza > 0.5 ? smoothstep(1.02, 0.60, b + (s3.g - 0.5) * 0.30) * smoothstep(0.0, 0.85, vD.z - (s2.g - 0.5) * 0.45 * (1.0 - vD.z)) * smoothstep(0.99, 0.72, v + max(0.0, s2.r - 0.45) * 0.4) : smoothstep(0.0, 1.0, (1.0 - b) / 0.52 + (s3.g - 0.5) * 0.85 + (o - 0.45) * 0.34 + (s2.g - 0.5) * 0.35) * smoothstep(0.02, 0.30, vD.z) * smoothstep(1.0, 0.80, v);   // v798 (Sal: „żeby ta droga była bardziej wtopiona w tę trawę”): skraj przerzedza się kępami, trawa wchodzi na błoto i prześwituje
      // v679: na Kurhanie błoto rozłazi się w trawę, bez twardej krawędzi
    if (uKaluza < 0.5) {   // v800 (Sal: „musisz stopniowo barwę dopasować, ona musi stopniowo przechodzić”): błoto słabnie szerokim, łagodnym pasem aż w trawę, a kępy przebijają dopiero w tym pasie
      brz = v + (s.g - 0.5) * 0.62 + (s2.r - 0.5) * 0.42; float m = smoothstep(1.32, 0.34, brz);
      a = clamp(m * m * 0.55 + m * 0.45 + ((s3.g - 0.5) * 0.9 + (o - 0.45) * 0.3 + (s2.g - 0.5) * 0.35) * m * (1.0 - m) * 2.4, 0.0, 1.0) * smoothstep(0.0, 0.55, vD.z) * smoothstep(1.40, 1.12, v); }
  }
  if (uGladko > 0.5) {   // v690: udeptane błoto bez kolein (plac, lejek na rozwidleniu): skraj gaśnie w to, co leży pod spodem, ciemny kontur tylko przy trawie
    b = v + (s.g - 0.5) * 0.46 + (s2.r - 0.5) * 0.46 + (s3.r - 0.5) * 0.24; a = smoothstep(0.92, 0.50, b) * smoothstep(0.0, 1.0, vD.z + (s2.g - 0.5) * 0.5 * step(vD.z, 0.98)) * smoothstep(1.0, 0.85, v) * step(0.01, vD.z); b = min(b, 0.70); }
  if (a < 0.01) discard;
  vec3 t = uGladko > 0.5 ? vec3(0.96, 0.5, 0.0) : texture2D(uPas, vP).rgb; if (uKaluza > 0.5 && uGladko < 0.5) t = mix(t, mix(texture2D(uPas, vP, 2.4).rgb, vec3(0.97, 0.5, t.b), 0.25), 0.72);   // v898 (Sal, film z Kurhanu): koleiny jak wyjeżdżone w błocie, bez czarnych kresek od linijki
  float w = smoothstep(0.35, 0.65, t.b) * smoothstep(0.55, 0.85, a), rant = 0.0, gleb = 1.0;
  if (uKaluza > 0.5 && uGladko < 0.5) {   // v679 (Sal: „jakoś bardziej wtopić”): kałuża ma poszarpany brzeg, nie jest równym paskiem wzdłuż koleiny, dokoła stoi mokre, ciemne błoto
    float m = texture2D(uPas, vP, 2.2).b * 0.6 + texture2D(uPas, vP, 4.0).b * 0.9, n1 = texture2D(uSzum, vS / vec2(210.0, 92.0) + 0.21).g, n2 = texture2D(uSzum, vS / vec2(61.0, 27.0)).r;
    float k = min(m, 0.75) + (n1 - 0.5) * 1.35 + (n2 - 0.5) * 0.26; w = smoothstep(0.44, 0.52, k) * smoothstep(0.05, 0.16, m) * smoothstep(0.7, 0.95, a); rant = smoothstep(0.12, 0.46, k) * smoothstep(0.02, 0.2, m) * (1.0 - w); gleb = smoothstep(0.46, 0.95, k);
  }
  vec2 q = vS / uKafel; vec3 c = mix(texture2D(uBloto, q).rgb, texture2D(uBloto, q, 3.5).rgb, 0.42 * (1.0 - uMal));   // kamyki kafla spokojniejsze niż w oryginale
  float slonce = dot(vB.xy, vec2(-0.45, -0.89));                                  // światło z lewej u góry, więc wał koleiny jaśnieje zawsze z właściwej strony
  c *= uTint * (0.80 + 0.40 * s.r) * (1.0 - (t.g - 0.5) * slonce * 1.25) * mix(1.0, t.r, 0.95);
  if (uMal > 0.5 && uKaluza < 0.5) { float sk = smoothstep(0.12, 0.95, uGladko > 0.5 ? b * 1.3 : brz), lj = dot(c, vec3(0.333)); c = mix(c, lj * vec3(1.13, 1.03, 0.80), 0.35); c = mix(c, mix(lj, 0.24, 0.35) * vec3(1.17, 1.23, 0.88), 0.92 * sk); }   // im bliżej skraju, tym więcej barwy trawy; v800: od środka drogi, stopniowo
  c *= uMal > 0.5 ? (uKaluza > 0.5 ? mix(0.78, 1.0, smoothstep(0.86, 0.66, b)) : 1.0) : mix(0.62, 1.0, smoothstep(0.15, 0.95, a));                              // na skraju mokra, ciemna ziemia
  if (uMal > 0.5) { float m = smoothstep(0.30, 0.04, v + (o - 0.4) * 0.16) * smoothstep(0.46, 0.62, s2.b) * (0.4 + o) * (1.0 - uGladko); a *= 1.0 - 0.55 * smoothstep(0.30, 0.62, m); }
  else a *= 1.0 - 0.62 * smoothstep(0.24, 0.06, v) * smoothstep(0.50, 0.66, s2.b);  // środkiem między koleinami miejscami wraca trawa
  if (uKaluza > 0.5) { float lu = dot(c, vec3(0.333)); c = mix(c, lu * vec3(1.10, 1.0, 0.87), 0.45) * (0.80 + 0.54 * s2.g) * mix(1.0, t.r, 0.25) * mix(0.86, 1.0, smoothstep(0.90, 0.48, b)); c *= 1.0 - 0.42 * rant; }   // barwa błota z wzorca Karawany, głębsze koleiny
  if (w > 0.01) {
    float f = 0.0;
    for (int i = 0; i < 2; i++) { vec2 z = vS / (i == 0 ? vec2(46.0, 29.0) : vec2(31.0, 19.0)) + float(i) * 0.37, k = floor(z); float h = los(k + float(i) * 17.0), e = fract(uCzas * (0.55 + 0.3 * h) + h * 7.0), d = length(fract(z) - 0.5 - (vec2(los(k + 3.1), los(k + 9.7)) - 0.5) * 0.4); f += smoothstep(0.055, 0.0, abs(d - e * 0.36)) * (1.0 - e) * step(0.35, h); }
    float p = texture2D(uSzum, vS / vec2(420.0, 190.0) + vec2(uCzas * 0.009, uCzas * 0.014)).g + texture2D(uSzum, vS / vec2(170.0, 90.0) - vec2(uCzas * 0.016, uCzas * 0.007)).r - 0.9;
    vec3 niebo = uNiebo * (0.86 + 0.28 * s.b) + clamp(p, -0.3, 0.5) * vec3(0.10, 0.115, 0.125) + f * 0.075;
    if (uKaluza > 0.5) {   // płytko widać dno, głębiej niebo z pionowymi, malarskimi odbiciami
      float od = texture2D(uSzum, vec2(vS.x / 170.0, vS.y / 640.0) + vec2(uCzas * 0.002, 0.0)).g; niebo = niebo * (0.70 + 0.60 * od) + smoothstep(0.52, 0.80, od) * smoothstep(0.3, 0.9, gleb) * vec3(0.10, 0.108, 0.104);
      niebo = mix(c * 0.55, niebo, 0.42 + 0.5 * gleb); }
    c = mix(c, niebo, w * 0.92); a = mix(a, max(a, 0.96), w);
  }
  if (vB.w > 0.0) {   // v783 (Sal: „połącz te koleiny, a nie nałożone na siebie”): na trakcie, z którego odnoga wychodzi, błoto jest jego; odnoga dokłada tylko swoje koleiny, więc obie pary schodzą się jak na zwrotnicy
    float slad = smoothstep(0.10, 0.55, 1.0 - t.r) * 0.72; a *= mix(1.0, slad, vB.w); }
  gl_FragColor = vec4(max(c, 0.0) * a, a);
}`;

// pkt: łamana drogi w j. świata; skala: 1 = trakt (ok. 165 j. błota), mniej = ścieżka; od: gdzie na pasie zaczyna; krycie(x, y, s, L): 0..1
function siatka(pkt, skala, od, krycie, dlPasa, wysPasa, zwrot = null) {   // trzecia liczba w bok: o ile zmienia się miejsce w poprzek pasa na 1 j. ziemi
  const q = pkt.map(p => ({ x: p.x, y: p.y / F })), S = [0]; for (let i = 1; i < q.length; i++) S.push(S[i - 1] + Math.hypot(q[i].x - q[i - 1].x, q[i].y - q[i - 1].y)); const L = S[S.length - 1];
  const n = Math.max(2, Math.round(L / KROK)), p = []; let j = 0;
  for (let i = 0; i <= n; i++) { const s = L * i / n; while (j < S.length - 2 && S[j + 1] < s) j++; const k = (s - S[j]) / ((S[j + 1] - S[j]) || 1); p.push({ x: q[j].x + (q[j + 1].x - q[j].x) * k, y: q[j].y + (q[j + 1].y - q[j].y) * k, s }); }
  const pol = SZER * skala / 2, okno = Math.max(2, Math.round(pol * 0.75 / KROK));   // kierunek wygładzony na długości połowy szerokości: na zakręcie pas się nie zawija
  const poz = [], dane = [], bok = [], ind = [], R = zwrot ? [-1.4, -1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1, 1.4] : [-1.4, -1, -0.5, 0, 0.5, 1, 1.4]; let u0 = 0, w = 0; const sk = s => zwrot ? skala + (zwrot.skala - skala) * Math.max(0, Math.min(1, 1 - (s - zwrot.wspolne) / zwrot.zwez)) : skala, du = s => dlPasa * SZER / wysPasa * sk(s);   // v783: odnoga zaczyna się rozstawem kolein traktu i dopiero dalej się zwęża
  const rzad = (i, u) => { const a = p[Math.max(0, i - okno)], b = p[Math.min(n, i + okno)], dl = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / dl, ny = (b.x - a.x) / dl, z = p[i], pol = SZER * sk(z.s) / 2;
    for (const r of R) { const x = z.x + nx * r * pol, y = (z.y + ny * r * pol) * F; poz.push(x, y); dane.push(u, 0.5 + r / 2, krycie(x, y, z.s, L)); bok.push(nx, ny, 1 / (2 * pol), zwrot ? zwrot.naTrakcie(x, y) : 0); } return w++; };
  let pop = rzad(0, (od % 1 + 1) % 1); u0 = (od % 1 + 1) % 1;
  const lacz = (a, b) => { for (let r = 0; r < R.length - 1; r++) { const A = a * R.length + r, B = b * R.length + r; if (!(dane[A * 3 + 2] > 0 || dane[B * 3 + 2] > 0 || dane[A * 3 + 5] > 0 || dane[B * 3 + 5] > 0)) continue; ind.push(A, B, A + 1, B, B + 1, A + 1); } };
  for (let i = 1; i <= n; i++) { const u = u0 + (p[i].s - p[i - 1].s) / du(p[i].s) * (zwrot ? zwrot.zn : 1), b = rzad(i, u); lacz(pop, b); pop = b; u0 = u; if (u >= 1) { u0 = u - 1; pop = rzad(i, u0); } else if (u < 0) { u0 = u + 1; pop = rzad(i, u0); } }   // na końcu pasa wierzchołki się powtarzają
  return { poz: new Float32Array(poz), dane: new Float32Array(dane), bok: new Float32Array(bok), ind: new Uint16Array(ind) };
}

// v582: miejsce na drodze (miara siatki, widok z góry) najbliżej punktu, do odcinków kładzionych na wierzch lokacji
export function naDrodze(pkt, [x, y]) { let s = 0, naj = 1e9, wyn = 0; pkt.forEach((p, i) => { if (i) s += Math.hypot(p.x - pkt[i - 1].x, (p.y - pkt[i - 1].y) / F); const d = Math.hypot(p.x - x, p.y - y); if (d < naj) { naj = d; wyn = s; } }); return wyn; }

// v783: odnoga wychodząca z traktu biegnie najpierw dokładnie jego śladem (wspolne j.), a potem łagodnie odbija; na trakcie rysuje same koleiny
export function odnogaZTraktu(t, trakt, dlPasa, wysPasa, wspolne = 150) {
  const T = trakt.pkt, p0 = t.pkt[0]; let i0 = 0, d0 = 1e9; T.forEach((q, i) => { const d = Math.hypot(q.x - p0.x, q.y - p0.y); if (d < d0) { d0 = d; i0 = i; } }); if (d0 > 60 || t.pkt.length < 4) return t;
  const e = t.pkt[Math.min(t.pkt.length - 1, 3)], a = T[Math.max(0, i0 - 1)], b = T[Math.min(T.length - 1, i0 + 1)], zn = (b.x - a.x) * (e.x - p0.x) + (b.y - a.y) * (e.y - p0.y) >= 0 ? 1 : -1, przed = [];
  const gr = (p, q) => Math.hypot(p.x - q.x, (p.y - q.y) / F); let s = 0; for (let i = i0; i >= 0 && i < T.length && s < wspolne; i -= zn) { if (i !== i0) s += gr(T[i], T[i + zn]); przed.unshift(T[i]); } if (przed.length < 2) return t;
  let sT = 0; for (let i = 1; i <= T.indexOf(przed[0]); i++) sT += gr(T[i], T[i - 1]);
  const pol = SZER * trakt.skala / 2, blisko = T.filter(q => Math.hypot(q.x - p0.x, q.y - p0.y) < 900), rz = (x, lo, hi) => { const k = Math.max(0, Math.min(1, (x - lo) / (hi - lo))); return k * k * (3 - 2 * k); };
  const naTrakcie = (x, y) => { let m = 1e9; for (let i = 1; i < blisko.length; i++) { const A = blisko[i - 1], B = blisko[i], ux = B.x - A.x, uy = (B.y - A.y) / F, k = Math.max(0, Math.min(1, ((x - A.x) * ux + (y - A.y) / F * uy) / ((ux * ux + uy * uy) || 1))); m = Math.min(m, Math.hypot(x - A.x - ux * k, (y - A.y) / F - uy * k)); } return (1 - rz(m / pol, 0.42, 0.74)) * trakt.krycie(x, y, 1e6, 2e6); };
  const pkt = [...przed, ...t.pkt.slice(1)], kr = t.krycie; return { ...t, pkt, od: trakt.od + sT / (dlPasa * SZER / wysPasa * trakt.skala), krycie: (x, y, q, L) => Math.min(1, q / 110) * kr(x, y, 1e6, 1e6 + L - q), zwrot: { skala: trakt.skala, wspolne: s, zwez: 260, zn, naTrakcie } };
}

export function zrobDrogi(P, koleiny, bloto, drogi, tint, mal = null) {   // drogi: [{ pkt, skala, od, krycie, wierzch }]; wierzch: na obrazach lokacji (osobny kontener), te same koleiny co pod spodem
  const faktura = (o, zawijanie) => { const b = new P.BaseTexture(o); b.wrapMode = zawijanie; b.mipmap = P.MIPMAP_MODES.ON; return new P.Texture(b); };
  const T = P.Texture.fromBuffer(szum(), 256, 256, { wrapMode: P.WRAP_MODES.REPEAT, scaleMode: P.SCALE_MODES.LINEAR, mipmap: P.MIPMAP_MODES.OFF, alphaMode: P.ALPHA_MODES.NPM });
  const U = { uPas: faktura(koleiny, P.WRAP_MODES.REPEAT), uBloto: faktura(bloto, P.WRAP_MODES.MIRRORED_REPEAT), uSzum: T, uCzas: 0, uKafel: new Float32Array(mal ? mal.kafel : [470, 470 * F]), uMal: mal ? 1 : 0, uKaluza: mal && mal.kaluza ? 1 : 0, uGladko: 0, uNiebo: new Float32Array((mal && mal.niebo) || [0.166, 0.184, 0.196]), uTint: new Float32Array([(tint >> 16 & 255) / 255, (tint >> 8 & 255) / 255, (tint & 255) / 255]) };
  const U2 = { ...U, uGladko: 1 }, sh = P.Shader.from(WIERZCH, KAWALEK, U), shG = P.Shader.from(WIERZCH, KAWALEK, U2), C = new P.Container(), wierzch = new P.Container();
  for (const d of drogi) { if (!d.pkt || d.pkt.length < 2) continue; const s = siatka(d.pkt, d.skala, d.od || 0, d.krycie, koleiny.width, koleiny.height, d.zwrot);
    const m = new P.Mesh(new P.Geometry().addAttribute('aVertexPosition', s.poz, 2).addAttribute('aDane', s.dane, 3).addAttribute('aBok', s.bok, 4).addIndex(s.ind), d.gladko ? shG : sh); m.eventMode = 'none'; (d.wierzch ? wierzch : C).addChild(m); }
  return { C, wierzch, krok: (czas) => { U.uCzas = U2.uCzas = czas % 4096; } };
}
