// Rozdział 3: Kurhan, 4 noce w 4 obozach. Opis rozdziału jako dane (E0.3).
// v231 (Patryk: „miało być etapowo, aż się dojdzie do kurhanu”): Kurhan to cztery noce, każda w innym obozie. Na razie potwory
// zastępcze z polany (ghul za umarlaka, wiedźma za upiora, kolos za ożywiony posąg), bo filmy potworów Kurhanu jeszcze nie przyszły.
// Fale wzięte z polany (sprawdzone w grze), krótsze noce: 2, 2, 2 i 3 fale; v240: trzecia fala nocy 4 to zdrada wędrowca (boss).
import polana from './polana.js';
const ETAPY = polana.fale;   // E0.3b: noce Kurhanu biorą kopie fal polany (p1–p3) i podmieniają w nich wszystko, co trzeba
const noceFal = (() => {
  const [p1, p2, p3] = ETAPY.slice(0, 3).map(e => ({ ...e }));
  const kolosy = { ...p3, nazwa: 'Kamienie wstają', mysl: 'Ziemia drży. Coś ciężkiego idzie od kopca.', przerwa: 26,
    przed: ['Wszystko, co tu pochowano, wstaje.', 'Jeszcze jedna fala. Wytrzymaj do świtu.', 'Ręka płonie tak, że ledwo trzymam miecz.'],
    grupy: [{ typ: 'ghul', ile: 5, z: ['zachod', 'wschod'], co: 0.7 }, { typ: 'kolos', ile: 1, z: ['poludnie'], co: 0, od: 4 }, { typ: 'wiedzma', ile: 1, z: ['wschod'], co: 0, od: 8 },
      { typ: 'kolos', ile: 1, z: ['zachod'], co: 0, gdy: 2 }, { typ: 'ghul', ile: 6, z: ['poludnie', 'wschod'], co: 0.6, od: 1, gdy: 2 }, { typ: 'bestia', ile: 2, z: ['zachod', 'poludnie'], co: 2, od: 3, gdy: 2 }] };
  // v238: wszystkie myśli nocy Kurhanu własne (wcześniej część przechodziła z polany, np. o karczmarce), lista do nagrania: KURHAN_GLOSY_3.md
  // v251 (Ati i Claude, Patryk 3 XII: „miacie całkowitą racje”): mocniej, ale nie grubiej. Więcej słabych umarlaków naraz z 2–3 stron
  // (padają od 1–2 cięć: życie najwyżej ×1,15), mało ciężkich. Przyrost z nocą: ok. +20%, +30%, +40%. Typy już kurhanowe.
  const U = (ile, od = 0, co = 0.5, gdy) => ({ typ: 'umarlak', ile, z: ['zachod', 'wschod', 'poludnie'], co, od, ...(gdy != null ? { gdy } : {}) });
  const J = (typ, ile = 1, od = 0, co = 0, gdy) => ({ typ, ile, z: ['poludnie'], co, od, ...(gdy != null ? { gdy } : {}) });
  const N = (sz, odp, zy, ob) => ({ szybkosc: sz, odpoczynek: odp, zycie: zy, obrazenia: ob });
  // v252 (Patryk, 3 XII po teście: „te fale faktycznie słabe”): wszystko mocniej. Więcej umarlaków naraz (co 0,35 s),
  // szermierze wracają w każdej fali, szybsze i częstsze ciosy. Życie dalej najwyżej ×1,15 (1–2 cięcia).
  const S = (ile = 1, od = 0, co = 3, gdy) => J('szermierz', ile, od, co, gdy);
  const NOCE = [
    [{ ...p1, nazwa: 'Umarli z karawany', mysl: 'Pod plandeką coś się rusza. Kupcy nie odeszli daleko.', przed: [], zlosc: N(1.3, 0.7, 1.05, 1.3),
       grupy: [U(7, 0, 0.35), U(7, 0.2, 0.35), S(1, 6), U(7, 0, 0.4, 4), S(1, 2, 0, 4)] },
     { ...p2, nazwa: 'Więcej', mysl: 'Woźnice wstają spod wozu. Trzymaj się ognia.', przed: ['Kupcy. Woźnice. Wszyscy wrócili.', 'Ktoś ich tu zabił i zostawił, żeby wstali.', 'Drewno do ognia. Do świtu jeszcze daleko.'],
       zlosc: N(1.32, 0.66, 1.1, 1.35), grupy: [U(8, 0, 0.35), U(8, 0.2, 0.35), J('upior', 1, 4), S(1, 7), U(7, 0, 0.35, 5), S(2, 2, 3, 5)] }],
    [{ ...p2, nazwa: 'Ruiny', mysl: 'Między murami szura. Miasto nie śpi.', przed: [], zlosc: N(1.33, 0.64, 1.1, 1.38),
       grupy: [U(6, 0, 0.35), U(6, 0.2, 0.35), U(6, 0.4, 0.35), J('upior', 1, 4), S(1, 6), U(7, 0, 0.35, 5), J('upior', 1, 2, 0, 5), S(1, 4, 0, 5)] },
     { ...p3, nazwa: 'Miasto wstaje', mysl: 'Idą z każdej ulicy naraz.', przed: ['Tu mieszkały setki ludzi.', 'Wszyscy w jedną noc, jak na cmentarzu.', 'Dzwon w katedrze. Nikt go nie ciągnie.'],
       zlosc: N(1.35, 0.62, 1.12, 1.42), grupy: [U(7, 0, 0.35), U(7, 0.2, 0.35), U(7, 0.4, 0.35), J('upior', 2, 3, 3), S(1, 6), J('posag', 1, 0, 0, 5), S(1, 3, 0, 5), U(8, 1, 0.35, 5)] }],
    [{ ...p3, nazwa: 'Grobowiec', mysl: 'Drzwi grobowca zgrzytnęły. Same.', przed: [], zlosc: N(1.37, 0.6, 1.13, 1.45),
       grupy: [U(7, 0, 0.35), U(7, 0.2, 0.35), U(7, 0.4, 0.35), J('upior', 2, 4, 3), S(1, 6), U(8, 0, 0.35, 5), J('upior', 1, 2, 0, 5), S(1, 3, 0, 5)] },
     { ...kolosy, nazwa: 'Strażnicy', mysl: 'Posągi przy wejściu. Przed chwilą stały inaczej.', przed: ['Groby wokół rozkopane od środka.', 'Ręka pali. Czuję je w niej, zanim je zobaczę.', 'Jeszcze jedna fala. Wytrzymaj do świtu.'],
       zlosc: N(1.4, 0.58, 1.15, 1.5), grupy: [U(7, 0, 0.35), U(7, 0.2, 0.35), U(7, 0.4, 0.35), J('posag', 1, 3), J('posag', 1, 8), J('upior', 2, 5, 3), S(1, 10), U(8, 0, 0.35, 5), S(1, 3, 0, 5)] }],
    [{ ...p2, nazwa: 'Pod kopcem', mysl: 'Kamień ze znakiem świeci. Coś go woła.', przed: [], zlosc: N(1.37, 0.6, 1.13, 1.45),
       grupy: [U(6, 0, 0.35), U(6, 0.2, 0.35), U(6, 0.4, 0.35), J('upior', 1, 4), S(1, 6), U(7, 0, 0.35, 4), S(1, 2, 0, 4)] },
     { ...p3, nazwa: 'Z kopca', mysl: 'Kopiec otwiera się od środka.', przed: ['Kopiec oddycha. Czuję to w ręce.', 'Ostatnia noc. Potem do środka.', 'Nie oglądaj się. Tnij.'],
       zlosc: N(1.42, 0.56, 1.15, 1.52), grupy: [U(7, 0, 0.35), U(7, 0.2, 0.35), U(7, 0.4, 0.35), J('posag', 1, 3), J('upior', 2, 5, 3), S(1, 8), U(8, 0, 0.35, 5), J('posag', 1, 0, 0, 5), S(2, 3, 3, 5)] },
     // v240: trzecia fala czwartej nocy to zdrada wędrowca (boss); v251: czysty pojedynek, umarli cofają się w ciemność (walka.js)
     { ...kolosy, nazwa: 'Zdrada', mysl: 'Wędrowiec wstaje od ognia. Nie patrzy na umarłych. Patrzy na mnie.',
       przed: ['Trzy noce za mną. Ta jest najgorsza.', 'Wędrowiec od dawna nic nie mówi.', 'Ręka płonie, kiedy on jest blisko.'],
       grupy: [{ typ: 'wedrowiec', ile: 1, z: ['boss'], co: 0, od: 2 }] }],
  ];
  // v321 (Sal i Ati 5 XII: „mniej potworów naraz, ale mądrzej dobrane”, gra cięła): umarlaków ok. 40% mniej, za to w każdej fali
  // dochodzi szermierz i upiór, więc trzeba bić się z mieszanką, a nie kosić tłum
  for (const noc of NOCE) for (const e of noc) if (e.grupy && !e.grupy.some(g => g.typ === 'wedrowiec')) {
    e.grupy = e.grupy.map(g => g.typ === 'umarlak' ? { ...g, ile: Math.max(3, Math.round(g.ile * 0.6)), co: 0.5 } : g);
    e.grupy.push(S(1, 4), J('upior', 1, 9));
  }
  // v232: filmy potworów Kurhanu przyszły (2 XII): podmiana zastępczych z polany
  const KURHAN_TYP = { ghul: 'umarlak', kolos: 'posag', wiedzma: 'upior', bestia: 'szermierz' };
  for (const noc of NOCE) for (const e of noc) if (e.grupy) e.grupy = e.grupy.map(g => ({ ...g, typ: KURHAN_TYP[g.typ] || g.typ }));
  return NOCE;
})();

