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
  wedrGoraDolFilm: { plik: 'wedrowiec-gora-dol-film', ramki: [[850,227,112,221],[1781,0,110,222],[733,0,110,223],[1893,0,109,222],[1608,227,108,220],[404,451,107,219],[513,451,107,219],[964,227,110,221],[845,0,113,223],[1076,227,114,221],[1073,451,114,217],[1718,227,114,220],[1834,227,113,220],[0,227,111,222],[960,0,108,223],[113,227,106,222],[1192,227,106,221],[0,451,106,220],[1300,227,109,221],[221,227,110,222],[333,227,113,222],[841,451,114,218],[957,451,114,218],[622,451,114,219],[1070,0,106,222],[101,0,107,224],[311,0,108,223],[421,0,108,223],[1178,0,107,222],[1287,0,106,222],[448,227,103,221],[1411,227,100,220],[1395,0,94,222],[1491,0,92,222],[108,451,92,219],[202,451,93,219],[553,227,97,221],[0,0,99,225],[210,0,99,224],[531,0,99,223],[632,0,99,223],[1585,0,97,222],[1684,0,95,222],[1513,227,93,220],[652,227,95,221],[749,227,99,221],[738,451,101,218],[297,451,105,219]],
    ax: [0.4232,0.43,0.43,0.4335,0.437,0.4242,0.4242,0.414,0.4121,0.4089,0.4058,0.4012,0.3965,0.3869,0.3801,0.3781,0.3864,0.3946,0.4093,0.414,0.4199,0.4212,0.4212,0.4244,0.4174,0.4221,0.435,0.4431,0.4631,0.4752,0.5,0.5132,0.5374,0.5476,0.5476,0.5519,0.5591,0.558,0.5531,0.5402,0.5265,0.5045,0.4954,0.4858,0.4676,0.4469,0.4391,0.4244],
    ay: [1.0,0.996,0.9921,0.9881,0.988,0.988,0.988,0.9841,0.9802,0.992,1.0121,1.004,1.004,0.996,0.9881,0.9841,0.9841,0.984,0.9801,0.9802,0.9841,1.004,1.0121,1.008,0.9841,0.9724,0.9802,0.9842,0.9921,0.996,1.004,1.008,1.0,0.996,1.0,0.996,0.9841,0.9688,0.9725,0.9842,0.9881,0.996,1.0,1.008,1.004,1.0,1.0081,0.996] },   // v816: chód z dwóch filmów Flow (Sal, 28.12): 24 klatki tyłem, 24 przodem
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
