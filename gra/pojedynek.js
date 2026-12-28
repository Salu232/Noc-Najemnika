// v594, v595: pojedynek dwóch szermierzy (SKLEP_EKONOMIA_PROPOZYCJA.md pkt 7, zaakceptowane przez Sala 22 XII): Rycerz przed przemianą i Wędrowiec.
// Krąży i szuka otwarcia, zamiast biec. Miecz wysoko: paruj. Miecz nisko przy biodrze: odskocz (blok tego nie zatrzyma).
// Po sparowaniu masz chwilę na odpowiedź, ale on też umie sparować i odpowiada: najwyżej trzy wymiany, każda szybsza, ostatnia otwiera go na dobre.
// Gdy oba miecze uderzą naraz, ostrza się zwierają: kto kliknie (albo puści LPM) w chwili błysku, odpycha drugiego.
// Rycerz raz w walce, gdy zostaje Ci mało życia, cofa się o krok, zamiast dobić. Bez komentarza.
// Wędrowiec walczy jak nauczyciel: trzeci raz to samo cięcie zna i paruje, a od połowy życia robi fintę (unosi miecz, zatrzymuje i tnie z drugiej strony).
const rozn = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), losuj = (a, b) => a + Math.random() * (b - a);
export const POJEDYNEK = {
  krag: 136, blisko: 200, krazy: [0.8, 1.7], nisko: 0.38, oslona: 0.7, zmianaStrony: 0.35,
  cykl: [1, 2, 3, 2, 3], okno: [0.55, 0.5, 0.45], riposta: [0.52, 0.45, 0.38], pamiec: 2.4,   // ile sparowań otwiera go w kolejnych wymianach, czas na odpowiedź, zamach jego riposty
  otwarty: 1.35, kontra: 1.65, odbijaCo: 1.8, poOdbiciu: 0.22,
  zwarcia: 2, zwOdstep: 74, zwBlysk: [0.3, 0.5], zwOkno: 0.35, zwFalstart: 0.15, zwOgluszenie: 1.2,   // v804 (Sal: „w zwarciu za długo to trwa”): błysk po 0,3–0,5 s (było 0,65–1,15), czas na klik ten sam
  cofa: { prog: 0.3, idzie: 1.0, stoi: 1.0 }, odbijaKrazac: true,
};
const PW = {}, par = e => typeof e.typ.pojedynek === 'object' ? PW[e.typ.nazwa] || (PW[e.typ.nazwa] = { ...POJEDYNEK, ...e.typ.pojedynek }) : POJEDYNEK;   // liczby danego szermierza (dane.js nadpisuje wspólne)
const RIPOSTA = { nazwa: 'kontra', zasieg: 200, cel: 0, strefa: 75, skok: 0.32, odpoczynek: 1.1, obrazenia: 0.8, leci: true, goni: true, trafW: 0.8, riposta: true };
export const pojedynkuje = e => !!(e.typ.pojedynek && (e.faza === 1 || !e.typ.przemiana) && e.stan !== 'martwy' && e.stan !== 'przemiana');

