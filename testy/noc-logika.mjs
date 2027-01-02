// v667: bot przechodzi noc samą logiką, bez rysowania (400 s gry w ok. 2 s). Liczy, co kosztuje bohatera życie, ile trwa fala i co z niej wypada.
// node testy/noc-logika.mjs <mapa> <trudnosc> <ile prób> <limit s> [znak=1|0] [odEtapu=0] [mikstury na start]
//   NIES=1: bot nieśmiertelny, mierzy rany, tłok i przestoje każdej fali
//   JEDNO=1: próba kończy się na pierwszym upadku, liczby dzielone przez liczbę prób
//   znak=1: bot reaguje na znak nad głową (ostrzezenia.js) po 0,35 s, znak=0: nie widzi mazi ani ciosów spod gardy
const [mapa = 'polana', trud = 'zwykla', ILE = '4', LIM = '900', ZNAK = '1', OD = '0', MIK = ''] = process.argv.slice(2);
globalThis.MAPA_NOCY = mapa;
const { przeniesStan, nowaGra, aktualizuj, wybierzUlepszenie, zamknijKartke, maxMikstur } = await import('../gra/walka.js');
const SW = await import('../gra/swiat.js'); if (process.env.NOC) SW.ustawNocKurhanu(+process.env.NOC);
const D = await import('../gra/dane.js'); D.ustawTrudnosc(trud);
const { zderzenia, SZER, WYS, PROG_BOHATERA } = await import('../gra/swiat.js');
const { grozi } = await import('../gra/ostrzezenia.js');
const K = 24, GW = Math.ceil(SZER / K), GH = Math.ceil(WYS / K), wolne = new Uint8Array(GW * GH);
for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const p = { x: i * K, y: j * K }; zderzenia(p, 14, false, PROG_BOHATERA); wolne[j * GW + i] = Math.hypot(p.x - i * K, p.y - j * K) < 2 ? 1 : 0; }
const kom = p => Math.max(0, Math.min(GW - 1, Math.round(p.x / K))) + Math.max(0, Math.min(GH - 1, Math.round(p.y / K))) * GW;
const prosto = (a, b) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 12); for (let i = 1; i < n; i++) { const t = i / n; if (!wolne[kom({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })]) return false; } return true; };
function droga(a, b) { const s = kom(a), c = kom(b), sk = new Int32Array(GW * GH).fill(-1), q = [c]; sk[c] = c;
  for (let h = 0; h < q.length && sk[s] < 0; h++) { const v = q[h]; for (const n of [v - 1, v + 1, v - GW, v + GW]) if (n >= 0 && n < GW * GH && sk[n] < 0 && (wolne[n] || n === s)) { sk[n] = v; q.push(n); } }
  if (sk[s] < 0) return b; let v = s; for (let k = 0; k < 3 && v !== c; k++) v = sk[v]; return { x: (v % GW) * K, y: ((v / GW) | 0) * K }; }
