// v616 (Blok 2, Sal 22 XII): mapa pod M jako rycina tuszem na pergaminie (mapa_pergamin_tlo.jpg, Ati). Domy, drzewa i mury to te same rysunki co w grze,
// przerobione na tusz (grafika/ui/mapa-<rozdział>.webp, narzedzia/mapa/). Drogi, woda, obozy, odkryte miejsca i bohater rysują się na żywo z danych mapy.
import { ROZDZIAL, MAPA, OGNISKO, NOC_KURHANU, SZER, WYS, DROGA_RYS, DROGA_SZER, OBOZY, TAFLA, WYSPY, KLADKI, MIEJSCA, STRUMYK, ODNOGI, WZORCE, MIEJSCE_HANDLARZA } from './swiat.js';
export const MAPA_ROZMIAR = [1344, 756];
const [SZ, WY] = MAPA_ROZMIAR, SK = Math.min(568 / WYS, 757 / SZER), PW = SZER * SK, PH = WYS * SK, X0 = 688 - PW / 2, Y0 = 94 + (568 - PH) / 2;
const TUSZ = '#3a2412', CZER = '#8c1f12', ZLOTO = '#c08a1e', PAPIER = '#eedcb8';
// Nazwy miejsc stoją w danych w bierniku („Przyjrzyj się: belkę”). Na mapie i w Śladach mianownik.
const MIANOWNIK = { 'belkę nad drzwiami': 'belka nad drzwiami', 'kapliczkę': 'kapliczka', 'izbę wiedźmy': 'izba wiedźmy', 'kładkę': 'kładka', 'bramę': 'brama', 'rozbitą chatę': 'rozbita chata', 'zapadniętą kopalnię': 'zapadnięta kopalnia' };
export const nazwaMiejsca = n => { const t = MIANOWNIK[n] || n; return t.charAt(0).toUpperCase() + t.slice(1); };
const obraz = {}, wczytaj = p => obraz[p] || (obraz[p] = new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = p; }));
const plotno = (r, w = SZ, h = WY) => { const c = document.createElement('canvas'); c.width = Math.round(w * r); c.height = Math.round(h * r); const g = c.getContext('2d'); g.scale(r, r); g.lineCap = g.lineJoin = 'round'; return [c, g]; };
const X = x => X0 + x * SK, Y = y => Y0 + y * SK;
const linia = (g, L) => { g.beginPath(); L.forEach((p, i) => i ? g.lineTo(X(p.x), Y(p.y)) : g.moveTo(X(p.x), Y(p.y))); };

