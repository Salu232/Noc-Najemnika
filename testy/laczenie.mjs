// v715: umiejętności łączą się z narzędziami. node testy/laczenie.mjs [mapa]   (bez rysowania; trucizna i bomby są od Kurhanu)
globalThis.MAPA_NOCY = process.argv[2] || 'bagno';
const { nowaGra, aktualizuj, nowyWrog } = await import('../gra/walka.js'), S = await import('../gra/swiat.js');
const pusto = { ruchX: 0, ruchY: 0, kat: 0, atakStart: false, atakTrzyma: false, atakKat: null, blok: false, unik: false };
function scena(tytul, id, { x = 1600, y = 1260, wrog = [[90, 0]], przed, wt }) {
  const gra = nowaGra(), b = gra.bohater; b.x = x; b.y = y; b.zycie = b.zycieMax = 1e5; b.klatwa = 1; gra.wrogowie.length = 0; gra.kolejka = [];
  const L = wrog.map(([dx, dy]) => { const e = nowyWrog('umarlak', { x: x + dx, y: y + dy }); e.stan = 'idzie'; e.widac = 1; e.zycie = e.zycieMax = 1000; gra.wrogowie.push(e); return e; });
  if (przed) przed(gra, L); const co = {};
  gra.ksiega.znane = gra.ksiega.znane || []; gra.ksiega.miejsca[0] = id; 
  for (let i = 0; i < 360; i++) { aktualizuj(gra, 1 / 60, { ...pusto, um: i === 5 ? 0 : null }); if (wt) wt(gra, L, i); for (const z of gra.zdarzenia) if (['laczenie', 'lancuch', 'umiejetnosc', 'wir_wybuch'].includes(z.typ)) co[z.typ + (z.co || z.id || '') + (z.pkt ? z.pkt.length - 1 : '')] = 1 + (co[z.typ + (z.co || z.id || '')] || 0); gra.zdarzenia.length = 0; }
  console.log(`${tytul}: życia ubyło ${L.map(e => Math.round(1000 - e.zycie)).join(', ')} | ${Object.keys(co).join(' ')}`);
}
const sidla = (g, L) => { const e = L[0]; e.sidlaDo = g.czas + 2; e.stan = 'ogluszony'; e.t = 0; e.ogluszCzas = 2; e.krwawiOlej = { t: 3, zbior: 0, rani: 1 }; };
scena('Rozpłatanie bez sideł', 'rozplatanie', { wrog: [[60, 0]] }); scena('Rozpłatanie w sidłach', 'rozplatanie', { wrog: [[60, 0]], przed: sidla });
if (process.argv[2] === 'kurhan') { scena('Grad bez trucizny', 'grad', {}); scena('Grad z trucizną', 'grad', { przed: g => { g.bohater.trucizna = 5; } }); }
let woda = null; for (let x = 300; x < 3000 && !woda; x += 40) for (let y = 300; y < 2200; y += 40) if (S.wPlytkiej({ x, y })) { woda = { x, y }; break; }
const szereg = [[200, 0], [500, 0], [800, 0], [1100, 0], [1400, 0], [1700, 0]].map(([a, c]) => [a, c]);
scena('Łańcuch na lądzie', 'lancuch', { wrog: szereg.map(([a, c]) => [a * 0.8, c]) });
if (woda) { const g = [[250, 0], [150, 60], [200, -60], [100, 80], [260, 90], [120, -90], [60, 40]]; scena('Łańcuch na lądzie, tłum', 'lancuch', { wrog: g }); scena('Łańcuch z wody ' + JSON.stringify(woda), 'lancuch', { ...woda, wrog: g }); }
const bomba = (g, L, i) => { if (i === 20) g.lecace.push({ id: 'bomba', x0: L[0].x, y0: L[0].y, x1: L[0].x, y1: L[0].y, x: L[0].x, y: L[0].y, z: 8, t: 0, kat: 0 }); };
scena('Bomba bez rąk', 'garda', { wt: bomba }); scena('Bomba w trzymanego', 'reka', { wt: bomba });
