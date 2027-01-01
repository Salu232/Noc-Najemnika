// v844 (Sal: „mocniejszy kontrast i chiaroscuro”): klimat nocnej lokacji. Włącza się w pliku rozdziału jednym wpisem
// `klimat: {}` (przykład: rozdzialy/polana.js). Do porównania w adresie: ?klimat=0 wyłącza, ?klimat=1 włącza na każdej mapie.
// Jest tu: światło jako wyspa w ciemności, winieta i kreska tuszem (część obróbki obrazu), gałęzie na rogach,
// cienie rzeczy od ogniska, deszcz na pierwszym planie i rozbryzgi na ziemi.
const DOMYSLNY = {
  mrok: 0.54,        // ile światła zostaje daleko od ognia (1 = bez przyciemnienia)
  spadek: 2.1,       // jak ostro gaśnie światło od środka
  szarosc: 0.6,      // ile barwy traci cień
  zar: 0.8,          // jak gorący jest środek światła
  winieta: 0.72,     // ile ciemności na rogach
  kreska: 0.55,      // siła kreskowania w głębokich cieniach (0 = bez)
  kreskaCo: 7,       // odstęp kresek w jednostkach świata
  walka: { mrok: 0.84, szarosc: 0.42, winieta: 0.55, kreska: 0.3, promien: 640, bohater: 0.8 },   // w walce i głęboką nocą lżej, żeby było widać potwory (gra ściemnia się wtedy sama)
  galezie: true, deszcz: true,
  ramka: 'galezie',  // rogi pierwszego planu: grafika/klimat/<ramka>-{lg,pg,ld,pd}.webp
  rogLD: 0,          // dodatkowa ciemność w lewym dolnym rogu
  chmury: 0,         // siła cieni chmur płynących po mapie (0.2 to 20% ciemniej)
  rzeka: null,       // rzeka i jezioro (klimat-woda.js, zrobRzeke): { cienie, odbicia }
  las: null,         // barwa strefy w gęstym lesie: { barwa, moc }
  strefy: [],        // temperatura światła miejsc: { x, y, r, barwa: [r, g, b], moc }; las: ta sama barwa liczona z gęstości drzew
  teren: null,       // klimat-teren.js: { podstawy, las, bez: [id wzorców] }
  mgly: 1,           // ile zostaje dawnej mgły stojącej między rzeczami (glebia25d.js)
  swiatlaMapy: 0,    // ogień z wzorców i latarnie (koksowniki, kuźnia, kapliczki) też odkrywa ciemność i grzeje ziemię: mnożnik promienia
  swiatla: [],       // światła, które nie są ogniem (kocioł, runy): [x, y, promień, moc]
  woda: null,        // mapa z wodą (klimat-woda.js): { olej, mgla, odbicia: [{ x, y, dl, szer, moc, barwy }] }
  rozbryzgi: null,   // v849: { moc, bez: [wielokąt…] } zamiast koronek miękkie kropki na płaskiej ziemi, pod postaciami i bryłami; bez: skały i progi namalowane na podłożu
  dachy: [],         // v849: [[x, y, rx, ry]…] tu deszcz nie pada (zadaszenia)
  dach: 0,           // v849: krycie dachu nad bohaterem (0: jak dotąd 0.2)
  stopy: 0,          // v849: wąski, miękki cień pod samymi butami tam, gdzie ogień nie rzuca długiego
  dzien: null,       // v867: pochmurny dzień, zanim zapadnie noc: { gamma, moc, barwa, szarosc, od, do, ogienNoc }; od–do: przy jakim mroku dzień gaśnie, ogienNoc, ogienDzien: ile pomarańczu daje ogień w nocy i za dnia
  bohOgien: 0,       // v867: o ile słabiej blask ognia barwi bohatera stojącego tuż przy nim (0: tak samo jak ziemię)
  miejsca: null,     // v848: czerń dołów, cienie posągów, zaułki, błyski na bruku i niskie mgły (klimat-miejsca.js)
  cienieMoc: 0.26,   // siła jednej z czterech warstw cienia od ogniska
  cienieGdzie: null, // [x, y]: cienie od ogniska tylko wtedy, gdy obóz stoi w tym miejscu
  cienie: null,      // przedmioty przy ognisku: { a: [x, y], b: [x, y], r, h } względem ogniska; a–b to ślad na ziemi, r połowa grubości, h wysokość
};

