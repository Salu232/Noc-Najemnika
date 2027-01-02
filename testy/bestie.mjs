// v719: bestiariusz: spotkanie, liczenie, premia do cięć, przenoszenie w zapisie. node testy/bestie.mjs   (bez rysowania)
globalThis.MAPA_NOCY = 'bagno';
const { nowaGra, aktualizuj, nowyWrog, bestiaPoznana, stanDoPrzeniesienia, przeniesStan } = await import('../gra/walka.js'), { BESTIARIUSZ } = await import('../gra/dane.js');
const pusto = { ruchX: 0, ruchY: 0, kat: null, atakStart: false, atakTrzyma: false, atakKat: null, blok: false, unik: false };
function cios(typ, bestie, zycie = 900) {
  const gra = nowaGra(), b = gra.bohater; b.x = 1600; b.y = 1260; b.zycie = b.zycieMax = 1e4; gra.wrogowie.length = 0; gra.kolejka = []; Object.assign(gra.bestie, bestie);
  const e = nowyWrog(typ, { x: 1668, y: 1260 }); e.stan = 'idzie'; e.widac = 1; e.zycie = zycie; e.kat = 0; gra.wrogowie.push(e); const zd = [];
  for (let i = 0; i < 60 && e.zycie === zycie; i++) { aktualizuj(gra, 1 / 60, { ...pusto, kat: 0, atakStart: i === 0 }); zd.push(...gra.zdarzenia.map(z => z.typ)); }
  return { gra, bylo: zycie - e.zycie, zd };
}
for (const t in BESTIARIUSZ) {
  const n = BESTIARIUSZ[t].ile, a = cios(t, {}), b = cios(t, { [t]: n }), k = cios(t, { [t]: n - 1 }, 1);
  console.log(t.padEnd(9), 'spotkany:', a.gra.bestie[t], '| cięcie', a.bylo.toFixed(1), '->', b.bylo.toFixed(1), `(x${(b.bylo / a.bylo).toFixed(3)})`, '| po zabiciu', k.gra.bestie[t], bestiaPoznana(k.gra, t), 'zdarzenie:', k.zd.includes('bestia_poznana'));
}
const z = cios('ghul', { ghul: 14 }, 1).gra, n = nowaGra(); przeniesStan(n, JSON.parse(JSON.stringify(stanDoPrzeniesienia(z)))); { let a = 0, b = 0; for (let i = 0; i < 400; i++) { a += cios('ghul', {}).bylo; b += cios('ghul', { ghul: 15 }).bylo; } console.log('średnia z 400 cięć w Ghula:', (a / 400).toFixed(3), '->', (b / 400).toFixed(3), `x${(b / a).toFixed(3)}`); }
console.log('przeniesione:', JSON.stringify(n.bestie));
