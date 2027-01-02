// v804: ile trwa zwarcie ostrzy z Rycerzem (gracz klika po błysku, nie klika wcale, klika co chwilę). node testy/zwarcie.mjs
globalThis.MAPA_NOCY = 'polana';
const { nowaGra, nowyWrog } = await import('../gra/walka.js'), { zwieraja, krokZwarcia } = await import('../gra/pojedynek.js'), D = await import('../gra/dane.js');
const boss = D.ETAPY[D.ETAPY.length - 1], dt = 1 / 60;
for (const [n, klik] of [['trafia w błysk (reakcja 0,22 s)', z => z.bylo && (z.r = (z.r || 0) + dt) > 0.22], ['nie klika', () => false], ['klika 5 razy na sekundę', (z, t) => Math.floor(t * 5) !== Math.floor((t - dt) * 5)]]) {
  const T = []; let wyg = 0; for (let i = 0; i < 400; i++) {
    const gra = nowaGra(), b = gra.bohater, e = nowyWrog('rycerz', { x: b.x + 90, y: b.y }, boss.zlosc); e.stan = 'skok'; e.at = {}; b.stan = 'cios'; b.kat = 0; b.cios = { faza: 'ciecie', kat: 0 }; gra.zdarzenia.length = 0;
    if (!zwieraja(gra, e)) throw new Error('nie zwarł'); const z = b.zwarcie; let t = 0; const f = Math.random() * 0.2; while (b.stan === 'zwarcie' && t < 5) { t += dt; krokZwarcia(gra, b, { atakStart: klik(z, t + f), atakTrzyma: false }, dt); }
    T.push(t); wyg += gra.zdarzenia.some(q => q.typ === 'zwarcie_koniec' && q.wygral) ? 1 : 0; }
  T.sort((a, b) => a - b); console.log(n, '| trwa', T[0].toFixed(2), '…', T.at(-1).toFixed(2), 'średnio', (T.reduce((a, b) => a + b) / T.length).toFixed(2), '| wygrane', Math.round(wyg / 4) + '%');
}
