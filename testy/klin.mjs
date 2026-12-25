// Czy bohater się klinuje: node testy/klin.mjs <mapa> [krok]
// Z każdego wolnego miejsca siatki bohater idzie w 8 kierunkach. Klin = stoi, choć lekko w bok jest przejście; drganie = nogi idą, a on zostaje w miejscu.
const mapa = process.argv[2], krok = +process.argv[3] || 90; globalThis.MAPA_NOCY = mapa;
const s = await import('../gra/swiat.js'), { nowaGra, aktualizuj } = await import('../gra/walka.js'); let gra, b; const nowa = () => { gra = nowaGra(); b = gra.bohater; if (gra.wedr) gra.wedr.nieMa = true; }; nowa();
const idz = (x, y, k, ile) => { gra.faza = 'wstep'; b.x = x; b.y = y; b.zycie = 100; b.stan = 'wolny'; gra.echo = null; let dl = 0, sx = x, sy = y; for (let f = 0; f < ile; f++) { const px = b.x, py = b.y; aktualizuj(gra, 1 / 30, { ruchX: Math.cos(k), ruchY: Math.sin(k), kat: null, atakStart: false, atakTrzyma: false, atakKat: null, blok: false, unik: false }); dl += Math.hypot(b.x - px, b.y - py); if (f === ile - 16) { sx = b.x; sy = b.y; dl = 0; } } return { x: b.x, y: b.y, net: Math.hypot(b.x - sx, b.y - sy), dl }; };
let n = 0, drga = new Map(), klin = new Map(); const t0 = Date.now(), od = (+process.argv[4] || 0), ile = (+process.argv[5] || 1);
let nr = 0; for (let y = krok; y < s.WYS; y += krok) for (let x = krok; x < s.SZER; x += krok) {
  if (nr++ % ile !== od) continue; if (nr % 60 < ile) nowa(); b.x = x; b.y = y; idz(x, y, 0, 1); if (Math.hypot(b.x - x, b.y - y) > 14) continue;
  for (let i = 0; i < 8; i++) { const k = i * Math.PI / 4; let r = idz(x, y, k, 46); n++; if (r.net < 0.01) { nowa(); r = idz(x, y, k, 46); }   // coś go zatrzymało (rozmowa, scena): od nowa
    const kl = Math.round(r.x / 24) + ',' + Math.round(r.y / 24);
    if (r.dl > 12 && r.net < r.dl * 0.3) { drga.set(kl, [r.x | 0, r.y | 0, i * 45, r.dl | 0, r.net | 0, (drga.get(kl)?.[5] || 0) + 1]); continue; }
    if (r.net > 4) continue; const w = [-1, 1].map(z => idz(r.x, r.y, k + z * 0.9, 14)); if (w.every(q => q.net < 4)) klin.set(kl, [r.x | 0, r.y | 0, i * 45, (klin.get(kl)?.[3] || 0) + 1]); } }
console.log(JSON.stringify({ mapa, prob: n, sek: ((Date.now() - t0) / 1000) | 0, drga: [...drga.values()], klin: [...klin.values()].sort((a, b) => b[3] - a[3]) })); process.exit(0);
