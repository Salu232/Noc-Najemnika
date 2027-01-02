// v561 (Sal: „efektowniejszy chód, ciosy, unik i trafienia” bohatera i potworów): waga ciała. Klatki z arkuszy zostają, a tu liczy się,
// jak ciało pod nimi pracuje: pochyla się w biegu, cofa przed ciosem, rzuca się za mieczem, ugina po wylądowaniu i odgina od trafienia.
// Każda postać ma cztery sprężyny (pochylenie, przysiad, przesunięcie w bok i w głąb), więc żaden ruch nie zaczyna się ani nie kończy w jednej klatce.
// To tylko obraz: miejsce postaci, zasięgi i obrażenia liczy walka.js i nic o tym nie wie.
const PERSP = 0.62, ogr = (v, a, b) => Math.max(a, Math.min(b, v));
const nowe = () => ({ l: 0, vl: 0, s: 0, vs: 0, x: 0, vx: 0, y: 0, vy: 0, cl: 0, cs: 0, cx: 0, cy: 0 });   // l: pochylenie w prawo (rad), s: wysokość (0 = bez zmian), x, y: j. świata; c*: cele
function licz(c, dt, kl = 190, tl = 13.5, kp = 260, tp = 19) {
  let n = Math.max(1, Math.ceil(dt / 0.012)); const h = Math.min(dt, 0.05) / n;
  while (n--) {
    c.vl += ((c.cl - c.l) * kl - c.vl * tl) * h; c.l += c.vl * h; c.vs += ((c.cs - c.s) * 320 - c.vs * 17) * h; c.s += c.vs * h;
    c.vx += ((c.cx - c.x) * kp - c.vx * tp) * h; c.x += c.vx * h; c.vy += ((c.cy - c.y) * kp - c.vy * tp) * h; c.y += c.vy * h;
  }
  c.l = ogr(c.l, -0.34, 0.34); c.s = ogr(c.s, -0.22, 0.16); c.x = ogr(c.x, -26, 26); c.y = ogr(c.y, -16, 16);
}
const WYNIK = { skew: 0, sx: 1, sy: 1, x: 0, y: 0 };
const wynik = (c) => { WYNIK.skew = -c.l; WYNIK.sy = 1 + c.s; WYNIK.sx = 1 - c.s * 0.55; WYNIK.x = c.x; WYNIK.y = c.y; return WYNIK; };

