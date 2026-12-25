// v714: riposta po parowaniu i dobicie zachwianego. node testy/riposta.mjs   (bez rysowania)
globalThis.MAPA_NOCY = 'bagno';
const { nowaGra, aktualizuj, nowyWrog } = await import('../gra/walka.js');
const pusto = { ruchX: 0, ruchY: 0, kat: null, atakStart: false, atakTrzyma: false, atakKat: null, blok: false, unik: false };
function scena(nazwa, co, zycie, dodatek) {
  const gra = nowaGra(), b = gra.bohater; b.x = 1600; b.y = 1260; b.zycie = b.zycieMax = 1e4; gra.wrogowie.length = 0; gra.kolejka = [];
  const e = nowyWrog(nazwa, { x: 1668, y: 1260 }); e.stan = 'idzie'; e.widac = 1; e.zycie = zycie; e.zycieMax = Math.max(zycie, e.zycieMax); gra.wrogowie.push(e); if (dodatek) dodatek(gra, e);
  const log = [], ruch = w => { aktualizuj(gra, 1 / 60, { ...pusto, kat: Math.atan2(e.y - b.y, e.x - b.x), ...w }); for (const z of gra.zdarzenia) if (['parowanie', 'riposta', 'dobicie', 'pancerz_pek'].includes(z.typ)) log.push(z.typ + '@' + (gra.czas - t0).toFixed(2)); gra.zdarzenia.length = 0; };
  let t0 = gra.czas, trafil = null; const z0 = () => e.zycie;
  if (co !== 'bez') { let i = 0; for (; i < 600 && !log.some(l => l.startsWith('parowanie')); i++) { const at = e.stan === 'zamach' && e.t > (e.at ? e.at.zamach : e.typ.zamach) - 0.02 || e.stan === 'skok'; ruch({ blok: at }); } t0 = gra.czas; }
  const s0 = b.sila, zc = z0();
  if (co === 'dobij') { for (let i = 0; i < 90 && e.zycie > 0; i++) ruch({ atakStart: i === 0, atakTrzyma: i < 46 }); }
  else for (let i = 0; i < 60 && z0() === zc; i++) { ruch({ atakStart: i === 0 }); if (z0() !== zc) trafil = gra.czas - t0; }
  console.log(`${nazwa} ${co}: ${log.join(' ')} | życie ${Math.round(zc)} -> ${Math.round(z0())}${trafil ? `, pierwsze trafienie po ${trafil.toFixed(2)} s` : ''}, kondycja ${s0.toFixed(0)} -> ${b.sila.toFixed(0)}`);
}
scena('ghul', 'bez', 900); scena('ghul', 'riposta', 900); scena('ghul', 'dobij', 900); scena('kolos', 'dobij', 900, (g, e) => { e.zycieMax = 1000; }); scena('kolos', 'dobij', 400, (g, e) => { e.zycieMax = 1000; });
