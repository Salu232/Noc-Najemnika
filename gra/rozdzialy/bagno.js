// Rozdział 2: Bagno wiedźmy. Opis rozdziału jako dane (E0.3).
// Fale bagna (27 XI 22:35, Patryk: „nie dodawaj potworów z polany, co najwyżej wiedźmy, to nowy rozdział”).
// 22:35, Patryk: „robiliśmy już potwory na bagna”: topielce (z wody), pełzacze i wiedźmy (z portali), na końcu wiedźma bagna.
// Upiór (WROGOWIE.upior) jest w kodzie, ale w żadnej fali. Złość jak na polanie.
// Do 22:35 było tu: fale z polany (ghule, bestie, kolos, rycerz) i doklejone topielce 3, 5, 7, 4.
import polana from './polana.js';
const ETAPY = polana.fale.slice();   // E0.3b: fale bagna to fale polany z podmienionymi potworami, liczbami i tekstami
const W = ['zachod', 'wschod', 'poludnie'];
ETAPY[0] = { ...ETAPY[0], nazwa: 'Coś w wodzie', mysl: 'Woda bulgocze. Coś pod nią idzie.',
  // v221 (Patryk, bagno walka 7: fale 1–3 za łatwe, fala 1 trwała 30 s): było 1.0/1.05/0.9/0.95, 7 topielców i pełzacz
  // v222b (Patryk, 2 XII: „1 i 2 są słabe, dopiero od 3 coś lepiej”): więcej naraz i oskrzydlenie w drugim rzucie, zamiast dużo szybszych potworów (ciasno)
  zlosc: { szybkosc: 1.1, odpoczynek: 0.9, zycie: 1.15, obrazenia: 1.15 },   // v221b 1.06/0.98/1.0/1.0; v221b (Patryk: na bagnie mało miejsca na uniki): było 1.12/0.9/1.05/1.05
  grupy: [{ typ: 'topielec', ile: 9, z: ['woda'], co: 0.95, od: 2 }, { typ: 'pelzacz', ile: 2, z: W, co: 3, od: 5 },
    { typ: 'topielec', ile: 5, z: ['woda'], co: 0.7, gdy: 3 }, { typ: 'pelzacz', ile: 2, z: W, co: 0.5, od: 2, gdy: 3 }] };   // v222b: było 8+2, potem 3+1   // v195d (Antigravity): 8, w tym jeden pancerny pełzacz (v195b: 7 co 2,4 s)   // 27 XI: sam topielec, żeby gracz nauczył się chwytu
ETAPY[1] = { ...ETAPY[1], nazwa: 'Wiedźmy', mysl: 'We mgle ktoś śpiewa. Kilka głosów naraz.',
  przed: ['Bagno oddycha. Słyszę je pod deskami.', 'Topielce wracają do wody, ale nie odpływają.', 'Pochodnie. Póki płoną, woda jest spokojniejsza.'],
  zlosc: { szybkosc: 1.19, odpoczynek: 0.69, zycie: 1.4, obrazenia: 1.27 },   // v222b: było 1.17/0.72/1.35/1.24; v221b: środek (v195d 1.15/0.74/1.3/1.22, v221 1.22/0.66/1.45/1.3); 17 potworów
  grupy: [{ typ: 'topielec', ile: 7, z: ['woda'], co: 1.1, od: 2 }, { typ: 'pelzacz', ile: 2, z: W, co: 4, od: 4 }, { typ: 'wiedzma', ile: 2, z: W, co: 7, od: 6 },
    { typ: 'topielec', ile: 6, z: ['woda'], co: 0.8, gdy: 3 }, { typ: 'pelzacz', ile: 1, z: W, co: 0, od: 2, gdy: 3 }, { typ: 'wiedzma', ile: 2, z: W, co: 3, od: 3, gdy: 3 }] };   // v222b: fala wiedźm, 4 zamiast 2   // v195d: 14 w dwóch rzutach   // v195b: było 7 topielców co 2,6 s, 2 pełzacze
ETAPY[2] = { ...ETAPY[2], nazwa: 'Bagno wstaje', mysl: 'Wszystko, co tu utonęło, idzie po mnie.',
  przed: ['Cisza. Za cicha.', 'Ręka pali. Czuję je w wodzie, zanim wyjdą.', 'Z chaty patrzy światło. Ona na to czeka.'],
  zlosc: { szybkosc: 1.22, odpoczynek: 0.64, zycie: 1.45, obrazenia: 1.32 },   // v221b: łagodniej niż 3. fala polany (ciasno); 17 potworów (v195d 15, v221 20)
  grupy: [{ typ: 'topielec', ile: 7, z: ['woda'], co: 1.1, od: 2 }, { typ: 'pelzacz', ile: 2, z: W, co: 4, od: 4 }, { typ: 'wiedzma', ile: 1, z: W, co: 0, od: 7 },
    { typ: 'utopiec', ile: 1, z: ['woda'], co: 0, gdy: 3 }, { typ: 'topielec', ile: 4, z: ['woda'], co: 0.9, od: 1, gdy: 3 }, { typ: 'wiedzma', ile: 1, z: W, co: 0, od: 4, gdy: 3 }] };   // v195d: mini-boss utopiec z obstawą w drugim rzucie
ETAPY[3] = {
  nazwa: 'Wiedźma',
  mysl: 'Mgła przed chatą gęstnieje. Ktoś w niej stoi.',
  przerwa: 30,
  przed: ['Cicho. Nawet żaby przestały.', 'W chacie pali się światło. Wcześniej go nie było.', 'Ona tam jest. Czeka, aż przyjdą wszystkie.'],
  zlosc: { szybkosc: 1.28, odpoczynek: 0.55, zycie: 1.5, obrazenia: 1.45 },
  grupy: [
    { typ: 'czarownica', ile: 1, z: ['boss'], co: 0, od: 3 },
    { typ: 'topielec', ile: 6, z: ['woda'], co: 3.2, od: 8 },
    { typ: 'pelzacz', ile: 2, z: W, co: 10, od: 12 },
    { typ: 'utopiec', ile: 1, z: ['woda'], co: 0, od: 25 },
  ],
};

export default {
  id: 'bagno', numer: 2, akt: 1,
  nazwa: 'Bagno wiedźmy',
  noce: 1,
  rano: { dalej: 'kurhan', warunki: ['boss', 'rozmowa'] },   // po wiedźmie i rozmowie z nią
  grafika: { ziemia: 'ziemia-bagno.webp', drogaKafel: 'droga-kafel.webp', paralaksa: 'bagno', portal: 'portal-wir' },
  prolog: { tekst: 'prologBagno', glos: 'bagno-', tlo: null },
  dzwiek: { zestaw: 'bagno', ambient: 'bagno-ambient', odglosy: ['zaba-kumkanie', 'kociol-bulgot'], wilk: false },
  fale: ETAPY,
};