export function klimatRozdzialu(R) {
  const q = new URLSearchParams(location.search).get('klimat');
  if (q === '0' || (!R.klimat && q !== '1')) return null;
  return { ...DOMYSLNY, ...(R.klimat || {}), walka: { ...DOMYSLNY.walka, ...((R.klimat || {}).walka || {}) } };
}

// v845: ile deszczu widać w punkcie ekranu, gdy na dole stoi napis (r: jego ramka): w środku nic, brzeg miękki
export const pozaNapisem = (r, x, y) => { if (!r) return 1; const d = Math.hypot(Math.max(r[0] - x, 0, x - r[2]), Math.max(r[1] - y, 0, y - r[3])); return Math.min(1, d / 46); };

export const LICZBA_SWIATEL = 10;
// Kawałek obróbki obrazu (OBROBKA_GLSL w rysowanie.js). `tlo` to średnia jasność okolicy piksela.
export const KLIMAT_NAGLOWEK = `
uniform vec4 uSw[${LICZBA_SWIATEL}]; uniform float uCie[${LICZBA_SWIATEL}]; uniform vec4 uBoh; uniform vec3 uKam;
uniform float uKl; uniform float uMrok; uniform float uSpadek; uniform float uSzarosc; uniform float uZar; uniform float uWin; uniform float uKreska; uniform float uKrCo; uniform float uLd;
uniform float uChm; uniform vec4 uStr; uniform float uBohO; uniform float uDzien; uniform vec4 uDzB; uniform float uDzG; uniform vec2 uOgN; uniform vec2 uWyg;
float szumK(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }
float kreskaK(vec2 w, vec2 k, float co, float grub) {   // równoległe pociągnięcia piórkiem: lekko falują i urywają się
  float u = dot(w, k) / co, v = dot(w, vec2(-k.y, k.x));
  float n = floor(u + 0.5), zr = szumK(vec2(v * 0.035, n * 1.7)) - 0.5;
  float d = abs(u - n + zr * 0.34) * co * uKam.z;       // w pikselach ekranu, więc kreska jest gładka przy każdym przybliżeniu
  float ciag = smoothstep(0.34, 0.5, szumK(vec2(v * 0.021 + n * 5.3, n * 3.1)));
  return (1.0 - smoothstep(grub * 0.5, grub * 0.5 + 0.9, d)) * ciag;
}
`;
export const KLIMAT_GLSL = `
  if (uKl > 0.001) {
    vec2 pE = ekr * outputFrame.zw; float ciep = 0.0, zim = 0.0, dzS = uWyg.x > 0.5 ? 0.0 : uDzien;
    for (int i = 0; i < ${LICZBA_SWIATEL}; i++) {
      if (uSw[i].w <= 0.0) continue;
      float at = pow(max(0.0, 1.0 - length((pE - uSw[i].xy) * vec2(1.0, 1.3)) / uSw[i].z), uSpadek) * uSw[i].w;
      ciep += at * uCie[i] * (1.0 - ciep); zim += at * (1.0 - uCie[i]) * (1.0 - zim);
    }
    float bh = pow(max(0.0, 1.0 - length((pE - uBoh.xy) * vec2(1.0, 1.3)) / uBoh.z), 1.3) * uBoh.w;
    float jasno = max(max(ciep, zim), bh), odkryte = smoothstep(0.0, 0.55, jasno);
    float lk = dot(c.rgb, vec3(0.299, 0.587, 0.114)), mx = max(c.r, max(c.g, c.b));
    float ochr = max(smoothstep(0.42, 0.75, mx), smoothstep(0.22, 0.45, mx - min(c.r, min(c.g, c.b))) * 0.8);   // ogień, oczy, ciosy i liczby zostają jasne
    float cien2 = (1.0 - odkryte) * uKl;
    vec3 k2 = mix(c.rgb, lk * vec3(0.84, 0.96, 1.06), cien2 * uSzarosc * (1.0 - ochr));
    k2 *= mix(1.0, uMrok, cien2 * (1.0 - ochr * 0.85));
    k2 = mix(k2, k2 * k2 * (3.0 - 2.0 * k2) * 1.12, 0.45 * cien2 * (1.0 - ochr) * smoothstep(1.0, 0.5, uMrok));       // czernie głębiej
    float naBoh = uBohO * smoothstep(1.0, 0.45, length((pE - uBoh.xy) / (vec2(34.0, 62.0) * uKam.z)));   // v867: plama na postaci
    k2 *= 1.0 + (1.0 - naBoh) * (1.0 - 0.5 * dzS) * ciep * uZar * uKl * vec3(1.0, 0.52, 0.08) * (1.0 - smoothstep(0.6, 1.0, mx));   // środek światła gorący
    k2 = mix(k2, k2 * (0.34 + 0.5 * k2), naBoh * ciep * 0.85);   // v867: od naszej strony widać cień postaci, nie żar
    // v846: duża mapa: temperatura światła strefy (tylko poza ogniem) i cienie chmur, które wolno płyną nad ziemią
    k2 *= mix(vec3(1.0), uStr.rgb, uStr.a * uKl * (1.0 - ciep) * (1.0 - ochr * 0.7));
    if (uChm > 0.0) { vec2 wc = (pE - uKam.xy) / uKam.z; float ch = szumK(wc / vec2(980.0, 640.0) + uCzas * vec2(0.021, 0.009)) * 0.66 + szumK(wc / vec2(410.0, 280.0) + uCzas * vec2(0.034, 0.012) + 7.3) * 0.34; k2 *= 1.0 - uChm * uKl * smoothstep(0.42, 0.68, ch) * (1.0 - 0.75 * jasno) * (1.0 - ochr * 0.8); }
    // tusz: jeden kierunek w cieniu, drugi na krzyż dopiero w najgłębszym; przypięty do ziemi, nie do ekranu
    if (uKreska > 0.0) {
      vec2 w = (pE - uKam.xy) / uKam.z; float tl = tlo * mix(1.0, uMrok, cien2);
      float c1 = smoothstep(0.2, 0.09, tl) * (1.0 - odkryte * 0.8), c2 = smoothstep(0.1, 0.04, tl) * (1.0 - odkryte);
      float k = kreskaK(w, vec2(0.7071, 0.7071), uKrCo, 1.1) * c1; k = max(k, kreskaK(w + 31.0, vec2(-0.7071, 0.7071), uKrCo * 1.15, 0.9) * c2);
      k2 *= 1.0 - k * uKreska * uKl * (1.0 - ochr);
    }
    vec2 ob = abs(odS) * 2.0; float wi = smoothstep(0.62, 1.32, length(ob * vec2(0.94, 1.0)));
    k2 *= 1.0 - wi * uWin * uKl * (1.0 - ochr * 0.5);
    k2 *= 1.0 - uLd * uKl * smoothstep(0.42, 0.04, length(vec2(odS.x + 0.5, 0.5 - odS.y) * vec2(1.0, 0.8)));   // v845: przygaszony lewy dolny róg
    c.rgb = k2;
  }
  // v884 (Sal: „wszystko ma mleczny powidok, trzeba się zastanowić, jak ma to wyglądać”; Ati: „zostawić czerń czarną”): dzień z kontrastu, nie z jasnej nakładki. Trzy wyglądy pod F9, aż Sal wybierze
  if (uDzien > 0.001 && uWyg.x > 0.5) {
    const vec3 YL = vec3(0.299, 0.587, 0.114); float og2 = 0.0; vec2 pW = ekr * outputFrame.zw;
    for (int i = 0; i < ${LICZBA_SWIATEL}; i++) { if (uSw[i].w <= 0.0) continue; float q = max(0.0, 1.0 - length((pW - uSw[i].xy) * vec2(1.0, 1.25)) / uSw[i].z); og2 += pow(q, 1.6) * min(1.0, uSw[i].w) * uCie[i] * (1.0 - og2); }
    bool zl = uWyg.x > 1.5 && uWyg.x < 2.5, zm = uWyg.x > 2.5; float mid = zm ? 0.25 : 0.26, kk = zm || zl ? 1.36 : 1.32, l0w = dot(c.rgb, YL);
    vec3 x = c.rgb * clamp(1.0 + 0.45 * (l0w - tlo) / max(l0w, 0.06), 0.5, 1.8) * (zm ? 1.6 : zl ? 1.85 : 2.0) * uWyg.y;
    float L1 = min(0.999, dot(x, YL)), N1 = L1 < mid ? mid * pow(L1 / mid, kk) : 1.0 - (1.0 - mid) * pow((1.0 - L1) / (1.0 - mid), kk); x *= N1 / max(L1, 0.004);
    x = max(vec3(0.0), mix(vec3(dot(x, YL)), x, zm ? 0.72 : zl ? 0.82 : 0.98)); x /= 1.0 + 0.23 * x * x; float L2 = dot(x, YL);
    if (zl) { x *= mix(vec3(0.74, 0.88, 1.12), vec3(1.24, 1.0, 0.74), smoothstep(0.10, 0.5, L2)) * (0.74 + 0.5 * clamp(1.15 - 0.7 * ekr.x - 0.3 * ekr.y, 0.0, 1.0)); x = mix(x, x * vec3(1.4, 0.95, 0.6), og2 * 0.4); }
    else if (zm) x = mix(x * mix(vec3(0.66, 0.84, 1.2), vec3(0.86, 0.96, 1.12), smoothstep(0.08, 0.45, L2)), x * vec3(1.5, 0.98, 0.52), og2);
    else x = mix(x, x * vec3(1.4, 0.95, 0.6), og2 * 0.6);
    c.rgb = mix(c.rgb, x, uDzien);
  }
  if (uDzien > 0.001 && uWyg.x < 0.5) {   // v867 (Sal: „przychodzę na Kurhan, jest noc, zaczynam fale, a bohater, że noc zapada”): ołowiany dzień, cienie jaśnieją najmocniej
    vec3 dz = pow(max(c.rgb, 0.0), vec3(uDzG)); dz = mix(vec3(dot(dz, vec3(0.299, 0.587, 0.114))), dz, uDzB.a) * uDzB.rgb; dz = dz / (1.0 + 0.35 * dz * dz);
    dz *= 0.72 + 0.32 * smoothstep(0.03, 0.30, dot(dz, vec3(0.299, 0.587, 0.114)));   // v877 (Sal: „dalej za mlecznie, najbardziej jak jestem max przybliżony”): cienie zostają ciemne, jasne miejsca bez zmian
    // v882 (Sal: „dalej jest ten mleczny powidok”, „ogień ma pomarańczowy blask dawać, nie zmieszany z mlecznym”): krzywa jak na filmie (cienie w dół, jasne w górę), trochę barwy,
    // a światło ognia barwi kamień na pomarańczowo, zamiast rozjaśniać szarość
    float dl = dot(dz, vec3(0.299, 0.587, 0.114)), dk = dl < 0.24 ? 0.24 * pow(dl / 0.24, 1.42) : dl + (dl - 0.24) * (0.70 - dl) * 0.42 * step(dl, 0.70);
    dz = max(vec3(0.0), mix(vec3(dk), dz * dk / max(dl, 0.004), 1.14));
    c.rgb = mix(c.rgb, dz, uDzien);
  }
  if (uKl > 0.001 && uDzG < 0.999) {   // tylko mapa z dniem i nocą (Kurhan)
    float og = 0.0; vec2 pD = ekr * outputFrame.zw; for (int i = 0; i < ${LICZBA_SWIATEL}; i++) { if (uSw[i].w <= 0.0) continue; float q = max(0.0, 1.0 - length((pD - uSw[i].xy) * vec2(1.0, 1.25)) / uSw[i].z); og += q * q * uSw[i].w * uCie[i] * (1.0 - og); }
      og *= 1.0 - smoothstep(0.55, 0.9, max(c.r, max(c.g, c.b))); float ol = dot(c.rgb, vec3(0.299, 0.587, 0.114)); c.rgb = mix(c.rgb, ol * vec3(1.82, 0.94, 0.40), min(0.74, og * 0.9) * (uWyg.x > 0.5 ? uOgN.x * (1.0 - uDzien) : mix(uOgN.x, uOgN.y, uDzien))); }
`;
export const uniformyKlimatu = K => ({ uSw: new Float32Array(LICZBA_SWIATEL * 4), uCie: new Float32Array(LICZBA_SWIATEL), uBoh: new Float32Array(4), uKam: new Float32Array([0, 0, 1]), uKl: 0,
  uMrok: K.mrok, uSpadek: K.spadek, uSzarosc: K.szarosc, uZar: K.zar, uWin: K.winieta, uKreska: K.kreska, uKrCo: K.kreskaCo, uLd: K.rogLD, uChm: K.chmury, uStr: new Float32Array([1, 1, 1, 0]),
  uBohO: K.bohOgien, uDzien: 0, uWyg: new Float32Array([0, K.dzien?.zysk ?? 1]), uDzG: K.dzien ? K.dzien.gamma : 1, uOgN: new Float32Array([K.dzien?.ogienNoc ?? 0, K.dzien?.ogienDzien ?? 1]), uDzB: new Float32Array(K.dzien ? [...K.dzien.barwa.map(v => v * K.dzien.moc), 1 - K.dzien.szarosc] : [1, 1, 1, 1]) });