const suma = {}, dod = (k, z, v) => { const o = suma[k] || (suma[k] = {}); o[z] = (o[z] || 0) + v; };
for (let pr = 0; pr < +ILE; pr++) {
  const gra = nowaGra(), dt = 1 / 60; let t = 0, trzyma = false, ost = { x: 0, y: 0, t: 0 }, obj = null, grozaOd = 0, podejscie = 1, znakBylo = null;
  if (process.env.BOH) { const [ostrze, pancerz, pas, sila] = process.env.BOH.split(',').map(Number); przeniesStan(gra, { trudnosc: trud, sprzet: { ostrze, pancerz, pas }, atr: { sila } }); gra.bohater.zycie = gra.bohater.zycieMax; }   // v731: bohater z dorobkiem z poprzednich map
  gra.faza = 'przerwa'; gra.fazaCzas = 1; gra.etap = +OD; if (MIK) gra.bohater.mikstury = +MIK;
  while (!['koniec', 'swit', 'odchodzi'].includes(gra.faza) && t < +LIM) {
    const b = gra.bohater, zyw = gra.wrogowie.filter(e => e.stan !== 'martwy' && e.stan !== 'wynurza');
    if (gra.faza === 'przerwa') { for (const l of gra.lup) { if (l.typ === 'mikstura') { if (b.mikstury < maxMikstur(gra)) b.mikstury++; } else if (l.typ !== 'sprzet') gra.plecak[l.typ] = (gra.plecak[l.typ] || 0) + 1; } gra.lup.length = 0; b.zycie = Math.min(b.zycieMax, b.zycie + 6 * dt); if (gra.fazaCzas > 4 && !(gra.etap === 0 && t < 2)) gra.fazaCzas -= dt * 2; }
    let naj = null, nd = 1e9; for (const e of zyw) { const d = Math.hypot(e.x - b.x, e.y - b.y); if (d < nd) { nd = d; naj = e; } }
    const w = { ruchX: 0, ruchY: 0, kat: null, atakStart: false, atakTrzyma: false, atakKat: null, blok: false, unik: false };
    const gz0 = grozi(gra), gz = ZNAK === '1' ? gz0 : null; if (gz0 && gz0 !== znakBylo) dod(`${podejscie}/${gra.etap + 1}`, 'znak:' + gz0, 1); znakBylo = gz0; grozaOd = gz ? grozaOd || t : 0;
    if (gz && t - grozaOd > 0.35) {   // ucieczka z mazi albo spod fali
      const z = gz === 'trucizna' ? gra.kaluze.filter(k => !k.wosk).sort((p, q) => Math.hypot(p.x - b.x, p.y - b.y) - Math.hypot(q.x - b.x, q.y - b.y))[0] : naj || b; let a = Math.atan2(b.y - z.y, b.x - z.x) + (Math.hypot(b.x - z.x, b.y - z.y) < 3 ? Math.random() * 6 : 0);
      for (let i = 0; i < 6 && !wolne[kom({ x: b.x + Math.cos(a) * 70, y: b.y + Math.sin(a) * 70 })]; i++) a += 1.05;
      w.ruchX = Math.cos(a); w.ruchY = Math.sin(a); w.unik = b.stan === 'wolny' && b.sila > 30; trzyma = false; w.kat = a;
    } else if (naj) {
      const dx = naj.x - b.x, dy = naj.y - b.y; w.kat = Math.atan2(dy, dx);
      const groza = zyw.find(e => e.stan === 'zamach' && Math.hypot(e.x - b.x, e.y - b.y) < (e.typ.doskok ? 265 : e.typ.ciezki ? 170 : 100) && e.t > ((e.at && e.at.zamach) || e.typ.zamach) - 0.14);
      if (groza && !groza.widz) { groza.widz = 1; groza.czuje = Math.random() < +(process.env.ZRECZNY || 0.7); } if (!groza) for (const e of zyw) if (e.stan !== 'zamach') e.widz = 0;
      if (groza && groza.czuje && groza.typ.ciezki && b.sila > 30) { w.unik = true; w.ruchX = -dx / nd; w.ruchY = -dy / nd; trzyma = false; }
      else if ((gra.faleZiemi || []).some(f => { if (f.widz == null) f.widz = Math.random() < 0.7; const o = Math.hypot(b.x - f.x, (b.y - f.y) / 0.62) - f.r; return f.widz && o > 0 && o < 45; }) && b.sila > 30) { w.unik = true; w.ruchX = dx / nd; w.ruchY = dy / nd; trzyma = false; }   // v676: przez falę Kolosa
      else if (groza && groza.czuje && groza.typ.doskok && b.sila > 30) { const g = Math.atan2(b.y - groza.y, b.x - groza.x) + (Math.random() < 0.5 ? 1.5 : -1.5); w.unik = true; w.ruchX = Math.cos(g); w.ruchY = Math.sin(g); trzyma = false; }   // v668: skok Bestii: w bok
      else if (groza && groza.czuje && b.sila > 20 && !(b.stan === 'cios' && b.cios.faza === 'ciecie')) { w.blok = true; w.kat = Math.atan2(groza.y - b.y, groza.x - b.x); trzyma = false; }
      else if (nd > gra.bron.zasieg * 0.85) {
        const c = prosto(b, naj) ? naj : droga(b, naj), cx = c.x - b.x, cy = c.y - b.y, cd = Math.hypot(cx, cy) || 1; w.ruchX = cx / cd; w.ruchY = cy / cd;
        if (t - ost.t > 0.6) { if (Math.hypot(b.x - ost.x, b.y - ost.y) < 6 && b.stan === 'wolny') obj = { kat: Math.atan2(cy, cx) + (Math.random() < 0.5 ? 1.6 : -1.6), do: t + 0.5 }; ost = { x: b.x, y: b.y, t }; }
        if (obj && t < obj.do) { w.ruchX = Math.cos(obj.kat); w.ruchY = Math.sin(obj.kat); }
      } else { if (b.stan === 'wolny' && Math.random() < 0.22) { w.atakStart = true; trzyma = naj.typ.ciezki; } if (trzyma && b.stan === 'cios' && b.cios.faza === 'laduje' && b.cios.naladowanie >= 1) trzyma = false; w.atakTrzyma = trzyma; }
    }
    if (gra.wybor) wybierzUlepszenie(gra, gra.wybor[(Math.random() * gra.wybor.length) | 0]);
    if (gra.czytana !== null) zamknijKartke(gra);
    const NIES = process.env.NIES; if (NIES && b.stan !== 'upadl') b.zycie = b.zycieMax;   // v731: NIES=1: bot nie ginie i nie pije, więc każda fala jest zmierzona do końca
    w.mikstura = !NIES && b.zycie < b.zycieMax * 0.4 && b.mikstury > 0 && !b.pije;
    const z0 = b.zycie, m0 = b.mikstury, g0 = gra.grosze, et = gra.etap, fz = gra.faza, up0 = gra.statystyki.upadki, bijacy = zyw.filter(e => ['skok', 'cios', 'chwyt', 'szerm', 'mgla'].includes(e.stan) || e.stan === 'zamach' && e.t > 0.3).sort((p, q) => Math.hypot(p.x - b.x, p.y - b.y) - Math.hypot(q.x - b.x, q.y - b.y))[0], wMazi = b.truje > 0.15 || (gra.kaluze || []).some(k => k.zyje && Math.hypot(b.x - k.x, (b.y - k.y) / 0.62) < k.r + b.promien);
    aktualizuj(gra, dt, w); t += dt; const F = `${podejscie}/${et + 1}`;
    if (process.env.KLIN) { gra._pusto = gra.faza === 'walka' && zyw.length === 1 && !zyw[0].typ.boss ? (gra._pusto || 0) + dt : 0; if (gra._pusto > 25 && !gra._klin) { gra._klin = 1; const e = zyw[0]; console.log(`KLIN próba ${pr} fala ${et + 1}: ${e.typ.nazwa} ${e.stan} ${e.x | 0},${e.y | 0} bohater ${b.stan} ${b.x | 0},${b.y | 0} życie ${e.zycie | 0}`); } if (gra._pusto === 0) gra._klin = 0; }   // v732: ostatni potwór, którego bot nie może dopaść przez 25 s
    const ub = z0 - b.zycie; if (fz === 'walka') { dod(F, 'czas', dt); if (process.env.NIES) { dod(F, 'tłok', zyw.length * dt); dod(F, 'procent', Math.max(0, ub) / b.zycieMax * 100); if (zyw.length <= 1 && !zyw.some(e => e.typ.boss)) dod(F, 'pustka', dt); } if (ub > 0.001) { dod(F, 'rany', ub); dod(F, ub < 0.6 && wMazi ? 'ż:maź' : 'ż:' + (bijacy ? bijacy.typ.nazwa : 'pocisk'), ub); } if (b.mikstury < m0) dod(F, 'wypite', 1); }
    if (gra.grosze > g0) dod(F, 'monety', gra.grosze - g0);
    for (const z of gra.zdarzenia) { if (z.typ === 'lup_wypadl') dod(F, 'łup:' + (z.id || z.co), 1); if (z.typ === 'bossPadl') dod(F, 'wygrana', 1); if (z.typ === 'szal' && z.pierwszy) dod(F, 'moc:szał', 1); if (z.typ === 'nic' || z.typ === 'nic_pekla') dod(F, 'moc:' + z.typ, 1); if (z.typ === 'utkwila') dod(F, 'moc:utkwiła', 1); if (z.typ === 'szal_koniec') dod(F, 'moc:szał_przerwany', 1); } if (gra.szal) dod(F, 'moc:szał_s', dt); gra.zdarzenia.length = 0; if (gra.slady.length > 500) gra.slady.length = 0;
    if (gra.statystyki.upadki > up0) { dod(F, 'upadek', 1); podejscie++; if (process.env.JEDNO) break; }
    if (fz === 'walka' && gra.faza !== 'walka') dod(F, 'fal', 1);
  }
}
if (process.env.TAB) { const s = {}; for (const k in suma) { const f = k.split('/')[1], o = s[f] || (s[f] = { n: 0, czas: 0, 'tłok': 0, pustka: 0, procent: 0, upadek: 0 }); for (const z in o) if (z !== 'n') o[z] += suma[k][z] || 0; o.n += suma[k].fal || suma[k].wygrana || 0; } for (const f in s) { const o = s[f], n = o.n || 1; console.log(`${mapa}${process.env.NOC || ''} ${trud} fala ${f}: czas ${(o.czas / n).toFixed(0)}, naraz ${(o['tłok'] / o.czas).toFixed(1)}, pustka ${(o.pustka / o.czas * 100).toFixed(0)}%, rany ${(o.procent / n).toFixed(0)}%, padł ${o.upadek || 0}, na 10 s ${(o.procent / o.czas * 10).toFixed(0)}% (${o.n}×)`); } process.exit(0); }
for (const k of Object.keys(suma).sort()) { const o = suma[k], n = process.env.JEDNO ? +ILE : o.fal || 1; console.log(`podejście/fala ${k} (${n}×): ` + Object.keys(o).filter(z => z !== 'fal').map(z => `${z} ${['upadek', 'wygrana'].includes(z) ? o[z] : (o[z] / n).toFixed(z === 'czas' || z[0] === 'r' ? 0 : 1)}`).join(', ')); }