// v262 (ikony Atiego z arkusza Kurhanu): rzucane u starca, tylko w Kurhanie (E0.3c: wcześniej HANDLARZ.rzuty w dane.js)
const RZUTY = {
  bomba: { nazwa: 'Bomba z prochem', klawisz: '4', cena: 15, paczka: 1, max: 2, opis: 'Rzucasz ją łukiem pod nogi najbliższego wroga. Po chwili wybucha: rani wszystko wokół i ogłusza.', zasieg: 260, lot: 0.55, lont: 0.35, promien: 140, obrazenia: 6, odrzut: 460, ogluszenie: 1.8 },
  noze: { nazwa: 'Noże do rzucania', klawisz: '5', cena: 12, paczka: 3, max: 6, opis: 'Pęk trzech. Każdy leci prosto i wbija się w pierwszego, którego spotka.', zasieg: 560, szybkosc: 1150, obrazenia: 3, odrzut: 160 },
  // v267 (Ati 19:03: „trucizna na ostrze, zielonkawa poświata, kamienne posągi odporne”): smarujesz miecz na 30 s, każdy cios zatruwa:
  // 1 rany co sekundę przez 3 s (kolejny cios odświeża, nie sumuje). Posągi z kamienia nie czują trucizny.
  napar: { nazwa: 'Gorzki napar', cena: 12, paczka: 1, max: 2, opis: 'Pijesz jednym haustem w walce: żar klątwy spada o połowę.' },   // v311: awaryjnie, z paska
  trucizna: { nazwa: 'Trucizna na ostrze', klawisz: '6', cena: 14, paczka: 1, max: 2, naOstrze: true, opis: 'Smarujesz miecz na pół minuty. Każde cięcie zatruwa: rana co sekundę przez 3 s. Kamień jej nie czuje.', czas: 30, obrazenia: 1, co: 1, trwa: 3 },
};

