// v721: nastawienie na noc: siada przy ogniu, wybiera, sprawdza skutek i świt. node testy/nastawienie.mjs [mapa]   (bez rysowania)
globalThis.MAPA_NOCY = process.argv[2] || 'polana';
const { nowaGra, aktualizuj, nowyWrog, wybierzDecyzje, mozeNastawic, maxZycia, leczyMikstura, daneDecyzji } = await import('../gra/walka.js'), { OGNISKO } = await import('../gra/swiat.js'), { ETAPY } = await import('../gra/dane.js');
const pusto = { ruchX: 0, ruchY: 0, kat: null, atakStart: false, atakTrzyma: false, atakKat: null, blok: false, unik: false };
const siada = gra => { const b = gra.bohater; b.x = OGNISKO.x - 80; b.y = OGNISKO.y + 60; let nap = null; for (let i = 0; i < 60 * 9 && !gra.decyzja; i++) { aktualizuj(gra, 1 / 60, { ...pusto, akcja: i % 30 === 5 && !b.siedzi && !b.doLawki && !(b.wstajeZOgnia > 0) }); nap = nap || gra.akcja; } return nap; };
for (let n = 0; n < 4; n++) {
  const gra = nowaGra(), b = gra.bohater; gra.wrogowie.length = 0; const przed = { z: maxZycia(gra), m: leczyMikstura(gra) }, a = siada(gra), D = daneDecyzji(gra), jest = gra.decyzja; if (!jest) { console.log(globalThis.MAPA_NOCY, 'BRAK WYBORU', gra.faza, a, b.siedzi); continue; }
  wybierzDecyzje(gra, n); aktualizuj(gra, 1 / 60, pusto);
  // cięcia: średnia z 300 trafień
  let suma = 0; for (let i = 0; i < 300; i++) { const e = nowyWrog('bestia', { x: b.x + 68, y: b.y }); e.widac = 1; e.zycie = 900; e.stan = 'idzie'; gra.wrogowie = [e]; b.siedzi = false; b.lawka = null; b.wstajeZOgnia = 0; b.stan = 'wolny'; b.sila = 100; b.zycie = b.zycieMax; b.cios = null; gra.decyzja = null; const x = b.x, y = b.y; for (let k = 0; k < 40 && e.zycie === 900; k++) aktualizuj(gra, 1 / 60, { ...pusto, kat: 0, atakStart: k === 0 }); suma += 900 - e.zycie; b.x = x; b.y = y; }
  gra.wrogowie = []; b.siedzi = false; b.stan = 'wolny'; b.cios = null; const drugi = (siada(gra), gra.decyzja); gra.decyzja = null; gra.nastawWolne = !!gra.nastawienie; const poUpadku = mozeNastawic(gra);
  console.log(globalThis.MAPA_NOCY, D.opcje[n].napis.padEnd(16), '| życie', przed.z, '->', maxZycia(gra), b.zycieMax, '| mikstura', przed.m.toFixed(1), '->', leczyMikstura(gra).toFixed(1), '| śr. cięcie', (suma / 300).toFixed(2), '| drugi raz pyta:', !!drugi, '| po upadku może:', poUpadku);
}
