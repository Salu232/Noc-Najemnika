// v711: czy bohater idący prosto w róg przeszkody sam się z niej zsuwa. node testy/rog.mjs <mapa> x,y,ruchX,ruchY …  → ile przeszedł w 1,5 s
const [,, mapa, ...pk] = process.argv; globalThis.MAPA_NOCY = mapa;
const { nowaGra, aktualizuj } = await import('../gra/walka.js'); const gra = nowaGra(), b = gra.bohater; if (gra.wedr) gra.wedr.nieMa = true;
for (const q of pk) { const [x, y, rx, ry] = q.split(',').map(Number), d = Math.hypot(rx, ry); gra.faza = 'wstep'; b.x = x; b.y = y; b.zycie = 100; const tor = [];
  for (let i = 0; i < 90; i++) { aktualizuj(gra, 1 / 60, { ruchX: rx / d, ruchY: ry / d, kat: null, atakStart: false, atakTrzyma: false, atakKat: null, blok: false, unik: false }); gra.zdarzenia.length = 0; if (i % 18 === 17) tor.push(`${b.x | 0},${b.y | 0}`); }
  console.log(q, 'przeszedł', Math.hypot(b.x - x, b.y - y) | 0, tor.join(' ')); }
process.exit(0);
