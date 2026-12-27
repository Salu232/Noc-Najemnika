// Czy da się wejść do wnętrz budynków na Kurhanie: rysuje znakami, gdzie bohater może stać (#: stoi i dojdzie od podanego punktu na zewnątrz). node testy/wnetrza-mapa.mjs [katalog gra]
globalThis.MAPA_NOCY = 'kurhan'; const S = await import((process.argv[2] || '../gra') + '/swiat.js'); const K = 8;
for (const [n, x0, y0, x1, y1, sx, sy, cx, cy] of [['wieża', 5990, 1260, 6400, 1520, 6330, 1480, 6165, 1370], ['chata grabarza', 9440, 6820, 9800, 7020, 9520, 6980, 9620, 6930], ['spalony dom', 3330, 3770, 3740, 4000, 3670, 3960, 3524, 3892]]) {
  const N = Math.ceil((x1 - x0) / K), M = Math.ceil((y1 - y0) / K), D = new Uint8Array(N * M), wolne = i => { const x = x0 + (i % N) * K, y = y0 + ((i / N) | 0) * K, q = { x, y }; S.zderzenia(q, 14, false, S.PROG_BOHATERA); return Math.hypot(q.x - x, q.y - y) < 1.5; };
  const nr = (x, y) => Math.round((y - y0) / K) * N + Math.round((x - x0) / K); const st = [nr(sx, sy)]; D[st[0]] = 1; while (st.length) { const a = st.pop(); for (const d of [-1, 1, -N, N]) { const b = a + d; if (b < 0 || b >= N * M || D[b] || Math.abs(b % N - a % N) > 1) continue; if (wolne(b)) { D[b] = 1; st.push(b); } else D[b] = 2; } }
  console.log(`${n}: środek ${D[nr(cx, cy)] === 1 ? 'dostępny' : 'NIEDOSTĘPNY'}`); if (process.env.RYS && (process.env.RYS === '1' || n.includes(process.env.RYS))) for (let j = 0; j < M; j++) console.log([...D.slice(j * N, j * N + N)].map((v, i) => j * N + i === nr(cx, cy) ? 'S' : v === 1 ? '#' : v === 2 ? '.' : ' ').join(''));
}
process.exit(0);
