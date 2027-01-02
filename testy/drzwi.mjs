// Czy da się wejść do chaty i z niej wyjść: node testy/drzwi.mjs <polana|bagno>. Bohater naciska E przy drzwiach i idzie prosto w próg (60 i 144 klatki).
const mapa = process.argv[2] || 'polana'; globalThis.MAPA_NOCY = mapa;
const S = await import('../gra/swiat.js'), { nowaGra, aktualizuj } = await import('../gra/walka.js');
const C = mapa === 'bagno' ? S.CHATA_WIEDZMY : S.CHATA, P = C.prog, wynik = {}; let zle = 0;
for (const hz of [60, 144]) for (const dx of [-30, -15, 0, 15, 30, 60]) {
  const g = nowaGra(), b = g.bohater; if (g.wedr) g.wedr.nieMa = true; g.faza = 'wstep'; b.x = P.x + 500; b.y = P.y + 400; if (mapa === 'bagno') C.drzwiOtwarte = false; aktualizuj(g, 1 / hz, { ruchX: 0, ruchY: 0, kat: null }); b.x = P.x + dx; b.y = P.y + 34;
  const krok = (rx, ry, akcja) => { g.faza = 'wstep'; g.echo = null; aktualizuj(g, 1 / hz, { ruchX: rx, ruchY: ry, kat: null, atakStart: false, atakTrzyma: false, atakKat: null, blok: false, unik: false, akcja }); };
  const wSrodku = () => mapa === 'bagno' ? !!b.wIzbieW : !!b.wChacie, otw = () => mapa === 'bagno' ? C.drzwiOtwarte : S.CHATA.drzwiOtwarte;
  const idz = (tx, ty, s, koniec) => { for (let i = 0; i < s * hz; i++) { const x = tx - b.x, y = ty - b.y, d = Math.hypot(x, y); if (d < 6 || koniec()) return (i / hz).toFixed(1); krok(x / d, y / d, false); } return null; };
  let e = -99; for (let i = 0; i < hz * 3 && !otw(); i++) { const klik = g.akcja && g.akcja !== 'zamknij' && i - e > hz && !(mapa === 'polana' && g.drzwi.otwarte); if (klik) e = i; krok(0, 0, !!klik); } const otwarte = otw();
  const we = idz(P.x, P.y - 60, 4, wSrodku), w1 = wSrodku(), wy = idz(P.x, P.y + 40, 4, () => !wSrodku() && b.y > P.y + 14), w2 = !wSrodku(); if (!(otwarte && w1 && w2 && wy)) zle++;
  wynik[hz + 'Hz ' + dx] = `${otwarte ? 'otw' : 'ZAMKNIETE'} ${w1 ? 'wszedl ' + we : 'NIE WSZEDL ' + (b.x | 0) + ',' + (b.y | 0)} ${w1 ? (w2 && wy ? 'wyszedl ' + wy : 'NIE WYSZEDL') : ''}`;
}
console.log(mapa, zle ? 'ZLE ' + zle : 'dobrze'); console.log(wynik); process.exit(0);
