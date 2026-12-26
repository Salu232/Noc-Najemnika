// Czy z obozu dojdzie się pieszo do wszystkiego, co na mapie jest do znalezienia (bez rysowania). node testy/dojscie.mjs [mapa] [noc] [katalog gra]
const [mapa = 'kurhan', noc = '1', kat = '../gra'] = process.argv.slice(2); globalThis.MAPA_NOCY = mapa;
const { nowaGra } = await import(kat + '/walka.js'), S = await import(kat + '/swiat.js'); if (S.ustawNocKurhanu && +noc > 1) S.ustawNocKurhanu(+noc);
const gra = nowaGra(), K = 12, n = Math.ceil(S.SZER / K), k = Math.ceil(S.WYS / K), D = new Uint8Array(n * k), wolne = i => { const x = (i % n) * K, y = ((i / n) | 0) * K, q = { x, y }; S.zderzenia(q, 14, false, S.PROG_BOHATERA); return Math.hypot(q.x - x, q.y - y) < 3; };
const st = [((S.OGNISKO.y + 70) / K | 0) * n + ((S.OGNISKO.x + 40) / K | 0)]; D[st[0]] = 1; let ile = 0;
while (st.length) { const a = st.pop(); ile++; for (const d of [-1, 1, -n, n]) { const b = a + d; if (b < 0 || b >= n * k || D[b]) continue; if (wolne(b)) { D[b] = 1; st.push(b); } else D[b] = 2; } }
const od = (x, y) => { let d = 1e9; for (let j = Math.max(0, (y / K | 0) - 40); j < Math.min(k, (y / K | 0) + 40); j++) for (let i = Math.max(0, (x / K | 0) - 40); i < Math.min(n, (x / K | 0) + 40); i++) if (D[j * n + i] === 1) d = Math.min(d, Math.hypot(i * K - x, j * K - y)); return Math.round(d); };
const L = [], spr = (nz, o) => { if (o && Number.isFinite(o.x) && Number.isFinite(o.y) && o.x > 0) L.push([nz, Math.round(o.x), Math.round(o.y), od(o.x, o.y)]); };
S.MIEJSCA.forEach(q => spr('miejsce ' + q.id, q)); (S.OBOZY || []).forEach((q, i) => spr('obóz ' + (i + 1), q)); S.BUDOWLE.filter(q => q.sekret).forEach(q => spr('sekret ' + q.sekret, q)); Object.entries(S.MGLY || {}).forEach(([a, q]) => spr('mgła ' + a, q));
for (const [a, v] of Object.entries(gra)) if (a !== 'bohater') (Array.isArray(v) ? v.slice(0, 80) : [v]).forEach(o => o && typeof o === 'object' && spr(a + ' ' + (o.id || o.typ?.nazwa || ''), o));
console.log(`${mapa} noc ${noc}: dostępne ${(ile * K * K / S.SZER / S.WYS * 100).toFixed(0)}% mapy, rzeczy ${L.length}, dalej niż 60:`, L.filter(q => q[3] > 60).map(q => q.join(' ')).join(' | ') || 'nic'); process.exit(0);