// Bohater. st: pamięć (stanRys), faza: klatka biegu 0..8 (stopa spada przy 1 i 5), v: prędkość z obrazu, rana: strona pchnięcia
export function cialoBohatera(st, b, dt, { bieg, faza, vx, vy, czas, rana, zablokowal, sparowal, sila = 1 }) {
  const c = st.cialo || (st.cialo = Object.assign(nowe(), { stan: '', fz: '', cios: null, biegl: false, ranny: 0, blok: 0, krok: 0 }));
  const kat = (b.stan === 'cios' && b.cios ? b.cios.kat : b.kat) || 0, kc = Math.cos(kat), ks = Math.sin(kat), v = Math.hypot(vx, vy); let stopa = 0;
  c.cl = c.cs = c.cx = c.cy = 0;
  if (b.stan === 'cios' && b.cios) {
    const q = b.cios, moc = q.mocny || q.wyskok ? 1.45 : q.finisz || (q.etap || 1) >= 3 ? 1.2 : 1, fz = q.faza;
    if (fz === 'laduje') { const n = Math.min(1, q.naladowanie || 0); c.cl = -kc * (0.05 + 0.07 * n); c.cs = -0.02 - 0.05 * n; c.cx = -kc * 3 * n; }
    else if (fz === 'zamach') { c.cl = -kc * 0.13 * moc; c.cs = -0.055; c.cx = -kc * 5; c.cy = -ks * 3; }
    else if (fz === 'ciecie') {
      if (c.fz !== 'ciecie' || c.cios !== q) { c.vl += kc * 3.4 * moc; c.vs += 1.1; c.vx += kc * 150 * moc; c.vy += ks * 90 * moc * PERSP; }   // całe ciało idzie za mieczem
      c.cl = kc * 0.15 * moc; c.cs = 0.015; c.cx = kc * 9 * moc; c.cy = ks * 7 * moc * PERSP;
    } else { const w = q.czasPowrotu ? Math.max(0, 1 - q.t / q.czasPowrotu) : 0; if (c.fz === 'ciecie') c.vs -= 0.9 * moc; c.cl = kc * 0.07 * w * w; c.cx = kc * 5 * w * w; c.cs = -0.03 * w; }
    c.fz = fz; c.cios = q;
  } else {
    c.fz = ''; c.cios = null;
    if (b.stan === 'unik') {
      const q = b.t / (b.unikCzas || 0.45), uk = Math.cos(b.unikKat || 0);
      if (c.stan !== 'unik') { c.vl += uk * 2.6; c.vs -= 0.8; }
      c.cl = uk * (q < 0.3 ? 0.13 : 0); c.cs = q > 0.72 ? -0.06 : 0;
      if (q > 0.72 && !c.lad) { c.lad = true; c.vs -= 1.3; }
    } else {
      if (c.stan === 'unik') { c.vl -= Math.cos(b.unikKat || 0) * 1.2; }
      c.lad = false;
      if (bieg && v > 8) {
        const kx = vx / v, f = ((faza % 4) + 4) % 4;   // dwa kroki na 8 klatek
        c.cl = kx * (b.biegnie ? 0.105 : 0.05) + 0.018 * Math.sin((faza - 1) * Math.PI / 4);
        c.cs = -0.018 * Math.max(0, Math.cos((f - 1) * Math.PI / 2));
        if (!c.biegl) { c.vl -= kx * 0.9; c.vs -= 0.55; }
        const n = Math.floor((faza - 1) / 4); if (n !== c.krok) { c.krok = n; stopa = 1; c.vs -= b.biegnie ? 0.42 : 0.24; }
        c.biegl = true; c.kx = kx;
      } else { if (c.biegl) { c.vl += (c.kx || 0) * 1.5; c.vs -= 0.5; } c.biegl = false; if (b.stan === 'wolny') c.cl = 0.007 * Math.sin(czas * 1.25); }
    }
  }
  if (rana && czas - c.ranny > 0.12) { c.ranny = czas; c.vl += rana * 3.6 * sila; c.vs -= 1.5 * sila; c.vx += rana * 120 * sila; }
  if (zablokowal && czas - c.blok > 0.1) { c.blok = czas; c.vl -= kc * 2.6; c.vs -= 1.7; c.vx -= kc * 130; c.vy -= ks * 80 * PERSP; }   // v593: ugina się pod ciosem
  if (czas - c.blok < 0.24) { const q = 1 - (czas - c.blok) / 0.24, d = Math.sin(czas * 88) * q; c.x += d * 0.9; c.l += d * 0.011; }        // ostrze i ręce drżą
  if (sparowal) { c.blok = -9; c.vl += kc * 4.6; c.vs += 1.5; c.vx += kc * 210; c.vy += ks * 130 * PERSP; }                               // v593: odbija miecz całym ciałem, w stronę wroga
  if (b.stan === 'zwarcie') { c.cl = kc * 0.12 + 0.02 * Math.sin(czas * 3.1); c.cx = kc * 5; c.cy = ks * 4; c.cs = -0.04; c.x += Math.sin(czas * 71) * 0.7; c.l += Math.sin(czas * 83) * 0.007; }   // v594: napiera całym ciałem, ręce drżą
  c.stan = b.stan; licz(c, dt);
  const w = wynik(c); w.stopa = stopa; return w;
}

