// v749: noc na Kurhanie czeka, aż bohater wróci w pobliże obozu (najwyżej minutę). node testy/powrot-noc.mjs
globalThis.MAPA_NOCY = 'kurhan';
const { nowaGra, aktualizuj } = await import('../gra/walka.js'), S = await import('../gra/swiat.js');
const proba = (dx, dy, wroc) => { const g = nowaGra(), b = g.bohater, w = { ruchX: 0, ruchY: 0, kat: null, atakStart: false, atakTrzyma: false, atakKat: null, blok: false, unik: false }; for (const m of S.MIEJSCA) if (!g.odkryte.includes(m.id)) g.odkryte.push(m.id);
  let t = 0; g.faza = 'wstep'; while (g.faza === 'wstep' && t < 120) { const daleko = !(wroc && t > wroc); b.x = S.OGNISKO.x + (daleko ? dx : 150); b.y = S.OGNISKO.y + (daleko ? dy : 60); g.mysl.czas = 0; g.decyzja = null; aktualizuj(g, 1 / 30, w); t += 1 / 30; } return t.toFixed(1) + ' s, ' + g.faza; };
console.log('przy obozie:', proba(200, 60)); console.log('daleko bez powrotu:', proba(1500, -1300)); console.log('daleko, powrót po 20 s:', proba(1500, -1300, 20));
