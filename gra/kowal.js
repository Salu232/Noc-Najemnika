// v571 (Sal, wzorzec A1 Karawana): Kowal z wzorca przy swoim kowadle. Stoi przy nim między falami (wtedy działa „E: Kowal”), na czas walki schodzi z placu. Kowadło zostaje zawsze.
// Obrazki wycina narzedzia/plac/karawana-czysc.py; [x, y] = lewy górny róg w pikselach wzorca, stopa pieńka w (583, 838). Skala: Kowal ma około 103 j. wzrostu (bohater 91).
const SK = 0.6 / 1.344, STOPA = [583, 838], RZ = { 'kowal-przy-kowadle': [504.5, 641.4], 'kowal-kuznia': [535.7, 725.4], 'kowal-iskry': [558, 697.9] };
export function zrobKowala(P, TEX_CIEN, tint = 0xb6b7b8) {
  const c = new P.Container(), czl = new P.Container(), sp = {}, cien = (x, y, w, h, a, g) => { const s = new P.Sprite(TEX_CIEN); s.anchor.set(0.5); s.width = w; s.height = h; s.alpha = a; s.position.set(x, y); g.addChild(s); };
  cien(0, -2, 78, 26, 0.8, c); cien(0, 2, 56, 14, 0.9, c); cien(-36, -14, 50, 18, 0.75, czl); c.addChild(czl);
  for (const n in RZ) { const s = sp[n] = P.Sprite.from(new URL(`../grafika/kurhan/${n}.webp`, import.meta.url).href); s.scale.set(SK); s.position.set((RZ[n][0] - STOPA[0]) * 0.6, (RZ[n][1] - STOPA[1]) * 0.6); if (n !== 'kowal-iskry') s.tint = tint; (n === 'kowal-przy-kowadle' ? czl : c).addChild(s); }
  const k = sp['kowal-przy-kowadle'], is = sp['kowal-iskry'], y0 = k.y; let jest = 1;
  return { c, krok(dt, czas, widac) {
    jest += ((widac ? 1 : 0) - jest) * Math.min(1, dt * 2.4); czl.alpha = jest; czl.visible = jest > 0.02;
    const o = Math.sin(czas * 1.5) * 0.5 + 0.5; k.scale.y = SK * (1 + 0.010 * o); k.y = y0 - 104 * 0.010 * o;   // oddech: stopy stoją w miejscu
    is.visible = czl.visible; is.alpha = jest * (0.62 + 0.24 * Math.sin(czas * 11) * Math.sin(czas * 7.3) + 0.14 * Math.sin(czas * 23));
  } };
}