// Potwór. odB: 1, gdy stoi na prawo od bohatera; krok: ile cykli chodu przeszedł (dwa kroki na cykl); zamach, skok: czasy z typu
export function cialoWroga(e, typ, dt, { odB, krok, zamach, skok, lot, trafiony, kontra, czas, rytm = 0, stoi = false }) {
  const c = e._cialo || (e._cialo = Object.assign(nowe(), { px: e.x, py: e.y, v: 0, ux: 0, stan: e.stan, nr: 0, faza: Math.random() * 6 }));
  const W = typ.boss ? 0.7 : typ.ciezki ? 0.6 : 1, kc = Math.cos(e.kat || 0), ks = Math.sin(e.kat || 0), dx = e.x - c.px, dy = e.y - c.py, d = Math.hypot(dx, dy); c.px = e.x; c.py = e.y; let stopa = 0; const rusza = c.stan !== e.stan ? e.stan === 'zamach' ? 1 : e.stan === 'skok' ? 2 : 0 : 0;   // v736: 1: bierze zamach, 2: rzuca się
  const v = dt > 0.001 ? Math.min(400, d / dt) : c.v; c.v += (v - c.v) * Math.min(1, dt * 10); if (d > 0.02) c.ux += (dx / d - c.ux) * Math.min(1, dt * 9);
  c.cl = c.cs = c.cx = c.cy = 0;
  if (e.stan === 'szerm' && e.sz) {   // v595: bierze zamach i idzie za ostrzem
    const st = e.sz.zamach + e.sz.stop, q = Math.min(1, e.t / e.sz.zamach);
    if (e.t < st) { c.cl = -kc * 0.1 * q; c.cs = (e.at && e.at.nisko ? -0.08 : 0.02) * q; c.cx = -kc * 4 * q; }
    else { if (!e.sz.ruszyl) { e.sz.ruszyl = true; c.vl += kc * 4.4; c.vs += 1.1; } c.cl = kc * 0.16; c.cx = kc * 6; c.cy = ks * 5 * PERSP; }
  } else if (e.stan === 'zamach') {   // zanim uderzy, bierze zamach całym ciałem: odchyla się i przysiada, na końcu drży
    const q = ogr(e.t / (zamach || 0.4), 0, 1), qr = Math.min(1, q / (rytm || 1)), k = rytm ? qr * (2 - qr) * (1 + 0.22 * Math.max(0, q - rytm) / (1 - rytm)) : q * (2 - q);   // v725: przy rytmie ciało jest odchylone już w 40% zamachu (Ghul: 62%), a potem napina się jak sprężyna
     c.cl = -kc * 0.17 * W * k; c.cs = -0.07 * k; c.cx = -kc * 6 * W * k; c.cy = -ks * 4 * W * k;
    if (q > 0.7) c.x += (Math.random() - 0.5) * 1.3;
  } else if (e.stan === 'skok') {
    if (c.stan !== 'skok') { c.vl += kc * 4.2 * W; c.vs += 1.2; if (!lot) { c.vx += kc * 170 * W; c.vy += ks * 100 * W * PERSP; } }
    const q = ogr(e.t / (skok || 0.2), 0, 1); c.cl = kc * 0.19 * W; c.cs = 0.03 * (1 - q); if (!lot) { c.cx = kc * 12 * W; c.cy = ks * 9 * W * PERSP; }
  } else {
    if (c.stan === 'skok') { c.vs -= typ.ciezki ? 1.7 : 1.1; c.vl += kc * 0.8 * W; }   // cios trafił albo poszedł w ziemię: ugina się pod własnym ciężarem
    if (e.stan === 'ogluszony') { c.cl = 0.06 * Math.sin(czas * 5.2 + c.faza); c.cs = -0.03;
      if (kontra) {   // v593: sparowany traci równowagę: leci do tyłu, łapie się i jeszcze raz się zatacza
        if (c.stan !== 'ogluszony') { c.vl += odB * 6.4 * W; c.vs += 0.9; c.vx += odB * 210 * W; }
        const q = Math.max(0, 1 - e.t / 0.9); c.cl += odB * 0.24 * W * q * Math.cos(e.t * 7.5); c.cs -= 0.05 * q; c.cx = odB * 7 * W * q; } }
    else if (e.stan === 'zwarcie') { c.cl = kc * 0.12 * W - 0.02 * Math.sin(czas * 3.1); c.cs = -0.03; c.x += Math.sin(czas * 67 + 1) * 0.7; }   // v594
    else if (typ.duch) { c.cl = c.ux * 0.09 * Math.min(1, c.v / 60) + 0.035 * Math.sin(czas * 1.7 + c.faza); c.cs = 0.025 * Math.sin(czas * 2.3 + c.faza); }
    else if (c.v > 12 && e.stan !== 'wynurza' && e.stan !== 'przemiana') {
      const m = Math.min(1, c.v / 70); c.cl = c.ux * 0.075 * Math.min(1.35, c.v / 95) * W + 0.03 * W * m * Math.sin(krok * Math.PI * 2 + c.faza); c.cs = 0.018 * m * Math.cos(krok * Math.PI * 4);
      const n = Math.floor(krok * 2); if (n !== c.nr) { c.nr = n; stopa = 1; c.vs -= (typ.ciezki ? 0.75 : 0.3) * m; }
    }
    else if (typ.nazwa !== 'posag' && (e.stan === 'idzie' || e.stan === 'odpoczynek' || e.stan === 'stoi' || e.stan === 'cofa')) {   // v736 (plan animacji, krok 3): stoi, więc oddycha: ok. 3% między wdechem a wydechem, każdy w swoim tempie; tuż po ataku głębiej. Kamienny Posąg nie oddycha
      const po = e.stan === 'odpoczynek' ? Math.max(0, 1 - e.t / 2) : 0, tempo = (typ.ciezki || typ.boss ? 1.75 : 2.5) * (0.88 + 0.04 * (c.faza % 6)) * (1 + 0.35 * po); c.od = (c.od || c.faza) + dt * tempo;
      const q = Math.sin(c.od); c.cs = (stoi ? 0.007 : 0.015) * (1 + 0.7 * po) * q; c.cl = 0.008 * W * Math.sin(c.od * 0.5 + 1);
    }
  }
  if (trafiony) { const s = (trafiony === 2 ? 1.35 : 1) * (typ.boss ? 0.45 : typ.ciezki ? 0.5 : 1); c.vl += odB * 5.2 * s; c.vs -= 1.9 * s; c.vx += odB * 190 * s; }
  c.stan = e.stan; licz(c, dt, typ.ciezki || typ.boss ? 130 : 190, typ.ciezki || typ.boss ? 12.5 : 12);
  const w = wynik(c); w.stopa = stopa; w.rusza = rusza; w.v = c.v; w.ux = c.ux; return w;
}

