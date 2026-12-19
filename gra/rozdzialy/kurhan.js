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

// v524: miasto większe o 1850/1500 wokół środka rynku (2400, 2050). wM: rekwizyt z dawnego układu (stałe x, y) w nowym, ta sama pozycja
// względem domów i ulic (domy stoją w rombie i rozjeżdżają się razem z nim, same nie rosną).
const SKALA_MIASTA = 1850 / 1500, wM = (x, y) => ({ x: Math.round(2400 + (x - 2400) * SKALA_MIASTA), y: Math.round(2050 + (y - 2050) * SKALA_MIASTA) });

export default {
  id: 'kurhan', numer: 3, akt: 1,
  nazwa: 'Kurhan',                       // z numerem nocy od drugiej: „Kurhan, noc 2”
  naglowek: 'Rozdział III · Kurhan',     // E0.3ay: nagłówek dziennika (L), dziennik dopisuje „· noc N z 4”
  wejscie: {},                           // E0.3ba: v231/v281: rzeczy z poprzedniego obozu albo z bagna; bez nich (próba) Kurhan od zera, bez napisów (main.js)
  noce: 4,
  proby: { przeskok: { cel: 'polana', napis: 'Próba: wróć na polanę' } },   // E0.3bb (było w main.js): przycisk próby w pauzie
  rano: { dalej: null, warunki: [] },    // między nocami zostaje w Kurhanie (następna noc), po 4. nocy dalej nie ma
  swit: {   // E0.3bc (było w main.js): ekran świtu, opis pól w polana.js; v240: po Wędrowcu. Bez bossa jak na polanie.
    tytul: { boss: 'Świt pod kurhanem', inaczej: 'Świt' },
    teksty: {
      boss: ['Wędrowiec leży pod kamieniem ze znakiem. Szedł z Tobą trzy noce i przez trzy noce wiedział, po co. Klątwa w ręce pali jak nigdy. Kopiec stoi otworem.',
        'Wędrowiec leży pod kamieniem ze znakiem. Szedł z Tobą trzy noce i przez trzy noce wiedział, po co. Powiedział jedno: to ojciec przeniósł na Ciebie klątwę. Kopiec stoi otworem.'],
      inaczej: polana.swit.teksty.inaczej,
    },
  },
  // E0.3ag (było w rysowanie.js): v253 (Ati, zasada 2) grunt ciemniejszy o 20%; droga i odnogi rozjaśnione (11 XII, Rozdz. 04: w nocy droga
  // znikała w trawie), łaty na tropach z kryciem alfaLatki; ciemniejsze błoto; audyt_v348 (03_Karawana #2): szerszy, ciepły blask ogniska
  rysunek: { drogaPoszarpana: true,   // E0.3be (było w obrazki.js)
    ziemiaTint: 0xcccccc, droga: { tint: 0x8e867a, alfaLatki: 0.92 }   /* v523 (Tura 1): trakt nie świeci na tle błota (było 0xd2c9b6) */, bloto: 0xc4bcac, ogien: { dx: 36, tint: 0xffa04a, blask: 500, alfa: 0.62, swiatloDx: 24, swiatlo: 460 },
    oboz: { pien: { dx: 228, dy: 16, tint: 0xb4aba0 }, kowadlo: { dx: -330, dy: 60, szer: 114 } },   /* v509: stanowisko Kowala z karawany; v523: kowadło z osełką +36% (84 → 114) */ drewno: 0xb0a698, trup: 0xbc, kruk: 0xb0b2bc, portal: polana.rysunek.portal,
    zycie: { iskry: true, szubienica: true, dzikie: true, nietoperze: true, miasto: true, lis: false, zaby: false, wazki: false, ogniki: false, liscie: false, mgla: true, mokryDeszcz: false, kregi: false, pioruny: true, wilk: true, wilkMysl: false },   // E0.3aj
    dziedziniec: [[4335, 3228, 200], [4300, 3528, 180]],   // v523: płyty Atiego (plyty_grobowiec_kurhan) u stóp schodów Grobowca i w wejściu na dziedziniec
    cienie: { ...polana.rysunek.cienie, drzewa: { w: 0.62, h: 0.17, alfa: 1 }, korzenie: true },   // E0.3ak: szersze cienie koron i plama pod korzeniami
    przod: polana.rysunek.przod, kruki: { naBeczce: false, stale: [] },
    ognikiStale: [], dymKlatwyOdRazu: false, blyskiWyjscia: null, swiatloDrzwi: 1,   // E0.3an: jak na Polanie
    spiLezac: true, drzewaPrzygasaja: false, mglaNisko: true, mokraZiemia: null, ciemneDrzewa: null, noweDrzewa: [],
    kapliczka: false, wiedzmaGuslarz: false, deszcz: true, rekwizyty: null },   // E0.3au, E0.3av   // E0.3ap (było w rysowanie.js): v270 śpi leżąc przy ognisku obozu; v229 martwe drzewa bez liści nie przygasają   // E0.3am: bez kruka na beczce   // E0.3ah
  // E0.3af (było w walka.js): v231 rano po nocy 1–3 dalej na północ, do obozu następnej nocy. Na noc: myśl o świcie (myslRano) i podpowiedź
  // w drodze (podpowiedz) co `co` s, tylko dalej niż `zDala` px od celu (v272, Ati: nie przed samą bramą); bliżej niż `doszedl` px: następna noc
  dzienObozy: {
    myslRano: ['', 'Dzień. Dalej na północ. Na zachód od drogi widać mury: tam rozbiję następny obóz.', 'Dzień. Za ruinami droga skręca. Na wschodzie, wśród grobów, stoi kamienny grobowiec.', 'Ostatni dzień. Kopiec jest już blisko, na północy przy drodze.'],
    podpowiedz: ['', 'Ruiny są na zachód od drogi, za lasem.', 'Grobowiec stoi na wschodzie, za ruinami, wśród grobów.', 'Kopiec na północy. Ostatni obóz przy drodze, przed kamieniem.'],
    co: 25, zDala: 1500, doszedl: 320,
  },
  // E0.3af (było w walka.js): v276 rano po Wędrowcu płyta w kopcu schodzi w ziemię (mysl); potem podpowiedź co `co` s, dalej niż `zDala` px od wejścia
  kopiecRano: { mysl: 'Kamień zgrzyta. Płyta w kopcu schodzi w ziemię. W dół prowadzą schody.', podpowiedz: 'Wejście jest w kopcu, za kamieniem ze znakiem. Rozdam punkty, zanim zejdę.', co: 20, zDala: 600 },
  // E0.3ac (było w walka.js): v240 myśli bohatera o świcie po Wędrowcu (czas w s, tekst albo [przy żarze, bez żaru])
  switPoBossie: { kwestie: [
    [4.5, 'Świt. Wędrowiec leży pod kamieniem. Nie wstanie.'],
    [9, 'Ojciec. Przeniósł ją na mnie, kiedy leżałem w kołysce.'],
    [13.5, ['Ręka pali mocniej niż kiedykolwiek.', 'Żar przygasa. Ale teraz wiem, skąd się wziął.']],
    [18, 'Kopiec stoi otworem. Odpowiedzi są w środku.'],
  ] },
  grafika: { ziemia: 'kurhan/ziemia-2.webp', drogaKafel: 'kurhan/droga.webp', paralaksa: 'kurhan', portal: 'portal-ziemia',
    // E0.3ba: obrazy wczytywane w main.js. v222: kopiec z dolmenem i kamień ze znakiem (grafiki Ati, 2 XII)
    kopiec: { kopiec: 'kurhan/kurhan', kamien: 'kurhan/kamien-zgaszony', kamienSwieci: 'kurhan/kamien-swiecacy', kopiecOtw: 'kurhan/kopiec-otwarty', plyta: 'kurhan/kopiec-plyta' },
    // v224: drzewa, karawana, ruiny i grobowiec od Ati (2 XII 12:20); v253: miasto w rombie. Pliki w grafika/kurhan/
    obrazyKurhanu: ['drzewa-oliwka', 'karawana', 'karawana-kon', 'karawana-skrzynie', 'grobowiec', 'bruk-ruin-izo', 'bruk-uliczka',
        'studnia', 'mur-prosty', 'mur-wyrwa', 'mur-naroznik', 'mur-baszta', 'wozek', 'beczki', 'skrzynie', 'szyld', 'gruz', 'belki', 'posag-rozbity',   // v235
        'kopalnia', 'wieza-ruina', 'wisielec', 'lodz', 'menhir-1', 'menhir-2', 'menhir-3', 'menhir-lezy', 'k-trawa', 'k-ciernie', 'k-krzak', 'k-kamienie', 'k-plyta', 'k-czaszka', 'k-trzciny', 'k-korzen',
        ...Array.from({ length: 8 }, (_, i) => 'nagrobek-' + (i + 1)),
        'ruiny-dom-2-omszaly', 'ruiny-kosciol',   // v236
        'sciezka-lesna', 'mgla-warstwa',   // v253: tropy do miejsc i mgła warstwowa (Ati, 3 XII)
        'bagno-wierzba', 'bagno-olcha', 'bagno-swierk-zlamany',   // v520: drzewa z Bagna (webp z grafika/bagno-*.png)
        'brama-miasta', 'latarnia', 'drogowskaz', 'pal-czaszki', 'kamien-milowy', 'skrzynia-zamknieta', 'skrzynia-otwarta', 'kapliczka', 'szkielet', 'oltarz', 'pobojowisko',   // v254: pakiet WOW
        'stragan', 'woz-przewrocony', 'beczki-karczma', 'pregierz', 'kowadlo', 'zgliszcza', 'skaly', 'grzbiet', 'pien', 'kaluza',
        'strumyk', 'mostek', 'woda-staw', 'dno-jeziora', 'prog-lewy', 'prog-prawy', 'bloto-rozwidlenie', 'cien-prop',   // v264: strumyk z mostkiem i naklejki Atiego (3 XII 19:03)
        ...['chata', 'kupiec', 'mlyn', 'spalony', 'stajnia', 'zbrojownia', 'kamienica', 'karczma', 'kosciol', 'ratusz', 'kuznia', 'piekarnia'].map(n => 'dom-' + n)],   // v253: 12 domów miasta (Ati, v2)
    potwory: { umarlak: 'umarlak', posag: 'posag', upior: 'upior', szermierz: 'szermierz', wedrowiec: 'wedrowiec' },   // v232: potwory Kurhanu z filmów Patryka
  },
  prolog: { tekst: 'prologKurhan', glos: 'kurhan-prolog-', tlo: 'kurhan' },
  dzwiek: { zestaw: 'kurhan', ambient: 'polana-ambient', odglosy: ['szczur-pisk', 'szubienica-skrzyp'], wilk: true,
    nocZapada: { n: 'kurhan-noc-zapada', glos: 0.6 },
    // E0.3bd (było w main.js, opis pól w polana.js): v247 za dnia „kurhan-dzien”; v223 przy ognisku „Friendly Stranger”
    muzyka: { walka: { wrog: ['wedrowiec', 'wedrowiec'], odNocy: [2, 'kurhan3'], inaczej: 'kurhan' }, spokoj: 'zmierzchKurhan', dzien: 'dzienKurhan',
      ognisko: { utwor: 'ognisko', blizej: 450, zachod: 0.25 } } },
  dziennik: {   // E0.3bf (było w dziennik.js, opis pól w polana.js). v222: zakątki Kurhanu dziennik przemilcza; kartki nie ma w zadaniach zmierzchu
    izba: polana.dziennik.izba,
    pierwszaKartka: null,
    obejrzane: 'Obóz obejrzany. Zaraz zapadnie noc: trzymaj się ognia.',
    poslanie: true, starzec: 'Stoi przy drodze',
    rano: { tytul: 'Dzień', obozy: ['', 'do ruin miasta, droga wchodzi w jego bramę', 'do grobowca, na wschód, za ruinami', 'pod kopiec, ostatni obóz przy drodze na północy'] },
    kopiec: { tytul: 'Świt pod kurhanem', cel: 'Kopiec stoi otworem. Wejdź do środka.', zadanie: 'Wejdź do kurhanu', opis: 'Wejście jest w kopcu, za kamieniem ze znakiem. Punkty z paska rozdaj przed zejściem.' },
  },
  mapaM: { tytul: 'Kurhan, noc {noc}' },   // E0.3w (było w walka.js): v246: krótka muzyka, kiedy zapada noc (Patryk, 3 XII: z 4 wersji #1, narasta i uderza)
  noceFal,                               // osobna lista fal na każdą z 4 nocy
  handel: {                              // v255: woda święcona na upiory i posągi, olej z kości
    napoje: [{ id: 'woda', nazwa: 'Woda święcona', cena: 12, opis: 'Do końca następnej fali cięcia ranią upiory, posągi i szermierza o 40% mocniej.', napoj: true }],
    olejLup: { kosc: 2 }, rzuty: RZUTY, zobaczyl: 'Starzec z latarnią. Przy drodze, w środku nocy. Jak on tu przeszedł przez mgłę?',
    sprzet: true, talizmany: true,      // E0.3be (było w main.js): v255 talizmany Kurhanu u starca (opis pól w polana.js)
    nicNaSprzedaz: 'Nie masz nic, co by go zainteresowało. Kości, mgłę upiorów, runy z posągów i medaliony kupi chętnie.' },                     // E0.3z (było w walka.js i main.js): v274: Starzec co noc sprzedaje dwa przedmioty sprzętu
  kowal: {                               // v255: w Kurhanie z jego łupu
    npc: true,                           // v509 (Sal 18 XII): Kowal z karawany stoi przy kowadle w obozie; na Polanie i Bagnie tylko osełka
    przekuj: true,                       // E0.3be (było w main.js): v274 rękojeść ze skrzyni → miecz rycerza
    ostrze: [{ cena: 40, lup: { kosc: 4 }, opis: 'Szlifowane kośćmi umarlaków: cięcia o 30% mocniejsze, zamach o 8% szybszy.' },
      { cena: 70, lup: { runa: 1, kosc: 2 }, opis: 'Hartowane w odłamku runy z posągu: cięcia o 45% mocniejsze, mocny cios przebija pancerz pełzacza.' }],
    pancerz: [{ cena: 40, lup: { mgla: 2 }, opis: 'Kolczuga hartowana mgłą upiora: rany o 15% lżejsze, trucizna z kałuż rani o połowę słabiej.' },
      { cena: 70, lup: { medalion: 1, mgla: 1 }, opis: 'Kolczuga z płytkami z medalionów karawany: +25 życia, chwyt topielca trwa o połowę krócej.' }],
  },
  kartki: [],                            // Kurhan nie ma jeszcze własnych kartek
  kartkiNaMapie: 'polana',               // jak dotąd: lista kartek z Polany, ale w Kurhanie gra ich nie kładzie (bezKartek)
  bezKartek: true,                       // E0.3r (było KURHAN w walka.js, v222/v231): bez kartek na mapie; licznik „obejrzane” liczy same miejsca, noc zapada po obejrzeniu obozu
  podpowiedzi: { poczatek: 'Droga prowadzi na północ, ku kopcowi. Tam, gdzie coś błyszczy, warto się zatrzymać (E).' },   // E0.3r: podpowiedź wstępu (było w walka.js)
  // E0.3s (było w walka.js): myśl przy przyjściu (od nocy 3 własna dla obozu) i gdy zapada noc (po jednej na noc); klucze tekstów w WSTEP, dane.js
  wstep: { przyjscie: 'przyjscieKurhan', przyjscieNoce: 'przyjscieKurhanNoce', noc: 'nocKurhan' },
  // E0.3s: tytuł nocy u góry „Noc I — Karawana” (v326: te same nazwy co napis obozu w main.js), myśl przy gasnącym ognisku (v272: w Kurhanie nie ma chaty),
  // napis rano w drodze: „Dzień · droga do …” do obozu następnej nocy, a po otwarciu kopca wejście
  napisy: { spanieWObozie: ['Śpisz przy ognisku.', 'Rany się goją. Noc poczeka, aż wstaniesz.'],   // E0.3be (było w hud.js): posłanie w obozie
    nazwyNocy: ['Karawana', 'Ruiny miasta', 'Grobowiec', 'Kamień pod kopcem'], ogienPrzygasa: 'Ogień przygasa. Drewno leży na stosie przy ognisku.',
    drogaDo: ['', 'ruin', 'grobowca', 'kopca'], wejscieKopca: 'Świt · wejście do kurhanu' },
  // E0.3w (było w walka.js): v327 (Ati): ostatnia noc, z głębi kopca pomrukuje (dopóki boss nie padnie i poza walką): pierwszy po 6 s,
  // potem co 16 s + losowo do 10 s, z małym wstrząsem
  pomrukKopca: { noc: 4, pierwszyPo: 6, co: 16, rozrzut: 10, wstrzas: 3 },
  // E0.3ad (było w walka.js): v327 (Ati) miecz Wędrowca po bossie zostaje wbity w ziemię obok kamienia ze znakiem (kamienRyt w mapie), dx/dy od kamienia
  sprzetWbity: { kto: 'wedrowiec', id: 'miecz-wedrowca', dx: 215, dy: 70 },
  // E0.3aa (było w walka.js, STRAZNIK): v327 (Sal i Ati, 5 XII 13:02) strażnik kopalni. Elitarny szermierz (zlosc: mocniejszy) staje przy szybie,
  // gdy bohater podejdzie bliżej niż widzi (tylko w fazie walki). Pilnuje skrzyni (Amulet Kurhanu): póki stoi, nie da się jej otworzyć.
  // Dalej niż smycz nie goni, wraca na miejsce i się leczy. Współrzędne świata, jak dotąd.
  straznikKopalni: { x: 540, y: 2935, widzi: 620, smycz: 640, zlosc: { szybkosc: 1.12, odpoczynek: 0.75, zycie: 7, obrazenia: 1.5 }, skrzynia: 'skrzynia-3' },
  // E0.3x (było w walka.js): uśpione posągi w obozach (v251, Patryk: „posągi nie mogą się tak z dupy pokazywać”): fala z posągiem budzi
  // jeden z nich zamiast wypuszczać z portalu. Na każdą noc: bramy (punkty rombu miasta, u/v; v258: po dwa przy obu bramach, przodem do siebie),
  // punkty (odX + dx, y; v322: noc 3 straż grobowca, po bokach wrót i alejki) albo wokolOgniska (ile stoi wokół ogniska; Etap 1: stałe miejsca).
  // Noc 2 bez rombu stawia 3 wokół ogniska, jak dotąd.
  posagiObozu: {
    2: { bramy: [[-0.07, 0.38], [-0.07, 0.62], [0.38, 1.07], [0.62, 1.07]], wokolOgniska: 3 },
    3: { odX: 4300, punkty: [[-210, 3250], [210, 3250], [-280, 3470], [280, 3470]] },
    4: { wokolOgniska: 2 },
  },
  bezPortali: true,                      // E0.3t (było KURHAN w walka.js): v251 (Ati i Patryk): bez portali; umarli wstają z ziemi, upiory z mgły. v272: noc 4 też
  poslanieBohatera: { dx: 150, dy: 64, obrot: -1.05, szer: 110, r: 78 },   // E0.3t: miejsce posłania bohatera przy ognisku (audyt_v348, było w walka.js)
  // E0.3u (było w walka.js): start rozdziału. v240: Wędrowiec siedzi przy ognisku od początku. v242 (Patryk, 3 XII 0:36): Kurhan jest po bagnie,
  // więc Wir z bagna jest od startu. v281 (plan 1.3): droga biegnie przez całą mapę, więc bohater wchodzi z dołu (260 px nad dolną krawędzią), kawałek przed karawaną
  wedrowiecPrzyOgnisku: true,
  daryOdStartu: { wir: true },
  wedrowiecPoslanie: { doNocy: 3 },     // E0.3y (było w walka.js): Wędrowiec rozkłada posłanie nocą; v327 (Ati): w 4. noc już go nie rozkłada
  startNaDrodze: { odDolu: 260 },
  // E0.3f: punkty mapy Kurhanu (liczby przeniesione ze swiat.js bez zmian). swiat.js bierze je stąd przez ROZDZIAL.mapa.
  // Mury i trakty miasta oraz algorytmy (dojścia, losowanie drzew i detali) zostają w swiat.js.
  // Punkty jak w polana.js, a do tego { romb: [u, v] }: punkt w rombie miasta (u wzdłuż boku W→N, v wzdłuż boku W→S, oba 0–1).
  mapa: (() => {
    const WYS = 4800;   // wysokość mapy, jak WYS w swiat.js
    const ALEJA = 0.06;   // połowa szerokości alei miasta w (u, v) rombu
    return {
      rozmiar: [6400, WYS],                          // E0.3n: szerokość i wysokość mapy (Patryk 2 XII: „o wiele większa mapa”, 4× Polana)
      ogniskoObozu: { promien: 28 },                 // E0.3n: ognisko stoi w obozie danej nocy (obozy niżej), z kręgiem o tym promieniu
      // E0.3i: las (liczby przeniesione ze swiat.js bez zmian). ile: najwięcej drzew, prob: ile losowań, kepy: [szansa, duży, mały] odstęp
      // między drzewami (kępy i pustki), wolne: pola bez drzew (pas pol/y0/y1, koło r/sy), zdejmij: pola, z których drzewa zdejmuje się po
      // ułożeniu drogi. obozy, zakatki, budowle, miasto, ulice: zapas wokół nich bez drzew. rysunki: gatunki z wagami (suma 100).
      las: {
        ile: 320, prob: 20000,   /* v524 (Sal/Ati pkt 5): więcej ciemnych drzew wokół większego miasta (było 270) */ kepy: [0.7, 260, 110], odDrogi: 1.9,   // v227: było 420 (Patryk: „jest ich sporo”); v225: szerokie korzenie z dala od drogi
        obozy: 520, zakatki: 60, budowle: 60, miasto: 90, ulice: 70,
        wolne: [
          { x: 5750, y: 2550, r: 330, sy: 1.3 },               // v235: krąg menhirów (v253: przy drodze do kamienia)
          { przy: 'kopiec', pol: 900, y0: 80, y1: 1500 },
        ],
        zdejmij: [{ x: 4207, pol: 300, y0: 2780, y1: 3110 }, { x: 4300, pol: 220, y0: 3430, y1: 3780 }],   // v522 (Sal): wejście na plac grobowca otwarte (bez drzewa między zniczami)   // v350: nic nie rośnie z dachu grobowca
        rysunki: [['kd_0', 15], ['kd_1', 14], ['kd_2', 10], ['kd_3', 16], ['kd_4', 16], ['kd_5', 16], ['pien', 7], ['kloda', 6]],   // v224: martwe drzewa Kurhanu od Ati
      },
      // E0.3j: ozdoby (liczby przeniesione ze swiat.js bez zmian). Rysunki jak na Polanie (E0.3e). ile: najwięcej ozdób, prob: ile losowań.
      // srodekObozy: obozy to „otwarty środek”, pustySrodek: szansa, że tam nic nie wyrośnie. Nic pod kopcem (kopiec: [pół szerokości, do y]),
      // w zakątkach (zakatki: × promień), na ulicach (ulice: zapas), na budowlach (budowle: [× szerokość, zapas w dół]) ani na płycie kamienia
      // (kamien: elipsa). miasto: [zapas, szansa], że w mieście nic nie wyrośnie. korzenie: trawy pod martwymi drzewami. brzegDrogi i przyChacie jak na Polanie
      // (chaty tu nie ma, stoi poza mapą, więc te kępy leżą poza mapą: do sprzątnięcia po Etapie 0).
      ozdoby: {
        polana: polana.mapa.ozdoby.polana, las: polana.mapa.ozdoby.las,
        ile: 1300, prob: 30000, krzakiBezKolizji: true,   // v517 (spec. Atiego K1.5): krzaki nie blokują przejścia, jak na Polanie i Bagnie
        srodekObozy: 450, pustySrodek: 0.75,
        kopiec: [700, 1050], zakatki: 0.8, ulice: 6, miasto: [-40, 0.3], budowle: [0.6, 40], kamien: { dy: -40, rx: 175, ry: 150 },   // v227, v230, v233, v239, v253
        korzenie: ['trawa_a', 'trawa_c', 'trawa_d', 'trawa_e', 'trawa_f'],   // v228
        brzegDrogi: polana.mapa.ozdoby.brzegDrogi, przyChacie: polana.mapa.ozdoby.przyChacie,
      },
      // E0.3h: miasto. aleja i rynek: połowa szerokości alei i rynku w (u, v) rombu (v256: rynek 0,16, żeby od niego rozchodziły się uliczki).
      // ulice (v253, Ati i Patryk 3 XII: „wyraźne, zniszczone uliczki do budynków”): odcinki w (u, v) z połową szerokości (pol).
      // Główna: brama SW → rynek → brama SE, po niej biegnie droga z koleinami. Boczne: ramiona alej od rynku do murów NW i NE.
      // dojscia: domy, do których swiat.js prowadzi uliczkę od rynku albo ulicy (v256: każdy dom). dojsciaReczne: uliczka poprowadzona
      // ręcznie, punkty (u, v) od progu (v263: spalony ma drzwi od strony muru, więc uliczka obchodzi jego przedni róg).
      miasto: {
        aleja: ALEJA, rynek: 0.16,
        // E0.3o: mury z obrazów muru (narożnik S, baszty W i E, w N mury się schodzą). nw, ne: ile odcinków na bokach NW i NE.
        // Bramy to przerwy z basztą po górnej stronie: SE (u 0,44–0,56, ku grobowcowi) i SW (v 0,44–0,56, od karawany);
        // baszta: o ile za krawędzią bramy stoi środek baszty. przed/za: ile odcinków muru przed bramą i za nią (od narożnika S),
        // przedRys/zaRys: kolejność rysunków muru (bez nich co trzeci z wyrwą), koniec/poczatek: gdzie kończy się mur przy baszcie W i E.
        mury: {
          // v524 (Sal/Ati): więcej odcinków pod dłuższy bok (kawałek ok. 300 j.), baszta bliżej bramy, przy każdej bramie dwie baszty
          // (dwieBaszty, swiat.js), skrzydlo: ile obraz bramy wystaje za krawędź przejścia (do niego dochodzi murek dolnej baszty)
          nw: 6, ne: 6, baszta: 0.055, dwieBaszty: true, skrzydlo: 0,
          se: { brama: [0.45, 0.55], przed: 2, przedRys: ['mur-prosty', 'mur-wyrwa'], za: 2, koniec: 0.93 },
          sw: { brama: [0.45, 0.55], przed: 2, poczatek: 0.08, za: 2, zaRys: ['mur-wyrwa', 'mur-prosty'] },
        },
        // E0.3o: v256 (Patryk 3 XII 17:59): wydeptane ścieżki po bruku pod drzwi domów i środkiem bocznych ulic od rynku pod mur (szerokości)
        trakty: { doDrzwi: 44, boczne: 60 },
        ulice: [
          { u0: -0.03, v0: 0.5, u1: 0.5, v1: 0.5, pol: ALEJA, rodzaj: 'glowna' },        // od bramy SW do rynku
          { u0: 0.5, v0: 0.5, u1: 0.5, v1: 1.03, pol: ALEJA, rodzaj: 'glowna' },         // od rynku do bramy SE
          { u0: 0.5, v0: 0.02, u1: 0.5, v1: 0.5, pol: 0.045, rodzaj: 'boczna' },     // ku murowi NW
          { u0: 0.5, v0: 0.5, u1: 0.98, v1: 0.5, pol: 0.045, rodzaj: 'boczna' },     // ku murowi NE
        ],
        dojscia: ['dom-ratusz', 'dom-kosciol', 'dom-karczma', 'dom-piekarnia', 'dom-kuznia', 'dom-stajnia', 'dom-kupiec', 'dom-zbrojownia', 'dom-kamienica', 'dom-spalony'],
        dojsciaReczne: { 'dom-spalony': [[0.248, 0.813], [0.2, 0.813], [0.2, 0.749], [0.5, 0.749]] },
      },
      sciezkiDo: ['dom-mlyn', 'dom-chata'],          // v253: ścieżki od drogi pod drzwi domów przed bramą SW
      // v253 (Ati, 3 XII 16:42: „stare, zarośnięte ścieżki do miejsc”): od drogi do zakątków, kaflem sciezka-lesna, każda w swoim odcieniu.
      // przez: punkty po drodze (omijają mury i kopiec). Tylko rysunek (chodzi się wszędzie).
      tropy: [
        { id: 'kopalnia', cel: { x: 505, y: 3225 }, przez: [{ x: 820, y: 3420 }], kolor: 0x8a7a68, szer: 54 },        // wozowa, ubita ziemia
        { id: 'straznica', cel: { x: 3925, y: 985 }, przez: [{ x: 4480, y: 1150 }], kolor: 0x9a9aa0, szer: 40 },     // wąska, kamienista
        // v322: aleja do wrót grobowca jest teraz częścią kamiennego placyku (rysowanie.js PLAC_GROBOWCA)
        { id: 'cmentarz', cel: { x: 4565, y: 3775 }, przez: [], kolor: 0x5e584e, szer: 40 },   // v523: do nowej bramy na boku NW   // v522 (W2.4): kończy się przed bramą, nie tnie cmentarza; ciemniejsza
        { id: 'lodz', cel: { x: 3140, y: 3730 }, przez: [{ x: 3480, y: 3420 }], kolor: 0x6e6458, szer: 42 },         // błotnista
        { id: 'wisielec', cel: { x: 740, y: 1590 }, przez: [{ x: 1180, y: 2560 }, { x: 790, y: 2230 }], kolor: 0x8c8478, szer: 38 },
      ],
      mostek: { x: 3600, y: 2860 },                  // v264: mostek na strumyku, droga przechodzi po jego osi
      // E0.3l: Etap 1 (Patryk: przez most się przechodzi jak przez grafikę): barierki mostka mają kolizję. Odcinki w pikselach obrazu mostek.webp:
      // przednia (25,145)→(240,295), tylna (150,85)→(370,215); w swiat.js zamieniane na koła co 20 jednostek.
      mostBarierki: [[[25, 145], [240, 295]], [[150, 85], [370, 215]]],
      bezDrogiPolnoc: true,                          // E0.3l: drogi na północ (jak na Polanie) tu nie ma
      // Etap 1 (7 XII 12:42): oś kładki przez środki obu końców pomostu (obraz (90,80) i (322,265) px): punkt, kierunek i odległości punktów drogi
      osMostku: { x: 3605, y: 2847, kier: [0.782, 0.623], t: [-375, -250, -125, 0, 125, 250, 375] },
      // strumyk spod skał na wschodzie, pod mostkiem, do stawu (v264b: koniec w stawie, staw go przykrywa)
      strumyk: [{ x: 4560, y: 2290 }, { x: 4250, y: 2470 }, { x: 3920, y: 2680 }, { przy: 'mostek' }, { x: 3330, y: 2990 },
        { x: 3170, y: 3230 }, { x: 3060, y: 3480 }, { x: 2960, y: 3640 }, { x: 2880, y: 3780 }, { x: 2840, y: 3880 }],
      progi: ['dom-chata', 'dom-kamienica', 'dom-stajnia', 'dom-kupiec', 'dom-spalony', 'dom-mlyn', 'dom-kosciol'],   // v264: kamienne progi pod drzwiami
      // detale na ziemi poza miastem i drogą (losowane ziarnem): [rysunek, szerokość, stoi, ile razy w puli]
      detale: {
        rodzaje: [['k-trawa', 70, 1, 4], ['k-ciernie', 80, 1, 3], ['k-krzak', 85, 1, 3], ['k-kamienie', 90, 1, 2], ['k-plyta', 110, 0, 1], ['k-czaszka', 60, 0, 1], ['k-trzciny', 45, 1, 2], ['k-korzen', 100, 0, 2]],
        ile: 190, ziarno: 235,
      },
      trzcinyUjscia: [[2390, 4520, 52, 0], [1860, 4655, 50, 0], [1655, 4715, 46, 1], [2250, 4705, 50, 1]],   // v350: [x, y, szer, lustro]
      // collidery placu grobowca: [x, y, promień]
      grobKola: [
        [4304, 3184, 20], [4285, 3150, 18], [4430, 3135, 20], [4410, 3100, 18],
        // audyt_v348 (03_Grobowiec #2): zsynchronizowane kolizje niskiego zrujnowanego murku wokół placu (pełny luz w wejściu 4182..4418 przy latarniach)
        // lewe skrzydło murku
        [4075, 3232, 18], [4032, 3278, 18], [4012, 3335, 18], [4028, 3394, 18], [4068, 3442, 18], [4122, 3474, 18], [4182, 3490, 16],
        // prawe skrzydło murku
        [4525, 3228, 18], [4568, 3276, 18], [4588, 3335, 18], [4572, 3394, 18], [4532, 3442, 18], [4478, 3474, 18], [4418, 3490, 16],
        // 3 stare nagrobki wokół placu
        [3965, 3465, 16], [4615, 3285, 16], [4660, 3365, 16],
      ],
      // E0.3g: romb miasta (v253: izometryczny jak fundamenty domów i mury Atiego). W: narożnik zachodni, s: długość boku.
      // Kształt rombu (nachylenie ISO), mury i bramy liczy swiat.js.
      romb: { W: { x: 550, y: 2050 }, s: 1850, sDawny: 1500 },   // v524 (Sal/Ati: większe miasto): było W 900, s 1500; środek rynku zostaje w (2400, 2050)
      // E0.3g: zakątki (v222, Patryk 2 XII: „trochę eksploracji”): z dala od drogi, nic do nich nie prowadzi, błyski widać dopiero z bliska.
      // kamienie: stojące bryły (nagrobki, gruz), dx/dy od środka, w/h w jednostkach świata; zderzają się jak pnie.
      // audyt_v348 (05_Cmentarz): rozległe cmentarzysko (r 450) z 17 grobami w 3 kwaterach (A północna, B południowo-zachodnia,
      // C południowo-wschodnia pod mniejszą ruiną) i szerokimi alejkami do walki.
      zakatki: [
        // v517 (spec. Atiego K1.4): płot cmentarza, jedno źródło dla rysunku (rysowanie.js) i zderzeń (swiat.js): [dx, dy, lustro], każde przęsło 118 j. szerokości
        // v523 (Tura 1 Atiego): cmentarz większy (r 450 → 650), romb 1280 × 640 ze środkiem w (4960, 3990). Brama z 2 latarniami na środku boku NW
        // (od strony Grobowca i traktu), z niej szeroka aleja z płyt na SE. Lewe skrzydło (SW): stara część, gęściej, krzywe groby, wyłom w płocie
        // zasypany gruzem; prawe skrzydło (NE): 3 rzędy nowych grobów ze zniczami, ruina kościoła na skraju. Płot ciągły, przy ruinie domu przerwa (ruina jest ścianą).
        { id: 'cmentarz', x: 4930, y: 3970, r: 650, brama: { x: 4640, y: 3830 }, aleja: [{ x: 4600, y: 3810 }, { x: 5290, y: 4155 }], wylom: { x: 4600, y: 4130 },
          plot: [[-557, -7, 1], [-450, -60, 1], [-130, -220, 1], [-23, -273, 1], [83, -273, -1], [190, -220, -1], [297, -167, -1], [403, -113, -1], [83, 313, 1], [190, 260, 1], [297, 207, 1], [403, 153, 1], [-557, 47, -1], [-450, 100, -1], [-237, 207, -1], [-130, 260, -1], [-23, 313, -1]],
          kamienie: [
          { dx: -115, dy: -178, w: 30, h: 50, typ: 'kamienny', sk: 1.0, fl: 1, rot: 0.007 },
          { dx: -31, dy: -136, w: 30, h: 50, typ: 'kamienny', sk: 0.96, fl: 1, rot: -0.009 },
          { dx: 53, dy: -94, w: 28, h: 46, typ: 'stara', sk: 1.04, fl: -1, rot: -0.007 },
          { dx: 137, dy: -52, w: 30, h: 50, typ: 'kamienny', sk: 0.99, fl: -1, rot: 0.004 },
          { dx: -45, dy: -212, w: 30, h: 50, typ: 'kamienny', sk: 1.04, fl: 1, rot: 0.027 },
          { dx: 39, dy: -170, w: 28, h: 46, typ: 'stara', sk: 1.03, fl: -1, rot: -0.005 },
          { dx: 123, dy: -128, w: 30, h: 50, typ: 'kamienny', sk: 0.94, fl: 1, rot: 0.008 },
          { dx: 207, dy: -86, w: 30, h: 50, typ: 'kamienny', sk: 0.95, fl: 1, rot: 0.016 },
          { dx: 25, dy: -248, w: 28, h: 46, typ: 'stara', sk: 0.92, fl: -1, rot: 0.003 },
          { dx: 109, dy: -206, w: 30, h: 50, typ: 'kamienny', sk: 0.98, fl: 1, rot: -0.02 },
          { dx: 193, dy: -164, w: 30, h: 50, typ: 'kamienny', sk: 1.02, fl: 1, rot: -0.013 },
          { dx: 277, dy: -122, w: 28, h: 46, typ: 'stara', sk: 1.05, fl: -1, rot: 0.005 },
          { dx: -324, dy: -36, w: 28, h: 46, typ: 'stara', sk: 1.03, fl: 1, rot: -0.045 },
          { dx: -270, dy: 2, w: 30, h: 50, typ: 'kamienny', sk: 0.94, fl: -1, rot: 0.112 },
          { dx: -205, dy: 34, w: 32, h: 48, typ: 'rozkopana', sk: 0.99, fl: 1, rot: 0.11 },
          { dx: -128, dy: 60, w: 28, h: 46, typ: 'stara', sk: 0.94, fl: 1, rot: -0.059 },
          { dx: -65, dy: 92, w: 32, h: 48, typ: 'rozkopana', sk: 0.98, fl: 1, rot: 0.088 },
          { dx: 66, dy: 155, w: 28, h: 46, typ: 'stara', sk: 0.96, fl: -1, rot: 0.004 },
          { dx: 125, dy: 192, w: 30, h: 50, typ: 'kamienny', sk: 0.97, fl: -1, rot: -0.025 },
          { dx: 186, dy: 220, w: 32, h: 48, typ: 'rozkopana', sk: 0.94, fl: -1, rot: 0.112 },
          { dx: -420, dy: -32, w: 28, h: 46, typ: 'stara', sk: 1.03, fl: -1, rot: 0.095 },
          { dx: -368, dy: -8, w: 32, h: 48, typ: 'rozkopana', sk: 0.96, fl: -1, rot: -0.079 },
          { dx: -247, dy: 66, w: 28, h: 46, typ: 'stara', sk: 0.99, fl: -1, rot: -0.034 },
          { dx: -175, dy: 88, w: 30, h: 50, typ: 'kamienny', sk: 0.93, fl: -1, rot: 0.028 },
          { dx: -48, dy: 152, w: 32, h: 48, typ: 'rozkopana', sk: 1.02, fl: -1, rot: 0.041 },
          { dx: 47, dy: 208, w: 28, h: 46, typ: 'stara', sk: 0.94, fl: 1, rot: 0.09 },
          { dx: 101, dy: 248, w: 32, h: 48, typ: 'rozkopana', sk: 0.98, fl: -1, rot: -0.052 },
          { dx: -418, dy: 21, w: 28, h: 46, typ: 'stara', sk: 0.92, fl: -1, rot: -0.053 },
          { dx: -357, dy: 54, w: 30, h: 50, typ: 'kamienny', sk: 1.04, fl: 1, rot: -0.03 },
          { dx: -230, dy: 113, w: 32, h: 48, typ: 'rozkopana', sk: 1.02, fl: 1, rot: 0.092 },
          { dx: -178, dy: 139, w: 28, h: 46, typ: 'stara', sk: 1.03, fl: 1, rot: -0.099 },
          { dx: -140, dy: 176, w: 32, h: 48, typ: 'rozkopana', sk: 0.99, fl: 1, rot: 0.016 },
          { dx: -85, dy: 208, w: 28, h: 46, typ: 'stara', sk: 1.05, fl: -1, rot: 0.096 },
          { dx: -3, dy: 246, w: 30, h: 50, typ: 'kamienny', sk: 0.97, fl: -1, rot: 0.033 },
          { dx: -529, dy: 20, w: 32, h: 48, typ: 'rozkopana', sk: 1.03, fl: 1, rot: 0.116 },
        ] },   // audyt_v348 (05_Cmentarz): powiększony promień (450), drzewa odsunięte na zewnątrz ogrodzenia
        { id: 'wieza', x: 3900, y: 900, r: 260, kamienie: [] },   // v235: wieża z grafiki (BUDOWLE wieza-ruina); v253: strażnica między miastem a kopcem
        { id: 'jezioro', x: 2760, y: 4000, r: 520, kamienie: [] },
        { id: 'jezioro', x: 2740, y: 4470, r: 660, kamienie: [], dalsze: true },   // v317 (Patryk: „powiększyć, żeby było jezioro, i nie będzie wolno chodzić po nim”)
        // audyt_v348 (03_Jezioro #1): łagodne płaty pośrednie wygładzające ostre wcięcia/szpice na zachodnim, wschodnim i SW brzegu
        { id: 'jezioro', x: 2435, y: 4255, r: 350, kamienie: [], dalsze: true },
        { id: 'jezioro', x: 3060, y: 4230, r: 350, kamienie: [], dalsze: true },
        { id: 'jezioro', x: 2330, y: 4510, r: 275, kamienie: [], ujscie: true },
        // v350 (plan naprawczy: „skąd przypłynęła łódka?”): ujście jeziora, wąska rzeka na SW za krawędź mapy (droga do Rozdziału 5)
        { id: 'jezioro', x: 2190, y: 4600, r: 250, kamienie: [], ujscie: true }, { id: 'jezioro', x: 1970, y: 4700, r: 225, kamienie: [], ujscie: true }, { id: 'jezioro', x: 1760, y: 4790, r: 225, kamienie: [], ujscie: true },
        { id: 'wisielec', x: 600, y: 1500, r: 200, kamienie: [] },
        { id: 'kopalnia', x: 450, y: 3150, r: 200, kamienie: [] },   // v235: kopalnia z grafiki (BUDOWLE)
      ],
      // E0.3g: budowle Kurhanu (v224 grafiki Ati; v253 układ wg szkicu kurhan-uklad-mapy-szkic.png; v254 pakiet WOW).
      // x, y: środek podstawy (dół obrazu), szer w jednostkach świata, h: wysokość obrazu względem szerokości.
      // kola: zderzenia [dx, dy, promień, niski] od podstawy. { dom: [rys, u, v, szer, lustro] }: dom z podstawą w rombie miasta,
      // { podst: [rys, x, y, szer, lustro] }: budowla z podstawą (gra/podstawy-budowli.js), romb: [u, v]: punkt w rombie.
      budowle: [
        { rys: 'karawana', x: 1520, y: 3920, szer: 380, h: 673 / 1168, kola: [[40, -40, 55], [125, -50, 48], [-45, -30, 40], [-130, -10, 22]] },
        { rys: 'karawana-skrzynie', x: 1610, y: 4075, szer: 200, h: 521 / 768, kola: [[-35, -28, 38], [40, -28, 38]] },
        { rys: 'karawana-kon', lezy: true, x: 830, y: 3970, szer: 175, h: 467 / 704, kola: [[0, -20, 33, true]] },   // v523 (Tura 1): 240 → 175
        { dom: ['dom-ratusz', 0.70, 0.17, 620] },
        { dom: ['dom-kosciol', 0.85, 0.32, 600] },
        { dom: ['dom-karczma', 0.22, 0.33, 480, true] },
        { dom: ['dom-kamienica', 0.38, 0.17, 360, true] },
        { dom: ['dom-piekarnia', 0.16, 0.14, 420, true] },
        { dom: ['dom-kupiec', 0.68, 0.80, 400] },
        { dom: ['dom-kuznia', 0.84, 0.66, 440] },
        { dom: ['dom-zbrojownia', 0.86, 0.86, 420] },
        { dom: ['dom-stajnia', 0.18, 0.66, 440] },
        { dom: ['dom-spalony', 0.30, 0.84, 380] },
        { podst: ['dom-mlyn', 1800, 3200, 400, true] },     /* v524: dalej od muru SW po powiększeniu miasta (było 1880, 3080) */     // v253: odbity, żeby wejście patrzyło ku drodze (było bez odbicia)
        { podst: ['dom-chata', 1130, 3020, 400] },          // v253: bez odbicia, drzwi ku drodze (było odbite)
        { dom: ['studnia', 0.37, 0.37, 170] },
        'muryMiasta',                                   // mury liczone w swiat.js z rombu
        // rynek i aleje
        { rys: 'posag-rozbity', romb: [0.39, 0.62],   // v256: z drogi do kościoła (było 0,63, 0,37); v261: w dolną ćwiartkę rynku, między ulicami (było 0,60, 0,42), bo droga do kościoła celuje w łuk z dzwonem; v257: bez łaty ziemi (Ati), węższy obraz
          szer: 137, h: 271 / 371 },
        { rys: 'wozek', romb: [0.10, 0.45], szer: 170, h: 403 / 461 },                     // porzucony za bramą SW
        { rys: 'beczki', romb: [0.30, 0.43], szer: 110, h: 338 / 461, lustro: true },      // pod karczmą
        { rys: 'skrzynie', romb: [0.58, 0.72], szer: 120, h: 453 / 461 },                  // przed kupcem
        { rys: 'szyld', romb: [0.31, 0.44], szer: 90, h: 461 / 274 },
        { rys: 'gruz', romb: [0.12, 0.84], szer: 200, h: 344 / 461 },
        { rys: 'belki', romb: [0.40, 0.70], szer: 150, h: 319 / 461 },
        { rys: 'beczki', romb: [0.75, 0.58], szer: 110, h: 338 / 461 },
        // zakątki
        { rys: 'kopalnia', x: 450, y: 3170, szer: 400, h: 830 / 841 },
        { rys: 'wieza-ruina', x: 3900, y: 940, szer: 420, h: 905 / 922 },
        { rys: 'wisielec', x: 698, y: 1520, szer: 480, h: 1080 / 1067, kola: [[-98, -30, 40], [-98, -70, 36]], drzewo: true },
        { rys: 'lodz', x: 3050, y: 3830, szer: 220, h: 901 / 852 },
        { podst: ['ruiny-kosciol', 5300, 3880, 260] },                                             // przy cmentarzu, obok grobowca
        { podst: ['ruiny-dom-2-omszaly', 5560, 3990, 240, true] },                                 // kaplica cmentarna
        // krąg menhirów między grobowcem a kamieniem (kamienie-stojace od Atiego)
        { rys: 'menhir-1', x: 5590, y: 2470, szer: 77, h: 589 / 285 },
        { rys: 'menhir-2', x: 5750, y: 2410, szer: 71, h: 589 / 262 },
        { rys: 'menhir-3', x: 5910, y: 2470, szer: 76, h: 589 / 280 },
        { rys: 'menhir-1', x: 5920, y: 2610, szer: 77, h: 589 / 285, lustro: true },
        { rys: 'menhir-2', x: 5580, y: 2620, szer: 71, h: 589 / 262, lustro: true },
        { rys: 'menhir-lezy', x: 5760, y: 2680, szer: 120, h: 237 / 461 },
        { podst: ['grobowiec', 4207, 3075, 460] },   // v350: nowa bryła izometryczna (Ati), schody drzwi wychodzą na aleję x 4300
        // v254: pakiet WOW (Ati i Patryk, 3 XII 16:42 i 17:15): brama na obu wjazdach do miasta, latarnie na ulicach (świecą nocą),
        // detale rynku, znaki przy drogach i tropach, skały i pnie, sekrety do odkrycia (E: skrzynie, kapliczki, ołtarz, szkielet).
        { rys: 'brama-miasta', x: 1511, y: 2642, szer: 340, h: 700/691, kola: [[-114, -88, 40], [120, -18, 40], [156, 16, 36], [174, 34, 34], [-122, -132, 40], [-120, -168, 30], [192, 50, 30], [212, 63, 30], [232, 76, 30], [250, 87, 28], [268, 98, 28], [146, 68, 24], [164, 72, 24], [182, 82, 24], [202, 93, 24], [222, 104, 24]], wow: true },   // audyt_v348 (Rozdz. 04): domknięta szpara [156,16]–[174,34] oraz prawy skraj gruzu [268,98] przy bramie
        { rys: 'brama-miasta', x: 3289, y: 2642, szer: 340, h: 700/691, lustro: true, kola: [[-114, -88, 40], [120, -18, 40], [156, 16, 36], [174, 34, 34], [-122, -132, 40], [-120, -168, 30], [192, 50, 30], [212, 63, 30], [232, 76, 30], [250, 87, 28], [268, 98, 28], [146, 68, 24], [164, 72, 24], [182, 82, 24], [202, 93, 24], [222, 104, 24]], wow: true },
        { rys: 'latarnia', x: 4548, y: 3842, szer: 62, h: 400/127, kola: [[0, -6, 10]], swieci: true },   // v523: 2 latarnie przy bramie cmentarza
        { rys: 'latarnia', x: 4722, y: 3756, szer: 62, h: 400/127, kola: [[0, -6, 10]], swieci: true },
        { rys: 'bagno-wierzba', x: 4275, y: 4045, szer: 290, h: 512 / 417, kola: [[0, -40, 30]], lustro: true },   // v523: wierzby z Bagna wciśnięte w zachodni róg starej części (podstawa obrazu = końce korzeni)
        { rys: 'bagno-wierzba', x: 4690, y: 4262, szer: 260, h: 512 / 417, kola: [[0, -36, 28]] },   // v523: obie tuż za płotem, korony wchodzą nad stare groby, pnie nie zasłaniają kwater
        { rys: 'latarnia', ...wM(1775, 2410), szer: 62, h: 400/127, kola: [[0, -6, 10]], swieci: true },   // audyt_v348 (Rozdz. 04): bliżej bramy SW i wejścia w ciąg komunikacyjny
        { rys: 'latarnia', ...wM(2690, 2265), szer: 62, h: 400/127, kola: [[0, -6, 10]], swieci: true },   // przy wejściu na brukowany plac rynku (prawa strona)
        { rys: 'latarnia', ...wM(3045, 2425), szer: 62, h: 400/127, kola: [[0, -6, 10]], swieci: true },   // bliżej bramy SE
        { rys: 'latarnia', ...wM(2265, 2265), szer: 62, h: 400/127, kola: [[0, -6, 10]], swieci: true },   // przy wejściu na brukowany plac rynku (lewa strona)
        { rys: 'latarnia', ...wM(2385, 1815), szer: 62, h: 400/127, kola: [[0, -6, 10]], swieci: true },   // północny skraj placu rynku
        { rys: 'pregierz', ...wM(2700, 2050), szer: 150, h: 400/308, kola: [[0, -22, 45]] },
        { rys: 'stragan', ...wM(2010, 1963), szer: 180, h: 400/335, kola: [[0, -28, 62]] },
        { rys: 'woz-przewrocony', ...wM(2850, 2398), szer: 200, h: 323/400, kola: [[0, -28, 60]] },
        { rys: 'beczki-karczma', ...wM(1600, 2330), szer: 170, h: 321/400, kola: [[0, -28, 60]] },
        { rys: 'kowadlo', ...wM(3080, 2045), szer: 140, h: 400/347, kola: [[-25, -22, 34]] },
        { rys: 'zgliszcza', ...wM(2740, 2600), szer: 190, h: 400/347, kola: [[0, -25, 55, true]] },
        { rys: 'drogowskaz', x: 1245, y: 2837,   /* v524: za nową bramą SW (było 1420, 2735) */ szer: 100, h: 400/212, kola: [[0, -6, 10]] },   // audyt_v348 (Rozdz. 04): odsunięty na trawę obok rozwidlenia przed bramą SW (z dala od osi drogi)
        { rys: 'drogowskaz', x: 4635, y: 3555, szer: 72, h: 400/212, kola: [[0, -6, 9]] },   // v522 (Sal): mniejszy o ~28%   // audyt_v348 (Rozdz. 04): na trawie obok rozwidlenia przy placu Grobowca
        // audyt_v348 (03_Grobowiec #3): detale wokół placu Grobowca i rozwidlenia — powalona kłoda po lewej + przydrożna kapliczka przy prawej ścieżce
        { rys: 'pien', x: 3915, y: 3390, szer: 175, h: 400/347, kola: [[0, -18, 52, true]] },
        { rys: 'kapliczka', x: 4825, y: 3655, szer: 98, h: 400/239, kola: [[0, -14, 28]] },
        { rys: 'pal-czaszki', x: 4470, y: 3790, szer: 58, h: 400/126, kola: [[0, -6, 9]] },   // v523: pal z czaszkami stał w nowej kwaterze, przeniesiony przed bramę (ostrzeżenie)
        { rys: 'pal-czaszki', x: 1100, y: 2560, szer: 58, h: 400/126, kola: [[0, -6, 9]] },
        { rys: 'kamien-milowy', x: 850, y: 3380, szer: 72, h: 400/244, kola: [[0, -14, 26, true]] },
        { rys: 'kamien-milowy', x: 4420, y: 1090, szer: 72, h: 400/244, kola: [[0, -14, 26, true]] },
        { rys: 'skaly', x: 3700, y: 800, szer: 280, h: 400/369, kola: [[0, -45, 105]] },
        { rys: 'skaly', x: 250, y: 700, szer: 280, h: 400/369, kola: [[0, -45, 105]] },
        { rys: 'skaly', x: 6150, y: 3400, szer: 280, h: 400/369, kola: [[0, -45, 105]] },
        { rys: 'grzbiet', x: 4600, y: 1550, szer: 320, h: 224/400, kola: [[0, -35, 120, true]] },
        { rys: 'pien', x: 2600, y: 3300, szer: 210, h: 400/347, kola: [[0, -22, 75, true]] },
        { rys: 'pien', x: 4800, y: 2000, szer: 210, h: 400/347, kola: [[0, -22, 75, true]] },
        { rys: 'kaluza', x: 3420, y: 3470, szer: 190, h: 400/372, plaskie: true },
        { rys: 'mostek', x: 3600, y: 2860 + 128, szer: 330, h: 343 / 400, plaskie: true, mostek: true },   // v264: na strumyku, deska w osi drogi (środek pokładu 115 nad dołem obrazu)
        { rys: 'skaly', x: 4610, y: 2300, szer: 280, h: 400/369, kola: [[0, -45, 105]] },                  // v264: źródło strumyka spod skał
        { rys: 'pobojowisko', x: 3600, y: 1600, szer: 210, h: 299/400 },
        { rys: 'skrzynia-zamknieta', ...wM(2475, 1397), szer: 60, h: 360/329, kola: [[0, -12, 22, true]], sekret: 'skrzynia-1', rodzaj: 'skrzynia', otwarta: 'skrzynia-otwarta' },
        { rys: 'skrzynia-zamknieta', x: 3930, y: 690, szer: 60, h: 360/329, kola: [[0, -12, 22, true]], sekret: 'skrzynia-2', rodzaj: 'skrzynia', otwarta: 'skrzynia-otwarta' },
        { rys: 'skrzynia-zamknieta', x: 345, y: 3195, szer: 60, h: 360/329, kola: [[0, -12, 22, true]], sekret: 'skrzynia-3', rodzaj: 'skrzynia', otwarta: 'skrzynia-otwarta' },
        { rys: 'skrzynia-zamknieta', x: 3060, y: 3715, szer: 60, h: 360/329, kola: [[0, -12, 22, true]], sekret: 'skrzynia-4', rodzaj: 'skrzynia', otwarta: 'skrzynia-otwarta' },   // v517 (spec. Atiego K1.1): skrzynie 95 → 60 (niższe od bohatera), skrzynia-3 wysunięta przed kopalnię (była 400, 3050, w bryle)
        { rys: 'kapliczka', x: 1250, y: 3660, szer: 110, h: 400/239, kola: [[0, -16, 34]], sekret: 'kapliczka-1', rodzaj: 'kapliczka' },
        { rys: 'kapliczka', x: 3935, y: 2950, szer: 110, h: 400/239, kola: [[0, -16, 34]], sekret: 'kapliczka-2', rodzaj: 'kapliczka' },
        { rys: 'oltarz', x: 5750, y: 2560, szer: 140, h: 400/339, kola: [[0, -50, 48], [-50, -52, 26], [52, -52, 26], [0, -26, 26]], sekret: 'oltarz', rodzaj: 'oltarz' },   // 7 XII (Patryk, 12:42: „bohater wchodzi bokiem w krawędź i nogę”): kolizja na całą podstawę stołu, środek i trzy widoczne nogi
        { rys: 'szkielet', x: 4250, y: 1080, szer: 150, h: 400/339, kola: [[12, -25, 40, true]], sekret: 'szkielet', rodzaj: 'szkielet' },
      ],
      // Cztery obozy na cztery noce, coraz bliżej kurhanu (docs/kurhan.md). v253: nowy układ mapy; obóz 2 na rynku ruin.
      obozy: [{ x: 1250, y: 4000, nazwa: 'karawana' }, { romb: [0.5, 0.5], nazwa: 'ruiny' }, { x: 4300, y: 3370, nazwa: 'grobowiec' }, { x: 5250, y: 1610, nazwa: 'kamień' }],
      // v253: kopiec w prawym górnym rogu; v226: elipsa po podstawie kopca i boczne zbocza (nie da się wejść na stok)
      kopiec: { x: 5000, y: 950, szer: 1400, zderzenie: { x: 5000, y: 561, rx: 610, ry: 295 },
        boki: [{ x: 4470, y: 710, rx: 150, ry: 150 }, { x: 5545, y: 670, rx: 160, ry: 160 },
          { x: 4640, y: 872, rx: 250, ry: 52 }, { x: 5375, y: 872, rx: 245, ry: 52 }],   // v517 (spec. Atiego K1.3): zbocze po bokach wejścia do y ≈ 925 (był pusty pas 80–120 j.)
        menhiry: [[4580, 842, 34], [5420, 842, 34], [4393, 590, 30], [5580, 540, 30], [4755, 400, 28], [5300, 370, 28], [4884, 856, 26], [5136, 856, 26]] },   // v517: dwa pionowe głazy przy samym wejściu
      wejscieKopca: { x: 5010, y: 885, plyta: { x0: 4904, x1: 5114, y0: 592, y1: 838 } },   // v276: płyta w ramie z trzech głazów
      kamienRyt: { x: 5000, y: 1280, szer: 300, zderzenie: { x: 5000, y: 1228, rx: 138, ry: 110 } },   // v230: elipsa na całą płytę
      stosDrewna: { przy: 'ognisko', dx: 215, dy: -32 },   // stos wędruje z obozem
      // E0.3k: pień z siekierą przy ognisku po prawej (niski, przewrót go przeskakuje) i kociołek, jak na Polanie
      obozKola: [{ przy: 'ognisko', dx: 228, dy: 12, promien: 28, niski: true }, { przy: 'ognisko', dx: 118, dy: -62, promien: 27 }, { przy: 'ognisko', dx: -330, dy: 54, promien: 20 }],   // v517 (K1.5): kowadło Kowala
      handlarzPrzyObozie: true,                      // E0.3k: v252, handlarz przy drodze obok obozu, z dala od wędrowca (liczony w swiat.js)
      // E0.3k: v231, noce Kurhanu etapami. miejsca: w której nocy trzeba obejrzeć dane miejsce (w innych nocach to opcja, zwiedzanie);
      // zawszeOpcja: miejsca obozu, których nie trzeba oglądać; ognisko i stos: myśli przy ognisku i drewnie w nocy 1–4 (null: z listy miejsc).
      noce: {
        miejsca: { woz: 1, mlyn: 1, chata: 1, brama: 2, wisielec: 2, grobowiec: 3, cmentarz: 3, kamien: 4, kopiec: 4, wieza: 4 },
        zawszeOpcja: ['ognisko', 'stos', 'slup'],
        ognisko: [null, null, 'Ognisko pod murem. Ktoś tu siedział przed nami, kamienie jeszcze czarne od sadzy.', 'Ognisko na schodach grobowca. Jedyne miejsce, gdzie wiatr nie dmucha w ogień.', 'Ostatni obóz. Stąd widać kopiec, a kopiec widzi mnie.'],
        stos: [null, null, 'Belki z zawalonych domów. Suche, spalą się do rana.', 'Połamane krzyże i deski trumien. Wybaczą mi, oni już nie marzną.', 'Ostatnie drewno. Musi wystarczyć do świtu.'],
      },
      mgly: {
        zachod: { przy: 'ognisko', dx: -1000, dy: -100, r: 280 },
        wschod: { przy: 'ognisko', dx: 1000, dy: -250, r: 280 },
        poludnie: { przy: 'ognisko', dx: 150, dy: 700, r: 300 },
      },
      totemy: [{ mgla: 'zachod', rys: 'totem_czaszka', x: 300, y: 3880, wys: 175, promien: 30 }],   // v231: słup stoi przy karawanie, nie wędruje z obozem
      // v253: od dołu po lewej, obok karawany, bramą SW przez rynek i bramą SE w dół do grobowca, potem na północ do kamienia.
      // 'osMostku': w tym miejscu droga idzie po 7 punktach przez pomost nad strumykiem (OS_MOSTKU w swiat.js).
      droga: [{ x: 820, y: WYS + 60 }, { x: 900, y: 4500 }, { x: 1070, y: 4150 }, { x: 1110, y: 3800 }, { x: 1250, y: 3400 }, { x: 1430, y: 3020 },
        { x: 1385, y: 2801 }, { romb: [0, 0.5] }   /* v524: przed nową bramą SW (było 1560, 2700) */, { romb: [0.25, 0.5] }, { romb: [0.5, 0.5] }, { romb: [0.5, 0.75] }, { romb: [0.5, 1] }, 'osMostku',
        { x: 4020, y: 3430 }, { x: 4110, y: 3485 }, { x: 4215, y: 3515 }, { x: 4300, y: 3520 }, { x: 4385, y: 3515 }, { x: 4490, y: 3485 }, { x: 4700, y: 3440 }, { x: 4950, y: 3060 }, { x: 5150, y: 2600 }, { x: 5330, y: 2160 }, { x: 5300, y: 1820 },
        { x: 5120, y: 1500 }, { x: 5000, y: 1370 }],
      rzeczy: [
        { rys: 'drewno', przy: 'stos', szer: 78, promien: 22 },
        { rys: 'beczka', x: 550, y: 3220, szer: 36, promien: 15 },                            // przed kopalnią
      ],
      palCumowniczy: { x: 2330, y: 4555 },
      // audyt_v348 (03_Jezioro #2): collidery połamanego pomostu (słupek wejściowy r=18 + blokada głębokiej wody na końcu r=26) i 4 grup omszałych głazów przybrzeżnych
      jezioroKola: [
        { x: 2415, y: 3845, promien: 18 },
        { x: 2565, y: 3940, promien: 26 },
        { x: 2255, y: 4125, promien: 44 },
        { x: 2785, y: 3765, promien: 48 },
        { x: 3240, y: 4055, promien: 46 },
        { x: 2165, y: 4445, promien: 42 },
      ],
      // audyt_v348 (04_Miasto #1–3 + 05_Cmentarz #2): collidery gruzowisk, wozu i koksownika w mieście oraz 2 filarów bramy cmentarza
      miastoKola: [
        // v524 (Sal/Ati): pozycje za miastem (wM), promienie mniejsze (było 56/52/54/50/48/38), żeby przejść szparą między nimi a ścianą
        { ...wM(2805, 1925), promien: 32 },
        { ...wM(2875, 1935), promien: 30 },
        { ...wM(2015, 1825), promien: 32 },
        { ...wM(2080, 1835), promien: 30 },
        { ...wM(2630, 2235), promien: 30 },
        { ...wM(2705, 2248), promien: 26 },
        { ...wM(2755, 2115), promien: 18 },   // koksownik
        { x: 4582, y: 3860, promien: 20 },   // v523: filary nowej bramy cmentarza (bok NW, środek otwarty)
        { x: 4698, y: 3800, promien: 20 },
      ],
      // Miejsca do obejrzenia. v222: kwestie to propozycja Claude'a, do zmiany przez Patryka. Które są do obejrzenia w której nocy: miejscaNocy() w swiat.js.
      miejsca: [
        { id: 'ognisko', nazwa: 'ognisko', przy: 'ognisko', dy: 20, mysl: 'Popiół jeszcze ciepły. Ktoś tu nocował, i to niedawno.', myslWedr: 'Jego ognisko. Rozpalił je, zanim przyszedłem.' },
        { id: 'stos', nazwa: 'drewno', przy: 'stos', mysl: 'Połamane deski z wozu. Spalę je, wozu i tak nikt już nie naprawi.' },
        { id: 'kamien', nazwa: 'kamień ze znakiem', przy: 'kamien', dy: 85, mysl: 'Te runy na głazach… układają się w ten sam znak co na mojej dłoni. To nie jest zwykła choroba. Klątwa jest pieczęcią. Kluczem do Kopca.', wsk: 'Na północy, przed kopcem, leży płaski kamień.' },
        { id: 'kopiec', nazwa: 'kurhan', przy: 'kopiec', dy: 10, mysl: 'Wejście z trzech głazów. Z ciemności ciągnie chłodem i czymś starszym niż las.', wsk: 'Za kamieniem wznosi się wielki kopiec.' },
        { id: 'slup', nazwa: 'totem', przy: 'totem', dx: 30, dy: 20, mysl: 'Kość i pióra. Jak na Polanie i na Bagnie. Ktoś szedł dokładnie tą samą drogą co ja.' },
        { id: 'woz', nazwa: 'wóz', x: 1480, y: 3950, mysl: 'Koło na plandece, złote na czerwonym. Kupcy z południa. Towar został, ludzie nie. Kto napada i nic nie bierze?', wsk: 'Przy ognisku leży przewrócony wóz.' },
        { id: 'brama', opcja: true, nazwa: 'bramę', wsk: 'Na zachód od obozu, w murach ruin, brama miasta.', nagroda: 8, romb: [0, 0.5], dx: -50, dy: 70, mysl: 'To miasto nie padło od wojny. Umarło w jedną noc, kiedy przebudził się Kopiec. Na bruku wciąż widać ślady czyjejś samotnej walki.' },
        { id: 'grobowiec', opcja: true, nazwa: 'grobowiec', wsk: 'Tuż za obozem kamienny grobowiec. Drzwi?', x: 4300, y: 3165, mysl: 'Drzwi grobowca uchylone. Kamień starty od środka, nie od zewnątrz.' },
        // zakątki (opcja: nie trzeba ich obejrzeć, dziennik o nich milczy, błyski widać dopiero z bliska)
        { id: 'cmentarz', opcja: true, nazwa: 'stary cmentarz', wsk: 'Na południowy wschód od grobowca leżą stare groby.', nagroda: 14, x: 4950, y: 3950 + 130, mysl: 'Na kamieniach te same daty. Wszyscy w jedną noc. Ziemia na grobach jest świeżo poruszona, od spodu.' },
        { id: 'wieza', opcja: true, nazwa: 'ruiny wieży', wsk: 'Na zachód od kopca, na wzgórzu, stoi stara strażnica.', nagroda: 16, x: 3900 - 60, y: 900 + 95, mysl: 'Strażnica była zwrócona do Kopca, nie od niego. Pilnowali, żeby nikt tam nie wszedł… albo żeby nic stamtąd nie wyszło.' },
        { id: 'jezioro', opcja: true, nazwa: 'łódź nad rozlewiskiem', nagroda: 10, x: 3120, y: 3760, mysl: 'Stara łódź z resztką liny. Ktoś przepłynął tu wodą z zewnątrz, omijając Bagno. Przypłynął, ale łódź została. Z Kurhanu nikt nie odpływa.' },
        { id: 'wisielec', opcja: true, nazwa: 'wisielcze drzewo', wsk: 'Za murami ruin, daleko na zachodzie, samotne drzewo nad drogą.', nagroda: 12, x: 600, y: 1500 + 50, mysl: 'Sznur przecięty, nie zerwany. Ktoś go zdjął. Albo sam zszedł.' },
        { id: 'mlyn', opcja: true, nazwa: 'stary młyn', wsk: 'Na północny wschód od obozu, przy wodzie, stoi stary młyn.', nagroda: 10, x: 1880, y: 3226 + 60, mysl: 'To nie tylko lata zniszczyły ten młyn. Głębokie cięcia na belkach i ślad ognia. Dawno temu odbyła się tu walka… jakby przeklęci starli się w mroku.' },   // v319: E1 (Ati)
        { id: 'chata', opcja: true, nazwa: 'rozbitą chatę', wsk: 'Na północ od obozu, przy trakcie, rozbita chata.', nagroda: 10, x: 1130, y: 3111 + 60, mysl: 'Rozbita chata przy trakcie. Na progu wyryty znajomy ślad. Ktoś z tym samym znakiem szukał tu drogi na północ, lata przede mną.' },   // v319: E2
        { id: 'kopalnia', opcja: true, nazwa: 'zapadniętą kopalnię', nagroda: 12, x: 450, y: 3150 + 40, mysl: 'Znak na ręce pali mocniej, jakby klątwa sama ciągnęła mnie w ten szyb. Z ciemności bije chłód… tam pod ziemią czai się coś starszego niż umarli.' },
      ],
    };
  })(),
};
