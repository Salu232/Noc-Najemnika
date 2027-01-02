// v635 (fabula/ECHA_SNY_WYBORY.md §6, Sal zaakceptował 22 XII): strona śladów w Księdze. Jedna strona, pięć pól, wypełniają się same z tego,
// co bohater już widział. Nic nie zapisujemy osobno: wszystko liczy się z gra.poszlaki i gra.echaWidziane, więc działa też na starych zapisach.
// Każde pole: grupy (z każdej grupy wystarczy jeden ślad), ile grup trzeba, tekst pola.
export const TROPY = [
  { id: 'imiona', nazwa: 'Imiona', tekst: 'Pięć imion na belce. Te same w księdze. Piąte ktoś usunął dwa razy.', ile: 2, grupy: [['PO_IMIE'], ['BA_KSIEGA']] },
  { id: 'dziecko', nazwa: 'Dziecko', tekst: 'Ktoś niósł tędy dziecko.', ile: 3, grupy: [['PO_SLADY', 'PO_KON', 'PO_KON_ZOSTAWIONY'], ['PO_ZAB'], ['PO_AMULET', 'BA_AMULET'], ['KU_KOLYSKA']] },
  { id: 'plotno', nazwa: 'Szare płótno', tekst: 'Jeden węzeł. Jedna ręka.', ile: 2, grupy: [['PO_SZARY'], ['KU_OPASKI']] },
  { id: 'miasto', nazwa: 'Miasto', tekst: 'Wszyscy padli. Jeden został na nogach.', echa: 'rynek', innych: 3 },
  { id: 'reka', nazwa: 'Ręka', tekst: 'Trzy razy to samo: nie dawaj mu ręki.', ile: 3, grupy: [['PO_AMULET'], ['KU_KARTKA4'], ['KR_REKA']] },   // PO_AMULET dostaje się po słowach konającego Rycerza; KR_REKA: napis 5 w Krypcie (R4 §2.2), dojdzie z rozdziałem 4
];
const lista = x => Array.isArray(x) ? x : [];
export function tropGotowy(gra, t) {
  if (t.echa) { const e = lista(gra.echaWidziane); return e.includes(t.echa) && new Set(e.filter(i => i !== t.echa)).size >= t.innych; }
  const P = lista(gra.poszlaki); return t.grupy.filter(g => g.some(f => P.includes(f))).length >= t.ile;
}
// komplet pięciu pól: w finale rozdziału 4 bohater odzywa się pierwszy (§6, nagroda)
export const tropyKomplet = gra => TROPY.every(t => tropGotowy(gra, t));
