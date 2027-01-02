// v706: Wędrowiec wraca do ogniska z każdej strony obozu i siada. node testy/radzim.mjs [noc]   (bez rysowania)
globalThis.MAPA_NOCY = 'kurhan';
const { nowaGra, aktualizuj } = await import('../gra/walka.js'), S = await import('../gra/swiat.js');
for (const noc of process.argv[2] ? [+process.argv[2]] : [1, 2, 3, 4]) {
  S.ustawNocKurhanu(noc); let zle = 0, n = 0, naj = 0; const l = [];
  for (let i = 0; i < 24; i++) for (const r of [90, 170, 300, 380]) {
    const gra = nowaGra(), b = gra.bohater, w = gra.wedr; if (!w || w.nieMa) continue; const O = S.OGNISKO, k = i / 24 * Math.PI * 2, p = { x: O.x + Math.cos(k) * r, y: O.y + Math.sin(k) * r }, p0 = { ...p }; S.zderzenia(p, 14); if (Math.hypot(p.x - p0.x, p.y - p0.y) > 1) continue;
    b.x = O.x + 60; b.y = O.y + 60; w.x = p.x; w.y = p.y; w.stan = 'stoi'; w.t = 0; let t = 0, zwroty = 0, st = w.strona, skok = 0, px = w.x, py = w.y; const sl = [];
    for (; t < 30 && w.stan !== 'siedzi'; t += 1 / 60) { aktualizuj(gra, 1 / 60, { ruchX: 0, ruchY: 0, kat: null, atakStart: false, atakTrzyma: false, atakKat: null, blok: false, unik: false }); gra.zdarzenia.length = 0; if (w.strona !== st) { zwroty++; st = w.strona; } if (Math.hypot(w.x - px, w.y - py) > 12) skok++; px = w.x; py = w.y; if (sl.length < 14 && Math.round(t * 60) % 30 === 0) sl.push(`${(w.x - O.x) | 0},${(w.y - O.y) | 0}`); }
    n++; naj = Math.max(naj, t); if (t > 8 || skok || zwroty > 4) { zle++; l.push(`  z ${(p.x - O.x) | 0},${(p.y - O.y) | 0}: ${t.toFixed(1)} s, zwroty ${zwroty}, skoki ${skok}: ${sl.join(' ')}`); }
  }
  console.log(`noc ${noc}: ${n} startów, źle ${zle}, najdłużej ${naj.toFixed(1)} s\n` + l.slice(0, +(process.env.ILE || 6)).join('\n'));
}
process.exit(0);
