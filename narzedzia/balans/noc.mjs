// Pomiar balansu: jedna noc kampanii grana automatem samą logiką gry (bez rysowania i bez zmian w grze).
// node narzedzia/balans/noc.mjs <polana|bagno|kurhan> <noc> <dobry|slaby> <ziarno> <stan-wej.json|-> <stan-wyj.json>
// Automat: walczy blisko ogniska, na zapowiedź ciosu reaguje z podaną szansą (blok na lekkie, unik na ciężkie i bossów), pije przy 40% życia,
// używa klątwy i umiejętności, po fali zbiera łup, sprzedaje zbędny, kupuje. Drukuje jedną linię JSON z wynikiem.
import fs from 'fs';
const [, , mapa, nocT, poziom = 'dobry', ziT = '1', wej = '-', wyj = '-'] = process.argv, noc = +nocT || 1;
let zi = (+ziT * 7919 + noc * 104729 + mapa.length * 1299721) >>> 0;
Math.random = () => { zi = (zi + 0x6D2B79F5) >>> 0; let t = zi; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const P = { dobry: { reak: 0.8, blad: 0.05, czest: 0.35, pije: 0.45 }, slaby: { reak: 0.4, blad: 0.12, czest: 0.16, pije: 0.35 }, mistrz: { reak: +process.env.REAK || 0.92, blad: 0.035, czest: 0.6, pije: 0.35 } }[poziom];
const stan = wej !== '-' && fs.existsSync(wej) ? JSON.parse(fs.readFileSync(wej)) : null, pam = { ...(stan && stan.pam) };
globalThis.localStorage = { getItem: k => (k in pam ? pam[k] : null), setItem: (k, v) => { pam[k] = String(v); }, removeItem: k => { delete pam[k]; } };
globalThis.MAPA_NOCY = mapa; globalThis.location = { search: `?mapa=${mapa}&noc=${noc}`, href: `http://x/?mapa=${mapa}&noc=${noc}` };
const G = new URL('../../gra/', import.meta.url).href;
const W = await import(G + 'walka.js'), D = await import(G + 'dane.js'), s = await import(G + 'swiat.js');
// PROBA=plik.mjs: próbne liczby (zmienia tylko obiekty w pamięci, nie pliki gry; liczby fal zmieniaj w miejscu, w e.zlosc): export default (D, { mapa, noc, W, s }) => { ... }
if (process.env.PROBA) (await import(new URL('file://' + process.env.PROBA).href)).default(D, { mapa, noc, W, s });
// TRUDNOSC=trudna: trudność z menu gry (v575); bez niej Zwykła. Zapisany stan dostaje tę samą
const TRUD = process.env.TRUDNOSC || 'zwykla'; D.ustawTrudnosc(TRUD);
const gra = W.nowaGra(); if (stan && stan.gra) W.przeniesStan(gra, { ...stan.gra, trudnosc: TRUD });
const D_STOL = !!(s.ROZDZIAL.rysunek && s.ROZDZIAL.rysunek.oboz && s.ROZDZIAL.rysunek.oboz.pien);
const dt = 1 / 60, R = { mapa, noc, poziom, zi: +ziT, fale: [], kup: [], ile: {}, zab: {}, upadki: 0, niesm: 0 };
// droga bohatera (na bagnie potwory pływają, on nie): BFS po siatce jego kolizji
const K = 24, GW = Math.ceil(s.SZER / K), GH = Math.ceil(s.WYS / K), wolne = new Uint8Array(mapa === 'bagno' ? GW * GH : 0);
if (mapa === 'bagno') for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const p = { x: i * K, y: j * K }; s.zderzenia(p, 14, false, s.PROG_BOHATERA); wolne[j * GW + i] = Math.hypot(p.x - i * K, p.y - j * K) < 2 ? 1 : 0; }
const kom = p => Math.max(0, Math.min(GW - 1, Math.round(p.x / K))) + Math.max(0, Math.min(GH - 1, Math.round(p.y / K))) * GW;
function drogaB(a, b) {
  if (mapa !== 'bagno') return s.drogaPotwora(a, b) || b;
  const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 12); let ok = true; for (let i = 1; i < n && ok; i++) if (!wolne[kom({ x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n })]) ok = false; if (ok) return b;
  const st = kom(a), cel = kom(b), sk = new Int32Array(GW * GH).fill(-1), q = [cel]; sk[cel] = cel;
  for (let h = 0; h < q.length && sk[st] < 0 && h < 9000; h++) { const c = q[h], x = c % GW; for (const m of [c - 1, c + 1, c - GW, c + GW]) if (m >= 0 && m < GW * GH && sk[m] < 0 && !(m === c - 1 && x === 0) && !(m === c + 1 && x === GW - 1) && (wolne[m] || m === st)) { sk[m] = c; q.push(m); } }
  if (sk[st] < 0) return b; let c = st; for (let k = 0; k < 3 && c !== cel; k++) c = sk[c]; return { x: (c % GW) * K, y: ((c / GW) | 0) * K };
}
const b0 = () => gra.bohater, dom = { x: s.OGNISKO.x + 70, y: s.OGNISKO.y + 60 };
b0().x = dom.x; b0().y = dom.y; gra.faza = 'przerwa'; gra.fazaCzas = 2; gra.mroczek = 0.8;
R.start = { skaza: +(gra.przemiana || 0).toFixed(2), grosze: gra.grosze, zycieMax: b0().zycieMax, mikstury: b0().mikstury, atr: { ...gra.atr }, sprzet: { ...gra.sprzet }, um: [...gra.ksiega.znane] };
// łup, który trzyma się na Kowala, talizmany i stół (reszta idzie na sprzedaż)
const potrzebne = () => { const p = {}; for (const id of ['ostrze', 'pancerz']) for (const q of D.SPRZET[id].poziomy.slice(gra.sprzet[id])) for (const l in q.lup || {}) p[l] = (p[l] || 0) + q.lup[l]; return p; };
function rozwoj() {
  const kol = ['sila', 'zwinnosc', 'sila', 'intelekt'];
  while (gra.dosw.wolne > 0) { const n = gra.atr.sila + gra.atr.zwinnosc + gra.atr.intelekt; if (!W.zmienAtrybut(gra, kol[n % 4], 1)) break; }
  for (const id of ['szarza', 'rozplatanie', 'grad', 'garda', 'cien', 'reka', 'taniec', 'opanowanie', 'lancuch']) W.naucz(gra, id);
}
const kupil = (id, f) => { const g = gra.grosze; if (f()) { R.kup.push(`${gra.etap}:${id}:${g - gra.grosze}`); return true; } return false; };
function zakupy(sklep) {
  for (const l of gra.lup) { if (l.typ === 'mikstura') b0().mikstury = Math.min(W.maxMikstur(gra), b0().mikstury + 1); else gra.plecak[l.typ] = (gra.plecak[l.typ] || 0) + 1; }
  gra.lup.length = 0; rozwoj();
  if (D_STOL) while ((gra.przemiana || 0) > 0.45 && W.mozeRytual(gra)) { const wsz = W.trofeaWPlecaku(gra).sort((a, c) => (c === 'krew') - (a === 'krew')).flatMap(id => Array(gra.plecak[id]).fill(id)), tr = wsz.slice(0, W.kosztRytualu ? W.kosztRytualu(gra) : 1); const q = gra.przemiana; if (!W.rytualOczyszczenia(gra, W.kosztRytualu ? tr : tr[0])) break;   /* v599: kolejny rytuał kosztuje więcej trofeów */ R.kup.push(`rytual-${tr}:${Math.round(q * 100)}→${Math.round(gra.przemiana * 100)}%`); }
  if (!R.ogien) { R.ogien = 1; gra.przemiana = Math.max(0, (gra.przemiana || 0) - D.SKAZA_PROGI.ognisko); }   // odpoczynek przy ogniu raz na noc
  if (!sklep) return;
  const p = potrzebne(), g0 = gra.grosze; for (const id of W.lupNaSprzedaz(gra)) while ((gra.plecak[id] || 0) > (p[id] || 0) && W.sprzedaj(gra, id));
  R.zaLup = (R.zaLup || 0) + gra.grosze - g0;
  while (b0().mikstury < 2 && kupil('mikstura', () => W.kupMiksture(gra)));
  for (let k = 0; k < 6; k++) { let co = false;
    for (const id of ['ostrze', 'pancerz', 'pas']) if (kupil(id + (gra.sprzet[id] + 1), () => W.kupSprzet(gra, id))) co = true;
    if (D.EKWIPUNEK && gra.sklepSprzet && mapa === 'kurhan') for (const id of [...gra.sklepSprzet]) if (D.EKWIPUNEK[id].rz !== 'przeklety' && !gra.ekw[D.EKWIPUNEK[id].slot] && kupil(id, () => W.kupSprzetStarca(gra, id))) { co = true; }
    if (mapa === 'kurhan') for (const id of ['serce', 'pierscien', 'krzyz', 'pioro']) if (W.wczytajTalizmany().ma.length < 2 && kupil('tal-' + id, () => W.kupTalizman(gra, id))) co = true;
    if (!co) break; }
  for (const id of [...gra.rzeczy]) { const E = D.EKWIPUNEK[id], ma = gra.ekw[E.slot], w = x => x ? Object.keys(D.RZADKOSC).indexOf(D.EKWIPUNEK[x].rz) : -1; if (E.rz !== 'przeklety' && W.spelniaWymog(gra, id) && w(id) > w(ma)) W.zalozSprzet(gra, id); }
  // v610: nowe wydatki (v603–v609): styl miecza, okuwka, talizman, zastaw przed nocą, drobiazgi na mapie
  if (W.odbierzZastaw && W.stanZastawu(gra) === 'wygrany') { const L = W.rzeczyZaZastaw(gra), r = L.find(x => x.id.startsWith('sprzet:')) || L.find(x => x.id === 'mikstura') || L[0]; if (W.odbierzZastaw(gra, r ? r.id : null)) R.kup.push('zastaw+' + (r ? r.id : '')); }
  if (W.mozeStyl && W.mozeStyl(gra)) kupil('styl', () => W.wybierzStyl(gra, poziom === 'slaby' ? 'styl-zabki' : 'styl-jelec'));
  if (W.kupPekniety && gra.grosze >= 125) kupil('talizman', () => W.kupPekniety(gra));
  if (W.wtopSrebro) while (gra.grosze >= 25 && kupil('okuwka', () => W.wtopSrebro(gra)));
  if (W.kupDzwonek && gra.grosze > 60) kupil('dzwonek', () => W.kupDzwonek(gra));
  if (W.kupLatarnie && gra.grosze > 75) kupil('latarnia', () => W.kupLatarnie(gra));
  if (W.dajZastaw && gra.faza === 'wstep' && gra.grosze >= 45 && kupil('zastaw', () => W.dajZastaw(gra)));
  while (gra.grosze > 25 && b0().mikstury < W.maxMikstur(gra) && kupil('mikstura', () => W.kupMiksture(gra)));
  if (gra.etap > 0 && gra.grosze > 40) kupil('sila', () => W.kupTowar(gra, 'sila'));
}
let t = 0, etap = -1, F = null, reak = new WeakMap(), trzyma = false, zyc = b0().zycie, stoiT = 0, ostUp = 0, blokDo = 0, blokNa = null; const zak = new Set(), zycW = new Map(), ostUm = {}, zakUm = id => t - (ostUm[id] ?? -99) > (D.UMIEJETNOSCI[id].odnowa || D.WIR.odnowa) + 0.5 && (!W.stacNaUm || W.stacNaUm(gra, id));
// „mistrz”: czeka na chwilę trafienia, paruje w oknie 0,18 s, przed ciosem dookoła i w tłoku robi unik, a po parowaniu bije kontrę (ciężkich ładowanym)
const doCiosu = e => { const a = e.at || e.typ, z = a.zamach, sk = a.skok || 0.2, n = a.ciosy ? a.ciosy[Math.min(e.stan === 'skok' ? e.ileCiosow || 0 : 0, a.ciosy.length - 1)] : null, q = a.ciosy ? n * sk : e.typ.ciezki || e.typ.boss ? sk * (a.trafW || 0.5) : 0.05;
  if (e.stan === 'szerm' && e.sz) return e.trafil ? 9 : e.sz.zamach + e.sz.stop + e.typ.szermierka.lot * 0.3 - e.t;   // v595: cięcie Wędrowca z bliska
  if (e.stan === 'zamach') return z - e.t + q; if (e.stan === 'skok' && (a.ciosy ? (e.ileCiosow || 0) < a.ciosy.length : !e.trafil)) return q - e.t; return 9; };