export default {
  id: 'kurhan', numer: 3, akt: 1,
  nazwa: 'Kurhan',                       // z numerem nocy od drugiej: „Kurhan, noc 2”
  noce: 4,
  rano: { dalej: null, warunki: [] },    // między nocami zostaje w Kurhanie (następna noc), po 4. nocy dalej nie ma
  grafika: { ziemia: 'kurhan/ziemia-2.webp', drogaKafel: 'kurhan/droga.webp', paralaksa: 'kurhan', portal: 'portal-ziemia' },
  prolog: { tekst: 'prologKurhan', glos: 'kurhan-prolog-', tlo: 'kurhan' },
  dzwiek: { zestaw: 'kurhan', ambient: 'polana-ambient', odglosy: ['szczur-pisk', 'szubienica-skrzyp'], wilk: true },
  noceFal,                               // osobna lista fal na każdą z 4 nocy
  handel: {                              // v255: woda święcona na upiory i posągi, olej z kości
    napoje: [{ id: 'woda', nazwa: 'Woda święcona', cena: 12, opis: 'Do końca następnej fali cięcia ranią upiory, posągi i szermierza o 40% mocniej.', napoj: true }],
    olejLup: { kosc: 2 }, rzuty: RZUTY, zobaczyl: 'Starzec z latarnią. Przy drodze, w środku nocy. Jak on tu przeszedł przez mgłę?' },
  kowal: {                               // v255: w Kurhanie z jego łupu
    ostrze: [{ cena: 40, lup: { kosc: 4 }, opis: 'Szlifowane kośćmi umarlaków: cięcia o 30% mocniejsze, zamach o 8% szybszy.' },
      { cena: 70, lup: { runa: 1, kosc: 2 }, opis: 'Hartowane w odłamku runy z posągu: cięcia o 45% mocniejsze, mocny cios przebija pancerz pełzacza.' }],
    pancerz: [{ cena: 40, lup: { mgla: 2 }, opis: 'Kolczuga hartowana mgłą upiora: rany o 15% lżejsze, trucizna z kałuż rani o połowę słabiej.' },
      { cena: 70, lup: { medalion: 1, mgla: 1 }, opis: 'Kolczuga z płytkami z medalionów karawany: +25 życia, chwyt topielca trwa o połowę krócej.' }],
  },
  kartki: [],                            // Kurhan nie ma jeszcze własnych kartek
  kartkiNaMapie: 'polana',               // jak dotąd: lista kartek z Polany, ale w Kurhanie gra ich nie kładzie (walka.js)
  mapa: { ozdoby: polana.mapa.ozdoby },  // E0.3e: na razie tylko ozdoby (jak na Polanie); reszta układu Kurhanu jest jeszcze w swiat.js
};
