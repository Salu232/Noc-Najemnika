// Próbne siły nocy Kurhanu (użyte przy v579; mnoży liczby, które są w grze). MN = JSON: { n: [[życie, ciosy] ×4], w: [życie, ciosy] }: mnożniki do liczb Zwykłej; działa na trudność z TRUDNOSC
export default (D, { mapa, noc, s }) => { if (mapa !== 'kurhan') return; const M = JSON.parse(process.env.MN), tr = process.env.TRUDNOSC === 'trudna';
  for (const e of s.ROZDZIAL.noceFal[noc - 1]) { const w = e.grupy.some(g => g.typ === 'wedrowiec'), [zy, ob, sz = 1, od = 1] = w ? M.w : M.n[noc - 1], z = e.zlosc, n = { szybkosc: z.szybkosc * sz, odpoczynek: z.odpoczynek * od, zycie: (z.zycie || 1) * zy, obrazenia: (z.obrazenia || 1) * ob };
    if (tr) e.trudna = n; else { e.zlosc = { ...z, ...n }; } } };
