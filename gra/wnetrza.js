// v785 (Sal: „można zrobić dodatkowe jakieś wejścia np. do kościoła”): duże wnętrza budynków. Środek jest większy niż dom z zewnątrz, więc leży poza mapą jako osobna sala:
// E przy drzwiach, ekran ciemnieje, bohater staje w środku. Dane: rozdzialy/<mapa>-wnetrza.js (obraz, podłoga, przeszkody) i mapa.wnetrza.drzwi (gdzie stoją drzwi na mapie).
export function zbudujWnetrza(D, SZER) {
  if (!D) return [];
  return D.sale.filter(s => D.drzwi[s.id]).map((s, i) => {
    const x = SZER + 1500 + i * 3000, y = 2000, pt = ([a, b]) => ({ x: x + a * s.k, y: y + b * s.k });
    return { id: s.id, nazwa: s.nazwa, k: s.k, x, y, szer: s.w * s.k, wys: s.h * s.k, podloga: s.podloga.map(pt), prog: s.prog.map(pt), start: pt(s.start), bryly: s.bryly.map(q => q.map(pt)), kola: s.kola.map(q => ({ ...pt(q), r: q[2] * s.k })), swiatla: s.swiatla.map(q => ({ ...pt(q), r: q[2] * s.k })), paski: s.paski, drzwi: D.drzwi[s.id] };
  });
}
export const wnetrzePunktu = (L, x, y) => { for (const w of L) if (x > w.x - 300 && x < w.x + w.szer + 300 && y > w.y - 300 && y < w.y + w.wys + 300) return w; return null; };
const wSrodku = (x, y, w) => { let c = false; for (let i = 0, j = w.length - 1; i < w.length; j = i++) { const a = w[i], b = w[j]; if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) c = !c; } return c; };
const najblizszy = (p, w) => { let n = null, m = 1e9; for (let i = 0, j = w.length - 1; i < w.length; j = i++) { const a = w[j], b = w[i], dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1))), x = a.x + dx * t, y = a.y + dy * t, d = Math.hypot(p.x - x, p.y - y); if (d < m) { m = d; n = { x, y, d, nx: -dy, ny: dx }; } } return n; };
// ściany: bohater zostaje na podłodze i omija przeszkody (wielokąt odpycha najbliższą krawędzią)
export function zderzeniaWnetrza(w, p, r) {
  for (let k = 0; k < 4; k++) {
    for (const q of w.kola) { const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 0.01, m = q.r + r * 0.8; if (d < m) { p.x = q.x + dx / d * m; p.y = q.y + dy / d * m; } }
    for (const q of w.bryly) { const n = najblizszy(p, q), we = wSrodku(p.x, p.y, q), d = n.d || 0.01; if (!we && d >= r * 0.8) continue; const s = we ? -1 : 1, m = r * 0.8; p.x = n.x + s * (p.x - n.x) / d * m; p.y = n.y + s * (p.y - n.y) / d * m; }
    const n = najblizszy(p, w.podloga), we = wSrodku(p.x, p.y, w.podloga), d = n.d || 0.01; if (we && d >= r * 0.8) continue;
    const s = we ? 1 : -1; p.x = n.x + s * (p.x - n.x) / d * r * 0.8; p.y = n.y + s * (p.y - n.y) / d * r * 0.8;
  }
}
// przejście: gra.wnPrz { do, t 0–2 }: do 1 ciemnieje, w 1 bohater staje po drugiej stronie, potem jaśnieje
export function krokWnetrz(gra, dt, wej, L) {
  if (!L.length) return; const b = gra.bohater, P = gra.wnPrz;
  if (P) {
    P.t += dt / 0.3; gra.akcja = null; if (!P.jest) { b.x = P.x; b.y = P.y; } b.vx = b.vy = 0; b.idzie = false;
    if (!P.jest && P.t >= 1) { P.jest = true; const w = L.find(q => q.id === P.do), z = w ? w.start : L.find(q => q.id === gra.wnetrze).drzwi.przed; b.x = z.x; b.y = z.y; gra.wnetrze = P.do; gra.wnDaleko = false; }
    if (P.t >= 2) gra.wnPrz = null; return;
  }
  const idz = (id) => { gra.wnPrz = { do: id, t: 0, x: b.x, y: b.y }; gra.akcja = null; if (wej) wej.akcja = false; gra.zdarzenia.push({ typ: 'drzwi', otwarte: !!id }); };
  const boj = gra.faza === 'walka' || gra.wrogowie.some(e => e.zycie > 0 && e.stan !== 'martwy' && !gra.wnetrze && Math.hypot(e.x - b.x, e.y - b.y) < 700);
  if (gra.wnetrze) {
    const w = L.find(q => q.id === gra.wnetrze); if (!w || !wnetrzePunktu(L, b.x, b.y)) { gra.wnetrze = null; return; }   // coś przeniosło bohatera (upadek, świt)
    if (gra.faza === 'przerwa') gra.fazaCzas = Math.max(gra.fazaCzas, 6);   // noc czeka, aż wyjdzie (jak w chacie na Polanie)
    if (gra.faza === 'walka') return idz(null);
    const [p, q] = w.prog, d = Math.hypot(b.x - (p.x + q.x) / 2, b.y - (p.y + q.y) / 2); if (d > 75) gra.wnDaleko = true;
    if (b.stan !== 'wolny') return; if (d < 24 && gra.wnDaleko) return idz(null);
    if (d < 62) { gra.akcja = 'wnWyjdz'; if (wej.akcja) idz(null); }
    return;
  }
  if (b.stan !== 'wolny' || b.siedzi || b.spi || gra.odkryj || gra.przyjrzyj || gra.akcja) return;   // czynność obok ma pierwszeństwo
  for (const w of L) if (Math.hypot(b.x - w.drzwi.x, b.y - w.drzwi.y) < w.drzwi.r) { gra.wnDrzwi = w; gra.akcja = boj ? 'wnWalka' : 'wnWejdz'; if (wej.akcja && !boj) idz(w.id); return; }
}