function mistrz(w, b, naj, nd, blisko) {
  let gr = null, td = 9; for (const e of gra.wrogowie) { if (e.stan === 'martwy') continue; const c = doCiosu(e), a = e.at || e.typ, d = Math.hypot(e.x - b.x, e.y - b.y); if (c > 1 || d > Math.max(a.zasieg || 0, 110) + (a.strefa || 40)) continue;
    const kl = (e.stan === 'skok' ? 's' + (e.ileCiosow || 0) : 'z'), q0 = reak.get(e); let q = q0; if (!q || (q.kl !== kl && kl[0] === 'z') || (kl === 'z' && q.t > e.t)) { q = { tak: Math.random() < P.reak, j: (Math.random() - 0.5) * 2 * P.blad }; reak.set(e, q); } q.kl = kl; q.t = e.t;
    if (q.tak && c + q.j < td) { td = c + q.j; gr = e; } }
  if (b.stan === 'zwarcie') { trzyma = false; if (b.t > b.zwarcie.blysk + 0.18 && Math.random() < 0.2) w.atakStart = true; return; }
  const wLot = b.stan === 'cios' && b.cios && b.cios.faza === 'ciecie', dook = gr && gr.at && (gr.at.dookola || gr.at.nisko);
  if (gr && dook && td < 0.24 && td > 0 && b.sila > 22 && !wLot) { const a = Math.atan2(b.y - gr.y, b.x - gr.x); w.unik = true; w.ruchX = Math.cos(a); w.ruchY = Math.sin(a); trzyma = false; return; }
  if (gr && !dook && td < 0.1 && td > -0.08 && !wLot && b.sila > 10) { w.blok = true; w.kat = Math.atan2(gr.y - b.y, gr.x - b.x); trzyma = false; return; }
  if (blisko >= 4 && b.klatwa >= 1 && (gra.przemiana || 0) < 0.7) { w.klatwa = true; return; }
  if (nd > gra.bron.zasieg * 0.85) { const daleko = nd > 420 && t - stoiT < 14, c = daleko ? dom : drogaB(b, naj), cx = c.x - b.x, cy = c.y - b.y, cd = Math.hypot(cx, cy) || 1; if (cd > 25) { w.ruchX = cx / cd; w.ruchY = cy / cd; } if (nd <= 420) stoiT = t; return; }
  stoiT = t; const oszol = naj.stan === 'ogluszony';
  if (gr && td < 0.34) { trzyma = false; return; }                                  // zaraz cios: nie zaczyna cięcia, z którego nie zdąży z blokiem
  if (b.stan === 'wolny' && b.sila > 14) { const um = gra.ksiega.miejsca.slice(0, 5).findIndex(id => id && zakUm(id));
    if (um >= 0 && (blisko >= 3 || naj.typ.ciezki || naj.typ.boss) && Math.random() < 0.05) { w.um = um; ostUm[gra.ksiega.miejsca[um]] = t; F.uz++; } else if (Math.random() < P.czest) { w.atakStart = true; trzyma = oszol && (naj.typ.ciezki || naj.typ.boss); } }
  if (b.stan === 'cios' && b.cios.faza !== 'laduje' && b.cios.faza !== 'zamach' && Math.random() < P.czest && b.sila > 20) w.atakStart = true;
  if (trzyma && b.stan === 'cios' && b.cios.faza === 'laduje' && b.cios.naladowanie >= 1) trzyma = false; w.atakTrzyma = trzyma;
}
const nowaFala = () => { F = { e: gra.etap, od: t, rany: 0, traf: 0, blok: 0, mik: 0, min: 1, maxW: 0, uz: 0, kl: 0, g0: gra.grosze, d0: gra.statystyki.dosw || 0 }; };
// v600: zakupy przed zmrokiem u Starca (taniej); na Polanie z monetami za kapliczkę. Wywary na falę dopiero w nocy.
if (W.cenaStarca) { const f = gra.faza; gra.faza = 'wstep'; if (mapa === 'polana') gra.grosze += 8; zakupy(true); gra.faza = f; }
// v602: dwie rzeczy przed zmrokiem: opał i (gdzie jest) świeca
if (D.PRZED_ZMROKIEM) gra.przygot = { noc: s.NOC_KURHANU, lista: s.MIEJSCA_SWIEC.length ? ['opal', 'swieca'] : ['opal'], swieca: 0 };
const limit = +process.env.LIMIT || 1500, t00 = Date.now();
while (gra.faza !== 'koniec' && gra.faza !== 'wedrowka' && gra.faza !== 'odchodzi' && t < limit && Date.now() - t00 < 100000) {
  const b = b0();
  if (gra.faza === 'przerwa') { const k = gra.etap + ':' + gra.statystyki.upadki; if (!zak.has(k)) { zak.add(k); zakupy(gra.etap > 0 || (mapa === 'kurhan' && noc > 1)); b.zycie = b.zycieMax; b.x = dom.x; b.y = dom.y; gra.fazaCzas = Math.min(gra.fazaCzas, 1.5); gra.kwestie = []; F = null; } }
  if (gra.faza === 'swit') { if (!R.swit) { R.swit = 1; zakupy(false); if (mapa === 'kurhan') { for (let k = 0; k < 4; k++) for (const id of ['ostrze', 'pancerz', 'pas']) kupil(id + (gra.sprzet[id] + 1), () => W.kupSprzet(gra, id)); if (W.wtopSrebro) while (kupil('okuwka', () => W.wtopSrebro(gra))); } } if (gra.kleczy) gra.porozmawiano = true; if (gra.fazaCzas > 0.2) gra.fazaCzas = 0.2; }
  if (gra.faza === 'walka' && !F) nowaFala();
  const w = { ruchX: 0, ruchY: 0, kat: null, atakStart: false, atakTrzyma: false, atakKat: null, blok: false, unik: false };
  if (gra.kamien && gra.faza === 'przerwa') {   // v637: scena przy kamieniu przed zdradą (v631) czeka na gracza, automat ją rozgrywa. KAMIEN=0..2: który wybór
    if (gra.kamien.krok === 'idz') { b.siedzi = false; b.x = s.KAMIEN_RYT.x - 60; b.y = s.KAMIEN_RYT.y + 100; if (gra.kamien.czekaPrzy) w.akcja = true; }
    if (gra.decyzja) { W.wybierzDecyzje(gra, +(process.env.KAMIEN || 0)); if (gra.decyzja) W.wybierzDecyzje(gra, 0); }
  }
  let naj = null, nd = 1e9, blisko = 0; for (const e of gra.wrogowie) { if (e.stan === 'wynurza' || e.stan === 'martwy') continue; const d = Math.hypot(e.x - b.x, e.y - b.y); if (d < 200) blisko++; if (d < nd) { nd = d; naj = e; } }
  if (gra.faza === 'walka' && naj && b.stan !== 'upadl') {
    F.maxW = Math.max(F.maxW, gra.wrogowie.length);
    const dx = naj.x - b.x, dy = naj.y - b.y; w.kat = Math.atan2(dy, dx);
    if (poziom === 'mistrz') mistrz(w, b, naj, nd, blisko); else {
    let gr = null; for (const e of gra.wrogowie) if ((e.stan === 'zamach' || (e.stan === 'szerm' && e.sz)) && Math.hypot(e.x - b.x, e.y - b.y) < (e.typ.ciezki || e.typ.boss ? 200 : 110)) {
      const z = e.stan === 'szerm' ? e.sz.zamach + e.sz.stop + 0.07 : (e.at && e.at.zamach) || e.typ.zamach, r = reak.get(e); let q = r;
      if (!r || r.t > e.t) { q = { t: e.t, tak: Math.random() < P.reak, kiedy: z - 0.1 - Math.random() * 0.12 + (Math.random() < 0.5 ? -1 : 1) * P.blad }; reak.set(e, q); } q.t = e.t;
      if (q.tak && e.t >= q.kiedy) { gr = e; break; } }
    const wolny = b.stan === 'wolny' || b.blok;
    if (gr && (gr.typ.ciezki || gr.typ.boss) && b.sila > 22 && wolny) { const a = Math.atan2(b.y - gr.y, b.x - gr.x) + 0.7; w.unik = true; w.ruchX = Math.cos(a); w.ruchY = Math.sin(a); trzyma = false; }
    else if (gr && b.sila > 12 && !(b.stan === 'cios' && b.cios.faza === 'ciecie')) { w.blok = true; w.kat = Math.atan2(gr.y - b.y, gr.x - b.x); trzyma = false; blokDo = t + 0.28; blokNa = gr; }
    else if (t < blokDo && blokNa.stan !== 'martwy') { w.blok = true; w.kat = Math.atan2(blokNa.y - b.y, blokNa.x - b.x); }
    else if (blisko >= 4 && b.klatwa >= 1 && (gra.przemiana || 0) < 0.7) { w.klatwa = true; }
    else if (nd > gra.bron.zasieg * 0.85) {
      const daleko = nd > 420 && t - stoiT < 14, c = daleko ? dom : drogaB(b, naj), cx = c.x - b.x, cy = c.y - b.y, cd = Math.hypot(cx, cy) || 1;
      if (cd > 25) { w.ruchX = cx / cd; w.ruchY = cy / cd; } if (nd <= 420) stoiT = t;
    } else { stoiT = t;
      if (b.stan === 'wolny' && b.sila > 14) {
        const um = gra.ksiega.miejsca.slice(0, 5).findIndex(id => id && !((gra.ksiega.odnowa && gra.ksiega.odnowa[id]) > 0) && !((b.odnowaUm && b.odnowaUm[id]) > 0) && zakUm(id));
        if (um >= 0 && (blisko >= 3 || naj.typ.ciezki || naj.typ.boss) && Math.random() < 0.05) { w.um = um; ostUm[gra.ksiega.miejsca[um]] = t; F.uz++; }
        else if (Math.random() < P.czest) { w.atakStart = true; trzyma = (naj.typ.ciezki || naj.typ.boss) && Math.random() < 0.5; } }
      if (b.stan === 'cios' && b.cios.faza !== 'laduje' && b.cios.faza !== 'zamach' && Math.random() < P.czest && b.sila > 20) w.atakStart = true;
      if (trzyma && b.stan === 'cios' && b.cios.faza === 'laduje' && b.cios.naladowanie >= 1) trzyma = false; w.atakTrzyma = trzyma; }
    }
    if (b.zycie < b.zycieMax * P.pije && b.mikstury > 0) w.mikstura = true;
  }
  if (gra.wybor) { const u = gra.wybor.find(x => !D.PAKTY.some(p => p.id === x)) || gra.wybor[0]; R.kup.push('karta:' + u); W.wybierzUlepszenie(gra, u); } if (gra.czytana !== null) W.zamknijKartke(gra);
  if (gra.rozmowa) gra.rozmowa = null; if (gra.handel) gra.handel = false; if (gra.stol) gra.stol = false; if (gra.decyzja) W.wybierzDecyzje(gra, 0);
  const mik0 = b.mikstury, up0 = gra.statystyki.upadki, zr = b.zycie; if (R.niesm) b.zycie = Math.max(b.zycie, b.zycieMax * 0.6);
  W.aktualizuj(gra, dt, w); t += dt;
  if (F) { const d = zr - b.zycie; if (d > 0.9 && !R.niesm) { F.rany += d; F.traf++; } F.min = Math.min(F.min, b.zycie / b.zycieMax); if (b.mikstury < mik0) F.mik++; }
  for (const e of gra.wrogowie) if (!zycW.has(e)) zycW.set(e, { m: e.zycie, z: e.zycie, n: 0 });
  for (const [e, q] of zycW) {
    if (e.zycie < q.z - 0.01) { if (!q.n) q.od = t; q.n++; q.do = t; q.z = e.zycie; }
    if (e.zycie <= 0 || e.stan === 'martwy') { zycW.delete(e); const Z = R.zab[e.typ.nazwa] ??= { ile: 0, ciosy: 0, czas: 0, zycie: 0 }; Z.ile++; Z.ciosy += q.n; Z.czas += (q.do || t) - (q.od || t); Z.zycie += q.m; }
    else if (!gra.wrogowie.includes(e)) zycW.delete(e); }
  for (const z of gra.zdarzenia) if (['fala_odparta', 'parowanie', 'blok', 'klatwa'].includes(z.typ)) { if (F && z.typ === 'klatwa') F.kl++; else if (F && z.typ !== 'fala_odparta') F[z.typ] = (F[z.typ] || 0) + 1; }
  if (F && gra.etap !== F.e) zamknij(true); if (gra.statystyki.upadki > up0) { R.upadki++; if (F) zamknij(false); if (R.upadki >= 4) R.niesm = 1; }
  gra.zdarzenia.length = 0; if (gra.slady.length > 1500) gra.slady.length = 0;
}
function zamknij(ok) { R.fale.push({ f: F.e + 1, ok, czas: Math.round(t - F.od), rany: Math.round(F.rany), traf: F.traf, min: Math.round(F.min * 100), mik: F.mik, par: F.parowanie || 0, bl: F.blok || 0, um: F.uz, kl: F.kl, maxW: F.maxW, zl: gra.grosze - F.g0, pd: Math.round((gra.statystyki.dosw || 0) - F.d0), ...(R.niesm ? { niesm: 1 } : {}) }); F = null; }
for (const n in R.zab) { const Z = R.zab[n]; R.zab[n] = [Z.ile, +(Z.ciosy / Z.ile).toFixed(1), +(Z.czas / Z.ile).toFixed(1), Math.round(Z.zycie / Z.ile)]; }
R.koniec = gra.faza; R.czas = Math.round(t); R.end = { grosze: gra.grosze, mikstury: b0().mikstury, dosw: { ...gra.dosw }, atr: { ...gra.atr }, sprzet: { ...gra.sprzet }, plecak: { ...gra.plecak }, skaza: +(gra.przemiana || 0).toFixed(2), monety: gra.statystyki.monety || 0, pd: Math.round(gra.statystyki.dosw || 0), ekw: Object.values(gra.ekw).filter(Boolean), tal: W.wczytajTalizmany().ma };
if (wyj !== '-') fs.writeFileSync(wyj, JSON.stringify({ gra: W.stanDoPrzeniesienia(gra), pam }));
console.log(JSON.stringify(R));
