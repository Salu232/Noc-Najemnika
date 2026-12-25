// v745: naładowany cios w dwóch cięciach: rany na sekundę i na cały atak. node testy/mocny2.mjs <ilu wrogów> [katalog gry] [typ wroga]
globalThis.MAPA_NOCY = 'polana'; const ILU = +(process.argv[2] || 1), K = process.argv[3] || '../gra', TYP = process.argv[4] || 'ghul';
const { nowaGra, aktualizuj, nowyWrog } = await import(K + '/walka.js'); const BRONIE = (await import(K + '/dane.js')).BRONIE;
let sum = 0, cz = 0, ataki = 0, sila = 0, dl = 0, slad = [];
for (let p = 0; p < 10; p++) { const g = nowaGra(), b = g.bohater; g.faza = 'walka'; g.kolejka = []; g.wrogowie.length = 0; b.x = 1600; b.y = 1260; const x0 = b.x, y0 = b.y;
  const W = []; for (let i = 0; i < ILU; i++) { const a = i === 0 ? 0 : (i % 2 ? 1 : -1) * 0.45 * Math.ceil(i / 2), e = nowyWrog(TYP, { x: x0 + Math.cos(a) * 66, y: y0 + Math.sin(a) * 66 }); e.widac = 1; e.zycie = e.zycieMax = 1e6; W.push([e, e.x, e.y]); g.wrogowie.push(e); }
  let start = 0, trzyma = false, faza = 0, bylo = false; for (let t = 0; t < 30; t += 1 / 60) { b.x = x0; b.y = y0; b.zycie = b.zycieMax; b.vx = b.vy = b.odrzutX = b.odrzutY = 0; const s0 = b.sila = 100;
    for (const [e, x, y] of W) { e.x = x; e.y = y; e.stan = 'odpoczynek'; e.odpoczynek = 9; e.t = 0; e.vx = e.vy = e.kx = e.ky = 0; }
    let klik = false; if (b.stan === 'wolny' && !trzyma) { klik = true; trzyma = true; start = t; ataki++; } if (trzyma && b.cios && b.cios.pelny) trzyma = false;
    const z0 = W.map(q => q[0].zycie); aktualizuj(g, 1 / 60, { ruchX: 0, ruchY: 0, kat: 0, atakStart: klik, atakTrzyma: trzyma, atakKat: null, blok: false, unik: false });
    sila += Math.max(0, s0 - b.sila); W.forEach((q, i) => { const r = z0[i] - q[0].zycie; if (r > 0) { sum += r; if (p === 0 && ataki === 1) slad.push(`${(t - start).toFixed(2)}s #${i} ${r}`); } }); } cz += 30; }
console.log(`${ILU}×${TYP}: rany/s ${(sum / cz).toFixed(2)}, na atak ${(sum / ataki).toFixed(2)}, atak co ${(cz / ataki).toFixed(2)} s, na 100 kondycji ${(sum / sila * 100).toFixed(1)} | ${slad.slice(0, 10).join(', ')}`);