// Brzeg wyspy ręką: elipsa z danych, lekko pofalowana (stałe fale, zależne od miejsca).
function brzegWyspy(k, w) { for (let i = 0; i <= 64; i++) { const t = i / 64 * Math.PI * 2, f = 1 + 0.035 * Math.sin(3 * t + w.x) + 0.025 * Math.sin(5 * t + w.y) + 0.014 * Math.sin(11 * t + w.x * 2); k[i ? 'lineTo' : 'moveTo'](X(w.x + Math.cos(t) * w.rx * f), Y(w.y + Math.sin(t) * w.ry * f)); } k.closePath(); }
// Woda i drogi: tusz pod rysunkiem. Brzeg to gruba kreska z wyciętym środkiem, fale to coraz bledsze linie wzdłuż brzegu.
function teren(r) {
  const [c, g] = plotno(r), [cf, f] = plotno(r), MM = ROZDZIAL.mapaM || {}, sd = Math.max(5, DROGA_SZER * SK);
  const wytnij = (k, fn) => { k.save(); k.globalCompositeOperation = 'destination-out'; k.fillStyle = k.strokeStyle = '#000'; fn(k); k.restore(); };
  const potok = (k, plus) => { for (const L of [STRUMYK, ...ODNOGI]) for (let i = 1; i < L.length; i++) { k.lineWidth = (L[i].p || 60) * 2 * SK + plus; k.beginPath(); k.moveTo(X(L[i - 1].x), Y(L[i - 1].y)); k.lineTo(X(L[i].x), Y(L[i].y)); k.stroke(); } };
  const stawy = (k, plus) => { for (const w of WZORCE) for (const q of w.woda || []) { linia(k, q.map(([x, y]) => ({ x, y }))); k.closePath(); if (plus) { k.lineWidth = plus; k.stroke(); } else k.fill(); } };   // woda namalowana we wzorcach: sadzawka pod wodospadem, młynówka
  const lad = (k, plus) => { for (const w of WYSPY) { k.beginPath(); brzegWyspy(k, w); if (plus) { k.lineWidth = plus; k.stroke(); } else k.fill(); } if (DROGA_RYS.length) { k.lineWidth = sd * 1.5 + plus; linia(k, DROGA_RYS); k.stroke(); } };
  const fale = (rys, G) => { for (const [w, a] of G) { f.strokeStyle = TUSZ; f.globalAlpha = a; rys(f, w); f.globalAlpha = 1; wytnij(f, k => rys(k, w - 2)); } };
  if (MM.woda) {
    g.fillStyle = 'rgba(74,104,102,.36)'; g.fillRect(X0, Y0, PW, PH); wyblakly(g, 86); wytnij(g, k => lad(k, 0));
    fale(lad, [[44, 0.28], [29, 0.42], [16, 0.6]]); f.strokeStyle = TUSZ; lad(f, 3.4); wytnij(f, k => lad(k, 0)); g.drawImage(cf, 0, 0, SZ, WY);
    for (const k of KLADKI) { const a = { x: X(k.a.x), y: Y(k.a.y) }, b = { x: X(k.b.x), y: Y(k.b.y) }; for (const [w, kol, d] of [[9, TUSZ, []], [6.4, '#d9c096', []], [6.4, TUSZ, [1.1, 3.4]]]) { g.strokeStyle = kol; g.lineWidth = w; g.lineCap = 'butt'; g.setLineDash(d); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); } g.setLineDash([]); g.lineCap = 'round'; }
  } else if (TAFLA || STRUMYK.length) {
    const tafla = k => { if (TAFLA) { linia(k, TAFLA.brzeg); k.closePath(); } };
    f.strokeStyle = TUSZ; potok(f, 3.2); stawy(f, 3.2); if (TAFLA) { tafla(f); f.lineWidth = 3.4; f.stroke(); } wytnij(f, k => { potok(k, 0); stawy(k, 0); if (TAFLA) { tafla(k); k.fill(); } });
    if (TAFLA) { const [c2, h] = plotno(r); h.save(); tafla(h); h.clip(); for (const [w, a] of [[34, 0.3], [22, 0.45], [11, 0.65]]) { h.strokeStyle = TUSZ; h.globalAlpha = a; h.lineWidth = w; tafla(h); h.stroke(); h.globalAlpha = 1; wytnij(h, k => { k.lineWidth = w - 2; tafla(k); k.stroke(); }); } h.restore(); f.drawImage(c2, 0, 0, SZ, WY); }
    const [c3, w] = plotno(r); w.strokeStyle = w.fillStyle = '#4a6866'; potok(w, 0); stawy(w, 0); if (TAFLA) { tafla(w); w.fill(); } g.globalAlpha = 0.34; g.drawImage(c3, 0, 0, SZ, WY); g.globalAlpha = 1; g.drawImage(cf, 0, 0, SZ, WY);
  }
  if (DROGA_RYS.length) {
    const [c4, d] = plotno(r); d.strokeStyle = TUSZ; d.lineWidth = sd + 2.6; linia(d, DROGA_RYS); d.globalAlpha = 0.85; d.stroke(); d.globalAlpha = 1; wytnij(d, k => { k.lineWidth = sd; linia(k, DROGA_RYS); k.stroke(); });
    d.strokeStyle = 'rgba(122,84,40,.22)'; d.lineWidth = sd; linia(d, DROGA_RYS); d.stroke(); { const [c5, u] = plotno(r); u.strokeStyle = TUSZ; u.lineWidth = sd * 0.46 + 1; u.setLineDash([15, 5, 4, 7, 9, 4]); u.lineCap = 'butt'; linia(u, DROGA_RYS); u.stroke(); u.setLineDash([]); wytnij(u, k => { k.lineWidth = sd * 0.46 - 1; linia(k, DROGA_RYS); k.stroke(); }); d.globalAlpha = 0.42; d.drawImage(c5, 0, 0, SZ, WY); d.globalAlpha = 1; }   // koleiny
    g.drawImage(c4, 0, 0, SZ, WY);
  }
  return c;
}
// Poszarpany, wyblakły brzeg rysunku, żeby las nie kończył się prostą kreską.
function wyblakly(g, S = 34) {
  g.save(); g.globalCompositeOperation = 'destination-out'; let z = 7; const los = () => (z = (z * 16807) % 2147483647) / 2147483647;
  const pas = (x0, y0, x1, y1, x, y, w, h) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(0.35, 'rgba(0,0,0,.55)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x, y, w, h); };
  pas(X0, 0, X0 + S, 0, X0 - 2, Y0, S + 2, PH); pas(X0 + PW, 0, X0 + PW - S, 0, X0 + PW - S, Y0, S + 2, PH); pas(0, Y0, 0, Y0 + S * 0.6, X0, Y0 - 2, PW, S * 0.6 + 2); pas(0, Y0 + PH, 0, Y0 + PH - S * 0.6, X0, Y0 + PH - S * 0.6, PW, S * 0.6 + 2);
  for (let i = 0; i < 90; i++) { const pion = i % 5 < 3, r = S * (0.35 + los() * 0.76), x = pion ? X0 + (i % 2) * PW : X0 + los() * PW, y = pion ? Y0 + los() * PH : Y0 + (i % 2) * PH, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(0,0,0,.8)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  g.restore();
}
const kontur = (g, wyp, sz = 1.6) => { g.fillStyle = wyp; g.fill(); g.lineWidth = sz; g.strokeStyle = TUSZ; g.stroke(); };
const Z = {   // znaki, środek w (0, 0)
  ogien(g, zimny) { g.beginPath(); g.moveTo(0, 8); g.bezierCurveTo(-9, 7, -8, -1, -3, -5); g.bezierCurveTo(-3, -2, -1, -1, 0, -3); g.bezierCurveTo(1, -7, -1, -10, 0, -13); g.bezierCurveTo(6, -9, 10, 5, 0, 8); g.closePath(); kontur(g, zimny || '#d2601a'); if (!zimny) { g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(-4, 5, -2, 0, 0.5, -3); g.bezierCurveTo(4, 1, 4, 5, 0, 6); g.fillStyle = '#f6c451'; g.fill(); } },
  byl(g) { g.beginPath(); g.arc(0, 0, 5.4, 0, 7); kontur(g, ZLOTO); g.beginPath(); g.moveTo(-2.6, 0.2); g.lineTo(-0.6, 2.4); g.lineTo(2.8, -2.4); g.lineWidth = 1.5; g.strokeStyle = '#fff3d4'; g.stroke(); },
  czeka(g) { g.setLineDash([4, 3.4]); g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fillStyle = 'rgba(238,220,184,.55)'; g.fill(); g.lineWidth = 1.7; g.strokeStyle = CZER; g.stroke(); g.setLineDash([]); g.font = '700 20px "Alegreya SC", Georgia, serif'; g.textAlign = 'center'; g.fillStyle = CZER; g.fillText('?', 0, 6.6); },
  starzec(g) { g.beginPath(); g.moveTo(-6, 8); g.quadraticCurveTo(-6, -3, 0, -9); g.quadraticCurveTo(6, -3, 6, 8); g.closePath(); kontur(g, '#5d7f96'); g.beginPath(); g.ellipse(0, -2, 2.4, 3, 0, 0, 7); g.fillStyle = '#20140a'; g.fill(); },
  ty(g, kat = -0.6) { g.save(); g.beginPath(); g.arc(0, 0, 14, 0, 7); g.fillStyle = 'rgba(238,220,184,.6)'; g.fill(); g.rotate(kat); g.beginPath(); g.moveTo(14, 0); g.lineTo(-9, 9); g.lineTo(-4, 0); g.lineTo(-9, -9); g.closePath(); g.lineWidth = 5; g.strokeStyle = PAPIER; g.stroke(); kontur(g, CZER, 1.8); g.restore(); },
};
export async function rysujMape(plotnoEkranu, gra) {
  const r = Math.min(2, Math.max(1, plotnoEkranu.clientWidth / SZ * (devicePixelRatio || 1)));
  const [perg, tusz] = await Promise.all([wczytaj('grafika/ui/mapa-pergamin.webp'), wczytaj(`grafika/ui/mapa-${MAPA}.webp`)]);
  plotnoEkranu.width = Math.round(SZ * r); plotnoEkranu.height = Math.round(WY * r); const g = plotnoEkranu.getContext('2d'); g.setTransform(plotnoEkranu.width / SZ, 0, 0, plotnoEkranu.height / WY, 0, 0); g.lineJoin = g.lineCap = 'round'; g.clearRect(0, 0, SZ, WY);
  if (perg) g.drawImage(perg, 0, 0, SZ, WY); else { g.fillStyle = PAPIER; g.fillRect(20, 20, SZ - 40, WY - 40); }
  const [w, k] = plotno(r); k.beginPath(); k.rect(X0, Y0, PW, PH); k.clip(); k.drawImage(teren(r), 0, 0, SZ, WY); if (tusz) k.drawImage(tusz, X0, Y0, PW, PH); wyblakly(k);
  g.save(); g.globalCompositeOperation = 'multiply'; g.drawImage(w, 0, 0, SZ, WY); g.restore();
  // tytuł i objaśnienia po lewej
  const [tyt, pod] = ((ROZDZIAL.mapaM || {}).tytul || ROZDZIAL.nazwa).replace('{noc}', NOC_KURHANU).split(', '), sl = tyt.split(' '), lx = 208; let y = 158;
  g.textAlign = 'center'; g.fillStyle = TUSZ; g.font = '700 34px "Alegreya SC", Georgia, serif'; for (const s of sl) { g.fillText(s, lx, y); y += 34; }
  g.lineWidth = 1.3; g.strokeStyle = TUSZ; g.beginPath(); g.moveTo(lx - 62, y - 18); g.lineTo(lx - 8, y - 18); g.moveTo(lx + 8, y - 18); g.lineTo(lx + 62, y - 18); g.stroke(); g.save(); g.translate(lx, y - 18); g.rotate(Math.PI / 4); g.strokeRect(-3.4, -3.4, 6.8, 6.8); g.restore();
  if (pod) { g.font = 'italic 19px "Alegreya SC", Georgia, serif'; g.fillText(pod.charAt(0).toUpperCase() + pod.slice(1), lx, y + 8); }
  const wGrze = [], polec = (rys, opis) => wGrze.push([rys, opis]); polec(q => Z.ty(q), 'Ty'); polec(q => Z.ogien(q), 'Ognisko'); if (MIEJSCA.some(q => gra.odkryte.includes(q.id))) polec(Z.byl, 'Obejrzane'); if (MIEJSCA.some(q => !q.opcja && !gra.odkryte.includes(q.id))) polec(Z.czeka, 'Coś tu czeka'); const st = gra.handlarz && gra.handlarz.widac > 0.5; if (st) polec(Z.starzec, 'Starzec');
  y = 640 - wGrze.length * 34; g.textAlign = 'left'; for (const [rys, opis] of wGrze) { g.save(); g.translate(146, y); rys(g); g.restore(); g.fillStyle = TUSZ; g.font = '600 17px "Alegreya SC", Georgia, serif'; g.textAlign = 'left'; g.fillText(opis, 172, y + 6); y += 34; }
  // podpisy: pierwsze wolne miejsce wokół znaku, żeby nazwy na siebie nie wchodziły
  const zaj = [], wolne = b => b[0] > X0 - 30 && b[2] < X0 + PW + 30 && b[1] > Y0 && b[3] < Y0 + PH && zaj.every(q => b[2] < q[0] || b[0] > q[2] || b[3] < q[1] || b[1] > q[3]), znak = (rys, x, y, p = 10) => { g.save(); g.translate(X(x), Y(y)); rys(g); g.restore(); zaj.push([X(x) - p, Y(y) - p, X(x) + p, Y(y) + p]); }, NAP = [];
  const podpis = (t, x, y, kol = TUSZ) => NAP.push([t, X(x), Y(y), kol]);
  if (OBOZY.length) OBOZY.forEach((o, i) => { const tu = i + 1 === NOC_KURHANU; znak(q => Z.ogien(q, tu ? null : i + 1 < NOC_KURHANU ? '#8d7a5c' : PAPIER), o.x, o.y); podpis(`Obóz ${i + 1}`, o.x, o.y, tu ? CZER : TUSZ); }); else znak(q => Z.ogien(q), OGNISKO.x, OGNISKO.y);
  for (const q of MIEJSCA) if (gra.odkryte.includes(q.id)) { znak(Z.byl, q.x, q.y, 7); podpis(nazwaMiejsca(q.nazwa), q.x, q.y); }
  const cz = MIEJSCA.filter(q => !q.opcja && !gra.odkryte.includes(q.id)).map(q => ({ x: X(q.x), y: Y(q.y) })), ogn = (OBOZY.length ? OBOZY : [OGNISKO]).map(q => ({ x: X(q.x), y: Y(q.y) - 2 }));   // v687: odsuwają się też od ognisk. v685: znaki „?” leżące na sobie (trzy w chacie) rozsuwają się, aż przestaną się stykać
  for (let n = 0; n < 40; n++) for (let i = 0; i < cz.length; i++) { for (const o of ogn) { const dx = cz[i].x - o.x || 0.1, dy = cz[i].y - o.y || 0.1, d = Math.hypot(dx, dy); if (d < 26) { cz[i].x += dx / d * (26 - d); cz[i].y += dy / d * (26 - d); } }
    for (let j = i + 1; j < cz.length; j++) { const a = cz[i], c = cz[j], dx = c.x - a.x || 0.1, dy = c.y - a.y || 0.1, d = Math.hypot(dx, dy), brak = 30 - d; if (brak > 0) { const u = dx / d * brak / 2, v = dy / d * brak / 2; a.x -= u; a.y -= v; c.x += u; c.y += v; } } }
  for (const q of cz) { g.save(); g.translate(q.x, q.y); Z.czeka(g); g.restore(); zaj.push([q.x - 14, q.y - 14, q.x + 14, q.y + 14]); }
  if (st) { znak(Z.starzec, MIEJSCE_HANDLARZA.x, MIEJSCE_HANDLARZA.y); podpis('Starzec', MIEJSCE_HANDLARZA.x, MIEJSCE_HANDLARZA.y); }
  const b = gra.bohater; znak(q => Z.ty(q, b.kat || 0), b.x, b.y, 15);
  g.font = '600 15.5px "Alegreya SC", Georgia, serif'; g.textAlign = 'left'; for (const [t, x, y, kol] of NAP) { const s = g.measureText(t).width, M = [[x - s / 2, y - 14], [x - s / 2, y + 24], [x + 13, y + 5], [x - s - 13, y + 5], [x - s / 2, y - 30], [x - s / 2, y + 40], [x + 13, y - 12], [x - s - 13, y + 22]].map(([a, d]) => [a, d - 12, a + s, d + 4]), m = M.find(wolne) || M[0]; zaj.push(m);
    g.lineWidth = 5; g.strokeStyle = 'rgba(238,220,184,.92)'; g.strokeText(t, m[0], m[3] - 4); g.fillStyle = kol; g.fillText(t, m[0], m[3] - 4); }
}
