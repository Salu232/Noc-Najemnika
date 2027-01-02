// v785 (Sal: „można zrobić dodatkowe jakieś wejścia np. do kościoła”), v842 (Sal: „czemu takie wejście oddzielne, a nie tak jak mamy np chatę”): kościół i karczma, do których się wchodzi.
// Wnętrze leży na mapie w obrysie domu: w drzwiach dach i ściany gasną, miasto zostaje dookoła. Dane: rozdzialy/<mapa>-wnetrza.js (narzedzia/wnetrza/na-mape.py) i mapa.wnetrza.drzwi.
export const wnTu = { w: null };   // w którym wnętrzu jest bohater (zderzenia w swiat.js)
export function zbudujWnetrza(D, BUDOWLE, PODSTAWY) {
  if (!D) return [];
  return D.sale.filter(s => D.drzwi[s.id]).flatMap(s => {
    const b = BUDOWLE.find(q => q.rys === s.dom), B = PODSTAWY[s.dom]; if (!b || !B) return [];
    const K = b.szer / B.w, k = s.s * K, y = b.y + (s.oy - B.h) * K, x = b.lustro ? b.x - (s.ox - B.w / 2) * K - s.w * k : b.x + (s.ox - B.w / 2) * K, pt = ([a, c]) => ({ x: x + a * k, y: y + c * k });
    const prog = s.prog.map(pt), M = { x: (prog[0].x + prog[1].x) / 2, y: (prog[0].y + prog[1].y) / 2 }, l = Math.hypot(...s.os), a = { x: s.os[0] / l, y: s.os[1] / l }, u = { x: prog[1].x - prog[0].x, y: prog[1].y - prog[0].y }, w = a.x * u.y - a.y * u.x, podloga = s.podloga.map(pt);
    return [{ id: s.id, dom: s.dom, nazwa: s.nazwa, k, x, y, szer: s.w * k, wys: s.h * k, tyl: Math.min(...podloga.map(q => q.y)), podloga, prog, bryly: s.bryly.map(q => q.map(pt)), kola: s.kola.map(q => ({ ...pt(q), r: q[2] * k })), swiatla: s.swiatla.map(q => ({ ...pt(q), r: q[2] * k })), paski: s.paski, drzwi: D.drzwi[s.id],
      wyj: s.wyj * k, os: a, start: { x: M.x - a.x * 40, y: M.y - a.y * 40 }, odProgu: (X, Y) => { const dx = X - M.x, dy = Y - M.y; return { s: (dx * u.y - dy * u.x) / w, t: (a.x * dy - a.y * dx) / w }; } }];   // odProgu: s ile za drzwiami na zewnątrz, t w poprzek przejścia (±0,5 to framugi)
  });
}
export const wnetrzePunktu = (L, x, y) => { for (const w of L) if (x > w.x - 120 && x < w.x + w.szer + 120 && y > w.y - 120 && y < w.y + w.wys + 120) return w; return null; };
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
// v842: przez drzwi się po prostu przechodzi. gra.wnPrz { do, t 0–2 } (ekran ciemnieje i jaśnieje) zostaje tylko na nagłe wyjście, gdy w środku zastanie walka
let odDrzwi = 9;   // v898 (Neon, film 51:50 i 52:40): dach migał, gdy się szło wzdłuż progu; drzwi zmieniają stan najwyżej raz na pół sekundy i dopiero wyraźny krok przez próg
export function krokWnetrz(gra, dt, wej, L) {
  if (!L.length) return; odDrzwi += dt; const b = gra.bohater, P = gra.wnPrz; wnTu.w = gra.wnetrze ? L.find(q => q.id === gra.wnetrze) || null : null;
  if (P) {
    P.t += dt / 0.3; gra.akcja = null; if (!P.jest) { b.x = P.x; b.y = P.y; } b.vx = b.vy = 0; b.idzie = false;
    if (!P.jest && P.t >= 1) { P.jest = true; const w = L.find(q => q.id === gra.wnetrze); if (w) { b.x = w.drzwi.przed.x; b.y = w.drzwi.przed.y; } gra.wnetrze = null; wnTu.w = null; }
    if (P.t >= 2) gra.wnPrz = null; return;
  }
  const drzwi = (id) => { odDrzwi = 0; gra.wnetrze = id; wnTu.w = id ? L.find(q => q.id === id) : null; gra.zdarzenia.push({ typ: 'drzwi', otwarte: !!id }); };
  if (gra.wnetrze) {
    const w = wnTu.w; if (!w || wnetrzePunktu([w], b.x, b.y) !== w) { gra.wnetrze = null; wnTu.w = null; return; }   // coś przeniosło bohatera (upadek, świt)
    if (gra.faza === 'przerwa') gra.fazaCzas = Math.max(gra.fazaCzas, 6);   // noc czeka, aż wyjdzie (jak w chacie na Polanie)
    if (gra.faza === 'walka') { gra.wnPrz = { do: null, t: 0, x: b.x, y: b.y }; gra.akcja = null; return; }
    if (odDrzwi > 0.5 && w.odProgu(b.x, b.y).s > w.wyj + 2) drzwi(null);
    return;
  }
  if (b.stan === 'upadl' || b.siedzi || b.spi) return;
  for (const w of L) {
    const { s, t } = w.odProgu(b.x, b.y); if (s < -30 || s > w.wyj + 30 || Math.abs(t) > 0.8) continue;
    const boj = gra.faza === 'walka' || gra.wrogowie.some(e => e.zycie > 0 && e.stan !== 'martwy' && Math.hypot(e.x - b.x, e.y - b.y) < 700);
    if (boj) { if (!gra.akcja) { gra.wnDrzwi = w; gra.akcja = 'wnWalka'; } return; }
    if (odDrzwi > 0.5 && s < w.wyj - 8 && b.vx * w.os.x + b.vy * w.os.y < -0.35 * Math.hypot(b.vx, b.vy)) drzwi(w.id);
    return;
  }
}