// v867: ile jest dnia (0 noc, 1 pełny dzień)
// v884: wygląd dnia do wyboru na żywo (F9): 0 dawny, 1 czysty pochmurny, 2 niskie słońce, 3 zimny zmierzch. bezMgly: ile jasnej mgły zdjąć (za dnia całą)
export const WYGLAD = { nr: +(new URLSearchParams(location.search).get('wyglad') ?? 2), bezMgly: 0 };
const NAZWY_DNIA = ['Dawny dzień (v883)', 'A. Czysty pochmurny dzień', 'B. Niskie słońce', 'C. Zimny zmierzch'];
export function klawiszWygladu() {
  let pole = null, zn = 0;
  addEventListener('keydown', ev => { if (ev.key !== 'F9' || ev.repeat) return; ev.preventDefault(); WYGLAD.nr = (WYGLAD.nr + 1) % 4;
    if (!pole) { pole = document.createElement('div'); pole.style.cssText = 'position:fixed;left:50%;top:132px;transform:translateX(-50%);z-index:99999;padding:8px 18px;background:rgba(8,8,8,.85);color:#f0dcb0;font:600 20px/1.3 sans-serif;border:1px solid #7a6238;border-radius:6px;pointer-events:none'; document.body.appendChild(pole); }
    pole.textContent = NAZWY_DNIA[WYGLAD.nr]; pole.style.display = ''; clearTimeout(zn); zn = setTimeout(() => { pole.style.display = 'none'; }, 3000); });
}
export const ileDnia = (K, mrok) => { if (!K || !K.dzien) return 0; const t = Math.max(0, Math.min(1, (K.dzien.do - mrok) / (K.dzien.do - K.dzien.od))); return t * t * (3 - 2 * t); };

