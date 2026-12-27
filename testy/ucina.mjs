// v786 (Sal: „tu dalej ucina bohatera”): paski wzorców, które kończą się NAD stopami bohatera, a mają głębię większą od niego, więc rysują się na nim. node testy/ucina.mjs <mapa> [noc]
const [,, mapa = 'polana', noc] = process.argv; globalThis.MAPA_NOCY = mapa; if (noc) globalThis.NOC_TESTU = +noc;
const S = await import('../gra/swiat.js'); let ile = 0;
const wolne = (x, y) => { const p = { x, y, promien: 0 }; S.zderzenia(p, 16, false, S.PROG_BOHATERA); return Math.hypot(p.x - x, p.y - y) < 1.5; };
for (const w of S.WZORCE) { const zle = [];
  for (const q of w.paski) { const [ax, ay, aw, ah, x, y, z, nr] = q; if (nr !== undefined && nr !== null) continue; const dol = y + ah * w.ky, x1 = x + aw * w.kx; if (z < dol + 5) continue;
    let n = 0; for (let px = x - 12; px <= x1 + 12; px += 6) for (let py = dol + 3; py < z - 1; py += 3) if (wolne(px, py)) n++;
    if (n) zle.push([Math.round(x), Math.round(x1), 'dół', Math.round(dol), 'z', Math.round(z), 'miejsc', n].join(' ')); }
  if (zle.length) { ile += zle.length; console.log(w.id, zle.length); for (const s of zle.slice(0, 12)) console.log('   ', s); } }
console.log(mapa, 'pasków, które ucinają:', ile);
