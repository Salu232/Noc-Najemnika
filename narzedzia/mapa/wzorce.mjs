// node narzedzia/mapa/wzorce.mjs <rozdział> > wzorce.json  (położenie obrazów wzorców na mapie, dla tusz.py)
globalThis.MAPA_NOCY = process.argv[2]; const s = await import('../../gra/swiat.js');
console.log(JSON.stringify({ szer: s.SZER, wys: s.WYS, w: s.WZORCE.map(w => ({ id: w.id, x: w.x, y: w.y, kx: w.kx, ky: w.ky })) })); process.exit(0);
