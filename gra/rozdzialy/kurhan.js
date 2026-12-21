// Rozdział 3: Kurhan, 4 noce w 4 obozach. Opis rozdziału jako dane (E0.3).
// v535 (poprawiona, zbalansowana przebudowa Kurhanu 8000×6000):
// - Rozmiar 8000×6000 (+56% powierzchni, sladyRT 4000×3000 poniżej limitu 4096 px GPU).
// - Zwarte, proporcjonalne Miasto (s = 1620, środek 2720, 2550): koniec z pustym placem i rozjechanymi dojściami,
//   bramy 206 px idealnie dopasowane do grafiki brama-miasta (345 px), baszta: 0.080 bez szpar, spójny rynek z detalami.
// - Skorygowana paleta uwzględniająca warstwę plamy (0.62) + zmierzch + OBROBKA_GLSL (koniec z czarną smołą!):
//   ziemia 0xb4afa4, trakt 0xb0a696, błoto 0xa49c8e (zero niebieskiego, czytelny mokry kamień i ziemia w nocy).
// - Kopalnia (520, 3850) wbudowana w masyw skalny (6 brył skał/grzbietu z twardą blokadą tyłu i bezPrzeswitu).
// - Rozbudowany Cmentarz (20 grobów, 21 przęseł płotu rombu, r = 720), 460 drzew, zero trzcin w suchym lesie.
import polana from './polana.js';
const ETAPY = polana.fale;
const noceFal = (() => {
  const [p1, p2, p3] = ETAPY.slice(0, 3).map(e => ({ ...e }));
  const kolosy = { ...p3, nazwa: 'Kamienie wstają', mysl: 'Ziemia drży. Coś ciężkiego idzie od kopca.', przerwa: 26,
    przed: ['Wszystko, co tu pochowano, wstaje.', 'Jeszcze jedna fala. Wytrzymaj do świtu.', 'Ręka płonie tak, że ledwo trzymam miecz.'],
    grupy: [{ typ: 'ghul', ile: 5, z: ['zachod', 'wschod'], co: 0.7 }, { typ: 'kolos', ile: 1, z: ['poludnie'], co: 0, od: 4 }, { typ: 'wiedzma', ile: 1, z: ['wschod'], co: 0, od: 8 },
      { typ: 'kolos', ile: 1, z: ['zachod'], co: 0, gdy: 2 }, { typ: 'ghul', ile: 6, z: ['poludnie', 'wschod'], co: 0.6, od: 1, gdy: 2 }, { typ: 'bestia', ile: 2, z: ['zachod', 'poludnie'], co: 2, od: 3, gdy: 2 }] };
  const U = (ile, od = 0, co = 0.5, gdy) => ({ typ: 'umarlak', ile, z: ['zachod', 'wschod', 'poludnie'], co, od, ...(gdy != null ? { gdy } : {}) });
  const J = (typ, ile = 1, od = 0, co = 0, gdy) => ({ typ, ile, z: ['poludnie'], co, od, ...(gdy != null ? { gdy } : {}) });
  const N = (sz, odp, zy, ob) => ({ szybkosc: sz, odpoczynek: odp, zycie: zy, obrazenia: ob });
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
     { ...kolosy, nazwa: 'Zdrada', mysl: 'Wędrowiec wstaje od ognia. Nie patrzy na umarłych. Patrzy na mnie.',
       przed: ['Trzy noce za mną. Ta jest najgorsza.', 'Wędrowiec od dawna nic nie mówi.', 'Ręka płonie, kiedy on jest blisko.'],
       grupy: [{ typ: 'wedrowiec', ile: 1, z: ['boss'], co: 0, od: 2 }] }],
  ];
  for (const noc of NOCE) for (const e of noc) if (e.grupy && !e.grupy.some(g => g.typ === 'wedrowiec')) {
    e.grupy = e.grupy.map(g => g.typ === 'umarlak' ? { ...g, ile: Math.max(3, Math.round(g.ile * 0.6)), co: 0.5 } : g);
    e.grupy.push(S(1, 4), J('upior', 1, 9));
  }
  const KURHAN_TYP = { ghul: 'umarlak', kolos: 'posag', wiedzma: 'upior', bestia: 'szermierz' };
  for (const noc of NOCE) for (const e of noc) if (e.grupy) e.grupy = e.grupy.map(g => ({ ...g, typ: KURHAN_TYP[g.typ] || g.typ }));
  return NOCE;
})();

const RZUTY = {
  bomba: { nazwa: 'Bomba z prochem', klawisz: '4', cena: 15, paczka: 1, max: 2, opis: 'Rzucasz ją łukiem pod nogi najbliższego wroga. Po chwili wybucha: rani wszystko wokół i ogłusza.', zasieg: 260, lot: 0.55, lont: 0.35, promien: 140, obrazenia: 6, odrzut: 460, ogluszenie: 1.8 },
  noze: { nazwa: 'Noże do rzucania', klawisz: '5', cena: 12, paczka: 3, max: 6, opis: 'Pęk trzech. Każdy leci prosto i wbija się w pierwszego, którego spotka.', zasieg: 560, szybkosc: 1150, obrazenia: 3, odrzut: 160 },
  napar: { nazwa: 'Gorzki napar', cena: 12, paczka: 1, max: 2, opis: 'Pijesz jednym haustem w walce: żar klątwy spada o połowę.' },
  trucizna: { nazwa: 'Trucizna na ostrze', klawisz: '6', cena: 14, paczka: 1, max: 2, naOstrze: true, opis: 'Smarujesz miecz na pół minuty. Każde cięcie zatruwa: rana co sekundę przez 3 s. Kamień jej nie czuje.', czas: 30, obrazenia: 1, co: 1, trwa: 3 },
};

