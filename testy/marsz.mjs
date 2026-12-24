// v700: Wędrowiec w drodze między obozami. node testy/marsz.mjs   (bohater idzie drogą potworów od obozu do obozu, bez rysowania)
globalThis.MAPA_NOCY = 'kurhan';
const { nowaGra, aktualizuj } = await import('../gra/walka.js'), S = await import('../gra/swiat.js');
for (const noc of [1, 2, 3]) {
  S.ustawNocKurhanu(noc); const gra = nowaGra(), b = gra.bohater, c = S.OBOZY[noc], dt = 1 / 60; gra.faza = 'wedrowka'; gra.wedrowkaT = 0; gra.celObozu = c; gra.mroczek = 0.12; gra.wedr.nieMa = true;
  b.x = S.OGNISKO.x + 60; b.y = S.OGNISKO.y + 90; let st = null, razem = 0, skoki = 0, px = 0, py = 0, maxD = 0, t = 0, zle = 0, kw = [];
  for (; t < 90 && gra.faza === 'wedrowka'; t += dt) {
    const q = S.drogaPotwora(b, c) || c, d = Math.hypot(q.x - b.x, q.y - b.y) || 1, stoi = t > 14 && t < 17;
    aktualizuj(gra, dt, { ruchX: stoi ? 0 : (q.x - b.x) / d, ruchY: stoi ? 0 : (q.y - b.y) / d, kat: null, atakStart: false, atakTrzyma: false, atakKat: null, blok: false, unik: false });
    const w = gra.wedr, k = w.nieMa ? '-' : w.marsz || 'obóz'; if (k !== st) { kw.push(`${t.toFixed(1)}s ${k} (od obozu ${Math.hypot(b.x - S.OGNISKO.x, b.y - S.OGNISKO.y) | 0}, do celu ${Math.hypot(b.x - c.x, b.y - c.y) | 0})`); st = k; px = w.x; py = w.y; }
    if (!w.nieMa) { if (Math.hypot(w.x - px, w.y - py) > 25) { skoki++; kw.push(`   ${t.toFixed(1)}s skok ${Math.hypot(w.x - px, w.y - py) | 0} widac ${(w.widac ?? 1).toFixed(2)}`); } px = w.x; py = w.y; if (w.marsz === 'razem') { razem += dt; maxD = Math.max(maxD, Math.hypot(w.x - b.x, w.y - b.y)); } }
    if (!w.nieMa && gra.handlarz.widac > 0.3 && Math.hypot(b.x - S.OGNISKO.x, b.y - S.OGNISKO.y) < 700) zle += dt;
    gra.zdarzenia.length = 0;
  }
  console.log(`noc ${noc}: ${t.toFixed(0)} s, faza ${gra.faza}, razem ${razem.toFixed(0)} s, najdalej ${maxD | 0}, skoki ${skoki}, razem ze Starcem ${zle.toFixed(1)} s\n   ` + kw.join('\n   '));
}
process.exit(0);
