// v711: mapka kolizji bohatera: node testy/mapka.mjs <mapa> x,y [zasięg] [krok] → '.' wolne, '#' wypycha, 'o' środek
const [,, mapa, q, z = '90', k = '6'] = process.argv; globalThis.MAPA_NOCY = mapa; const S = await import('../gra/swiat.js'); const [x, y] = q.split(',').map(Number), Z = +z, K = +k;
for (let j = -Z; j <= Z; j += K) { let l = String(y + j).padStart(5) + ' '; for (let i = -Z; i <= Z; i += K) { const p = { x: x + i, y: y + j }; S.zderzenia(p, 14, false, S.PROG_BOHATERA); l += Math.abs(i) < K / 2 && Math.abs(j) < K / 2 ? 'o' : Math.hypot(p.x - x - i, p.y - y - j) > 0.5 ? '#' : '.'; } console.log(l); }
const r = 45; for (const [n, l] of Object.entries(S)) if (Array.isArray(l) && l[0] && l[0].promien) for (const d of l) if (Math.hypot(d.x - x, d.y - y) < d.promien + r) console.log(n, d.rys || d.typ || '', d.x | 0, d.y | 0, 'r', d.promien);
process.exit(0);
