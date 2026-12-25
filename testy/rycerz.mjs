// v727: pojedynek z Rycerzem graczem, który paruje (nie automatem z noc-logika, który tylko odskakuje). node testy/rycerz.mjs <zwykla|srednia|trudna> <walk> <szansa parowania> <siła ciosu gracza 1…2>
globalThis.MAPA_NOCY = 'polana';
const [trud = 'trudna', ILE = '10', P = '0.7', SILA = '1.3'] = process.argv.slice(2);
const { nowaGra, aktualizuj, nowyWrog, wybierzUlepszenie } = await import('../gra/walka.js'); const D = await import('../gra/dane.js'); D.ustawTrudnosc(trud);
const boss = D.ETAPY[D.ETAPY.length - 1], wyn = { wygrane: 0, czas: [], rany: [], ciosy: 0, trafienia: 0, zycie: 0, t1: 0, a1: 0, f1: 0 }, dt = 1 / 60;
for (let n = 0; n < +ILE; n++) {
  const gra = nowaGra(), b = gra.bohater; gra.etap = D.ETAPY.length - 1; gra.faza = 'walka'; gra.wrogowie.length = 0; gra.kolejka = []; b.x = 1600; b.y = 1260;
  const e = nowyWrog('rycerz', { x: 1720, y: 1260 }, boss.zlosc); e.stan = 'idzie'; e.widac = 1; gra.wrogowie.push(e); wyn.zycie = e.zycieMax;
  let t = 0, rany = 0, el = null, plan = null, stan0 = '';
  for (; t < 400 && e.zycie > 0 && e.stan !== 'martwy'; t += dt) {
    const dx = e.x - b.x, dy = e.y - b.y, d = Math.hypot(dx, dy), w = { ruchX: 0, ruchY: 0, kat: Math.atan2(dy, dx), atakStart: false, atakTrzyma: false, atakKat: null, blok: false, unik: false };
    if (e.stan === 'zamach' && stan0 !== 'zamach') { wyn.ciosy++; if (e.faza === 1) wyn.a1++; plan = Math.random() < +P ? 'paruj' : Math.random() < 0.5 ? 'blok' : 'nic'; } stan0 = e.stan;
    const a = e.at || e.typ, doRany = e.stan === 'zamach' ? a.zamach - e.t + a.skok * (a.ciosy ? a.ciosy[0] : a.trafW || 0.5) : e.stan === 'skok' ? Math.max(0, Math.min(...(a.ciosy || [a.trafW || 0.5]).map(c => a.skok * c - e.t).filter(q => q > -0.02), 9)) : 9;
    if (plan === 'paruj' && doRany < 0.13 || plan === 'blok' && doRany < 0.5) w.blok = true;
    else if (e.stan === 'garda' || e.stan === 'przemiana') { if (d < 150) { w.ruchX = -dx / d; w.ruchY = -dy / d; } }
    else if (d > gra.bron.zasieg * 0.8) { w.ruchX = dx / d; w.ruchY = dy / d; }
    else if (['ogluszony', 'odpoczynek', 'idzie', 'szerm'].includes(e.stan) && b.stan === 'wolny' && Math.random() < (e.stan === 'ogluszony' ? 0.5 : 0.12)) w.atakStart = true;
    if (gra.wybor) wybierzUlepszenie(gra, gra.wybor[0]);
    if (e.faza === 1) wyn.t1 += dt; const z0 = b.zycie, q0 = e.zycie; aktualizuj(gra, dt, w); if (e.zycie < q0) e.zycie -= (q0 - e.zycie) * (+SILA - 1); if (b.zycie < z0) { rany += z0 - b.zycie; if (e.faza === 1) wyn.f1 += z0 - b.zycie; wyn.trafienia++; } b.zycie = b.zycieMax; gra.zdarzenia.length = 0; gra.slady.length = 0; gra.faza = 'walka'; gra.wrogowie = gra.wrogowie.filter(x => x === e);
  }
  wyn.czas.push(t); wyn.rany.push(rany);
}
const sr = l => l.reduce((a, q) => a + q, 0) / l.length; console.log(`${trud} parowanie ${P} siła ${SILA}: życie ${wyn.zycie}, walka ${sr(wyn.czas).toFixed(0)} s (${Math.min(...wyn.czas).toFixed(0)}–${Math.max(...wyn.czas).toFixed(0)}), rany gracza ${sr(wyn.rany).toFixed(0)} (życie bohatera 100), ataków ${(wyn.ciosy / ILE).toFixed(0)}, trafień ${(wyn.trafienia / ILE).toFixed(1)}; 1. faza: ${(wyn.t1 / ILE).toFixed(0)} s, atak co ${(wyn.t1 / wyn.a1).toFixed(1)} s, rany ${(wyn.f1 / ILE).toFixed(0)}`);
