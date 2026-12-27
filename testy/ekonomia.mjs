// v789: sklep i mikstury po propozycji ekonomii (Sal, 27 XII). node testy/ekonomia.mjs <mapa>
globalThis.MAPA_NOCY = process.argv[2] || 'polana';
const W = await import('../gra/walka.js'), D = await import('../gra/dane.js');
let zle = 0; const spr = (n, w, m) => { const ok = JSON.stringify(w) === JSON.stringify(m); if (!ok) zle++; console.log(ok ? 'ok ' : 'ZLE', n, JSON.stringify(w), ok ? '' : 'ma być ' + JSON.stringify(m)); };
const gra = W.nowaGra(); gra.faza = 'przerwa'; gra.fazaCzas = 99; gra.grosze = 999;
spr('start mikstur', gra.bohater.mikstury, 2);
spr('limit bez pasa', W.maxMikstur(gra), 5); gra.sprzet.pas = 1; spr('limit pas 1', W.maxMikstur(gra), 6); gra.sprzet.pas = 3; spr('limit pas 3', W.maxMikstur(gra), 7); gra.sprzet.pas = 0;
const R = Object.keys(D.HANDLARZ.rzuty); spr('rzuty w sklepie', R, { polana: ['noze'], bagno: ["bomba", "noze", "trucizna"], kurhan: ['bomba', 'noze', 'napar', 'trucizna'] }[globalThis.MAPA_NOCY]);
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
console.log(zle ? `BŁĘDY: ${zle}` : 'WSZYSTKO DOBRZE');
