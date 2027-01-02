// v820: powrót do bossa. Zwykła i Średnia: zawsze. Trudna: raz na noc, druga przegrana cofa całą noc.   node testy/powrot-bossa.mjs [mapa]
globalThis.MAPA_NOCY = process.argv[2] || 'polana';
const { nowaGra, aktualizuj, powrotDoBossa } = await import('../gra/walka.js'), D = await import('../gra/dane.js');
const w = { ruchX: 0, ruchY: 0, kat: null, atakStart: false, atakTrzyma: false, atakKat: null, blok: false, unik: false };
const ustaw = Object.values(D).find(f => typeof f === 'function' && /trudnoscTeraz = /.test(f.toString()));
for (const T of ['zwykla', 'srednia', 'trudna']) {
  ustaw(T); const g = nowaGra(), krok = n => { for (let i = 0; i < n; i++) { g.decyzja = null; g.odkryj = null; aktualizuj(g, 1 / 30, w); } }, wyn = [];
  Object.assign(g, { faza: 'przerwa', etap: 0, fazaCzas: 0, kwestie: [], ostrzezono: false }); krok(3);
  const doFali = e => { g.etap = e; g.faza = 'przerwa'; g.fazaCzas = 0; g.kwestie = []; g.wrogowie = []; g.kolejka = []; g.portale = []; let i = 0; while (g.faza !== 'walka' && i++ < 900) krok(1); };
  doFali(D.ETAPY.length - 1);
  for (let k = 0; k < 4; k++) { g.bohater.zycie = 0; g.bohater.stan = 'upadl'; g.faza = 'upadek'; g.fazaCzas = 0.05; const p = powrotDoBossa(g); krok(4); wyn.push(`${p ? 'boss' : 'noc'}→fala ${g.etap + 1}/${D.ETAPY.length}`); if (g.etap === 0) { doFali(0); doFali(D.ETAPY.length - 1); } else doFali(g.etap); }
  console.log(T.padEnd(8), wyn.join('  '));
}
