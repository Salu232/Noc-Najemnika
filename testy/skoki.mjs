// v786 (Sal: „idę do mnie momentalnie przyspiesza do drzwi”): bohater chodzi wokół chaty w 16 kierunkach, wypisuje miejsca, w których krok jest dużo dłuższy niż zwykły. node testy/skoki.mjs [mapa] [x0 y0 x1 y1] [otwarte 0/1]
const [,, mapa = 'polana', ...r] = process.argv; globalThis.MAPA_NOCY = mapa;
const { nowaGra, aktualizuj } = await import('../gra/walka.js'), S = await import('../gra/swiat.js'), C = S.CHATA;
const [x0, y0, x1, y1] = r.length >= 4 ? r.slice(0, 4).map(Number) : [C.prog.x - 170, C.prog.y - 60, C.prog.x + 170, C.prog.y + 150], otw = r[4] === '1';
const g = nowaGra(), b = g.bohater, w = { ruchX: 0, ruchY: 0, kat: null, atakStart: false, atakTrzyma: false, atakKat: null, blok: false, unik: false }, dt = 1 / (+process.env.HZ || 60); const zle = new Map(); let n = 0, maxZ = 0;
g.faza = 'wstep'; g.drzwi.otwarte = otw; for (let i = 0; i < 60; i++) aktualizuj(g, dt, w);
for (let x = x0; x <= x1; x += 24) for (let y = y0; y <= y1; y += 24) for (let k = 0; k < 16; k++) {
  const a = k * Math.PI / 8; b.x = x; b.y = y; b.vx = b.vy = 0; b.slizg = 0; S.zderzenia(b, b.promien, false, 1); if (Math.hypot(b.x - x, b.y - y) > 3) continue;
  w.ruchX = Math.cos(a); w.ruchY = Math.sin(a);
  for (let i = 0; i < 0.75 / dt; i++) { const px = b.x, py = b.y; g.mysl.czas = 0; g.decyzja = null; w.akcja = false; aktualizuj(g, dt, w); const d = Math.hypot(b.x - px, b.y - py) / dt; n++; if (d > (+process.env.OD || 330)) { const kl = [Math.round(px / 12) * 12, Math.round(py / 12) * 12, k].join(' '); if (!zle.has(kl) || zle.get(kl) < d) zle.set(kl, d); } else maxZ = Math.max(maxZ, d); }
}
console.log(mapa, otw ? 'otwarte' : 'zamknięte', 'kroków', n, 'zwykły najszybszy', maxZ.toFixed(0), 'skoków', zle.size, 'prog', C.prog, 'drzwi', C.drzwi);
for (const [k, d] of [...zle].sort((a, b) => b[1] - a[1]).slice(0, 25)) console.log(k, d.toFixed(0));
