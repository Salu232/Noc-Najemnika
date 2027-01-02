// v725: co widać w ataku klatka po klatce (60 kl./s) przed i po rytmie. node rytm-pasek.mjs <plik.json>: lista odcinków [klatka, ms] dla każdego ataku; sprawdza też, że klatka trafienia jest widoczna w chwili rany
import fs from 'fs'; import { WROGOWIE_FILM as W } from '../../gra/klatki-wrogow.js'; import { FLOW } from '../../gra/flow-klatki.js'; import { WROGOWIE as D } from '../../gra/dane.js'; import { klatkaRytmu, RYTM } from '../../gra/rytm.js';
const wyn = [];
for (const n of Object.keys(RYTM)) { const fw = { anim: { ...W[n].ANIMACJE }, k: {} }; for (const k in W[n].KLATKI) fw.k[k] = { id: k, ark: 0 };
  if (FLOW[n]) { for (const k in FLOW[n].k) fw.k['fl' + k] = { id: k, ark: 1 }; for (const a in FLOW[n].anim) fw.anim[a] = FLOW[n].anim[a].map(q => 'fl' + q); }
  const ataki = D[n].ataki ? [...Object.values(D[n].ataki).flat(), { ...D[n].pchniecie, opis: 'pchniecie' }] : [{ ...D[n], nazwa: '' }];
  for (const a of ataki) { if (!RYTM[n][a.nazwa]) { console.log('bez rytmu', n, a.nazwa); continue; } const at = a.nazwa, k = at ? '_' + at : '', T = at ? Math.max(0.3, a.odpoczynek * 0.85) : D[n].odpAnim || 0.6, w0 = at && !a.ciosy ? a.trafW || 0.5 : 0;
    const po = [], przed = [], dodaj = (l, f, x) => { const o = l[l.length - 1]; if (o && o[0] === x.id && o[3] === f) o[1] += 1000 / 60; else l.push([x.id, 1000 / 60, x.ark, f]); };
    let rany = a.ciosy ? a.ciosy.map(c => a.zamach + a.skok * c) : [a.zamach + (at ? a.skok * w0 : D[n].pocisk ? 0.001 : D[n].ciezki ? a.skok * 0.5 : D[n].doskok ? a.skok * 0.5 : 0.035)], trafienia = [];
    for (let t = 0; t < a.zamach + a.skok + T; t += 1 / 60) { const f = t < a.zamach ? 'zamach' : t < a.zamach + a.skok ? 'skok' : 'odpoczynek', q = f === 'zamach' ? t / a.zamach : f === 'skok' ? (t - a.zamach) / a.skok : (t - a.zamach - a.skok) / T;
      const l = fw.anim[f + k], st = fw.k[l[Math.min(l.length - 1, Math.floor(q * l.length))]], x = klatkaRytmu(fw, n, at, f, q, T, w0) || (f === 'odpoczynek' ? st : null); if (!x) throw new Error(n + at + f + q);   // bez „po” odpoczynek idzie po staremu
      dodaj(po, f, x); dodaj(przed, f, st);
      if (rany.length && t >= rany[0]) { rany.shift(); trafienia.push([st.id, x.id]); } }
    wyn.push({ n, at: a.opis || at, przed, po, trafienia }); console.log(n, a.opis || at, 'w chwili rany (dawniej → teraz):', trafienia.map(q => q.join(' → ')).join(', '), '| najkrótsza', Math.min(...po.map(q => q[1])) | 0, 'ms'); } }
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(wyn));
