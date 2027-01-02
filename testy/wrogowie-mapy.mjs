// v780: czy mapa nie woła potwora, którego grafiki nie wczytuje (grafika.bezWrogow)
import fs from 'fs';
let zle = 0;
for (const m of ['polana', 'bagno', 'kurhan', 'krypta']) {
  const s = fs.readFileSync(new URL(`../gra/rozdzialy/${m}.js`, import.meta.url), 'utf8'), b = (s.match(/bezWrogow: \[([^\]]*)\]/) || [, ''])[1].match(/\w+/g) || [];
  const cz = s.replace(/bezWrogow: \[[^\]]*\]/, '').replace(/\/\/.*$/gm, '');
  for (const n of b) { const l = [...cz.matchAll(new RegExp(`.{0,40}['"\`]${n}['"\`].{0,30}|.{0,40}\\b${n}: *\\d.{0,20}`, 'g'))]; for (const x of l) { zle++; console.log(m, n, '→', x[0]); } }
  console.log(m, 'bez:', b.join(', ') || '-');
}
console.log(zle ? 'UWAGA ' + zle : 'OK');