// Barwa: arkusze biegu Sal dostał w cieplejszym, jaśniejszym brązie niż postój, ciosy i unik. Mnożnik sprowadza je do wspólnego odcienia
// (średnia barwa arkusza względem postoju, 80 % różnicy), więc płaszcz nie zmienia koloru przy każdym ruszeniu z miejsca.
const SR = { biegDol: [73, 64, 56], biegGora: [69, 62, 53], biegLewo: [68, 58, 49], biegPrawo: [70, 60, 51], blokBok: [57, 52, 47], blokGora: [55, 50, 45], blok: [57, 54, 48], combo1: [55, 50, 46], combo3: [56, 52, 47], combo4: [54, 50, 45], combo5: [57, 52, 47],
  comboDol1: [58, 53, 48], comboDol2: [55, 51, 47], comboDol3: [57, 53, 48], comboGora1: [62, 57, 52], comboGora2: [62, 57, 52], comboGora3: [59, 54, 49], gardaChodBok: [59, 54, 48], gardaChodDol: [58, 53, 47], gardaChodGora: [64, 58, 52], gardaCofBok: [68, 61, 53],
  ladowanieBok: [63, 55, 48], ladowanieChodBok: [59, 53, 47], ladowanieChodDol: [59, 54, 47], ladowanieChodGora: [62, 56, 50], ladowanieCofBok: [66, 59, 51], ladowanieDol: [63, 57, 51], ladowanieGora: [62, 56, 51], ladowanie: [58, 53, 47], mikstura: [56, 50, 46], wirPiesc: [60, 52, 44], szarza: [59, 55, 50] };
const POSTOJ = [51, 48, 43], TON = new Map();
export function tonArkusza(arkusze, tekstura) {   // → [r, g, b] mnożniki 0..1
  const bt = tekstura && tekstura.baseTexture; if (!bt) return null; let t = TON.get(bt); if (t !== undefined) return t; t = null;
  for (const k in arkusze) if (arkusze[k] && arkusze[k][0] && arkusze[k][0].baseTexture === bt) { const s = SR[k]; t = s ? POSTOJ.map((p, i) => Math.min(1, 1 + (p / s[i] - 1) * 0.8)) : null; break; }
  TON.set(bt, t); return t;
}
