// v820: ile cięć na sekundę wychodzi z klikania ręką (przycisk trzymany ok. 90 ms, różny odstęp). node testy/tempo-ciec.mjs [katalog gry]
globalThis.MAPA_NOCY = 'polana'; const K = process.argv[2] || '../gra';
const { nowaGra, aktualizuj, nowyWrog } = await import(K + '/walka.js');
for (const cel of [0, 1]) for (const odst of [0.15, 0.18, 0.21, 0.25, 0.3, 0.36]) { const g = nowaGra(), b = g.bohater; g.faza = 'walka'; g.kolejka = []; g.wrogowie.length = 0; b.x = 1600; b.y = 1260; const x0 = b.x, y0 = b.y;
  const e = cel ? nowyWrog('ghul', { x: x0 + 62, y: y0 }) : null; if (e) { e.widac = 1; g.wrogowie.push(e); }
  let ost = null, n = 0, prz = [], pop = 0, tp = 9, bylo = false; const D = 1 / 120;
  for (let t = 0; t < 20; t += D) { b.x = x0; b.y = y0; b.zycie = b.zycieMax; b.sila = 100; b.vx = b.vy = b.odrzutX = b.odrzutY = 0; if (e) { e.zycie = e.zycieMax = 1e6; e.x = x0 + 62; e.y = y0; e.stan = 'odpoczynek'; e.odpoczynek = 9; e.t = 0; e.vx = e.vy = 0; }
    tp += D; let st = false; if (tp >= odst) { tp = 0; st = true; } const trzyma = tp < 0.09;
    aktualizuj(g, D, { ruchX: 0, ruchY: 0, kat: 0, atakStart: st, atakTrzyma: trzyma, atakKat: null, blok: false, unik: false });
    const c = b.cios; if (c && c !== ost && c.faza !== 'powrot') { if (n && c.t < 0.05) prz.push(t - pop); pop = t; n++; } ost = c; }
  prz.sort((a, b) => a - b); console.log(`${cel ? 'trafia' : 'pudło '} klik co ${odst * 1000 | 0} ms: cios co ${(20 / n * 1000).toFixed(0)} ms, najdłuższa przerwa ${(prz.at(-1) * 1000).toFixed(0)} ms`); }