// Chód: zwraca przyspieszenie, gdy krąży (albo null, gdy ma iść i bić jak dotąd). dx, dy, d: do bohatera
export function krazenie(gra, e, dx, dy, d, szyb, dt) {
  const P = par(e), b = gra.bohater;
  if (P.cofa && !e.cofnal && b.zycie > 0 && b.zycie < b.zycieMax * P.cofa.prog && d < P.blisko) { e.cofnal = true; e.stan = 'cofa'; e.t = 0; e.nast = null; e.szarza = false; return { ax: 0, ay: 0 }; }
  if (e.t < dt * 1.5 || e.krazDo === undefined) { const N = e.typ.natarcie; e.krazDo = N && gra.czas - (e.wymianaOd ?? -9) < 1.6 && Math.random() < N.odwet ? 0 : losuj(...(N ? N.krazy : P.krazy)); if (Math.random() < 0.5 || !e.strona) e.strona = Math.random() < 0.5 ? -1 : 1; }
  if (!e.strona) e.strona = Math.random() < 0.5 ? -1 : 1;   // v638: odbite ostrze ustawia krazDo, zanim boss pierwszy raz zakręci. Bez strony jego położenie robiło się puste, boss znikał, a noc nie miała końca
  if (d >= P.blisko) { if (!e.szarza) e.krazDo = e.t + 0.6; e.krOst = null; return null; }
  if (e.t >= e.krazDo || (b.stan === 'cios' && b.cios && b.cios.faza === 'laduje' && d > 130 && !e.typ.szermierka)) return null;
  if (e.krOst && gra.czas - e.krOst.t > 0.35) { if (Math.hypot(e.x - e.krOst.x, e.y - e.krOst.y) < 5) e.strona = -e.strona; e.krOst = null; }   // oparł się o drzewo albo płot: w drugą stronę
  if (!e.krOst) e.krOst = { x: e.x, y: e.y, t: gra.czas };
  if (Math.random() < dt * P.zmianaStrony) e.strona = -e.strona;
  const r = Math.max(-1, Math.min(1, (d - P.krag) / 40)), ux = dx / d, uy = dy / d, v = szyb * 0.95;
  return { ax: (-uy * e.strona * 0.9 + ux * r) * v, ay: (ux * e.strona * 0.9 + uy * r) * v };
}
// Wybór postawy: nisko mniej więcej co trzecia, a po trzech wysokich na pewno (l: ataki bez ostatniego)
export function postawa(e, l) {
  const n = l.find(a => a.nisko), w = l.filter(a => !a.nisko);
  if (n && ((e.wysokie || 0) >= 3 || Math.random() < POJEDYNEK.nisko)) { e.wysokie = 0; return n; }
  e.wysokie = (e.wysokie || 0) + 1; return w[(Math.random() * w.length) | 0];
}
// Sparowany przez bohatera. Zwraca numer wymiany (do dźwięku)
export function sparowany(gra, e) {
  const P = par(e), n = (gra.czas - (e.wymianaOd ?? -9) < P.pamiec ? e.wymiana || 0 : 0) + 1, cel = P.cykl[(e.nrWym || 0) % P.cykl.length];
  e.wymianaOd = gra.czas; e.wymiana = n;
  if (n >= cel) { e.ogluszCzas = e.typ.natarcie ? e.typ.natarcie.otwarty : P.otwarty; e.kontraDo = gra.czas + P.kontra; e.wymianaDo = 0; e.wymiana = 0; e.nrWym = (e.nrWym || 0) + 1; }
  else { e.ogluszCzas = P.okno[n - 1]; e.kontraDo = e.wymianaDo = gra.czas + e.ogluszCzas; }
  return n;
}
// Lekki cios bohatera w chwili na odpowiedź albo wtedy, gdy Rycerz krąży z gotowym mieczem: odbija go i odpowiada. Mocny cios przechodzi. Zwraca true, gdy cios nie wchodzi
export function odbija(gra, e, lekki) {
  if (!pojedynkuje(e) || !lekki) return false;
  const wOknie = e.wymianaDo > gra.czas && e.stan === 'ogluszony', krazy = par(e).odbijaKrazac && e.stan === 'idzie' && gra.czas - (e.odbilOd ?? -9) > POJEDYNEK.odbijaCo;   // krążąc, trzyma miecz między wami: lekkie cięcie z przodu odbija
  if (!wOknie && !krazy) return false;
  const b = gra.bohater, kb = Math.atan2(b.y - e.y, b.x - e.x), n = wOknie ? e.wymiana || 1 : 1; e.odbilOd = gra.czas;
  gra.zatrzymanie = Math.max(gra.zatrzymanie || 0, 0.07);
  gra.zdarzenia.push({ typ: 'garda_klang', x: e.x + Math.cos(kb) * 26, y: e.y - 52, n });
  if (krazy) { e.kat = kb; e.krazDo = e.t + POJEDYNEK.poOdbiciu; b.odrzutX = Math.cos(kb) * 210; b.odrzutY = Math.sin(kb) * 210; return true; }   // odpycha ostrze i zaraz sam przyjmuje postawę: tu patrz, czy miecz idzie w górę, czy w dół
  e.wymianaDo = 0; e.kontraDo = 0; e.wymianaOd = gra.czas; if (e.typ.szermierka) { zacznijCiecieW(e, 'riposta', kb, POJEDYNEK.riposta[n - 1]); return true; }
  e.at = { ...RIPOSTA, zamach: POJEDYNEK.riposta[n - 1] }; e.stan = 'zamach'; e.t = 0; e.drzy = 0; e.kat = kb;
  e.cel = { x: b.x, y: b.y }; e.nast = null; e.seria = 0; e.obrocil = true; e.odpoczynek = e.at.odpoczynek * e.mOdp; e.lekkie = 0;
  return true;
}
// Oba miecze w tej samej chwili: zwarcie zamiast rany
export function zwieraja(gra, e) {
  const b = gra.bohater, c = b.cios, at = e.at;
  if (!pojedynkuje(e) || !at || at.nisko || at.dookola || (e.zwarcia || 0) >= POJEDYNEK.zwarcia || b.stan !== 'cios' || !c || (c.faza !== 'zamach' && c.faza !== 'ciecie')) return false;
  const kat = Math.atan2(e.y - b.y, e.x - b.x); if (Math.abs(rozn(kat, c.kat ?? b.kat)) > 1.1) return false;
  e.zwarcia = (e.zwarcia || 0) + 1; e.stan = 'zwarcie'; e.t = 0; e.at = null; e.cel = null; e.seria = 0; e.vx = e.vy = 0; e.kat = kat + Math.PI;
  b.stan = 'zwarcie'; b.t = 0; b.cios = null; b.blok = false; b.kat = kat; b.kolejkaAtaku = false; b.atakChce = null; b.odrzutX = b.odrzutY = 0;
  b.zwarcie = { e, blysk: losuj(...POJEDYNEK.zwBlysk), bylo: false, trzymal: false, falstart: false };
  gra.zatrzymanie = Math.max(gra.zatrzymanie || 0, 0.08); gra.wstrzas = Math.max(gra.wstrzas || 0, 6);
  gra.zdarzenia.push({ typ: 'zwarcie', x: (b.x + e.x) / 2, y: (b.y + e.y) / 2 - 46, kat });
  return true;
}
export function krokZwarcia(gra, b, w, dt) {
  const P = POJEDYNEK, z = b.zwarcie, e = z && z.e; b.t += dt; b.idzie = false; b.kolejkaAtaku = false; b.atakChce = null;
  if (!e || e.stan !== 'zwarcie') { b.stan = 'wolny'; b.zwarcie = null; return; }
  { const d = Math.hypot(e.x - b.x, e.y - b.y), r = (d - P.zwOdstep) * Math.min(1, dt * 14) / 2, c = Math.cos(b.kat), s = Math.sin(b.kat); if (Math.abs(r) > 0.01) { b.x += c * r; b.y += s * r; e.x -= c * r; e.y -= s * r; } }   // dochodzą do siebie, aż ostrza się oprą
  const puscil = z.trzymal && !w.atakTrzyma, klik = !!w.atakStart || puscil; z.trzymal = !!w.atakTrzyma;
  if (b.t < z.blysk) { if (klik && b.t > z.blysk - P.zwFalstart) z.falstart = true; return; }
  const x = (b.x + e.x) / 2, y = (b.y + e.y) / 2 - 46;
  if (!z.bylo) { z.bylo = true; gra.zdarzenia.push({ typ: 'zwarcie_blysk', x, y, kat: b.kat }); }
  const wygral = klik && !z.falstart; if (!wygral && !z.falstart && b.t < z.blysk + P.zwOkno) return;
  const c = Math.cos(b.kat), s = Math.sin(b.kat); b.zwarcie = null; b.t = 0; gra.wstrzas = Math.max(gra.wstrzas || 0, 7); e.t = 0;
  if (wygral) { b.stan = 'wolny'; b.lpmOd = null; e.stan = 'ogluszony'; e.ogluszCzas = P.zwOgluszenie; e.kontraDo = gra.czas + P.zwOgluszenie + 0.3; e.kx = c * 230; e.ky = s * 230; }
  else { b.stan = 'zachwiany'; b.trwanie = 0.5; b.odrzutX = -c * 380; b.odrzutY = -s * 380; e.stan = 'idzie'; }
  gra.zdarzenia.push({ typ: 'zwarcie_koniec', x, y, kat: b.kat, wygral });
}
// ---- Wędrowiec (typ.szermierka): cięcia z bliska między nożami, wypadem i młynkiem. e.sz: { r, zamach, stop, bok }, e.stan: 'szerm'
export function zacznijCiecieW(e, r, kat, zamach) {
  const S = e.typ.szermierka, c = S[r]; e.stan = 'szerm'; e.t = 0; e.kat = kat; e.trafil = false; e.lekkie = 0; e.vx = e.vy = 0; e.drzy = 0;
  e.sz = { r, zamach: zamach || c.zamach, stop: c.stop || 0, bok: Math.random() < 0.5 ? -1 : 1, bylo: false, obszedl: 0 };
  e.at = { nazwa: r, obrazenia: c.obrazenia, nisko: !!c.nisko };
}
export function wybierzCiecieW(e) {   // finta dopiero od połowy życia; nigdy dwa razy to samo pod rząd, a niska postawa najpóźniej co czwarte cięcie
  const S = e.typ.szermierka, polowa = e.zycie < e.zycieMax * S.fintaOd, L = ['wysoko', 'nisko', ...(polowa ? ['finta'] : [])];
  let r = (e.bezNisko || 0) >= 3 ? 'nisko' : Math.random() < S.szNisko ? 'nisko' : polowa && Math.random() < S.szFinta ? 'finta' : 'wysoko';
  if (r === e.ostSz && r !== 'wysoko') r = 'wysoko';
  e.bezNisko = r === 'nisko' ? 0 : (e.bezNisko || 0) + 1; e.ostSz = r; return L.includes(r) ? r : 'wysoko';
}
// Zwraca prędkość { vx, vy } albo null. traf(): cios dosięgnął bohatera
export function krokCieciaW(gra, e, d, doBoh, dt, traf) {
  const S = e.typ.szermierka, z = e.sz, b = gra.bohater, ux = Math.cos(e.kat), uy = Math.sin(e.kat), start = z.zamach + z.stop;
  if (e.t < z.zamach * 0.75 || (z.stop && e.t < start)) e.kat = doBoh;
  if (e.t < start) {
    if (z.stop && e.t >= z.zamach) {   // finta: miecz stoi w górze, a on obchodzi bohatera bokiem
      const q = e.t - z.zamach; if (q < S.finta.czeka) return { vx: 0, vy: 0 };
      const v = S.finta.krok / (z.stop - S.finta.czeka); return { vx: -Math.sin(doBoh) * z.bok * v, vy: Math.cos(doBoh) * z.bok * v };
    }
    const c = d > S.zasieg ? 90 : d < 70 ? -60 : 0; return { vx: ux * c, vy: uy * c };   // dobiera odległość miecza
  }
  if (!z.bylo) { z.bylo = true; gra.zdarzenia.push({ typ: 'ciecie_szermierza', x: e.x, y: e.y, kat: e.kat, niska: !!e.at.nisko }); }
  const q = (e.t - start) / S.lot;
  if (!e.trafil && q >= 0.3 && q <= 1 && d < S.zasieg + b.promien && Math.abs(rozn(doBoh, e.kat)) < 1.15) { e.trafil = true; traf(); if (e.stan !== 'szerm') return null; }
  if (q >= 1) { e.stan = 'odpoczynek'; e.t = 0; e.odpoczynek = S[z.r].odpoczynek; e.at = null; e.sz = null; return null; }
  return { vx: ux * (d > 62 ? S.wypad / S.lot : 0), vy: uy * (d > 62 ? S.wypad / S.lot : 0) };
}
// Nauczyciel: trzeci raz to samo cięcie pod rząd zna i odbija. rodzaj: 'lekki' | 'mocny' | 'wyskok'
export function znaCiecie(gra, e, rodzaj) {
  const S = e.typ.szermierka; if (!S || !['idzie', 'odpoczynek', 'szerm'].includes(e.stan) || (e.stan === 'szerm' && e.t > e.sz.zamach * 0.5)) return false;
  if (e.znaR !== rodzaj || gra.czas - (e.znaOd ?? -9) > S.pamiecCiec) { e.znaR = rodzaj; e.znaIle = 0; }
  e.znaIle++; e.znaOd = gra.czas; if (e.znaIle < S.zna) return false;
  const b = gra.bohater, kb = Math.atan2(b.y - e.y, b.x - e.x); e.znaIle = 0; e.parujeOd = gra.czas;
  zacznijCiecieW(e, 'riposta', kb, POJEDYNEK.riposta[0]); b.odrzutX = Math.cos(kb) * 150; b.odrzutY = Math.sin(kb) * 150;
  gra.zatrzymanie = Math.max(gra.zatrzymanie || 0, 0.07);
  gra.zdarzenia.push({ typ: 'garda_klang', x: e.x + Math.cos(kb) * 22, y: e.y - 48, n: 1 }); return true;
}
export function krokCofania(e, dx, dy, d, szyb, doBoh) {   // Rycerz odstępuje o krok, opuszcza miecz i czeka
  const C = POJEDYNEK.cofa; e.kat = doBoh; if (e.t >= C.idzie + C.stoi) { e.stan = 'idzie'; e.t = 0; }
  return e.t < C.idzie ? { ax: -dx / d * szyb, ay: -dy / d * szyb } : { ax: 0, ay: 0 };
}
