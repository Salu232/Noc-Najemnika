// v785: kościół i karczma w środku (gra/wnetrza.js): dokąd dojdzie bohater, wejście i wyjście klawiszem E, walka zamyka drzwi. node testy/wnetrza-duze.mjs [katalog gra]
import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path';
globalThis.location = { search: '?mapa=kurhan&rozdzial=kurhan', href: 'http://x/?mapa=kurhan' }; globalThis.window = globalThis;
const kat = resolve(process.argv[2] || 'gra'), imp = p => import(pathToFileURL(kat + '/' + p)); const { zbudujWnetrza, zderzeniaWnetrza, krokWnetrz: krok } = await imp('wnetrza.js'), M = (await imp('rozdzialy/kurhan.js')).default.mapa;
const L = zbudujWnetrza(M.wnetrza, M.rozmiar[0]), R = 16; let zle = 0; const ok = (w, t) => { console.log(w ? 'ok ' : 'ŹLE', t); if (!w) zle++; };
for (const w of L) {
  const by = new Map(), kol = [{ ...w.start }]; by.set('0,0', kol[0]);
  while (kol.length) { const p = kol.shift(); for (const [dx, dy] of [[8, 0], [-8, 0], [0, 8], [0, -8]]) { const q = { x: p.x + dx, y: p.y + dy }; zderzeniaWnetrza(w, q, R); if (Math.hypot(q.x - p.x, q.y - p.y) < 2) continue; const k = Math.round((q.x - w.start.x) / 8) + ',' + Math.round((q.y - w.start.y) / 8); if (!by.has(k)) { by.set(k, q); kol.push(q); } } }
  const P = [...by.values()], sr = { x: (w.prog[0].x + w.prog[1].x) / 2, y: (w.prog[0].y + w.prog[1].y) / 2 }, d = Math.min(...P.map(p => Math.hypot(p.x - sr.x, p.y - sr.y)));
  ok(d < 24, `${w.id}: do progu ${d.toFixed(0)}, miejsc ${P.length}`); w.P = P;
}
const krokWnetrz = (g, ...r) => { g.akcja = null; krok(g, ...r); };   // jak w grze: czynność liczona od nowa co krok
const nowa = () => ({ faza: 'wstep', fazaCzas: 9, wrogowie: [], zdarzenia: [], bohater: { x: 0, y: 0, stan: 'wolny' } }), E = () => ({ akcja: true });
for (const w of L) {
  const g = nowa(), b = g.bohater; b.x = w.drzwi.x; b.y = w.drzwi.y; krokWnetrz(g, 0.016, { akcja: false }, L); ok(g.akcja === 'wnWejdz', w.id + ': napis przy drzwiach');
  krokWnetrz(g, 0.016, E(), L); g.akcja = null; for (let i = 0; i < 60; i++) krokWnetrz(g, 0.016, {}, L); ok(g.wnetrze === w.id && !g.wnPrz && Math.hypot(b.x - w.start.x, b.y - w.start.y) < 1, w.id + ': w środku');
  g.faza = 'walka'; for (let i = 0; i < 60; i++) { g.akcja = null; krokWnetrz(g, 0.016, {}, L); } ok(!g.wnetrze && b.x === w.drzwi.przed.x, w.id + ': walka wyprowadza na dwór'); b.x = w.drzwi.x; b.y = w.drzwi.y; krokWnetrz(g, 0.016, E(), L); ok(!g.wnPrz && g.akcja === 'wnWalka', w.id + ': w walce zamknięte');
}
if (process.env.RYS) (await import('node:fs')).writeFileSync(process.env.RYS, JSON.stringify(L.map(w => ({ id: w.id, p: w.P.map(p => [(p.x - w.x) / w.k, (p.y - w.y) / w.k]) }))));
console.log(zle ? 'ZLE ' + zle : 'WSZYSTKO OK'); process.exit(zle ? 1 : 0);
