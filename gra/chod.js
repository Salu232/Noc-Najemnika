// v734 (plan animacji Sala, krok 2): stopy i pętle chodu. Liczy narzedzia/animacje/chod.py, tu tylko wynik.
// od, do: która część filmu jest pętlą (ostatnia klatka przechodzi w pierwszą bez przeskoku); droga: ile jednostek świata na jedną pętlę (stopa ma stać w miejscu, a nie jechać);
// dol: o ile pikseli arkusza podnieść klatkę, żeby stopa stała na ziemi; wst: klatki pośrednie na szwie, z grafika/chod-wstawki.webp [x, y, w, h, ax, ay]
export const CHOD = {
  rycerz: { chod: {od: 6, do: 19, droga: 75, dol: [1.0, 0.2, -0.5, 0.3, -0.5, -1.3, 2.0, 1.5, 2.0, 4.0, 4.5, 3.8, 3.0, 2.3]}, chod2: {od: 18, do: 28, droga: 75, dol: [3.3, 5.7, 4.7, 3.5, 2.0, 1.5, 4.0, 5.5, 4.3, 3.0, 1.7]} },
  kolos: { chod: {od: 0, do: 19, droga: 75, dol: [0.0, 0.0, -0.5, -0.9, -1.4, -1.9, -1.9, 0.0, 1.9, 4.3, 3.8, 3.3, 2.9, 2.4, 1.9, 1.4, 1.0, 0.5, 0.0, 0.5]} },
  utopiec: { chod: {od: 0, do: 23, droga: 62, dol: [0.2, 0.8, -0.2, 0.8, 0.8, 0.8, 0.8, -1.2, -2.6, -4.4, -5.2, -5.0, -3.8, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.2], wst: [[2, 2, 128, 130, 0.1719, 0.9923]]} },
  wiedzma: { chod: {od: 0, do: 19, droga: 57, wst: [[134, 2, 146, 137, 0.4041, 1.0], [284, 2, 146, 137, 0.411, 1.0], [434, 2, 144, 137, 0.4167, 1.0]]} },
  wedrowiec: { chod: {od: 8, do: 20, droga: 59, dol: [-1.2, -0.4, 0.4, 0.4, 0.4, 0.4, 0.0, 0.0, 0.0, -1.6, -1.6, -1.2, -1.2]} },
  bestia: { chod: {od: 9, do: 16, droga: 110} },
  pelzacz: { chod: {od: 19, do: 28, droga: 41} },
  szermierz: { chod: {od: 3, do: 12, droga: 70} },
};
export function poprawChod(P, filmW) {
  const wst = [];
  for (const [n, C] of Object.entries(CHOD)) { const fw = filmW[n]; if (!fw || !fw.k || !fw.anim) continue; fw.anim = { ...fw.anim };
    for (const [a, c] of Object.entries(C)) { const l = fw.anim[a]; if (!l || l.length <= c.do) continue;   // inny arkusz: chodzi po staremu
      const ile = l.length, p = l.slice(c.od, c.do + 1); fw.anim[a] = p; if (c.dol) p.forEach((id, i) => { const f = fw.k[id]; f.ay += c.dol[i] / f.h; });
      if (a === 'chod') fw.ulCh = p.length / ile;   // towarzysz i zjawy liczą krok sami: jaka część dawnej pętli została
      if (a === 'chod' && fw.drogaChod) fw.drogaChod = c.droga; else fw.droga = c.droga;
      if (c.wst) wst.push([fw, a, n, c.wst]); } }
  if (!wst.length) return;
  const im = new Image(); im.onload = () => { const bt = P.BaseTexture.from(im); bt.mipmap = P.MIPMAP_MODES.ON;
    for (const [fw, a, n, W] of wst) { const id = W.map(([x, y, w, h, ax, ay], i) => { const q = 'wst-' + n + i; fw.k[q] = { x, y, w, h, ax, ay, t: new P.Texture(bt, new P.Rectangle(x, y, w, h)) }; return q; }); fw.anim[a] = [...fw.anim[a], ...id]; } };
  im.onerror = () => console.warn('[v734] brak grafika/chod-wstawki.webp'); im.src = new URL('../grafika/chod-wstawki.webp', import.meta.url).href;
}
