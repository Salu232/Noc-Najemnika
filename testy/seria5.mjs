// v739: ile ran na sekundę i na punkt kondycji daje ciągła seria. node testy/seria5.mjs <ilu wrogów> [katalog gry]
globalThis.MAPA_NOCY = 'polana'; const ILU = +(process.argv[2] || 1), K = process.argv[3] || '../gra';
const { nowaGra, aktualizuj, nowyWrog } = await import(K + '/walka.js');
let sum = 0, cz = 0, sila = 0, hist = {}, traf = {};
for (let p = 0; p < 12; p++) { const g = nowaGra(), b = g.bohater; g.faza = 'walka'; g.kolejka = []; g.wrogowie.length = 0; b.x = 1600; b.y = 1260; const x0 = b.x, y0 = b.y;
  const W = []; for (let i = 0; i < ILU; i++) { const a = i === 0 ? 0 : i === 1 ? 0 : i * TAU(ILU), e = nowyWrog('ghul', { x: x0 + Math.cos(a) * (i === 1 ? 105 : 62), y: y0 + Math.sin(a) * 62 }); e.widac = 1; e.zycie = e.zycieMax = 1e6; W.push([e, e.x, e.y]); g.wrogowie.push(e); }
  let ost = null; for (let t = 0; t < 30; t += 1 / 60) { b.x = x0; b.y = y0; b.zycie = b.zycieMax; b.vx = b.vy = b.odrzutX = b.odrzutY = 0; const s0 = b.sila = 100; for (const [e, x, y] of W) { e.x = x; e.y = y; e.stan = 'odpoczynek'; e.odpoczynek = 9; e.t = 0; e.vx = e.vy = e.kx = e.ky = 0; }
    const z0 = W.map(q => q[0].zycie); aktualizuj(g, 1 / 60, { ruchX: 0, ruchY: 0, kat: 0, atakStart: Math.floor(t * 60) % 6 === 0, atakTrzyma: false, atakKat: null, blok: false, unik: false });
    sila += Math.max(0, s0 - b.sila); const c = b.cios; if (c && c !== ost) { ost = c; hist[c.etap] = (hist[c.etap] || 0) + 1; } W.forEach((q, i) => { const r = z0[i] - q[0].zycie; if (r > 0 && c) { sum += r; traf[c.etap] = (traf[c.etap] || 0) + r; } }); } cz += 30; }
function TAU(n) { return Math.PI * 2 / n; }
console.log(`${ILU} wrogów: rany/s ${(sum / cz).toFixed(2)}, rany na 100 kondycji ${(sum / sila * 100).toFixed(1)}, ciosy ${JSON.stringify(hist)}, rany na cios`, Object.fromEntries(Object.keys(hist).map(k => [k, +((traf[k] || 0) / hist[k]).toFixed(2)])));