export default {
  id: 'kurhan', numer: 3, akt: 1,
  nazwa: 'Kurhan',
  naglowek: 'Rozdział III · Kurhan',
  wejscie: {},
  noce: 4,
  proby: { przeskok: { cel: 'polana', napis: 'Próba: wróć na polanę' } },
  rano: { dalej: null, warunki: [] },
  swit: {
    tytul: { boss: 'Świt pod kurhanem', inaczej: 'Świt' },
    teksty: {
      boss: ['Wędrowiec leży pod kamieniem ze znakiem. Szedł z Tobą trzy noce i przez trzy noce wiedział, po co. Klątwa w ręce pali jak nigdy. Kopiec stoi otworem.',
        'Wędrowiec leży pod kamieniem ze znakiem. Szedł z Tobą trzy noce i przez trzy noce wiedział, po co. Powiedział jedno: to ojciec przeniósł na Ciebie klątwę. Kopiec stoi otworem.'],
      inaczej: polana.swit.teksty.inaczej,
    },
  },
  // v535: zbalansowana paleta pod plamyZiemi (0.62) + zmierzch (0.55) + OBROBKA_GLSL (bez zapadania się w czarną smołę)
  rysunek: {
    krok1Czysty: false,                             // SPEC M1: pełne warstwy aktywne z nową drogą droga-k3a.png i paletą bez smoły
    drogaPoszarpana: true,
    ziemiaTint: 0xb4afa4,                           // paleta Kurhanu (na stałe)
    ozdobyTint: 0x9e9a88,                           // zeschła, czytelna trawa bez jaskrawej zieleni z Polany
    droga: { tint: 0xe2e6ee, alfaLatki: 0.92 },     // paleta Kurhanu (na stałe): drogaTint = 0xe2e6ee
    bloto: 0xa49c8e,
    ogien: { dx: 36, tint: 0xff9e48, blask: 530, alfa: 0.65, swiatloDx: 24, swiatlo: 480 },
    oboz: { pien: { dx: 228, dy: 16, tint: 0xa0988e }, kowadlo: { dx: -330, dy: 60, szer: 88 } },
    drewno: 0x9e968a,
    trup: 0xb2,
    kruk: 0xa8aaae,
    portal: polana.rysunek.portal,
    sladyButow: { krok: 30, ile: 34, czas: 3.2, alfa: 0.30, kolor: 0x100e0a, wielkosc: 1.0 },
    zycie: { iskry: true, szubienica: true, dzikie: true, nietoperze: true, miasto: true, lis: false, zaby: false, wazki: false, ogniki: false, liscie: false, mgla: true, mokryDeszcz: false, kregi: false, pioruny: true, wilk: true, wilkMysl: false },
    cienie: {
      ...polana.rysunek.cienie,
      drzewa: { w: 0.64, h: 0.18, alfa: 1 },
      korzenie: true,
    },
    przod: { ...polana.rysunek.przod, mgla: 0x9aa2a6, gestosc: 0.24 },
    kruki: { naBeczce: false, stale: [] },
    ognikiStale: [], dymKlatwyOdRazu: false, blyskiWyjscia: null, swiatloDrzwi: 1,
    spiLezac: true, drzewaPrzygasaja: true, mglaNisko: true, mokraZiemia: null,
    ciemneDrzewa: { martwe: 0.80, inne: 0.84 },
    noweDrzewa: [],
    kapliczka: false, wiedzmaGuslarz: false, deszcz: true, rekwizyty: null,
  },
  dzienObozy: {
    myslRano: ['', 'Dzień. Dalej na północ. Na zachód od drogi widać mury: tam rozbiję następny obóz.', 'Dzień. Za ruinami droga skręca. Na wschodzie, wśród grobów, stoi kamienny grobowiec.', 'Ostatni dzień. Kopiec jest już blisko, na północy przy drodze.'],
    podpowiedz: ['', 'Ruiny są na zachód od drogi, za lasem.', 'Grobowiec stoi na wschodzie, za ruinami, wśród grobów.', 'Kopiec na północy. Ostatni obóz przy drodze, przed kamieniem.'],
    co: 25, zDala: 1500, doszedl: 320,
  },
  kopiecRano: { mysl: 'Kamień zgrzyta. Płyta w kopcu schodzi w ziemię. W dół prowadzą schody.', podpowiedz: 'Wejście jest w kopcu, za kamieniem ze znakiem. Rozdam punkty, zanim zejdę.', co: 20, zDala: 600 },
  switPoBossie: { kwestie: [
    [4.5, 'Świt. Wędrowiec leży pod kamieniem. Nie wstanie.'],
    [9, 'Ojciec. Przeniósł ją na mnie, kiedy leżałem w kołysce.'],
    [13.5, ['Ręka pali mocniej niż kiedykolwiek.', 'Żar przygasa. Ale teraz wiem, skąd się wziął.']],
    [18, 'Kopiec stoi otworem. Odpowiedzi są w środku.'],
  ] },
  grafika: { ziemia: 'kurhan/ziemia-2.webp', drogaKafel: 'kurhan/droga-k3a.png', paralaksa: 'kurhan', portal: 'portal-ziemia', trawaWysoka: 'trawa-wysoka',
    kopiec: { kopiec: 'kurhan/kurhan', kamien: 'kurhan/kamien-zgaszony', kamienSwieci: 'kurhan/kamien-swiecacy', kopiecOtw: 'kurhan/kopiec-otwarty', plyta: 'kurhan/kopiec-plyta' },
    obrazyKurhanu: ['drzewa', 'drzewa-oliwka', 'bagno-wierzba', 'bagno-olcha', 'bagno-swierk-zlamany', 'karawana', 'karawana-kon', 'karawana-skrzynie', 'grobowiec', 'grobowiec-taras', 'plac-grobowiec', 'plac-miasto', 'taras-murek', 'taras-murek-krotki', 'kolumnada-grob', 'sarkofag-otwarty', 'pieczec-grob', 'koksownik-grob', 'posag-mnich', 'cokol-grob', 'filar-grob', 'filar-niski', 'murek-grob', 'nisza-grob', 'sarkofag-zamkniety', 'kosz-grob', 'grob-latarnia', 'bruk-ruin-izo', 'bruk-uliczka',
        'studnia', 'mur_prosty_nowy', 'mur_popekany_nowy', 'mur_wylom_nowy', 'baszta_cala_nowa', 'baszta_ruina_nowa', 'naroznik_ruina_nowy', 'naroznik_caly_nowy', 'naroznik_N_nowy', 'naroznik_W_nowy', 'naroznik_E_nowy', 'brama_miasto_nowa', 'wozek', 'beczki', 'skrzynie', 'szyld', 'gruz', 'belki', 'posag-rozbity',
        'kopalnia', 'wieza-ruina', 'wisielec', 'lodz', 'menhir-1', 'menhir-2', 'menhir-3', 'menhir-lezy', 'k-trawa', 'k-ciernie', 'k-krzak', 'k-kamienie', 'k-plyta', 'k-czaszka', 'k-trzciny', 'k-korzen',
        ...Array.from({ length: 8 }, (_, i) => 'nagrobek-' + (i + 1)),
        'ruiny-dom-2-omszaly', 'ruiny-kosciol',
        'sciezka-lesna', 'mgla-warstwa',
        'brama-miasta', 'latarnia', 'drogowskaz', 'pal-czaszki', 'kamien-milowy', 'skrzynia-zamknieta', 'skrzynia-otwarta', 'kapliczka', 'szkielet', 'oltarz', 'pobojowisko',
        'stragan', 'woz-przewrocony', 'beczki-karczma', 'pregierz', 'kowadlo', 'zgliszcza', 'skaly', 'grzbiet', 'pien', 'kaluza',
        'strumyk', 'mostek', 'woda-staw', 'dno-jeziora', 'prog-lewy', 'prog-prawy', 'bloto-rozwidlenie', 'cien-prop',
        ...['chata', 'kupiec', 'mlyn', 'spalony', 'stajnia', 'zbrojownia', 'kamienica', 'karczma', 'kosciol', 'ratusz', 'kuznia', 'piekarnia'].map(n => 'dom-' + n)],
    potwory: { umarlak: 'umarlak', posag: 'posag', upior: 'upior', szermierz: 'szermierz', wedrowiec: 'wedrowiec' },
  },
  prolog: { tekst: 'prologKurhan', glos: 'kurhan-prolog-', tlo: 'kurhan' },
  dzwiek: { zestaw: 'kurhan', ambient: 'polana-ambient', odglosy: ['szczur-pisk', 'szubienica-skrzyp'], wilk: true,
    nocZapada: { n: 'kurhan-noc-zapada', glos: 0.6 },
    muzyka: { walka: { wrog: ['wedrowiec', 'wedrowiec'], odNocy: [2, 'kurhan3'], inaczej: 'kurhan' }, spokoj: 'zmierzchKurhan', dzien: 'dzienKurhan',
      ognisko: { utwor: 'ognisko', blizej: 450, zachod: 0.25 } } },
  dziennik: {
    izba: polana.dziennik.izba,
    pierwszaKartka: null,
    obejrzane: 'Obóz obejrzany. Zaraz zapadnie noc: trzymaj się ognia.',
    poslanie: true, starzec: 'Stoi przy drodze',
    rano: { tytul: 'Dzień', obozy: ['', 'do ruin miasta, droga wchodzi w jego bramę', 'do grobowca, na wschód, za ruinami', 'pod kopiec, ostatni obóz przy drodze na północy'] },
    kopiec: { tytul: 'Świt pod kurhanem', cel: 'Kopiec stoi otworem. Wejdź do środka.', zadanie: 'Wejdź do kurhanu', opis: 'Wejście jest w kopcu, za kamieniem ze znakiem. Punkty z paska rozdaj przed zejściem.' },
  },
  mapaM: { tytul: 'Kurhan, noc {noc}' },
  noceFal,
  handel: {
    napoje: [{ id: 'woda', nazwa: 'Woda święcona', cena: 12, opis: 'Do końca następnej fali cięcia ranią upiory, posągi i szermierza o 40% mocniej.', napoj: true }],
    olejLup: { kosc: 2 }, rzuty: RZUTY, zobaczyl: 'Starzec z latarnią. Przy drodze, w środku nocy. Jak on tu przeszedł przez mgłę?',
    sprzet: true, talizmany: true,
    nicNaSprzedaz: 'Nie masz nic, co by go zainteresowało. Kości, mgłę upiorów, runy z posągów i medaliony kupi chętnie.' },
  kowal: {
    npc: true,
    przekuj: true,
    ostrze: [{ cena: 40, lup: { kosc: 4 }, opis: 'Szlifowane kośćmi umarlaków: cięcia o 30% mocniejsze, zamach o 8% szybszy.' },
      { cena: 70, lup: { runa: 1, kosc: 2 }, opis: 'Hartowane w odłamku runy z posągu: cięcia o 45% mocniejsze, mocny cios przebija pancerz pełzacza.' }],
    pancerz: [{ cena: 40, lup: { mgla: 2 }, opis: 'Kolczuga hartowana mgłą upiora: rany o 15% lżejsze, trucizna z kałuż rani o połowę słabiej.' },
      { cena: 70, lup: { medalion: 1, mgla: 1 }, opis: 'Kolczuga z płytkami z medalionów karawany: +25 życia, chwyt topielca trwa o połowę krócej.' }],
  },
  kartki: [],
  kartkiNaMapie: 'polana',
  bezKartek: true,
  podpowiedzi: { poczatek: 'Droga prowadzi na północ, ku kopcowi. Tam, gdzie coś błyszczy, warto się zatrzymać (E).' },
  wstep: { przyjscie: 'przyjscieKurhan', przyjscieNoce: 'przyjscieKurhanNoce', noc: 'nocKurhan' },
  napisy: { spanieWObozie: ['Śpisz przy ognisku.', 'Rany się goją. Noc poczeka, aż wstaniesz.'],
    nazwyNocy: ['Karawana', 'Ruiny miasta', 'Grobowiec', 'Kamień pod kopcem'], ogienPrzygasa: 'Ogień przygasa. Drewno leży na stosie przy ognisku.',
    drogaDo: ['', 'ruin', 'grobowca', 'kopca'], wejscieKopca: 'Świt · wejście do kurhanu' },
  pomrukKopca: { noc: 4, pierwszyPo: 6, co: 16, rozrzut: 10, wstrzas: 3 },
  sprzetWbity: { kto: 'wedrowiec', id: 'miecz-wedrowca', dx: 215, dy: 70 },
  straznikKopalni: { x: 640, y: 3970, widzi: 620, smycz: 640, zlosc: { szybkosc: 1.12, odpoczynek: 0.75, zycie: 7, obrazenia: 1.5 }, skrzynia: 'skrzynia-3' },
  posagiObozu: {
    2: { bramy: [[-0.07, 0.38], [-0.07, 0.62], [0.38, 1.07], [0.62, 1.07]], wokolOgniska: 3 },
    3: { odX: 5421, punkty: [[-131, 3875], [435, 4134], [-390, 4012], [155, 4285]], cokoly: 51 },   // v547: na cokołach #103–#106 z raportu F8 (x − 5421, y − 21)   // A3: 4 posągi Gwardii na cokołach w rogach powiększonego placu (en ±520, ±290); cokoly: o ile wyżej stoją
    4: { wokolOgniska: 2 },
  },
  bezPortali: true,
  poslanieBohatera: { dx: 150, dy: 64, obrot: -1.05, szer: 110, r: 78 },
  wedrowiecPrzyOgnisku: true,
  daryOdStartu: { wir: true },
  wedrowiecPoslanie: { doNocy: 3 },
  startNaDrodze: { odDolu: 260 },
  mapa: (() => {
    const WYS = 6000;
    const ALEJA = 0.06;
    return {
      rozmiar: [8000, WYS],
      ogniskoObozu: { promien: 28 },
      // M1 (Krok 1): zupełnie nowy rozkład lasu (ziarno 7319), zero drzew na drogach (odDrogi 2.35), przy młynie, mostku i na placu Grobowca
      las: {
        ziarno: 7319,
        ile: 440, prob: 38000, kepy: [0.62, 275, 130], odDrogi: 2.35,
        obozy: 560, zakatki: 85, budowle: 80, miasto: 120, ulice: 90,
        kloda: { t: [0.15, 0.45, 0.75, 0.92], promien: 12, niski: true },
        wolne: [
          { x: 7220, y: 3100, r: 380, sy: 1.3 },               // krąg menhirów
          { przy: 'kopiec', pol: 980, y0: 80, y1: 1780 },      // kopiec i kamień ze znakiem
          { przy: 'totem', r: 245 },                           // czysty pas wokół Totemu
          { x: 520, y: 3850, r: 300 },                         // czysty plac przed kopalnią
          { x: 1615, y: 3545, r: 270 },                        // SPEC M1d (B4): Samotna Chata lekko na NE (z dala od skał Kopalni z lewej!)
          { x: 2520, y: 4340, r: 370 },                        // SPEC M1b (B4): Stary Młyn + zatoka przesunięte 180 px na północ (bez Karawany i pomostu Jeziora w kadrze)
        ],
        zdejmij: [
          { x: 5450, pol: 900, y0: 3420, y1: 4660 },   // A3: powiększony dziedziniec Grobowca z tarasem, niszą Mnicha i sarkofagami
          { x: 4161, pol: 340, y0: 3300, y1: 3920 },   // M1 (v547: nowy mostek): czysty mostek i oba przyczółki
          { x: 4870, pol: 190, y0: 4280, y1: 4580 }, { x: 4930, pol: 150, y0: 4570, y1: 4720 },   // A3 (v548): Aleja Procesyjna za traktem
          { x: 4760, pol: 220, y0: 3740, y1: 4220 },   // M1: czyste podejście od mostka pod Grobowiec
          { x: 1808, pol: 260, y0: 2800, y1: 3250 },   // A2 1:1: czysty wjazd SW (1808, 3013)
          { x: 3632, pol: 260, y0: 2800, y1: 3250 },   // A2 1:1: czysty wyjazd SE (3632, 3013)
          { x: 6480, pol: 650, y0: 4540, y1: 5300 },   // czysty cmentarz
          { x: 2440, pol: 340, y0: 4140, y1: 4580 },   // SPEC M1b: czyste podejście i front Młyna (zero wielkiego ułamanego pnia przed schodkami!)
        ],
        // SPEC M1d + M2: gęsta zasłona między Kopalnią a Chatą + 2 drzewa zasłaniające dach Chaty z kadru Bramy SW
        // v547 (Sal, raport F8): 2 drzewa przestawione ręcznie (nr z losowania)
        // v548: las losuje się względem zamrożonej listy budowli [x, y, szer] z v546 (na niej Sal układał w F8), więc przesunięcie budowli nie przetasowuje już całego lasu
        budowleLosowania: [[1730,4930,380],[1840,5095,200],[920,4910,175],[2702,1987,610],[3195,2193,590],[2218,2040,370],[1582,2426,470],[1295,2601,410],[1649,2791,430],[2473,3229,380],[2996,3215,400],[3651,2347,440],[4117,2583,420],[2520,4489,410],[1615,3638,410],[2925,2533,175],[2714,3380,447],[1133,2708,441],[1428,2851,441],[2171,3174,441],[2377,3274,441],[809,2540,391],[3062,3275,441],[3267,3176,441],[4011,2852,441],[4342,2690,439],[4634,2525,363],[1025,2354,441],[1329,2206,439],[1693,2047,543],[2051,1857,439],[2360,1710,441],[4342,2331,441],[4030,2178,439],[3711,2022,441],[3398,1869,439],[3080,1712,441],[2720,1551,482],[2530,2450,140],[2590,2580,145],[2835,2595,185],[3545,2395,135],[25,3880,310],[140,3960,320],[255,3825,245],[130,3760,340],[290,3610,340],[530,3550,390],[770,3650,310],[840,3820,260],[520,3850,420],[4750,1090,440],[760,1600,480],[3785,4865,220],[7050,4902,270],[7360,5040,250],[7040,3000,80],[7220,2930,74],[7400,3000,78],[7410,3160,80],[7030,3170,74],[7230,3240,125],[1800,3034,542],[3639,3030,542],[2475,2325,62],[2965,2325,62],[2475,2585,62],[2985,2585,62],[1745,3325,78],[5633,4752,72],[5704,4587,98],[5830,4780,58],[1290,3120,58],[1020,4220,72],[5460,1290,72],[4520,920,280],[320,780,280],[7680,4200,280],[5760,1960,320],[3150,4160,210],[6040,2480,210],[4060,4240,190],[1520,4680,165],[4240,3713,330],[5540,2820,280],[4380,1860,210],[2540,820,220],[2795,1895,60],[4780,820,60],[345,3865,60],[3885,4775,60],[1450,4620,110],[5082,3538,110],[7220,3100,140],[5180,1260,150],[5860,3985,760],[5421,4196,280],[5145,3752,170],[4792,3957,170],[6050,4277,170],[5697,4482,170],[4834,4105,170],[5442,4457,170],[4947,4141,140],[4664,3985,90],[6174,4179,84],[5258,3768,130],[5994,4194,130],[4848,4006,130],[5584,4432,130],[4845,3766,215],[4869,3743,118],[4841,3804,170],[4732,3823,140],[6057,4358,150],[5817,4481,120],[5538,3871,78],[5884,3982,78],[4922,4208,74],[5198,4368,74],[996,2432,94],[1119,2379,85],[1216,2312,70],[1265,2265,103],[2057,1839,104],[2096,1777,164],[2206,1754,94],[2263,1685,106],[2432,1616,96],[2481,1570,71],[2554,1547,116],[2616,1482,114],[2766,1452,182],[2876,1532,97],[2978,1605,109],[3072,1624,97],[3194,1705,70],[3235,1757,92],[3353,1801,79],[3407,1839,201],[3496,1879,79],[3569,1941,98],[3650,1989,109],[3780,2038,171],[3832,2100,80],[3937,2161,204],[4084,2224,204],[4183,2270,127],[4278,2324,159],[4338,2387,157],[4431,2433,121],[2753,3425,109],[2827,3385,173],[2904,3338,122],[2988,3308,94],[3026,3244,92],[3146,3178,91],[3234,3123,186],[3852,2791,101],[3937,2736,105],[4027,2700,95],[4105,2656,175],[4159,2626,118],[4260,2542,97],[4372,2497,196],[1014,2442,89],[1217,2581,172],[1443,2686,121],[1503,2731,110],[1626,2796,93],[2228,3144,105],[2313,3208,88],[2470,3291,192],[2565,3355,94],[2678,3409,129],[1751,2818,156],[1987,2910,96],[3193,2781,143],[3429,2699,70],[2206,2089,112],[2069,2009,65],[1888,2308,97],[1732,2453,72],[1890,2615,77],[2664,2930,140],[2789,2689,83],[2789,3018,156],[2649,2645,88],[3566,2366,70],[3422,2329,158],[3291,2609,85],[3728,2751,95]],
        przestaw: [{ nr: 121, x: 4526, y: 4277, h: 243 }, { nr: 244, x: 5013, y: 4691, h: 303 }],
        poFiltrach: [[1040, 3660], [1140, 3800], [1005, 3915], [965, 3530], [1070, 3585], [1725, 3415], [1625, 3365]],
        rysunki: [
          ['kd_0', 15], ['kd_1', 14], ['kd_2', 7], ['kd_3', 15], ['kd_4', 15], ['kd_5', 14],
          ['martwe_a', 6], ['martwe_b', 6], ['zlamane', 4], ['pien', 4],
        ],
      },
      // v535: czyste kępy trawy (bez plam błota na rynku i w obozach!), z mchem i liśćmi w lesie oraz wtapianiem pni i obozu
      ozdoby: {
        polana: ['trawa_a', 'trawa_b', 'trawa_c', 'trawa_d', 'trawa_e', 'trawa_f', 'trawa_g'],
        las: ['mech_a', 'mech_b', 'mech_c', 'mech_d', 'mech_e', 'liscie', 'liscie', 'trawa_c', 'trawa_d', 'trawa_f', 'ziemia_d', 'krzak_a', 'krzak_b', 'krzak_b'],
        ile: 1650, prob: 38000, krzakiBezKolizji: true,
        srodekObozy: 460, pustySrodek: 0.78,
        kopiec: [760, 1220], zakatki: 0.85, ulice: 8, miasto: [-40, 0.55], budowle: [0.6, 40], kamien: { dy: -40, rx: 185, ry: 155 },
        korzenie: ['trawa_a', 'trawa_c', 'trawa_d', 'trawa_e', 'trawa_f'],
        przyPniach: { trawy: ['trawa_a', 'trawa_c', 'trawa_d', 'trawa_e', 'trawa_f'], odDrogi: 1.0 },
        przyObozie: ['trawa_a', 'trawa_c', 'trawa_d', 'trawa_e', 'trawa_f'],
        brzegDrogi: ['trawa_a', 'trawa_b', 'trawa_c', 'trawa_d', 'trawa_e', 'trawa_f', 'trawa_g'],
        przyChacie: [],
      },
      // A2 1:1 (Sal + Neon): romb s=1900, środek (2720, 2440), szczelne bramy SW (1808,3013) i SE (3632,3013) z basztami na styk
      miasto: {
        aleja: ALEJA, rynek: 0.14,
        mury: {
          nw: 6, ne: 6, baszta: 0.036, dwieBaszty: true, skrzydlo: -22,
          nwBrama: 2,   // A2 wg wzorca (Sal 21 XII): 3. brama w ścianie NW, 3. z 5 kawałków (u ≈ 0,42), w osi traktu na Drzewo Wisielców
          kolaBramy: [[-240, -212, 38], [-195, -186, 40], [-144, -156, 48], [-100, -130, 38], [90, -72, 40], [138, -48, 48], [192, -28, 38], [234, -12, 34]],
          se: { brama: [0.435, 0.525], przed: 2, przedRys: ['mur-prosty', 'mur-wyrwa'], za: 2, koniec: 0.94 },
          sw: { brama: [0.475, 0.565], przed: 2, poczatek: 0.06, za: 2, zaRys: ['mur-wyrwa', 'mur-prosty'] },
        },
        trakty: { doDrzwi: 46, boczne: 64 },
        ulice: [
          { u0: -0.03, v0: 0.52, u1: 0.5, v1: 0.5, pol: ALEJA, rodzaj: 'glowna' },
          { u0: 0.5, v0: 0.5, u1: 0.48, v1: 1.03, pol: ALEJA, rodzaj: 'glowna' },
        ],
        dojscia: [],
        dojsciaReczne: {},
        // A2 wg wzorca (Sal 21 XII): bruk rynku, 3 aleje od bram (SW, SE, NW) i dróżka pod próg każdego domu (swiat.js, BRUK_MIASTA).
        // przez: punkty (u, v rombu) między progiem a aleją, gdzie prosta przecięłaby inny dom.
        bruk: {
          rynek: [[3150, 2440], [3117, 2536], [3024, 2617], [2885, 2671], [2720, 2690], [2555, 2671], [2416, 2617], [2323, 2536], [2290, 2440], [2323, 2344], [2416, 2263], [2555, 2209], [2720, 2190], [2885, 2209], [3024, 2263], [3117, 2344]],   // v551: okrągły rynek 430 × 250 wokół ogniska
          aleje: [[[1690, 2965], [1776, 2913], [2720, 2440]], [[2720, 2440], [3664, 2913], [3750, 2965]]],
          alejaNW: [60, 160],   // od rynku pod bramę NW i 160 za mur
          szerAlei: 132, szerDrozki: 74, odProgu: 70,
          przez: { 'dom-spalony': [[0.2, 0.8]], 'dom-kupiec': [[0.2, 0.8]], 'dom-karczma': [[0.333, 0.315]], 'dom-piekarnia': [[0.19, 0.245], [0.263, 0.29], [0.333, 0.315]], 'dom-kuznia': [[0.67, 0.651]], 'dom-zbrojownia': [[0.69, 0.8]] },
          podloze: { rys: 'plac-miasto', x: 640, y: 1180, sk: 0.7, tint: 0xa8a8a6 },   // v551: wypieczone podłoże miasta (narzedzia/plac/miasto.py)
        },
        // krzaki, gruz, beczki i plamy błota przy wewnętrznej podstawie murów i na brzegach bruku (bez zderzeń)
        ozdobyMurow: {
          ziarno: 421, odMuru: 0.045, krok: 0.05, krokBruku: 200, szansaBruku: 0.55,
          bramy: [['sw', 0.4, 0.66], ['se', 0.34, 0.6], ['nw', 0.3, 0.54]],
          // [rysunek, waga, szer od, szer do, wysokość/szerokość, płaskie]
          rodzaje: [['k-krzak', 34, 90, 130, 360 / 461], ['k-ciernie', 12, 80, 110, 347 / 461], ['k-kamienie', 14, 70, 100, 300 / 461], ['gruz', 14, 150, 210, 344 / 461],
            ['beczki', 7, 100, 125, 338 / 461], ['k-trawa', 10, 70, 100, 419 / 461]],
          rodzajeBruku: [['k-krzak', 1, 70, 100, 360 / 461], ['k-kamienie', 1, 55, 80, 300 / 461], ['k-trawa', 1, 60, 85, 419 / 461]],
        },
        gruzRynku: [[2835, 1935, 290, 1], [2400, 2700, 260, -1]],   // gruz przy rynku (było też 2045,1835: dziś tam Kamienica)
      },
      sciezkiDo: [],   // SPEC M1d: ręczne, idealnie wycelowane w schodki wejść tropy (Młyn SW + Chata SE) zamiast automatycznego środka bryły
      tropy: [
        { id: 'kopalnia', cel: { x: 605, y: 3955 }, przez: [{ x: 1020, y: 4220 }, { x: 840, y: 4085 }], kolor: 0x8a7a68, szer: 66 },   // SPEC M1b: wyraźniejszy szlak górniczy od kamienia milowego (1020,4220)
        { id: 'mlyn', cel: { x: 2425, y: 4435 }, przez: [{ x: 1450, y: 4620 }, { x: 1960, y: 4480 }, { x: 2335, y: 4490 }], kolor: 0x766c5e, szer: 50 },   // SPEC M1d: wygięta końcówka wchodząca prostopadle prosto w schodki SW Młyna!
        { id: 'chata', cel: { x: 1695, y: 3600 }, przez: [{ x: 1755, y: 3630 }], kolor: 0x766c5e, szer: 44 },   // SPEC M1d: krótka ścieżka z traktu prostopadle w 2 kamienne schodki SE Chaty!
        { id: 'straznica', cel: { x: 4815, y: 1140 }, przez: [{ x: 5580, y: 1320 }], kolor: 0x929296, szer: 40 },
        { id: 'cmentarz', cel: { x: 5765, y: 4930 }, przez: [{ x: 5680, y: 4580 }], kolor: 0x6e685e, szer: 42 },
        { id: 'lodz', cel: { x: 3825, y: 4820 }, przez: [{ x: 4325, y: 3745 }, { x: 4125, y: 4065 }, { x: 3975, y: 4445 }], kolor: 0x6e6458, szer: 48 },   // SPEC M2b: wyraźny trop odbijający za mostkiem na południe wzdłuż strumyka do Łodzi
        { id: 'wisielec', od: 'bramaNW', cel: { x: 760, y: 1680 }, przez: [{ x: 1330, y: 1830 }, { x: 1040, y: 1700 }], kolor: 0x888074, szer: 46 },   // A2: trakt z bramy NW (było: wokół muru od bramy SW, ucięty za murem)
      ],
      mostek: { x: 4161, y: 3644, szer: 420 },   // v547 (Sal, F8): jeden mostek w (4161, 3796), szer. 420; środek kładki
      // K3a: dociągnięte obie barierki mostka do linii słupków (bohater nie wchodzi stopami na żadną z nich)
      mostBarierki: [[[34, 136], [248, 282]], [[138, 114], [352, 244]]],
      bezDrogiPolnoc: true,
      // Idealnie współliniowa oś mostku z wyjazdem z bramy SE (3530, 3020) -> (4245, 3572)
      osMostku: { x: 4245, y: 3572, kier: [0.782, 0.623], t: [-375, -250, -125, 0, 125, 250, 375] },
      strumyk: [
        { x: 5480, y: 2820 }, { x: 5080, y: 3060 }, { x: 4660, y: 3320 }, { przy: 'mostek' },
        { x: 3960, y: 3860 }, { x: 3840, y: 4160 }, { x: 3740, y: 4460 }, { x: 3640, y: 4680 }, { x: 3550, y: 4840 }, { x: 3490, y: 4940 },
      ],
      progi: ['dom-chata', 'dom-kamienica', 'dom-stajnia', 'dom-kupiec', 'dom-spalony', 'dom-mlyn', 'dom-kosciol'],
      // 320 ręcznych detali w lesie (zero trzcin w suchym lesie; trzciny tylko ręcznie przy wodzie poniżej)
      detale: {
        rodzaje: [
          ['k-trawa', 74, 1, 5], ['k-ciernie', 84, 1, 4], ['k-krzak', 86, 1, 3],
          ['k-korzen', 102, 0, 3], ['k-kamienie', 90, 1, 2], ['k-plyta', 112, 0, 2], ['k-czaszka', 58, 0, 1],
        ],
        ile: 320, ziarno: 235,
      },
      trzcinyUjscia: [[3050, 5540, 56, 0], [2520, 5675, 54, 0], [2315, 5735, 50, 1], [2910, 5725, 54, 1], [2720, 5790, 48, 0], [2440, 5880, 52, 1], [2180, 5840, 46, 0], [3135, 4820, 52, 0], [3290, 4765, 58, 1], [3580, 4755, 54, 0], [3815, 4895, 56, 1], [3960, 5030, 52, 0], [3995, 5240, 58, 1], [3845, 5460, 54, 0], [2960, 5010, 54, 1], [2865, 5220, 58, 0], [2805, 5395, 50, 1], [5260, 2980, 44, 0], [4920, 3175, 48, 1], [4610, 3380, 46, 0], [3980, 3845, 48, 1], [3880, 4050, 52, 0], [3790, 4290, 50, 1], [3710, 4510, 54, 0], [3625, 4710, 52, 1], [3555, 4870, 56, 0]],
      grobKola: [],   // A3: stare schody Grobowca (5257, 3680) zastąpione tarasem ze schodami (grobA3.taras, bryła z podstawy)
      // A3 (Sal 21 XII, wzorzec a3_grobowiec.jpeg + szkic A3 v2.3): zapadnięty dziedziniec, taras z grobowcem, arkady, nisza Mnicha, sarkofag, Aleja Procesyjna.
      // en: [e, n] od ogniska obozu 3 (e na wschód szkicu = w dół w prawo, n na północ = w górę w prawo), xy: punkt na mapie. dy: przesunięcie w dół na ekranie.
      grobA3: {
        // v550 (Sal 21 XII 23:45: „nie masz żadnej głębi 2.5D, widać że wklejone, grobowiec nie jest zwrócony w stronę placu”): grobowiec sprostowany do osi izo placu,
        // taras jest ścianą NE dziedzińca od arkady do arkady, podłoże wypieczone ze stopniami (plac-grobowiec.webp), rekwizyty rzucają cień (rzut).
        // Układ sprzed zmiany (v548): kopia _backup_przed_glebia550.
        srodek: [5421, 4079], polE: 640, polN: 400, aleja: [150, 860],
        podloze: { rys: 'plac-grobowiec', dx: -867.8, dy: -511.1, sk: 0.8, tint: 0xa6a8aa },   // lewy górny róg względem środka, sk: pikseli na jednostkę świata
        taras: ['grobowiec-taras', 5775, 3912, 940, false, { tint: 0x9a9ea6, wysCienia: 150 }],   // obraz: środek x 5824, dół y 4148
        drzwi: [5811, 3806], drzwiSkala: 1.35,          // szpara wrót: zimne światło i opary spływające po schodach (rysowanie.js)
        rekwizyty: [
          { rys: 'pieczec-grob', en: [0, 0], dy: 117, szer: 280, h: 0.76, plaskie: true },   // ognisko na popękanej pieczęci
          // ściana tarasu przedłużona do narożników N i E
          { rys: 'taras-murek', xy: [5283, 3707], szer: 147.7, h: 306 / 220, tint: 0x9a9ea6, rzut: 0, kola: [[-60, -98, 24], [-20, -74, 24], [20, -50, 24], [60, -26, 24]] },
          { rys: 'taras-murek-krotki', xy: [6114, 4172], szer: 50.4, h: 199 / 75, tint: 0x9a9ea6, rzut: 0, kola: [[-14, -42, 22], [12, -26, 20]] },
          // bok W: arkada, nisza Mnicha, arkada
          { rys: 'kolumnada-grob', en: [-664, -245], dy: 38, szer: 236, h: 1.264, lustro: true, kola: [[-67, -94, 29], [69, -12, 29]], tint: 0x8f949c },
          { rys: 'nisza-grob', en: [-672, 12], dy: 33, szer: 250, h: 1.29, lustro: true, tint: 0x9a9ea6, kola: [[-99, -74, 30], [-56, -67, 30], [-17, -55, 30], [23, -40, 30], [72, -31, 32]] },   // nisza Sala
          { rys: 'kolumnada-grob', en: [-664, 268], dy: 38, szer: 236, h: 1.264, lustro: true, kola: [[-67, -94, 29], [69, -12, 29]], tint: 0x8f949c },
          // bok S: po obu stronach alei niskie murki i ułamane filary
          { rys: 'filar-grob', en: [-664, -372], dy: 5, szer: 78, h: 2.05, kola: [[0, -20, 25]], tint: 0x8f949c },
          { rys: 'murek-grob', en: [-530, -372], dy: 39, szer: 200, h: 0.757, kola: [[-72, -84, 20], [-32, -62, 20], [10, -40, 20], [52, -20, 20]], tint: 0x8f949c },
          { rys: 'filar-niski', en: [-385, -372], dy: 6, szer: 78, h: 1.1, kola: [[0, -21, 26]], tint: 0x8f949c },
          { rys: 'filar-niski', en: [-185, -372], dy: 6, szer: 78, h: 1.1, kola: [[0, -21, 26]], tint: 0x8f949c },
          { rys: 'filar-niski', en: [185, -372], dy: 6, szer: 78, h: 1.1, kola: [[0, -21, 26]], tint: 0x8f949c },
          { rys: 'murek-grob', en: [310, -372], dy: 36, szer: 190, h: 0.757, kola: [[-68, -80, 19], [-30, -59, 19], [10, -38, 19], [49, -19, 19]], tint: 0x8f949c },
          { rys: 'filar-grob', en: [440, -372], dy: 5, szer: 74, h: 2.05, kola: [[0, -20, 25]], tint: 0x8f949c },
          { rys: 'murek-grob', en: [535, -372], dy: 31, szer: 160, h: 0.757, kola: [[-57, -67, 17], [-25, -50, 17], [8, -32, 17], [42, -16, 17]], tint: 0x8f949c },
          // bok E: arkada przy narożniku S, szeroka wyrwa z gruzem, arkada przy narożniku E
          { rys: 'kolumnada-grob', en: [608, -238], dy: 38, szer: 236, h: 1.264, lustro: true, kola: [[-67, -94, 29], [69, -12, 29]], tint: 0x8f949c },
          { rys: 'kolumnada-grob', en: [608, 268], dy: 38, szer: 236, h: 1.264, lustro: true, kola: [[-67, -94, 29], [69, -12, 29]], tint: 0x8f949c },
          { rys: 'filar-niski', en: [608, -70], dy: 6, szer: 78, h: 1.1, kola: [[0, -21, 26]], tint: 0x8f949c },
          { rys: 'gruz', en: [690, 130], szer: 130, h: 0.746, tint: 0x94856a, kola: [[0, -14, 28, true]] },
          { rys: 'gruz', en: [-300, -440], szer: 120, h: 0.746, tint: 0x94856a, kola: [[0, -14, 26, true]] },
          { rys: 'k-kamienie', en: [705, -190], szer: 90, h: 0.651, tint: 0x6c6e72 },
          { rys: 'k-kamienie', en: [-745, -400], szer: 90, h: 0.651, tint: 0x6c6e72 },
          { rys: 'k-kamienie', en: [560, -450], szer: 84, h: 0.651, lustro: true, tint: 0x6c6e72 },
          // 4 kamienne cokoły Gwardii tam, gdzie postawił je Sal (raport F8)
          { rys: 'cokol-grob', xy: [5290, 3896], szer: 130, h: 0.6, tint: 0x9a9ea6 },
          { rys: 'cokol-grob', xy: [5856, 4155], szer: 130, h: 0.6, tint: 0x9a9ea6 },
          { rys: 'cokol-grob', xy: [5031, 4033], szer: 130, h: 0.6, tint: 0x9a9ea6 },
          { rys: 'cokol-grob', xy: [5576, 4306], szer: 130, h: 0.6, tint: 0x9a9ea6 },
          // Płaczący Mnich w niszy, przed nim czarna kałuża, obok zamknięty sarkofag
          { rys: 'posag-mnich', en: [-672, 12], dy: -19, dx: 16, szer: 106, h: 1.273, tint: 0x9a9ea6, zBonus: 80 },   // stoi w niszy (kolizję daje nisza)
          { rys: 'kaluza', en: [-610, -130], dy: 40, szer: 130, h: 1.075, plaskie: true, tint: 0x5c666e },
          { rys: 'sarkofag-zamkniety', en: [-598, 200], dy: 22, szer: 128, h: 0.838, tint: 0x9a9ea6, kola: [[-32, -42, 28], [2, -24, 28]] },
          // za wschodnią wyrwą: otwarty sarkofag i koksownik
          { rys: 'sarkofag-otwarty', en: [800, -60], dy: 40, szer: 160, h: 0.877, tint: 0x9a9ea6, kola: [[-21, -42, 32], [26, -23, 30]] },
          { rys: 'kosz-grob', en: [750, -330], szer: 80, h: 1.094, swieci: true, plomien: true, kola: [[0, -6, 17]] },
          // kosze z ogniem na murkach schodów tarasu i koksowniki u wejścia z alei (miejsca Sala)
          { rys: 'kosz-grob', xy: [5538, 3762], szer: 80, h: 1.094, swieci: true, plomien: true, zBonus: 170, rzut: false },
          { rys: 'kosz-grob', xy: [5864, 3964], szer: 80, h: 1.094, swieci: true, plomien: true, zBonus: 130, rzut: false },
          { rys: 'kosz-grob', xy: [4949, 4212], szer: 80, h: 1.094, swieci: true, plomien: true, kola: [[0, -6, 17]] },
          { rys: 'kosz-grob', xy: [5198, 4367], szer: 80, h: 1.094, swieci: true, plomien: true, kola: [[0, -6, 17]] },
          { rys: 'grob-latarnia', xy: [4273, 3872], szer: 82, h: 2.4, tint: 0x9a9ea6, kola: [[-4, -6, 12]] },   // v547 (Sal, F8): latarnia przy nowym mostku
        ],
      },
      // A3: graty obozu przy pieczęci w nocy 3 (kociołek, drewno i kowadło na lewo od ogniska, schody grobowca czyste). kola: przesunięcia kół z obozKola po kolei.
      obozWNocy: { 3: { kociolek: [-95, -80], kowadlo: [-185, 50], stos: [-175, -40], kola: [null, [-95, -84], [-185, 44]] } },
      romb: { W: { x: 820, y: 2440 }, s: 1900 },   // A2 1:1: środek (2720, 2440), Brama SW (1808,3013), Brama SE (3632,3013)
      zakatki: [
        { id: 'cmentarz', x: 6480, y: 4920, r: 720,
          // K2b (Ati, 20 XII): brama wpięta dokładnie w zachodnią lukę płotu (między 5930,4865 a 6020,5005) + alejka z płyt pod ruiny kaplicy (7050,4800)
          brama: { x: 5975, y: 4935, odb: 1 },
          aleja: [{ x: 5940, y: 4935 }, { x: 6960, y: 4845 }],
          plot: [[-550, -55, 1], [-450, -105, 1], [-350, -155, 1], [-250, -205, 1], [-150, -255, 1], [-50, -305, 1], [50, -355, 1], [150, -315, -1], [250, -265, -1], [350, -215, -1], [450, -165, -1], [-460, 85, -1], [-360, 135, -1], [-260, 185, -1], [-160, 235, -1], [-60, 285, -1], [40, 335, -1], [140, 295, 1], [240, 245, 1], [340, 195, 1], [440, 145, 1]],
          kamienie: [
          { dx: -43, dy: -225, w: 28, h: 46, typ: 'stara', sk: 1.07, fl: 1, rot: -0.009 },
          { dx: 61, dy: -226, w: 32, h: 48, typ: 'rozkopana', sk: 0.95, fl: -1, rot: -0.05 },
          { dx: 171, dy: -233, w: 30, h: 50, typ: 'kamienny', sk: 0.95, fl: -1, rot: -0.031 },
          { dx: -252, dy: -115, w: 28, h: 46, typ: 'stara', sk: 1.06, fl: -1, rot: 0.046 },
          { dx: -148, dy: -122, w: 32, h: 48, typ: 'rozkopana', sk: 1.06, fl: 1, rot: 0.051 },
          { dx: -44, dy: -120, w: 30, h: 50, typ: 'kamienny', sk: 0.99, fl: -1, rot: -0.03 },
          { dx: 59, dy: -127, w: 28, h: 46, typ: 'stara', sk: 0.98, fl: -1, rot: -0.034 },
          { dx: 173, dy: -131, w: 32, h: 48, typ: 'rozkopana', sk: 1.06, fl: -1, rot: 0.05 },
          { dx: 279, dy: -131, w: 30, h: 50, typ: 'kamienny', sk: 1.04, fl: 1, rot: 0.055 },
          { dx: -285, dy: 88, w: 30, h: 50, typ: 'kamienny', sk: 0.94, fl: 1, rot: -0.016 },
          { dx: -174, dy: 88, w: 28, h: 46, typ: 'stara', sk: 0.95, fl: -1, rot: -0.03 },
          { dx: -68, dy: 83, w: 32, h: 48, typ: 'rozkopana', sk: 0.95, fl: -1, rot: -0.007 },
          { dx: 35, dy: 84, w: 30, h: 50, typ: 'kamienny', sk: 1.01, fl: -1, rot: -0.013 },
          { dx: 139, dy: 76, w: 28, h: 46, typ: 'stara', sk: 1.03, fl: 1, rot: -0.038 },
          { dx: 245, dy: 76, w: 32, h: 48, typ: 'rozkopana', sk: 1.02, fl: 1, rot: -0.042 },
          { dx: 354, dy: 70, w: 30, h: 50, typ: 'kamienny', sk: 0.95, fl: -1, rot: 0.008 },
          { dx: -60, dy: 191, w: 28, h: 46, typ: 'stara', sk: 0.95, fl: -1, rot: 0.003 },
          { dx: 38, dy: 183, w: 32, h: 48, typ: 'rozkopana', sk: 0.99, fl: 1, rot: 0.046 },
          { dx: 149, dy: 183, w: 30, h: 50, typ: 'kamienny', sk: 1.03, fl: 1, rot: -0.034 },
          { dx: 459, dy: -5, w: 28, h: 46, typ: 'stara', sk: 0.99, fl: -1, rot: -0.006 },
        ] },
        { id: 'wieza', x: 4750, y: 1050, r: 300, kamienie: [] },
        { id: 'jezioro', x: 3420, y: 5020, r: 520, kamienie: [] },
        { id: 'jezioro', x: 2800, y: 4490, r: 300, kamienie: [], dalsze: true },   // SPEC M1b (B4): NW zatoka Jeziora pod przesuniętym Młynem (+180 px N)
        { id: 'jezioro', x: 3060, y: 4720, r: 280, kamienie: [], dalsze: true },   // SPEC M1b (B4): kanał łączący zatokę młyńską z głównym Jeziorem
        { id: 'jezioro', x: 3400, y: 5490, r: 660, kamienie: [], dalsze: true },
        { id: 'jezioro', x: 3095, y: 5275, r: 350, kamienie: [], dalsze: true },
        { id: 'jezioro', x: 3720, y: 5250, r: 350, kamienie: [], dalsze: true },
        { id: 'jezioro', x: 2990, y: 5530, r: 275, kamienie: [], ujscie: true },
        { id: 'jezioro', x: 2850, y: 5620, r: 250, kamienie: [], ujscie: true },
        { id: 'jezioro', x: 2630, y: 5720, r: 225, kamienie: [], ujscie: true },
        { id: 'jezioro', x: 2420, y: 5810, r: 225, kamienie: [], ujscie: true },
        { id: 'wisielec', x: 680, y: 1580, r: 240, kamienie: [] },
        { id: 'kopalnia', x: 520, y: 3850, r: 240, kamienie: [] },
      ],
      budowle: [
        // Obóz 1 — Karawana (SPEC M1 A1: skrzynie 1840,5095, padły koń odsunięty na 920,4910 z dala od kowadła 1120,5080)
        { rys: 'karawana', x: 1730, y: 4930, szer: 380, h: 673 / 1168, kola: [[40, -40, 55], [125, -50, 48], [-45, -30, 40], [-130, -10, 22]] },
        { rys: 'karawana-skrzynie', x: 1840, y: 5095, szer: 200, h: 521 / 768, kola: [[-35, -28, 38], [40, -28, 38]] },
        { rys: 'karawana-kon', lezy: true, x: 920, y: 4910, szer: 175, h: 467 / 704, kola: [[0, -24, 34, true]] },
        // A2 1:1 (Sal + Neon): wszystkie 10 budynków z poprawnymi obrotami (drzwi na bruk!)
        // A2 wg wzorca (Sal 21 XII, a2_ruiny_miasta): zwarte miasto pod samymi murami, (u, v) rombu. N: Ratusz; NE: Kościół; E: Kuźnia i Zbrojownia
        // w rogu; SE: Kupiec; SW: Spalony; W: Stajnia przy bramie SW, Piekarnia w rogu, Karczma nad nią, Kamienica przy bramie NW.
        { dom: ['dom-ratusz', 0.77, 0.23, 610] },
        { dom: ['dom-kosciol', 0.82, 0.43, 590] },
        { dom: ['dom-kamienica', 0.6, 0.13, 370] },
        { dom: ['dom-karczma', 0.265, 0.135, 470, true] },
        { dom: ['dom-piekarnia', 0.11, 0.14, 410, true] },
        { dom: ['dom-stajnia', 0.115, 0.32, 430, true] },
        { dom: ['dom-spalony', 0.13, 0.74, 380, true] },
        { dom: ['dom-kupiec', 0.28, 0.865, 400] },
        { dom: ['dom-kuznia', 0.845, 0.645, 440] },
        { dom: ['dom-zbrojownia', 0.865, 0.87, 420] },
        { podst: ['dom-mlyn', 2520, 4340, 410, true] },   // SPEC M1b (B4): Stary Młyn przesunięty 180 px N (osobny kadr od Karawany i pomostu Jeziora!)
        { podst: ['dom-chata', 1615, 3545, 410] },        // SPEC M1d (B4): Samotna Chata na NE z dala od skał Kopalni; trakt przesunięty +75 px na E
        { podst: ['studnia', 3088, 2466, 175] },          // A2 1:1: Studnia na prawo od ogniska (wg schematu)
        'muryMiasta',
        // Czysty rynek 1:1 wokół Ogniska (2720, 2440): posąg na lewo, studnia na prawo, pręgierz SW, wóz SE
        { rys: 'posag-rozbity', x: 2425, y: 2375, szer: 190, h: 271 / 371, rzut: 1 },
        { rys: 'pregierz', x: 2530, y: 2640, szer: 145, h: 400 / 308, kola: [[0, -22, 38]], rzut: 1 },
        { rys: 'woz-przewrocony', x: 2868, y: 2690, szer: 185, h: 323 / 400, kola: [[0, -24, 44]], rzut: 1 },
        { rys: 'kowadlo', x: 3545, y: 2395, szer: 135, h: 400 / 347, kola: [[-22, -20, 28]] },
        // Kopalnia wbudowana w szczelny masyw skalny (8 brył zamykających tył aż do x=0 i lewą przerwę przy szybie, bezPrzeswitu: true)
        { rys: 'skaly', x: 25, y: 3880, szer: 310, h: 400/369, bezPrzeswitu: true, kola: [[0, -45, 135]] },
        { rys: 'skaly', x: 140, y: 3960, szer: 320, h: 400/369, bezPrzeswitu: true, kola: [[0, -45, 135]] },
        { rys: 'skaly', x: 255, y: 3825, szer: 245, h: 400/369, bezPrzeswitu: true, kola: [[0, -35, 102]] },   // SPEC M1b: szczelnie zamyka przerwę między lewą skałą a wejściem do szybu
        { rys: 'skaly', x: 130, y: 3760, szer: 340, h: 400/369, bezPrzeswitu: true, kola: [[0, -45, 145]] },
        { rys: 'skaly', x: 290, y: 3610, szer: 340, h: 400/369, bezPrzeswitu: true, kola: [[0, -45, 140]] },
        { rys: 'grzbiet', x: 530, y: 3550, szer: 390, h: 224/400, bezPrzeswitu: true, kola: [[0, -35, 150], [-115, -25, 100], [115, -25, 100]] },
        { rys: 'skaly', x: 770, y: 3650, szer: 310, h: 400/369, bezPrzeswitu: true, kola: [[0, -45, 130]] },
        { rys: 'skaly', x: 840, y: 3820, szer: 260, h: 400/369, bezPrzeswitu: true, kola: [[0, -45, 105]] },
        { rys: 'kopalnia', x: 520, y: 3850, szer: 420, h: 830 / 841, bezPrzeswitu: true },
        // Zakątki
        { rys: 'wieza-ruina', x: 4750, y: 1090, szer: 440, h: 905 / 922 },
        { rys: 'wisielec', x: 760, y: 1600, szer: 480, h: 1080 / 1067, kola: [[-98, -30, 40], [-98, -70, 36]], drzewo: true },
        { rys: 'lodz', x: 3785, y: 4865, szer: 220, h: 901 / 852 },   // SPEC M1b: łódź odsunięta +75 px w prawo na brzeg (strumyk nie wpływa już pod rufę!)
        { podst: ['ruiny-kosciol', 7050, 4800, 270] },
        { podst: ['ruiny-dom-2-omszaly', 7360, 4940, 250, true] },
        // Krąg menhirów na wschodzie
        { rys: 'menhir-1', x: 7040, y: 3000, szer: 80, h: 589 / 285 },
        { rys: 'menhir-2', x: 7220, y: 2930, szer: 74, h: 589 / 262 },
        { rys: 'menhir-3', x: 7400, y: 3000, szer: 78, h: 589 / 280 },
        { rys: 'menhir-1', x: 7410, y: 3160, szer: 80, h: 589 / 285, lustro: true },
        { rys: 'menhir-2', x: 7030, y: 3170, szer: 74, h: 589 / 262, lustro: true },
        { rys: 'menhir-lezy', x: 7230, y: 3240, szer: 125, h: 237 / 461 },
        // A3: grobowiec na tarasie dokłada swiat.js z grobA3.taras (stary: { podst: ['grobowiec', 5257, 3680, 460] })
        // Nowe Bramy obronne 2.5D — skala 1:1 k=0.544 (szer=542 px), zgrane łańcuchowo ze skrzydełkami i Z-order (zBonus: 24)
        { rys: 'brama_miasto_nowa', x: 1800, y: 3034, szer: 542, h: 820 / 998, zBonus: 24, kola: [[-240, -212, 38], [-195, -186, 40], [-144, -156, 48], [-100, -130, 38], [90, -72, 40], [138, -48, 48], [192, -28, 38], [234, -12, 34]] },
        { rys: 'brama_miasto_nowa', x: 3639, y: 3030, szer: 542, h: 820 / 998, lustro: true, zBonus: 24, kola: [[-240, -212, 38], [-195, -186, 40], [-144, -156, 48], [-100, -130, 38], [90, -72, 40], [138, -48, 48], [192, -28, 38], [234, -12, 34]] },
        // Latarnie Rynku s=1900 (czyste narożniki placu, zero nakładania na studnię i pręgierz!)
        { rys: 'latarnia', x: 2395, y: 2290, rzut: 0.8, szer: 62, h: 400/127, kola: [[0, -6, 10]], swieci: true },
        { rys: 'latarnia', x: 3050, y: 2290, rzut: 0.8, szer: 62, h: 400/127, kola: [[0, -6, 10]], swieci: true },
        { rys: 'latarnia', x: 2275, y: 2590, rzut: 0.8, szer: 62, h: 400/127, kola: [[0, -6, 10]], swieci: true },
        { rys: 'latarnia', x: 3185, y: 2565, rzut: 0.8, szer: 62, h: 400/127, kola: [[0, -6, 10]], swieci: true },
        // Detale przy traktach i rozwidleniach (M2b: czysty układ bez tymczasowej barykady, gruzu i kamienia przy mostku — detale w osobnym etapie)
        { rys: 'drogowskaz', x: 1745, y: 3325, szer: 78, h: 400/212, kola: [[0, -6, 10]] },   // SPEC M1c: przesunięty zza kalenicy Chaty na pobocze drogi
        { rys: 'drogowskaz', x: 5633, y: 4752, szer: 72, h: 400/212, kola: [[0, -6, 9]] },
        // M1: usunięta kłoda (pien 4965, 4140) leżąca w poprzek podejścia Grobowca
        { rys: 'kapliczka', x: 6471, y: 4045, szer: 98, tint: 0xa99e83, h: 400/239, kola: [[0, -14, 28]] },
        { rys: 'pal-czaszki', x: 5830, y: 4780, szer: 58, h: 400/126, kola: [[0, -6, 9]] },
        { rys: 'pal-czaszki', x: 1290, y: 3120, szer: 58, h: 400/126, kola: [[0, -6, 9]] },
        { rys: 'kamien-milowy', x: 1020, y: 4220, szer: 72, h: 400/244, kola: [[0, -14, 26, true]] },
        { rys: 'kamien-milowy', x: 5460, y: 1290, szer: 72, h: 400/244, kola: [[0, -14, 26, true]] },
        { rys: 'skaly', x: 4520, y: 920, szer: 280, h: 400/369, bezPrzeswitu: true, kola: [[0, -45, 105]] },
        { rys: 'skaly', x: 320, y: 780, szer: 280, h: 400/369, bezPrzeswitu: true, kola: [[0, -45, 105]] },
        { rys: 'skaly', x: 7680, y: 4200, szer: 280, h: 400/369, bezPrzeswitu: true, kola: [[0, -45, 105]] },
        { rys: 'grzbiet', x: 5760, y: 1960, szer: 320, h: 224/400, bezPrzeswitu: true, kola: [[0, -35, 120, true]] },
        { rys: 'pien', x: 3150, y: 4160, szer: 210, h: 400/347, kola: [[0, -22, 75, true]] },
        { rys: 'pien', x: 6040, y: 2480, szer: 210, h: 400/347, kola: [[0, -22, 75, true]] },
        { rys: 'kaluza', x: 4060, y: 4240, szer: 190, h: 400/372, plaskie: true },
        { rys: 'kaluza', x: 1520, y: 4680, szer: 165, h: 400/372, plaskie: true },
        { rys: 'mostek', x: 4161, y: 3807, szer: 420, h: 343 / 400, plaskie: true, mostek: true },
        { rys: 'skaly', x: 5540, y: 2820, szer: 280, h: 400/369, bezPrzeswitu: true, kola: [[0, -45, 105]] },
        { rys: 'pobojowisko', x: 4380, y: 1860, szer: 210, h: 299/400 },
        { rys: 'pobojowisko', x: 2540, y: 820, szer: 220, h: 299/400 },
        // Sekrety
        { rys: 'skrzynia-zamknieta', x: 2795, y: 1895, szer: 60, h: 360/329, kola: [[0, -12, 22, true]], sekret: 'skrzynia-1', rodzaj: 'skrzynia', otwarta: 'skrzynia-otwarta' },
        { rys: 'skrzynia-zamknieta', x: 4780, y: 820, szer: 60, h: 360/329, kola: [[0, -12, 22, true]], sekret: 'skrzynia-2', rodzaj: 'skrzynia', otwarta: 'skrzynia-otwarta' },
        { rys: 'skrzynia-zamknieta', x: 345, y: 3865, szer: 60, h: 360/329, kola: [[0, -12, 22, true]], sekret: 'skrzynia-3', rodzaj: 'skrzynia', otwarta: 'skrzynia-otwarta' },
        { rys: 'skrzynia-zamknieta', x: 3885, y: 4775, szer: 60, h: 360/329, kola: [[0, -12, 22, true]], sekret: 'skrzynia-4', rodzaj: 'skrzynia', otwarta: 'skrzynia-otwarta' },
        { rys: 'kapliczka', x: 1450, y: 4620, szer: 110, h: 400/239, kola: [[0, -16, 34]], sekret: 'kapliczka-1', rodzaj: 'kapliczka' },
        { rys: 'kapliczka', x: 5082, y: 3538, szer: 110, h: 400/239, kola: [[0, -16, 34]], sekret: 'kapliczka-2', rodzaj: 'kapliczka' },
        { rys: 'oltarz', x: 7220, y: 3100, szer: 140, h: 400/339, kola: [[0, -50, 48], [-50, -52, 26], [52, -52, 26], [0, -26, 26]], sekret: 'oltarz', rodzaj: 'oltarz' },
        { rys: 'szkielet', x: 5180, y: 1260, szer: 150, h: 400/339, kola: [[12, -25, 40, true]], sekret: 'szkielet', rodzaj: 'szkielet' },
      ],
      obozy: [
        { x: 1450, y: 5020, nazwa: 'karawana' },
        { romb: [0.5, 0.5], nazwa: 'ruiny' },
        { x: 5421, y: 4079, nazwa: 'grobowiec' },   // A3: ognisko na pieczęci w środku zapadniętego placu
        { x: 6650, y: 1950, nazwa: 'kamień' },
      ],
      kopiec: { x: 6350, y: 1100, szer: 1420, zderzenie: { x: 6350, y: 711, rx: 615, ry: 295 },
        boki: [
          { x: 5820, y: 860, rx: 150, ry: 150 },
          { x: 6895, y: 820, rx: 160, ry: 160 },
          { x: 5990, y: 1022, rx: 250, ry: 52 },
          { x: 6725, y: 1022, rx: 245, ry: 52 },
        ],
        menhiry: [
          [5930, 992, 34], [6770, 992, 34],
          [5743, 740, 30], [6930, 690, 30],
          [6105, 550, 28], [6650, 520, 28],
          [6234, 1006, 26], [6486, 1006, 26],
        ] },
      wejscieKopca: { x: 6360, y: 1035, plyta: { x0: 6254, x1: 6464, y0: 742, y1: 988 } },
      kamienRyt: { x: 6350, y: 1520, szer: 300, zderzenie: { x: 6350, y: 1468, rx: 138, ry: 110 } },
      stosDrewna: { przy: 'ognisko', dx: 215, dy: -32 },
      obozKola: [{ przy: 'ognisko', dx: 228, dy: 12, promien: 28, niski: true }, { przy: 'ognisko', dx: 118, dy: -62, promien: 27 }, { przy: 'ognisko', dx: -330, dy: 54, promien: 24 }],
      handlarzPrzyObozie: true,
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
      totemy: [{ mgla: 'zachod', rys: 'totem_czaszka', x: 480, y: 4900, wys: 175, promien: 30 }],
      droga: [
        { x: 960, y: WYS + 60 }, { x: 1050, y: 5620 }, { x: 1240, y: 5220 }, { x: 1280, y: 4820 }, { x: 1460, y: 4320 },
        { x: 1765, y: 3740 }, { x: 1776, y: 3320 }, { x: 1776, y: 2913 }, { x: 2248, y: 2676 }, { x: 2720, y: 2440 },
        { x: 3192, y: 2676 }, { x: 3664, y: 2913 }, { x: 3820, y: 3330 },
        // B2: sztywna oś izometryczna (dy/dx = 0.58) przesunięta ~75 px w dół-lewo na środek desek mostku (4195, 3668)
        { x: 3900, y: 3631 }, { x: 4104, y: 3750 }, { x: 4307, y: 3868 },   // v547: środek desek nowego mostka
        // A3 (poprawki): trakt odsunięty od kolumnady, oś pod placem n = -580 (dy/dx = 0.58), wejście ze schodkami (5011, 4317), zakręt za narożnikiem S i na NE obok tarasu
        { x: 4480, y: 3880 }, { x: 4640, y: 4040 }, { x: 4900, y: 4255 }, { x: 5364, y: 4522 },
        { x: 5676, y: 4702 }, { x: 5944, y: 4547 }, { x: 6192, y: 4403 }, { x: 6330, y: 4100 },
        { x: 6370, y: 3700 }, { x: 6400, y: 3240 }, { x: 6620, y: 2700 },
        { x: 6680, y: 2240 }, { x: 6500, y: 1820 }, { x: 6350, y: 1620 },
      ],
      rzeczy: [
        { rys: 'drewno', przy: 'stos', szer: 78, promien: 22 },
        { rys: 'beczka', x: 398, y: 3882, szer: 36, promien: 15 },   // SPEC M1b: beczka dosunięta ze Skrzynią-3 bliżej lewej wnęki skalnej Kopalni
      ],
      palCumowniczy: { x: 2990, y: 5575 },
      jezioroKola: [
        { x: 3075, y: 4865, promien: 18 }, { x: 3225, y: 4960, promien: 26 }, { x: 2915, y: 5145, promien: 44 }, { x: 3445, y: 4785, promien: 48 }, { x: 3900, y: 5075, promien: 46 }, { x: 2825, y: 5465, promien: 42 },
      ],
      miastoKola: [
        // K2 (do poprawy #24): zawężone promienie skrzyń/koksownika (2950/3025/3075) dla swobodnego przesmyku między koksownikiem a skrzyniami na rynku
        { x: 3125, y: 2425, promien: 38 }, { x: 3195, y: 2435, promien: 36 }, { x: 2335, y: 2325, promien: 38 }, { x: 2400, y: 2335, promien: 36 }, { x: 2948, y: 2742, promien: 22 }, { x: 3032, y: 2754, promien: 20 }, { x: 3075, y: 2615, promien: 16 }, { x: 5812, y: 4905, promien: 20 }, { x: 5928, y: 4960, promien: 20 },
      ],
      miejsca: [
        { id: 'ognisko', nazwa: 'ognisko', przy: 'ognisko', dy: 20, mysl: 'Popiół jeszcze ciepły. Ktoś tu nocował, i to niedawno.', myslWedr: 'Jego ognisko. Rozpalił je, zanim przyszedłem.' },
        { id: 'stos', nazwa: 'drewno', przy: 'stos', mysl: 'Połamane deski z wozu. Spalę je, wozu i tak nikt już nie naprawi.' },
        { id: 'kamien', nazwa: 'kamień ze znakiem', przy: 'kamien', dy: 85, mysl: 'Te runy na głazach… układają się w ten sam znak co na mojej dłoni. To nie jest zwykła choroba. Klątwa jest pieczęcią. Kluczem do Kopca.', wsk: 'Na północy, przed kopcem, leży płaski kamień.' },
        { id: 'kopiec', nazwa: 'kurhan', przy: 'kopiec', dy: 10, mysl: 'Wejście z trzech głazów. Z ciemności ciągnie chłodem i czymś starszym niż las.', wsk: 'Za kamieniem wznosi się wielki kopiec.' },
        { id: 'slup', nazwa: 'totem', przy: 'totem', dx: 30, dy: 20, mysl: 'Kość i pióra. Jak na Polanie i na Bagnie. Ktoś szedł dokładnie tą samą drogą co ja.' },
        { id: 'woz', nazwa: 'wóz', x: 1690, y: 4960, mysl: 'Koło na plandece, złote na czerwonym. Kupcy z południa. Towar został, ludzie nie. Kto napada i nic nie bierze?', wsk: 'Przy ognisku leży przewrócony wóz.' },
        { id: 'brama', opcja: true, nazwa: 'bramę', wsk: 'Na zachód od obozu, w murach ruin, brama miasta.', nagroda: 8, romb: [0, 0.5], dx: -50, dy: 70, mysl: 'To miasto nie padło od wojny. Umarło w jedną noc, kiedy przebudził się Kopiec. Na bruku wciąż widać ślady czyjejś samotnej walki.' },
        { id: 'grobowiec', opcja: true, nazwa: 'grobowiec', wsk: 'Tuż za obozem kamienny grobowiec. Drzwi?', x: 5704, y: 3930, mysl: 'Drzwi grobowca uchylone. Kamień starty od środka, nie od zewnątrz.' },
        { id: 'cmentarz', opcja: true, nazwa: 'stary cmentarz', wsk: 'Na południowy wschód od grobowca leżą stare groby.', nagroda: 14, x: 6480, y: 5050, mysl: 'Na kamieniach te same daty. Wszyscy w jedną noc. Ziemia na grobach jest świeżo poruszona, od spodu.' },
        { id: 'wieza', opcja: true, nazwa: 'ruiny wieży', wsk: 'Na zachód od kopca, na wzgórzu, stoi stara strażnica.', nagroda: 16, x: 4690, y: 1145, mysl: 'Strażnica była zwrócona do Kopca, nie od niego. Pilnowali, żeby nikt tam nie wszedł… albo żeby nic stamtąd nie wyszło.' },
        { id: 'jezioro', opcja: true, nazwa: 'łódź nad rozlewiskiem', nagroda: 10, x: 3780, y: 4780, mysl: 'Stara łódź z resztką liny. Ktoś przepłynął tu wodą z zewnątrz, omijając Bagno. Przypłynął, ale łódź została. Z Kurhanu nikt nie odpływa.' },
        { id: 'wisielec', opcja: true, nazwa: 'wisielcze drzewo', wsk: 'Za murami ruin, daleko na zachodzie, samotne drzewo nad drogą.', nagroda: 12, x: 680, y: 1630, mysl: 'Sznur przecięty, nie zerwany. Ktoś go zdjął. Albo sam zszedł.' },
        { id: 'mlyn', opcja: true, nazwa: 'stary młyn', wsk: 'Na północny wschód od obozu, przy wodzie, stoi stary młyn.', nagroda: 10, x: 2180, y: 3860, mysl: 'To nie tylko lata zniszczyły ten młyn. Głębokie cięcia na belkach i ślad ognia. Dawno temu odbyła się tu walka… jakby przeklęci starli się w mroku.' },
        { id: 'chata', opcja: true, nazwa: 'rozbitą chatę', wsk: 'Na północ od obozu, przy trakcie, rozbita chata.', nagroda: 10, x: 1320, y: 3780, mysl: 'Rozbita chata przy trakcie. Na progu wyryty znajomy ślad. Ktoś z tym samym znakiem szukał tu drogi na północ, lata przede mną.' },
        { id: 'kopalnia', opcja: true, nazwa: 'zapadniętą kopalnię', nagroda: 12, x: 520, y: 3910, mysl: 'Znak na ręce pali mocniej, jakby klątwa sama ciągnęła mnie w ten szyb. Z ciemności bije chłód… tam pod ziemią czai się coś starszego niż umarli.' },
      ],
    };
  })(),
};
