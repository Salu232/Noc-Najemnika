// v789: sklep i mikstury po propozycji ekonomii (Sal, 27 XII). node testy/ekonomia.mjs <mapa>
globalThis.MAPA_NOCY = process.argv[2] || 'polana';
const W = await import('../gra/walka.js'), D = await import('../gra/dane.js');
let zle = 0; const spr = (n, w, m) => { const ok = JSON.stringify(w) === JSON.stringify(m); if (!ok) zle++; console.log(ok ? 'ok ' : 'ZLE', n, JSON.stringify(w), ok ? '' : 'ma być ' + JSON.stringify(m)); };
const gra = W.nowaGra(); gra.faza = 'przerwa'; gra.fazaCzas = 99; gra.grosze = 999;
spr('start mikstur', gra.bohater.mikstury, 2);
spr('limit bez pasa', W.maxMikstur(gra), 5); gra.sprzet.pas = 1; spr('limit pas 1', W.maxMikstur(gra), 6); gra.sprzet.pas = 3; spr('limit pas 3', W.maxMikstur(gra), 7); gra.sprzet.pas = 0;
const R = Object.keys(D.HANDLARZ.rzuty); spr('rzuty w sklepie', R, { polana: ['noze', 'pochodnia'], bagno: ['bomba', 'noze', 'trucizna', 'pochodnia', 'sol'], kurhan: ['bomba', 'noze', 'napar', 'pochodnia', 'sol', 'trucizna'] }[globalThis.MAPA_NOCY]);
W.kupRzut(gra, 'noze'); spr('kupione noże', gra.rzuty.noze, 3); spr('na pasku', gra.ksiega.miejsca.includes('noze'), true);
const pole = gra.ksiega.miejsca.indexOf('noze'), pusty = { ruchX: 0, ruchY: 0, kat: 0, atakStart: false, atakTrzyma: false, atakKat: null, blok: false, unik: false };
let rzut = 0; for (let i = 0; i < 90; i++) { W.aktualizuj(gra, 1 / 60, { ...pusty, um: i === 20 ? pole : null }); for (const z of gra.zdarzenia) if (z.typ === 'rzut') rzut++; gra.zdarzenia.length = 0; }
spr('nóż poleciał', [rzut, gra.rzuty.noze], [1, 2]);
if (D.HANDLARZ.rzuty.trucizna) {   // trucizna z paska nie zmywa oleju na noc (Sal)
  spr('olej kupiony', [W.kupTowar(gra, 'olej-krwi'), W.olejNaOstrzu(gra)][1], 'olej-krwi'); W.kupRzut(gra, 'trucizna'); const pt = gra.ksiega.miejsca.indexOf('trucizna'); gra.faza = 'przerwa';
  for (let i = 0; i < 40; i++) W.aktualizuj(gra, 1 / 60, { ...pusty, um: i === 5 ? pt : null });
  spr('trucizna i olej naraz', [gra.bohater.trucizna > 28, W.olejNaOstrzu(gra)], [true, 'olej-krwi']);
  for (let i = 0; i < 60 * 31; i++) { gra.faza = 'przerwa'; gra.fazaCzas = 99; W.aktualizuj(gra, 1 / 60, pusty); }
  spr('po truciźnie olej zostaje', [gra.bohater.trucizna, W.olejNaOstrzu(gra)], [0, 'olej-krwi']);
}
// v790: zamówienie Starca, zbędny sprzęt
const Z = W.zamowienie(gra), z0 = W.cenaSkupu(Z.id); gra.handlarz = gra.handlarz || { wizyty: 1 }; gra.plecak = { [Z.id]: 5 }; gra.grosze = 0;
spr('zamówienie z potworów tej mapy', { polana: ['pazur', 'siersc'], bagno: ['plyta', 'sprzaczka', 'x'], kurhan: ['kosc', 'mgla', 'medalion'] }[globalThis.MAPA_NOCY].includes(Z.id), true);
spr('wartość pięciu sztuk', W.zaIle(gra, Z.id, 5), z0 * 8); W.sprzedajWszystko(gra); spr('zapłacił', gra.grosze, z0 * 8); spr('sprzedane w zamówieniu', gra.zamowienie.ile, 3);
{ const g2 = W.nowaGra(); W.przeniesStan(g2, JSON.parse(JSON.stringify(W.stanDoPrzeniesienia(gra)))); spr('zapis pamięta zamówienie', g2.zamowienie, gra.zamowienie); }
gra.rzeczy = ['kaptur-woznicy', 'miecz-wedrowca', 'buty-upiora']; gra.grosze = 0; spr('na sprzedaż bez rzeczy z bossa', W.sprzetNaSprzedaz(gra), ['kaptur-woznicy', 'buty-upiora']);
spr('sprzedany kaptur, miecz nie', [W.sprzedajSprzet(gra, 'kaptur-woznicy'), W.sprzedajSprzet(gra, 'miecz-wedrowca'), gra.grosze, gra.rzeczy], [true, false, 10, ['miecz-wedrowca', 'buty-upiora']]);
// v791: pochodnia, krąg soli, podszewka
const SW = await import('../gra/swiat.js'); const nowa = () => { const g = W.nowaGra(); g.faza = 'walka'; g.etap = 0; g.kolejka = [{ typ: 'ghul', z: 'x', t: 1e9 }]; g.walkaCzas = 0; g.gwarek = 0; g.wrogowie.length = 0; g.grosze = 999; g.rzuty = { pochodnia: 2, sol: 2 }; g.ksiega.miejsca[5] = 'pochodnia'; g.ksiega.miejsca[6] = 'sol'; return g; };
const krok = (g, n, w = {}) => { const zd = []; for (let i = 0; i < n; i++) { W.aktualizuj(g, 1 / 60, { ...pusty, ...(typeof w === 'function' ? w(i) : w) }); zd.push(...g.zdarzenia.map(z => z.typ)); g.zdarzenia.length = 0; g.mysl && (g.wybor = null); } return zd; };
const slaby = { polana: 'ghul', bagno: 'topielec', kurhan: 'umarlak' }[globalThis.MAPA_NOCY];
const wrog = (g, dx, dy, typ = slaby) => { const e = W.__test.nowyWrog(typ, { x: g.bohater.x + dx, y: g.bohater.y + dy }, D.ETAPY[0].zlosc); g.wrogowie.push(e); e.stan = 'idzie'; e.t = 0; return e; };
{
  const droga = pal => { const g = nowa(); if (pal) krok(g, 2, i => ({ um: i ? null : 5 })); g.ogien = 0; const e = wrog(g, 190, 0), b = g.bohater; let s = 0; for (let i = 0; i < 40; i++) { const x = e.x, y = e.y; g.czas += 0; W.aktualizuj(g, 1 / 60, pusty); if (i > 5 && e.stan === 'idzie') s += Math.hypot(e.x - x, e.y - y);  g.zdarzenia.length = 0; } return [s, g.pochodnie && g.pochodnie.length]; };
  const a = droga(false), b = droga(true); spr('pochodnia stoi', b[1], 1); console.log('   droga potwora bez i z pochodnią', a[0].toFixed(1), b[0].toFixed(1)); spr('w blasku wolniej', b[0] < a[0] * 0.85, true);
  if (D.HANDLARZ.rzuty.sol) {
    const g = nowa(), b2 = g.bohater; for (const [x, y] of [[50, 0], [-60, 20], [10, 50], [150, 0], [0, -120]]) wrog(g, x, y); const z0 = b2.zycie; let naj = 9; const zd = krok(g, 2, i => ({ um: i ? null : 6 }));
    spr('krąg stoi', [!!g.sol, zd.includes('sol'), g.rzuty.sol], [true, true, 1]);
    for (let i = 0; i < 340; i++) { zd.push(...krok(g, 1)); if (g.sol) for (const e of g.wrogowie) naj = Math.min(naj, Math.hypot((e.x - g.sol.x) / 105, (e.y - g.sol.y) / 65)); }
    spr('nikt nie wszedł', naj > 0.98, true); spr('bez rany od ciosu', b2.zycie, z0); zd.push(...krok(g, 30)); spr('pękł po 6 s', [g.sol, zd.filter(z => z === 'sol_pekla').length], [null, 1]);
    krok(g, 2, i => ({ um: i ? null : 6 })); g.wrogowie.length = 0; spr('drugi krąg', !!g.sol, true); krok(g, 6, i => ({ atakStart: i === 0, kat: 0 })); spr('pęka po ataku', g.sol, null);
    g.rzuty.sol = 1; krok(g, 90); krok(g, 2, i => ({ um: i ? null : 6 })); const byl = !!g.sol; b2.mikstury = 2; b2.zycie = 50; krok(g, 60, i => ({ mikstura: i === 0 })); spr('mikstura nie łamie kręgu', [byl, !!g.sol, b2.zycie > 60], [true, true, true]); krok(g, 60, { ruchX: 1 }); spr('pęka po wyjściu', g.sol, null);
    const h = nowa(); h.sol = null; spr('kupna podszewka', [W.kupPodszewke(h), W.kupPodszewke(h), W.maPodszewke(h)], [true, false, true]);
    const cios = (g3) => { const z = g3.bohater.zycie; W.__test.zranBohatera(g3, 20, 0, false); return +(z - g3.bohater.zycie).toFixed(1); }; { const c1 = cios(h), c2 = cios(h); h.etap = 1; const c3 = cios(h); spr('pierwszy cios fali o połowę lżej', [c1 * 2 === c2, c3 === c1], [true, true]); }
    const g4 = W.nowaGra(); W.przeniesStan(g4, JSON.parse(JSON.stringify(W.stanDoPrzeniesienia(h)))); spr('zapis pamięta podszewkę', W.maPodszewke(g4), true); const st = W.stanDoPrzeniesienia(h); st.podszewka.r = 'inny'; const g5 = W.nowaGra(); W.przeniesStan(g5, st); spr('w następnym rozdziale nie ma', W.maPodszewke(g5), false);
  }
}
console.log(zle ? `BŁĘDY: ${zle}` : 'WSZYSTKO DOBRZE');