export function zrobKlimat(P, K, { ognisko, cienieC, ziemiaC, mokro = null, plamki = null, ziemiaPod = null }) {
  const galezie = new P.Container(), cienieG = new P.Graphics(), pluskG = new P.Graphics();
  cienieC.addChild(cienieG); ziemiaC.addChild(pluskG);
  const kropkiC = K.rozbryzgi && plamki && ziemiaPod ? new P.Container() : null, kropki = kropkiC && plamki(P, kropkiC); if (kropkiC) ziemiaPod.addChild(kropkiC);
  const rogi = !K.galezie ? [] : [['lg', 0, 0, 0.24, 1.0], ['pg', 1, 0, 0.345, 1.15], ['ld', 0, 1, 0.24, 1.2], ['pd', 1, 1, 0.255, 1.2]].map(([n, ax, ay, szer, gl]) => {
    const s = P.Sprite.from(`grafika/klimat/${K.ramka}-${n}.webp`); s.anchor.set(ax, ay); s.ax = ax; s.ay = ay; s.szer = szer; s.gl = gl; s.a = 1; galezie.addChild(s); return s;
  });
  const smugi = Array.from({ length: 34 }, () => ({ x: Math.random() * 1.2, y: Math.random() * 1.3 - 0.2, v: 2.1 + Math.random() * 0.9, d: 0.7 + Math.random() * 0.7, a: 0.45 + Math.random() * 0.55 }));
  const strefa = [1, 1, 1, 0]; let gestosc = null;
  const W = K.walka, mie = (a, b, q) => a + (b - a) * q; let wal = 0;
  const pluski = []; let pluskNa = 0, wx = 0, wy = 0, px = null, py = null;
  return {
    galezie, set las(f) { gestosc = f; },
    // gra, uniformy obróbki, światła świata [x, y, r, moc, barwa], barwa ciepła, bohater, kamera { ox, oy, zz, kx, ky, vw, vh, szer, wys }
    swiatla(u, zr, CIEPLY, b, kam, moc, bitwa, dt) {
      wal += (bitwa - wal) * Math.min(1, dt * 1.2);
      u.uMrok = mie(K.mrok, W.mrok, wal); u.uSzarosc = mie(K.szarosc, W.szarosc, wal); u.uWin = mie(K.winieta, W.winieta, wal); u.uKreska = mie(K.kreska, W.kreska, wal); u.uChm = K.chmury * (1 - 0.6 * wal);
      u.uKl = moc; u.uKam[0] = kam.ox; u.uKam[1] = kam.oy; u.uKam[2] = kam.zz;
      const l = (K.swiatla.length ? [...zr, ...K.swiatla] : zr).filter(z => { const x = z[0] * kam.zz + kam.ox, y = z[1] * kam.zz + kam.oy, r = z[2] * kam.zz; return x > -r && y > -r && x < kam.vw + r && y < kam.vh + r; });
      if (l.length > LICZBA_SWIATEL) l.sort((a, c) => Math.hypot(a[0] - b.x, a[1] - b.y) - a[2] - Math.hypot(c[0] - b.x, c[1] - b.y) + c[2]);
      for (let i = 0; i < LICZBA_SWIATEL; i++) {
        const z = l[i]; u.uSw[i * 4 + 3] = z ? Math.min(1, z[3]) : 0; if (!z) continue;
        u.uSw[i * 4] = z[0] * kam.zz + kam.ox; u.uSw[i * 4 + 1] = z[1] * kam.zz + kam.oy; u.uSw[i * 4 + 2] = z[2] * kam.zz; u.uCie[i] = z[4] === CIEPLY ? 1 : 0;
      }
      if (K.strefy.length || K.las) {   // barwa strefy: średnia ważona odległością kamery, dochodzi powoli
        const cx = (kam.vw / 2 - kam.ox) / kam.zz, cy = (kam.vh / 2 - kam.oy) / kam.zz; let s = 0; const c = [0, 0, 0, 0];
        for (const q of K.strefy) { const d = 1 - Math.hypot(cx - q.x, (cy - q.y) * 1.3) / q.r; if (d <= 0) continue; const w = Math.min(1, d * 2) * q.moc; for (let i = 0; i < 3; i++) c[i] += q.barwa[i] * w; c[3] = Math.max(c[3], w); s += w; }
        if (K.las && gestosc) { const w = (gestosc(cx - 260, cy) + gestosc(cx + 260, cy) + gestosc(cx, cy - 160) + gestosc(cx, cy + 160)) / 4 * K.las.moc * Math.max(0, 1 - s); for (let i = 0; i < 3; i++) c[i] += K.las.barwa[i] * w; c[3] = Math.max(c[3], w); s += w; }
        for (let i = 0; i < 4; i++) { const cel = i < 3 ? (s > 0.001 ? c[i] / s : strefa[i]) : c[3]; strefa[i] += (cel - strefa[i]) * Math.min(1, dt * 0.9); u.uStr[i] = strefa[i]; }
      }
      u.uBoh[0] = b.x * kam.zz + kam.ox; u.uBoh[1] = (b.y - 40) * kam.zz + kam.oy; u.uBoh[2] = mie(400, W.promien, wal) * kam.zz; u.uBoh[3] = mie(0.55, W.bohater, wal);
    },
    krok(dt, czas, kam, { moc, ogien, deszcz, tlum, deszczG, napis = null, sucho = null }) {
      // gałęzie: przypięte do rogów, uciekają trochę szybciej niż świat i wracają
      if (rogi.length) {
        const dx = px === null ? 0 : kam.kx - px, dy = py === null ? 0 : kam.ky - py; px = kam.kx; py = kam.ky;
        const skok = Math.hypot(dx, dy) > 200, zap = Math.min(kam.vw, kam.vh) * 0.045;
        if (!skok) { wx = Math.max(-1, Math.min(1, wx - dx * 0.2 * kam.zz / zap)); wy = Math.max(-1, Math.min(1, wy - dy * 0.2 * kam.zz / zap)); }
        const wr = Math.exp(-dt * 0.7); wx *= wr; wy *= wr;
        const cel = tlum ? 0.55 : 1, baza = Math.min(kam.vw, kam.vh * 1.78);
        for (const s of rogi) {
          if (!s.texture.baseTexture.valid) continue;
          s.scale.set(baza * s.szer * 1.22 / s.texture.width);
          s.position.set(s.ax * kam.vw + (s.ax ? 1 : -1) * zap + wx * zap * s.gl * 0.78, s.ay * kam.vh + (s.ay ? 1 : -1) * zap + wy * zap * s.gl * 0.78);   // najwyżej 0.94 zapasu: ucięty brzeg nigdy nie wchodzi w kadr
          s.rotation = Math.sin(czas * 0.5 + s.ax * 2 + s.ay) * 0.006;
          const bx = kam.bx, by = kam.by, pod = (s.ax ? bx > kam.vw - s.width : bx < s.width) && (s.ay ? by > kam.vh - s.height : by < s.height);   // bohater pod gałęzią: gałąź przygasa
          s.a += ((pod ? 0.3 : cel) - s.a) * Math.min(1, dt * 5); s.alpha = s.a * Math.min(1, 0.35 + moc);
        }
        galezie.visible = moc > 0.02;
      }
      // cienie rzeczy od ogniska: cztery położenia płomienia dają miękki brzeg, cień drży razem z ogniem
      cienieG.clear();
      if (K.cienie && ogien > 0.05 && moc > 0.02 && (!K.cienieGdzie || Math.hypot(K.cienieGdzie[0] - ognisko.x, K.cienieGdzie[1] - ognisko.y) < 60)) {
        const F = ognisko;
        for (let n = 0; n < 4; n++) {
          const lx = Math.sin(czas * (5.1 + n) + n * 2.1) * 5 + (n - 1.5) * 7, ly = Math.cos(czas * (4.3 + n * 0.7) + n) * 3, H = 62 + 9 * Math.sin(czas * (6.7 + n * 1.3) + n * 1.9) + n * 7;
          for (const c of K.cienie) {
            const pk = [];
            for (const [x, y] of [c.a, c.b]) for (let k = 0; k < 8; k++) { const a = k / 8 * 6.2832; pk.push([x + Math.cos(a) * c.r, y + Math.sin(a) * c.r * 0.5]); }
            const sx = (c.a[0] + c.b[0]) / 2 - lx, sy = (c.a[1] + c.b[1]) / 2 - ly, od = Math.hypot(sx, sy * 1.3), dl = Math.min(c.max || 105, od * c.h / Math.max(14, H + 30 - c.h * 0.6)) * (0.8 + 0.14 * n);
            const ux = sx / Math.hypot(sx, sy), uy = sy / Math.hypot(sx, sy), daleko = pk.map(p => [p[0] + ux * dl * 1.0 + (p[0] - (c.a[0] + c.b[0]) / 2) * 0.12, p[1] + uy * dl * 0.8]);
            cienieG.beginFill(0x000000, K.cienieMoc * moc * Math.min(1, ogien) * Math.max(0.6, 1 - od / 900));
            cienieG.drawPolygon(otoczka(pk.concat(daleko)).flatMap(p => [F.x + p[0], F.y + p[1]])); cienieG.endFill();
          }
        }
      }
      // deszcz bliżej oka: rzadki, długi, prawie biały i szybszy niż ten w tle
      pluskG.clear();
      if (!K.deszcz || deszcz <= 0.02) { pluski.length = 0; if (kropki) { kropki.od(); kropki.reszta(); } return; }
      const sk = Math.min(1.4, Math.max(0.7, kam.vh / 900));
      for (const s of smugi) {
        const dD = kam.deszczD; s.y += s.v * dt * 1.6 + (dD ? dD[1] * 1.15 : 0); s.x -= s.v * dt * 0.42 - (dD ? dD[0] * 1.15 : 0); if (dD && dD[0]) { if (s.x < -0.1) s.x += 1.5; else if (s.x > 1.45) s.x -= 1.5; }   // v866: smuga bliżej oka ucieka w marszu trochę szybciej niż ziemia
        if (s.y > 1.05) { s.y = -0.15 - Math.random() * 0.4; s.x = Math.random() * 1.45; }
        const x = s.x * kam.vw, y = s.y * kam.vh, d = 74 * s.d * sk, a = s.a * deszcz * (tlum ? 0.5 : 1) * Math.min(pozaNapisem(napis, x, y), pozaNapisem(napis, x - d * 0.24, y + d)) * (sucho ? sucho(x - d * 0.12, y + d * 0.5) : 1); if (a < 0.02) continue;
        deszczG.lineStyle(1.1 * sk, 0xe9eef6, 0.24 * a); deszczG.moveTo(x, y); deszczG.lineTo(x - d * 0.24, y + d);
        deszczG.lineStyle(1.7 * sk, 0xf6f9ff, 0.5 * a); deszczG.moveTo(x - d * 0.13, y + d * 0.55); deszczG.lineTo(x - d * 0.24, y + d);
      }
      // rozbryzgi: krótka korona kropel i kółko na ziemi
      pluskNa += dt * 70 * deszcz;
      while (pluskNa > 1) { pluskNa--; const x = (Math.random() * kam.vw - kam.ox) / kam.zz, y = (Math.random() * kam.vh - kam.oy) / kam.zz; if (pluski.length < 60 && !(mokro && mokro(x, y)) && !(K.rozbryzgi?.bez && K.rozbryzgi.bez.some(w => wWiel(x, y, w)))) pluski.push({ x, y, t: 0, s: 0.7 + Math.random() * 0.7 }); }   // na wodzie zamiast rozbryzgu jest powolny krąg
      if (kropki) kropki.od();
      for (let i = pluski.length - 1; i >= 0; i--) {
        const p = pluski[i]; p.t += dt / 0.3; if (p.t >= 1) { pluski.splice(i, 1); continue; }
const od = Math.hypot(p.x - ognisko.x, (p.y - ognisko.y) * 1.6); if (od < 78) continue;   // w ogniu nie pluska
        if (kropki) { const u = p.t; kropki.d(p.x, p.y, (2.2 + 3.2 * u) * p.s, (1.3 + 1.5 * u) * p.s, 0xaebaca, (1 - u) * K.rozbryzgi.moc * deszcz); continue; }   // v849 (Sal: „ledwo widoczne, miękkie kropki na ziemi”)
        const bl = Math.max(0, 1 - od / 330) * ogien, kol = bl > 0.25 ? 0xe8c8a0 : 0xcfd9e6, a = (1 - p.t) * (0.42 + 0.16 * bl) * deszcz, r = (2 + 6 * p.t) * p.s, z = 7 * p.s * Math.sin(Math.PI * Math.min(1, p.t * 1.1));
        pluskG.lineStyle(1, kol, a * 0.6); pluskG.drawEllipse(p.x, p.y, r, r * 0.42);
        pluskG.lineStyle(1, kol, a * 1.2); for (const q of [-1, 0.2, 1]) { const x = p.x + q * r * 0.55; pluskG.moveTo(x, p.y - z * 0.45); pluskG.lineTo(x + q * z * 0.3, p.y - z); }
      }
      if (kropki) kropki.reszta();
    },
  };
}

const wWiel = (x, y, w) => { let c = false; for (let i = 0, j = w.length - 1; i < w.length; j = i++) if ((w[i][1] > y) !== (w[j][1] > y) && x < (w[j][0] - w[i][0]) * (y - w[i][1]) / (w[j][1] - w[i][1]) + w[i][0]) c = !c; return c; };
function otoczka(p) {   // wypukła otoczka punktów
  p.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const kr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), d = [], g = [];
  for (const q of p) { while (d.length > 1 && kr(d[d.length - 2], d[d.length - 1], q) <= 0) d.pop(); d.push(q); }
  for (const q of p.slice().reverse()) { while (g.length > 1 && kr(g[g.length - 2], g[g.length - 1], q) <= 0) g.pop(); g.push(q); }
  return d.slice(0, -1).concat(g.slice(0, -1));
}
