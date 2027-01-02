// v632 (Sal: „dobre by było zostawianie śladów na tym błocie”): odciski butów w błocie. Każdy krok na podwórku, drodze albo wydeptanej ścieżce
// zostawia wgłębienie (ciemna podeszwa i obcas, jasny mokry rant od dołu), które deszcz powoli rozmywa. Poza błotem stopa() oddaje false.
const F = 0.62;   // skrót ziemi w pionie
function odcisk() {   // but czubkiem w prawo, 64 × 36
  const c = document.createElement('canvas'); c.width = 64; c.height = 36; const g = c.getContext('2d');
  const but = (dx, dy, m = 0) => { g.beginPath(); g.ellipse(40 + dx, 17 + dy, 16 - m, 8.6 - m, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(15 + dx, 17 + dy, 8.8 - m, 7.2 - m, 0, 0, 7); g.fill(); };
  g.filter = 'blur(1.6px)'; g.fillStyle = 'rgba(150,128,98,0.5)'; but(0.6, 3.4);   // wypchnięte błoto łapie światło
  g.filter = 'blur(2.2px)'; g.fillStyle = 'rgba(22,16,10,0.85)'; but(0, 0);   // v783 (Grok: „ciemne owale jak naklejki”): odcisk rozmyty, bez ostrego brzegu
  g.filter = 'blur(1.6px)'; g.fillStyle = 'rgba(58,47,34,0.6)'; but(0, 1.6, 3.4);   // mokre dno; v655: brązowe jak błoto (szarosine wyglądało jak kamyki)
  return c;
}
const odOdcinka = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); };
// v783 (Sal: „źle wygląda ten ślad na moście”): na kamiennym pokładzie mostku nie zostaje żaden odcisk
const wWiel = (x, y, w) => { let c = false; for (let i = 0, j = w.length - 1; i < w.length; j = i++) if ((w[i][1] > y) !== (w[j][1] > y) && x < (w[j][0] - w[i][0]) * (y - w[i][1]) / (w[j][1] - w[i][1]) + w[i][0]) c = !c; return c; };
export function zrobSladyBloto(P, U, droga, sciezki, naObrazie = null) {   // naObrazie(x, y): true = malowane błoto lokacji, false = kamień albo woda, null = brak malunku (v679)
  const C = new P.Container(), tex = P.Texture.from(odcisk()), L = [], wolne = []; C.scale.y = F; C.eventMode = 'none';
  const wKamieniu = (x, y) => U.kamien.some(w => wWiel(x, y, w));
  const linie = [{ p: droga.map(q => [q.x, q.y]), r: U.droga }, ...sciezki.map(s => ({ p: s.pkt, r: s.szer * 0.6 }))], [px, py, rx, ry] = U.plac || [0, 0, 1, 1];
  const bloto = (x, y) => { const o = naObrazie && naObrazie(x, y); return o == null ? naDrodze(x, y) : o; }, naDrodze = (x, y) => (!!U.plac && Math.hypot((x - px) / rx, (y - py) / ry) < 1) || linie.some(l => { for (let i = 1; i < l.p.length; i++) if (odOdcinka(x, y, l.p[i - 1], l.p[i]) < l.r) return true; return false; });
  return { C, bloto,
    stopa(x, y, dx, dy, strona, sila = 1) {
      if (U.kamien && wKamieniu(x, y)) return true; if (!bloto(x, y)) return false;
      if (L.length >= U.ile) { const s = L.shift(); s.sp.visible = false; wolne.push(s.sp); }
      const sp = wolne.pop() || C.addChild(new P.Sprite(tex)); sp.anchor.set(0.5); sp.visible = true; sp.position.set(x, y / F); sp.rotation = Math.atan2(dy / F, dx) + strona * 0.12; sp.scale.set(0.38 * sila, 0.50 * strona); L.push({ sp, t: 0, a: U.alfa * (0.8 + Math.random() * 0.2) }); return true;
    },
    tik(dt) { for (let i = L.length - 1; i >= 0; i--) { const s = L[i], q = (s.t += dt) / U.czas; if (q >= 1) { s.sp.visible = false; wolne.push(s.sp); L.splice(i, 1); continue; } s.sp.alpha = s.a * Math.min(1, (1 - q) * 1.6); } } };
}
// v679 (Sal: „żeby ślady na błocie były”): które miejsca malowanych lokacji to błoto. Czyta obrazek raz, w małej skali: brąz = błoto, zieleń, szarość i błękit = nie.
export function blotoObrazow(wzorce, obrazy) {
  const L = []; const M = 6;
  for (const w of wzorce) { const im = obrazy['wz-' + w.id]; if (!im) continue; L.push({ w, im, x1: w.x + im.width * w.kx, y1: w.y + im.height * w.ky, d: null }); }
  return (x, y) => {
    let wyn = null;
    for (const q of L) { if (x < q.w.x || y < q.w.y || x >= q.x1 || y >= q.y1) continue;
      if (!q.d) try { const c = document.createElement('canvas'); c.width = Math.ceil(q.im.width / M); c.height = Math.ceil(q.im.height / M); const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(q.im, 0, 0, c.width, c.height); q.d = g.getImageData(0, 0, c.width, c.height); } catch (e) { q.d = { data: null }; }
      if (!q.d.data) continue; const i = (Math.min(q.d.height - 1, Math.floor((y - q.w.y) / q.w.ky / M)) * q.d.width + Math.min(q.d.width - 1, Math.floor((x - q.w.x) / q.w.kx / M))) * 4, D = q.d.data;
      if (D[i + 3] < 170) continue; wyn = D[i] > D[i + 2] * 1.1 && D[i] > D[i + 1] * 1.015; }
    return wyn;
  };
}
