// v523 (Tura 1, pkt 4): arkusze Atiego z C:\sal\materialy\gotowe_do_wpiecia, pocięte na paski w grafika/ati/*.webp
// (każdy element przycięty do treści i zmniejszony; ramki [x, y, w, h] w pikselach paska). Kolejność elementów jak na arkuszu.
// v526: wedrowiec_chod_gora_dol (arkusz od Sala, 19 XII) wpięty jako wedrGoraDol: klatki 1–3 tyłem (idzie w górę), 4–6 przodem (w dół).
export const ARKUSZE_ATI = {
  brzeg: { plik: 'bagno-brzeg-szuwary-bloto', ramki: [[0, 0, 220, 215], [224, 0, 220, 184], [448, 0, 220, 181], [672, 0, 220, 153]] },   // trzciny, korzeń, paproć, kamień z mchem
  tafla: { plik: 'bagno-tafla-detale', ramki: [[0, 0, 220, 145], [224, 0, 220, 135], [448, 0, 220, 148], [672, 0, 220, 140]] },          // lilie, gałąź, ściółka, kamień w wodzie
  gruz: { plik: 'gruz-wtopienie-mur', ramki: [[0, 0, 220, 122], [224, 0, 220, 149], [448, 0, 220, 142]] },
  kepki: { plik: 'kepki-wtapianie-trawa-mech', ramki: [[0, 0, 200, 87], [204, 0, 200, 79], [408, 0, 200, 85], [612, 0, 200, 85], [816, 0, 200, 78], [1020, 0, 200, 81]] },
  podnoze: { plik: 'kopiec-podnoze-kamienie', ramki: [[0, 0, 240, 141], [244, 0, 240, 161], [488, 0, 240, 151]] },
  laty: { plik: 'laty-traktu-bloto', ramki: [[0, 0, 300, 233], [304, 0, 300, 252], [608, 0, 300, 241], [912, 0, 300, 247]] },
  plytyGrob: { plik: 'plyty-grobowiec-kurhan', ramki: [[0, 0, 300, 245], [304, 0, 300, 227], [608, 0, 300, 245], [912, 0, 300, 252]] },
  plytySciezka: { plik: 'plyty-sciezka-kurhan', ramki: [[0, 0, 280, 222], [284, 0, 280, 214], [568, 0, 280, 231], [852, 0, 280, 239]] },
  // v526: ay = linia stóp w klatce (stopa na ziemi), postać wyśrodkowana w poziomie (ax 0,5)
  wedrGoraDol: { plik: 'wedrowiec-gora-dol', ramki: [[0, 0, 140, 247], [144, 0, 140, 247], [288, 0, 140, 247], [432, 0, 140, 247], [576, 0, 140, 247], [720, 0, 140, 247]],
    ay: [0.9879, 0.9717, 0.9899, 0.9939, 0.9939, 0.9939] },
  prog: { plik: 'prog-kamienny-kurhan', ramki: [[0, 0, 300, 182], [304, 0, 300, 194]] },
};

// Wczytuje pasek i oddaje tablicę tekstur (po jednej na element). Brak pliku: pusta tablica, mapa rysuje się bez tych detali.
export function zaladujAti(P, nazwa) {
  const A = ARKUSZE_ATI[nazwa];
  return new Promise(ok => {
    const im = new Image();
    im.onload = () => { try { const bt = P.BaseTexture.from(im); bt.mipmap = P.MIPMAP_MODES.ON; ok(A.ramki.map(([x, y, w, h]) => new P.Texture(bt, new P.Rectangle(x, y, w, h)))); } catch (e) { ok([]); } };
    im.onerror = () => { console.warn('[ATI] brak arkusza:', A.plik); ok([]); };
    im.src = new URL(`../grafika/ati/${A.plik}.webp`, import.meta.url).href;
  });
}
