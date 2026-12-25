// v716: odkrycia przed nocą zdradzają stronę fali. node testy/przewaga.mjs <mapa> [noc]   (bez rysowania)
globalThis.MAPA_NOCY = process.argv[2] || 'polana';
const { nowaGra, aktualizuj, znaneFale } = await import('../gra/walka.js'), S = await import('../gra/swiat.js'), D = await import('../gra/dane.js');
if (process.argv[3]) S.ustawNocKurhanu(+process.argv[3]);
const w0 = { ruchX: 0, ruchY: 0, kat: null, atakStart: false, atakTrzyma: false, atakKat: null, blok: false, unik: false };
let dobrze = 0, zle = 0; const op = [];
for (let etap = 0; etap < D.ETAPY.length - 1; etap++) for (let i = 0; i < 6; i++) for (const zna of [true, false]) {
  const gra = nowaGra(), b = gra.bohater; b.x = S.OGNISKO.x + 90; b.y = S.OGNISKO.y + 70; b.zycie = b.zycieMax = 1e6;
  if (zna) gra.przyjrzane = Array.from({ length: etap + 1 }, (_, k) => 'x' + k);
  gra.faza = 'przerwa'; gra.etap = etap; gra.fazaCzas = D.NOC.ostrzezenie + 0.2; gra.przerwaT = 0; gra.kwestie = []; gra.ostrzezono = false;
  let znak = null, wyszedl = null;
  for (let k = 0; k < 60 * 25 && !wyszedl; k++) { aktualizuj(gra, 1 / 60, { ...w0 }); gra.wybor = gra.decyzja = gra.rozmowa = gra.sen = null; gra.czytana = null; b.x = S.OGNISKO.x + 90; b.y = S.OGNISKO.y + 70; gra.zdarzenia.length = 0; const d = (gra.dzwonki || []).find(q => q.wypatrzone); if (d) znak = znak || { x: d.x, y: d.y }; if (gra.faza === 'walka' && gra.wrogowie.length) wyszedl = gra.wrogowie[0]; }
  if (!zna) { if (znak) op.push('znak bez odkryć'); continue; }
  if (!znak || !wyszedl) { op.push(`fala ${etap + 1}: ${znak ? 'nikt nie wyszedł' : 'brak znaku'}`); zle++; continue; }
  const a = Math.atan2(znak.y - b.y, znak.x - b.x), c = Math.atan2(wyszedl.y - b.y, wyszedl.x - b.x), r = Math.abs(Math.atan2(Math.sin(a - c), Math.cos(a - c)));
  if (r < 0.6) dobrze++; else { zle++; op.push(`fala ${etap + 1}: różnica ${(r * 57.3) | 0}° (${wyszedl.typ.nazwa})`); }
}
console.log(process.argv[2], process.argv[3] || '', `znak zgodny z falą: ${dobrze}, źle: ${zle}`, [...new Set(op)].slice(0, 8).join('; '));
