// v654 (Sal: „tu nie widać bohatera za studnią”): prześwit w zasłonach wzorców (młyn, grobowiec, wóz, kamień z runą, menhiry).
// Zasłona jest pocięta na pionowe paski. Gdy pasek stoi przed postacią i zakrywa ją prawie całą, blednie kawałek zasłony wokół niej, a reszta zostaje.
// Płoty, barierki i arkady mają dziury: postać widać przez nie i tak, więc nie bledną. Ile pasek zasłania, czytamy raz z obrazka.
// Obiekty z wnetrza (chata, wiata, kaplica) mają własne zasady w rysowanie.js i tu nie trafiają, chyba że wzorzec ma „przeswit: true” (v680: strażnica, bo za wieżą da się chodzić).
// v680: pod zasłoną jest już ziemia (narzedzia/plac/podspod.py), więc blednie mocno i szeroko: widać bohatera na trawie za wieżą, a nie ducha na dachu
export const PRZESWIT = { min: 0.18, pelny: 90, brzeg: 230, wysokosci: [16, 40, 64, 88], polowa: 15, wlacz: 0.7, wylacz: 0.45, zasieg: 900, postaci: 6,
  wiata: 0.66,   // v820 (Sal, zrzut 29 XII: „wygląda jakby był na dachu”): pod daszkiem wiaty przy chacie nie ma namalowanego wnętrza, więc daszek zostaje mocny i widać, że bohater stoi pod nim
  wiataMlyn: [0.18, 34, 84],   // v882 (Sal): wiata przy młynie blednie tylko tuż przy bohaterze; wcześniej wystarczyło stanąć obok słupa, żeby skrzynie i worki zrobiły się półprzezroczyste
  wrog: [0.5, 60, 150] };   // v697 (Sal, nagranie 24 XII: wróg „na” kamieniu runicznym): za wrogiem zasłona blednie tylko do połowy i wąsko, więc widać, że stoi z tyłu
export function zrobPrzeswit() {
  const paski = [], RZ = 8; const schowani = new WeakSet(); let blisko = [], odl = 0, pl = null;
  const krycie = (q, im = q.obraz) => {   // średnia nieprzezroczystość paska co 8 px obrazka, od góry
    if (q.kr) return q.kr; const n = Math.max(1, Math.ceil(q.ah / RZ));
    if (!pl) { pl = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); }
    pl.canvas.width = 4; pl.canvas.height = n; q.kr = new Float32Array(n);
    try { pl.drawImage(im, q.ax, q.ay, q.aw, q.ah, 0, 0, 4, n); const d = pl.getImageData(0, 0, 4, n).data; for (let i = 0; i < n; i++) q.kr[i] = (d[i * 16 + 3] + d[i * 16 + 7] + d[i * 16 + 11] + d[i * 16 + 15]) / 1020; } catch (e) { /* obrazek nie do odczytu: pasek nie blednie */ }
    return q.kr;
  };
  // v862 (Sal: „lekko przycina”): pierwszy odczyt arkusza rozpakowywał go w środku gry (ok. 50 ms na arkusz, przy pierwszym wejściu za budynek).
  // Teraz arkusze rozpakowują się po kolei w tle zaraz po wczytaniu mapy, a krycie wszystkich pasków jest gotowe zawczasu.
  let kolejka = null; const naprzod = () => { const im = kolejka.shift(); if (!im) return; const dalej = () => setTimeout(naprzod, 60), l = paski.filter(q => q.obraz === im && !q.kr); if (!l.length) { dalej(); return; }
    createImageBitmap(im).then(b => { let i = 0; const czesc = () => { const t = performance.now(); while (i < l.length && performance.now() - t < 2) krycie(l[i++], b); if (i < l.length) setTimeout(czesc, 16); else { b.close(); dalej(); } }; czesc(); }).catch(dalej); };
  const zakrywa = (q, y) => { if (y <= q.y0 || y >= q.y1) return 0; const k = krycie(q); return k[Math.min(k.length - 1, Math.floor((y - q.y0) / (q.y1 - q.y0) * k.length))]; };
  return {
    dodaj(s, obraz, ax, ay, aw, ah, z, waski) { paski.push({ s, obraz, ax, ay, aw, ah, z, waski, pelny: s.texture, x0: s.x, x1: s.x + aw * s.scale.x, y0: s.y, y1: s.y + ah * s.scale.y, a: 1, kr: null }); },
    krok(dt, bohater, inni) {
      const W = PRZESWIT; odl -= dt; if (!kolejka && globalThis.createImageBitmap) { kolejka = [...new Set(paski.map(q => q.obraz))]; setTimeout(naprzod, 300); }
      if (odl <= 0) { odl = 0.4; const nowe = paski.filter(q => q.a < 1 || (Math.abs(q.x0 - bohater.x) < W.zasieg && Math.abs(q.z - bohater.y) < W.zasieg)); blisko = nowe; }
      const kto = [bohater, ...inni.filter(e => e !== bohater && e.stan !== 'martwy' && Math.abs(e.x - bohater.x) < 620 && Math.abs(e.y - bohater.y) < 420).slice(0, W.postaci)];
      for (const q of blisko) q.cel = 1;
      for (const p of kto) {
        const przed = blisko.filter(q => q.z > p.y + 1 && q.x1 > p.x - W.brzeg && q.x0 < p.x + W.brzeg && q.y0 < p.y + 40 && q.y1 > p.y - 100);
        let suma = 0; if (przed.length) for (const h of W.wysokosci) for (const dx of [-W.polowa, 0, W.polowa]) { let m = 0; for (const q of przed) if (q.x0 <= p.x + dx && q.x1 > p.x + dx) m = Math.max(m, zakrywa(q, p.y - h)); suma += m; }
        const ile = suma / (W.wysokosci.length * 3), prog = przed.reduce((m, q) => q.s.przProg && q.x0 < p.x + 22 && q.x1 > p.x - 22 ? Math.min(m, q.s.przProg) : m, W.wlacz), za = ile > (schowani.has(p) ? Math.min(W.wylacz, prog * 0.6) : prog);   // v879 (Sal: „nie widać bohatera, jak masz ten daszek na drewno”): niski daszek blednie, gdy zakryje choć ćwierć postaci
        schowani[za ? 'add' : 'delete'](p);
        if (za) for (const q of przed) { if (ile <= W.wylacz && !q.s.przProg) continue; const d = Math.abs((q.x0 + q.x1) / 2 - p.x), [mn, pel, brz] = p !== bohater ? W.wrog : q.s.przProg ? W.wiataMlyn : [W.min, W.pelny, W.brzeg]; q.cel = Math.min(q.cel, Math.max(q.s.przMin || 0, d < pel ? mn : d < brz ? mn + (d - pel) / (brz - pel) * (1 - mn) : 1)); }
      }
      for (const q of blisko) { if (q.a === q.cel) continue; q.a += (q.cel - q.a) * Math.min(1, dt * 8); if (Math.abs(q.a - q.cel) < 0.012) q.a = q.cel; q.s.prz = q.a; q.s.alpha = q.s.wn ? Math.min(q.a, q.s.wn.a) : q.a; const t = q.s.alpha === 1 ? q.pelny : q.waski; if (q.s.texture !== t) q.s.texture = t; }
    },
  };
}
