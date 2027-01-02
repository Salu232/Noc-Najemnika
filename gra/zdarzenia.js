// E0.4a (16 XII): KONTRAKT ZDARZEŃ gra.zdarzenia — spis wszystkich zdarzeń między logiką (walka.js) a obrazem i dźwiękiem
// (rysowanie.js, dzwiek.js, hud.js, main.js). Opis po ludzku dla zespołu: C:\sal\plany\KONTRAKT_ZDARZEN.md.
//
// Zasady:
//  1. Logika tylko wkłada zdarzenia do gra.zdarzenia ({ typ: '...', ...pola }). Obraz i dźwięk tylko je czytają i niczego w grze nie zmieniają.
//  2. Nowe zdarzenie = najpierw nowa linijka tutaj i wpis na tablicy. Zmiana pól istniejącego = też wpis na tablicy.
//  3. pola: wszystkie pola, jakie zdarzenie może mieć (nie każde wysłanie ma wszystkie; x, y to miejsce na mapie).
//  4. wysyla / czyta: pliki, które dziś je wysyłają i na nie reagują. Puste czyta = nikt jeszcze nie reaguje (wolne dla Atiego).
//  5. zarezerwowane: zdarzenie zaplanowane, gra go jeszcze nie wysyła (w nawiasie paczka, w której przyjdzie).
// Pod adresem z ?test main.js ostrzega w konsoli (raz na typ), gdy przyjdzie zdarzenie spoza spisu. Bez ?test nic się nie dzieje.

export const ZDARZENIA = {
  // ——— walka
  blok: { kat: 'walka', opis: 'Blok: bohater przyjął cios na ostrze, miecz odbił się od pancerza, szarża zatrzymana na ciężkim wrogu albo Wędrowiec-towarzysz sparował potwora (wtedy bez x, y, kat). Wersja „blok przebity” to osobne blok_przebity (zarezerwowane, E0.5).', pola: ['kat', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  szal: { kat: 'walka', opis: 'v671: ghul wpada w szał krwi (oczy na czerwono). pierwszy: tylko przy nim gra dźwięk.', pola: ['pierwszy', 'x', 'y'], wysyla: ['moce'], czyta: ['rysowanie', 'dzwiek'] },
  szal_koniec: { kat: 'walka', opis: 'v671: padł ghul w szale, reszta odskakuje i szał gaśnie.', pola: ['x', 'y'], wysyla: ['moce'], czyta: ['rysowanie', 'dzwiek'] },
  nic: { kat: 'walka', opis: 'v674: Guślarz zaczyna snuć nić do potwora.', pola: ['x', 'y'], wysyla: ['moce'], czyta: ['dzwiek'] },
  nic_pekla: { kat: 'walka', opis: 'v674: bohater zranił Guślarza, nić pękła. x2, y2: osłaniany potwór.', pola: ['x', 'x2', 'y', 'y2'], wysyla: ['moce'], czyta: ['rysowanie', 'dzwiek'] },
  utkwila: { kat: 'walka', opis: 'v673: Bestia nie trafiła i pazury ugrzęzły w ziemi (odsłonięta). kat: kierunek skoku.', pola: ['kat', 'x', 'y'], wysyla: ['moce'], czyta: ['rysowanie', 'dzwiek'] },
  trzesienie: { kat: 'noc i przejścia', opis: 'v676: ziemia drży pod krokami Kolosa, zanim wyjdzie. moc: 0–1, rośnie.', pola: ['moc'], wysyla: ['walka'], czyta: ['dzwiek'] },
  brak_tchu: { kat: 'walka', opis: 'Gracz chce unik bez sił: dźwięk i błysk kółka kondycji.', pola: [], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  chwyt: { kat: 'walka', opis: 'Wróg chwycił bohatera. calun: chwyt Całunnika.', pola: ['calun', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie'] },
  garda_blysk: { kat: 'walka', opis: 'Telegraf gardy wroga (Rycerz): po serii lekkich ciosów wróg za chwilę stawia gardę.', pola: ['x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },   // v539: dopisane po audycie Atiego
  garda_pek: { kat: 'walka', opis: 'Ciężki cios, Wir, Szarża albo Doskok rozbija gardę wroga: krótkie ogłuszenie.', pola: ['x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },   // v539: dopisane po audycie Atiego
  szarza: { kat: 'walka', opis: 'Bohater rusza Szarżą (umiejętność). kat: kierunek.', pola: ['kat', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },   // v539: dopisane po audycie Atiego
  krok: { kat: 'walka', opis: 'Stopa bohatera dotyka ziemi (chód i bieg, nie w wodzie i nie w chacie). kamien: bruk miasta albo posadzka Grobowca, biegnie: bieg (głośniej).', pola: ['kamien', 'biegnie'], wysyla: ['rysowanie'], czyta: ['dzwiek'] },   // v766
  krok_kolosa: { kat: 'walka', opis: 'Kolos stawia stopę. blisko: 0–1, jak blisko bohatera.', pola: ['blisko'], wysyla: ['rysowanie'], czyta: ['dzwiek'] },   // v768
  glos_potwora: { kat: 'walka', opis: 'Potwór warczy, ryczy albo ginie (nagranie). n: plik, glos: głośność już z odległością, tempo: wysokość.', pola: ['n', 'glos', 'tempo'], wysyla: ['glosy'], czyta: ['dzwiek'] },   // v768
  pancerz_pek: { kat: 'walka', opis: 'Skorupa pełzacza pękła od drugiego albo mocnego cięcia: chwilę leży odsłonięty.', pola: ['kat', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },   // v713
  malo_zycia: { kat: 'walka', opis: 'Bohaterowi zostało 15% życia albo mniej: jedno uderzenie serca z oddechem.', pola: [], wysyla: ['rysowanie'], czyta: ['dzwiek'] },   // v713
  garda_klang: { kat: 'walka', opis: 'Wróg odbił lekki cios bohatera. n: która wymiana w pojedynku (bez n: zwykła garda).', pola: ['n', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  postawa: { kat: 'walka', opis: 'v594: szermierz przyjmuje postawę przed cięciem. niska: miecz przy biodrze (odskocz), inaczej wysoko (paruj). kat: do bohatera.', pola: ['kat', 'maly', 'niska', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  ciecie_szermierza: { kat: 'walka', opis: 'v595: Wędrowiec tnie z bliska. niska: cios od biodra.', pola: ['kat', 'niska', 'x', 'y'], wysyla: ['walka'], czyta: ['dzwiek'] },
  zwarcie: { kat: 'walka', opis: 'v594: oba miecze uderzyły naraz, ostrza się zwarły. kat: od bohatera do wroga.', pola: ['kat', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  zwarcie_blysk: { kat: 'walka', opis: 'v594: chwila, w której trzeba kliknąć albo puścić LPM.', pola: ['kat', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  zwarcie_koniec: { kat: 'walka', opis: 'v594: koniec zwarcia. wygral: bohater odepchnął wroga.', pola: ['kat', 'wygral', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  garda_mocny: { kat: 'walka', opis: 'Żelazna garda zamieniła zwykły cios w mocny.', pola: [], wysyla: ['walka'], czyta: ['rysowanie'] },
  grzeznie: { kat: 'walka', opis: 'Miecz grzęźnie w ciężkim wrogu.', pola: [], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  iskry_w: { kat: 'walka', opis: 'Iskry przy Wędrowcu-towarzyszu, gdy sparował potwora; noz: nóż trafił w przeszkodę (v681).', pola: ['x', 'y', 'noz', 'kat'], wysyla: ['walka'], czyta: ['rysowanie'] },
  krwawi: { kat: 'walka', opis: 'Bohater zaczyna krwawić (Zębożer). Dziś nikt nie reaguje.', pola: ['x', 'y'], wysyla: ['walka'], czyta: [] },
  kurzUniku: { kat: 'walka', opis: 'Kurz spod nóg przy uniku albo lądowaniu. kat: kierunek, ladowanie, woda: na wodzie.', pola: ['kat', 'ladowanie', 'woda', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie'] },
  liczba: { kat: 'walka', opis: 'Liczba obrażeń nad wrogiem. ile: ile, k: rodzaj (np. klatwa, mocny).', pola: ['ile', 'k', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie'] },
  naladowany: { kat: 'walka', opis: 'Cios ładowany doszedł do pełna.', pola: [], wysyla: ['walka'], czyta: ['dzwiek'] },
  ogienDusi: { kat: 'walka', opis: 'Potwór przygasza ognisko: dym z ognia.', pola: ['x', 'y'], wysyla: ['walka'], czyta: ['rysowanie'] },
  nastawienie: { kat: 'walka', opis: 'Wybrane nastawienie na noc przy ognisku.', pola: ['nazwa', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  bestia_poznana: { kat: 'walka', opis: 'Zabito dość potworów jednego rodzaju: opis w bestiariuszu i premia do cięć.', pola: ['nazwa', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  riposta: { kat: 'walka', opis: 'Pierwsze cięcie zaraz po idealnym parowaniu weszło w ciało: szybsze i przebija pancerz.', pola: ['kat', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  dobicie: { kat: 'walka', opis: 'Naładowany cios zabił zachwianego wroga (po parowaniu albo po pęknięciu pancerza). Oddaje trochę kondycji.', pola: ['kat', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  laczenie: { kat: 'walka', opis: 'Umiejętność połączyła się z narzędziem. co: sidla (głębsza rana w sidłach), woda (Łańcuch po wodzie), rece (bomba w trzymanego), trucizna (zatrute noże z Gradu).', pola: ['co', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie'] },
  parowanie: { kat: 'walka', opis: 'Udane parowanie ciosu wroga. kat: kierunek do wroga, n: która wymiana w pojedynku (0 poza nim). Main robi krótkie zamrożenie klatki.', pola: ['kat', 'n', 'x', 'y'], wysyla: ['walka'], czyta: ['main', 'rysowanie', 'dzwiek'] },
  parzy: { kat: 'walka', opis: 'Ogień ogniska parzy wroga i go odpycha.', pola: ['x', 'y'], wysyla: ['walka'], czyta: ['rysowanie'] },
  pocisk_zgasl: { kat: 'walka', opis: 'Pocisk albo nóż uderzył w przeszkodę i zgasł. noz: czy nóż.', pola: ['noz', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie'] },
  przeciete: { kat: 'walka', opis: 'Jeden cios przeciął 3 lub więcej wrogów. ile: ilu.', pola: ['ile'], wysyla: ['walka'], czyta: ['rysowanie'] },
  przenika: { kat: 'walka', opis: 'Ostrze przeszło przez upiora (mgła, bez obrażeń). Dziś nikt nie reaguje.', pola: ['x', 'y'], wysyla: ['walka'], czyta: [] },
  rana: { kat: 'walka', opis: 'Bohater dostał cios.', pola: [], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek', 'hud'] },
  smierc: { kat: 'walka', opis: 'Wróg zginął. ciezki: ciężki wróg (dłuższe zamrożenie klatki w main). cialo: false to duch albo posąg (bez trzasku kości).', pola: ['ciezki', 'cialo'], wysyla: ['walka'], czyta: ['main', 'rysowanie', 'dzwiek'] },
  snop: { kat: 'walka', opis: 'Ciężki cios w bossa albo w kilku wrogów: snop iskier. kat: kierunek od bohatera, boss: czy w bossa.', pola: ['boss', 'kat', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie'] },
  trafienie: { kat: 'walka', opis: 'Cios bohatera trafił wrogów. ile: ilu nowych, gdzie: lista miejsc trafienia, mocny i finisz: siła ciosu. Main robi z tego krótkie zamrożenie klatki.', pola: ['finisz', 'gdzie', 'ile', 'mocny'], wysyla: ['walka'], czyta: ['main', 'rysowanie', 'dzwiek'] },
  unikniety: { kat: 'walka', opis: 'Wędrowiec-towarzysz odskoczył przed ciosem potwora.', pola: [], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  zamach: { kat: 'walka', opis: 'Bohater zaczyna cios mieczem (świst). ciezki/mocny/finisz: jaki cios, kier: strona, etap: który w serii, rodzaj: pchniecie, obrot, oddolu, szeroki i ciezki (v745: dwa ciosy z ładowania) albo null.', pola: ['ciezki', 'etap', 'finisz', 'kier', 'mocny', 'rodzaj'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  zwolnij: { kat: 'walka', opis: 'Zwolnione tempo gry. mocno: dłuższe i mocniejsze (np. boss pada).', pola: ['mocno'], wysyla: ['walka'], czyta: ['main'] },
  blok_przebity: { kat: 'walka', opis: 'Blok bohatera przebity ciężkim ciosem.', pola: ['x', 'y', 'kat'], wysyla: [], czyta: [], zarezerwowane: 'E0.5' },
  // ——— umiejętności
  cien: { kat: 'umiejętności', opis: 'Cień. Bez x,y: umiejętność „cień” (unik przez atak oddaje siły). Z x,y: wróg wychodzi z cienia tam, gdzie nie ma portalu.', pola: ['x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  doskok_obrot: { kat: 'umiejętności', opis: 'Doskok z obrotem: krąg ogłuszenia. krag: promień.', pola: ['krag', 'x', 'y'], wysyla: ['walka'], czyta: ['dzwiek', 'rysowanie'] },
  klatwa: { kat: 'umiejętności', opis: 'Wybuch klątwy wokół bohatera. ile: ilu trafiło, zasieg.', pola: ['ile', 'x', 'y', 'zasieg'], wysyla: ['walka'], czyta: ['main', 'rysowanie', 'dzwiek', 'hud'] },
  klatwa_laduje: { kat: 'umiejętności', opis: 'Klątwa się ładuje (bohater zaciska przeklętą pięść).', pola: [], wysyla: ['walka'], czyta: ['dzwiek', 'rysowanie'] },
  lancuch: { kat: 'umiejętności', opis: 'Łańcuch klątwy między wrogami. pkt: punkty łańcucha.', pola: ['pkt'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  mgla: { kat: 'umiejętności', opis: 'Obłok mgły: upiór się rozwiewa albo wyłania.', pola: ['x', 'y'], wysyla: ['walka'], czyta: ['rysowanie'] },
  pochodnia: { kat: 'umiejętności', opis: 'Smolna pochodnia wbita w ziemię (gra.pochodnie).', pola: ['x', 'y'], wysyla: ['walka'], czyta: ['dzwiek'] },
  sol: { kat: 'umiejętności', opis: 'Krąg soli usypany (gra.sol). r: promień.', pola: ['x', 'y', 'r'], wysyla: ['walka'], czyta: ['dzwiek'] },
  sol_pekla: { kat: 'umiejętności', opis: 'Krąg soli pękł: czas, atak albo wyjście.', pola: ['x', 'y', 'r'], wysyla: ['walka'], czyta: ['dzwiek'] },
  podszewka: { kat: 'walka', opis: 'Gruba podszewka złagodziła pierwszy cios w fali.', pola: ['x', 'y'], wysyla: ['walka'], czyta: [] },
  napar: { kat: 'umiejętności', opis: 'Gorzki napar: żar klątwy przygasa.', pola: ['x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek', 'hud'] },
  przemiana: { kat: 'umiejętności', opis: 'Boss wchodzi w drugą fazę (przemiana). film: czyja (rycerz, czarownica), leci film ze zbliżeniem i dźwiękiem (v831, v832).', pola: ['x', 'y', 'film'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  przemiana_pominieta: { kat: 'umiejętności', opis: 'Gracz pominął film klawiszem E (przemiana Rycerza, wrzask albo klękanie Wiedźmy): dźwięk filmu milknie (v831, v832).', pola: [], wysyla: ['walka'], czyta: ['dzwiek'] },
  przemiana_pakt: { kat: 'umiejętności', opis: 'Pakt podnosi skazę. Dziś nikt nie reaguje.', pola: [], wysyla: ['walka'], czyta: [] },
  reka_umarlych: { kat: 'umiejętności', opis: 'Ręka umarłych: ogłusza wrogów wokół. ile: ilu, zasieg.', pola: ['ile', 'x', 'y', 'zasieg'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  rzut: { kat: 'umiejętności', opis: 'Rzut (noże, bomba itp.). id: co, wiedzma: rzuca wiedźma.', pola: ['id', 'wiedzma', 'x', 'y'], wysyla: ['walka'], czyta: ['main', 'dzwiek'] },
  tapniecie: { kat: 'umiejętności', opis: 'Tąpnięcie ziemi. kto: bohater albo wróg.', pola: ['kto'], wysyla: ['walka'], czyta: ['dzwiek'] },
  trucizna_ostrze: { kat: 'umiejętności', opis: 'Bohater smaruje ostrze trucizną.', pola: ['x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  trucizna_tik: { kat: 'umiejętności', opis: 'Trucizna rani wroga (co sekundę).', pola: ['x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  umiejetnosc: { kat: 'umiejętności', opis: 'Bohater użył umiejętności z księgi. id: która.', pola: ['id'], wysyla: ['walka'], czyta: ['rysowanie'] },
  widmo: { kat: 'umiejętności', opis: 'Widmowe cięcie: smuga ostrza. kat: kierunek, dl: długość.', pola: ['dl', 'kat', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  wir_laduje: { kat: 'umiejętności', opis: 'Wir z bagna: ładowanie.', pola: ['x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  wir_wciaga: { kat: 'umiejętności', opis: 'Wir wciąga wrogów. zasieg, czas, ile.', pola: ['czas', 'ile', 'x', 'y', 'zasieg'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  wir_wybuch: { kat: 'umiejętności', opis: 'Wir wybucha. zasieg, ile, bomba: z bomby.', pola: ['bomba', 'ile', 'x', 'y', 'zasieg'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  wynurza: { kat: 'umiejętności', opis: 'Coś wynurza się z ziemi (ręka umarłych pod wrogiem, wróg z ziemi albo z mgły).', pola: ['x', 'y'], wysyla: ['walka'], czyta: ['rysowanie'] },
  wypal: { kat: 'umiejętności', opis: 'Skaza zbita: piołun (z plecaka albo w żarze ogniska, −6%) albo rytuał oczyszczenia na Stole (−30%, v540).', pola: ['x', 'y'], wysyla: ['walka'], czyta: ['main', 'rysowanie', 'dzwiek'] },
  bicie_serca: { kat: 'umiejętności', opis: 'v621: dwa ciche uderzenia serca przy miejscu, gdzie chodzi o krew bohatera. Raz na miejsce, nigdy w walce, nigdy przy Wędrowcu. Pasek Skazy i znak czytają gra.serceTrwa.', pola: [], wysyla: ['walka'], czyta: ['dzwiek', 'rysowanie'] },
  skaza_prog: { kat: 'umiejętności', opis: 'Długa Skaza zmieniła próg (w górę albo w dół). prog: 0–3 (od 25/50/75%), wczesniej: poprzedni próg, wypalenie: Skaza doszła do 100%. Ten sam numer stale w gra.skazaProg. v617: rysowanie strzela strużkami tuszu, gdy próg rośnie (skaza-obraz.js).', pola: ['prog', 'wczesniej', 'wypalenie'], wysyla: ['walka'], czyta: ['rysowanie'] },   // v539 (E0.8a)
  klatwa_wyladowanie: { kat: 'umiejętności', opis: 'Nazwa od Sala. Znaczenie i pola ustali E0.8.', pola: [], wysyla: [], czyta: [], zarezerwowane: 'E0.8' },
  // ——— bossowie
  boss: { kat: 'bossowie', opis: 'Boss wchodzi na pole walki.', pola: [], wysyla: ['walka'], czyta: ['main', 'rysowanie', 'dzwiek', 'hud'] },
  kamien: { kat: 'bossowie', opis: 'Kamień ze znakiem, noc 4 (kamien.js). co: dotyk, ciagnie, biala, huk, gasnie (scena), traf, pekl, puls (walka), krew (otwarcie płyty).', pola: ['co', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },   // v631
  bossPadl: { kat: 'bossowie', opis: 'Boss pada. wiedzma: czy to wiedźma. Main włącza mocne zwolnienie.', pola: ['wiedzma', 'x', 'y'], wysyla: ['walka'], czyta: ['main', 'rysowanie', 'dzwiek'] },
  falaOgnia: { kat: 'bossowie', opis: 'Fala ognia z uderzenia bossa dookoła. r: promień.', pola: ['r', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie'] },
  falaWiedzmy: { kat: 'bossowie', opis: 'Wiedźma odpycha falą. r: promień.', pola: ['r', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie'] },
  glos: { kat: 'bossowie', opis: 'Kwestia głosowa (wiedźma, boss, fala). n: nazwa nagrania, kwestia, wiedzma.', pola: ['kwestia', 'n', 'wiedzma'], wysyla: ['walka'], czyta: ['dzwiek'] },
  jek: { kat: 'bossowie', opis: 'Wiedźma jęczy od ciosu.', pola: ['wiedzma'], wysyla: ['walka'], czyta: ['dzwiek'] },
  kaluzaWiedzmy: { kat: 'bossowie', opis: 'Kałuża wiedźmy ożywa. Dziś nikt nie reaguje.', pola: ['x', 'y'], wysyla: ['walka'], czyta: [] },
  kurzBossa: { kat: 'bossowie', opis: 'Kurz spod szarżującego bossa.', pola: ['x', 'y'], wysyla: ['walka'], czyta: ['rysowanie'] },
  lotWiedzmy: { kat: 'bossowie', opis: 'Wiedźma przelatuje w mgle z miejsca na miejsce. x0,y0 → x1,y1.', pola: ['x0', 'x1', 'y0', 'y1'], wysyla: ['walka'], czyta: ['rysowanie'] },
  ostrzezenie: { kat: 'bossowie', opis: 'Ostrzeżenie przed bossem albo trudną falą. boss: czy boss.', pola: ['boss'], wysyla: ['walka'], czyta: ['dzwiek'] },
  sidla: { kat: 'walka', opis: 'Sidła. co: rozstaw | zbierz | zatrzask (potwór wszedł).', pola: ['x', 'y', 'co'], wysyla: ['walka'], czyta: ['dzwiek'] },   // v604
  zastaw: { kat: 'łup i rozwój', opis: 'Zastaw u Starca. co: zostawiony | przepadl (bohater padł w nocy) | ocalal (świt bez upadku) | odebrany.', pola: ['x', 'y', 'co'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },   // v609
  talizman_pek: { kat: 'walka', opis: 'Pęknięty talizman wziął na siebie śmiertelny cios i rozpadł się w proch. Bohater zostaje z 1 życia.', pola: ['x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },   // v608
  dzwonek: { kat: 'bossowie', opis: 'Dzwonek na sznurku ostrzega: zaraz wyjdzie grupa wrogów, x,y: skąd.', pola: ['x', 'y'], wysyla: ['walka'], czyta: ['dzwiek'] },   // v603
  portal: { kat: 'bossowie', opis: 'Otwiera się portal, z którego wychodzą wrogowie.', pola: ['x', 'y'], wysyla: ['walka'], czyta: ['dzwiek'] },
  klab: { kat: 'bossowie', opis: 'Potwór przeciska się przez Ranę jako czarna sylwetka (x,y: gdzie stanie; duzy: ciężki potwór).', pola: ['x', 'y', 'duzy'], wysyla: ['walka'], czyta: ['dzwiek'] },   // v810
  portal_zamkniety: { kat: 'bossowie', opis: 'Portal się zamyka.', pola: ['x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  posag_budzi: { kat: 'bossowie', opis: 'Wędrowiec budzi posągi / umarłych.', pola: ['x', 'y'], wysyla: ['walka'], czyta: ['rysowanie'] },
  chwieje: { kat: 'walka', opis: 'Zwykły wróg zachwiany trzecim cięciem serii albo mocnym ciosem (v704).', pola: ['x', 'y', 'kat', 'mocny'], wysyla: ['walka'], czyta: ['rysowanie'] },
  dotyk: { kat: 'bossowie', opis: 'Bohater przykłada dłoń do totemu albo kamienia (v701).', pola: ['x', 'y', 'kat'], wysyla: ['walka'], czyta: ['rysowanie'] },
  totem_budzi: { kat: 'bossowie', opis: 'Totem się budzi.', pola: ['x', 'y'], wysyla: ['walka'], czyta: ['rysowanie'] },
  totem_rozbity: { kat: 'bossowie', opis: 'Totem rozbity. i: który, cicha: czy ta strona ucichła.', pola: ['cicha', 'i', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  totem_traf: { kat: 'bossowie', opis: 'Cios w totem. i: który.', pola: ['i', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  woskWybuch: { kat: 'bossowie', opis: 'Wybuch Woskowego. r. Dziś nikt nie reaguje (dźwięk idzie przez probka).', pola: ['r', 'x', 'y'], wysyla: ['walka'], czyta: [] },
  woskZaraz: { kat: 'bossowie', opis: 'Woskowy zginął i zaraz wybuchnie. r, za. Dziś nikt nie reaguje.', pola: ['r', 'x', 'y', 'za'], wysyla: ['walka'], czyta: [] },
  zamach_bossa: { kat: 'bossowie', opis: 'Boss bierze zamach (świst przed ciosem).', pola: ['x', 'y'], wysyla: ['walka'], czyta: ['dzwiek'] },
  zapowiedzWiedzmy: { kat: 'bossowie', opis: 'Zapowiedź fali wiedźmy. r, czas.', pola: ['czas', 'r', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie'] },
  boss_garda_telegraf: { kat: 'bossowie', opis: 'Nazwa od Sala. Znaczenie i pola ustali E0.5.', pola: [], wysyla: [], czyta: [], zarezerwowane: 'E0.5' },
  boss_parowanie: { kat: 'bossowie', opis: 'Nazwa od Sala. Znaczenie i pola ustali E0.5.', pola: [], wysyla: [], czyta: [], zarezerwowane: 'E0.5' },
  boss_garda_przelamana: { kat: 'bossowie', opis: 'Nazwa od Sala. Znaczenie i pola ustali E0.5.', pola: [], wysyla: [], czyta: [], zarezerwowane: 'E0.5' },
  // ——— łup i rozwój
  dar: { kat: 'łup i rozwój', opis: 'Dar od wiedźmy po rozmowie. id.', pola: ['id'], wysyla: ['walka'], czyta: ['main'] },
  do_plecaka: { kat: 'łup i rozwój', opis: 'Rzecz trafiła do plecaka (main miga plecakiem).', pola: [], wysyla: ['walka'], czyta: ['main', 'dzwiek'] },
  grosze: { kat: 'łup i rozwój', opis: 'Zmieniły się grosze (kupno, sprzedaż, zdobycie).', pola: [], wysyla: ['walka'], czyta: ['main', 'dzwiek', 'hud'] },
  grosze_z: { kat: 'łup i rozwój', opis: 'Grosze wypadły z wroga albo miejsca. ile.', pola: ['ile', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  handel: { kat: 'łup i rozwój', opis: 'Otwiera się handel.', pola: [], wysyla: ['walka'], czyta: ['dzwiek'] },
  kartka: { kat: 'łup i rozwój', opis: 'Podniesiona kartka dziennika.', pola: ['x', 'y'], wysyla: ['walka'], czyta: ['main', 'rysowanie', 'dzwiek'] },
  mikstura: { kat: 'łup i rozwój', opis: 'Mikstura wypita, podniesiona albo coś wypite lub kupione. ile: ile życia wróciło (brak: nic nie leczy).', pola: [], wysyla: ['walka'], czyta: ['main', 'rysowanie', 'dzwiek', 'hud'] },
  naucz: { kat: 'łup i rozwój', opis: 'Bohater nauczył się umiejętności. id.', pola: ['id'], wysyla: ['walka'], czyta: ['main', 'dzwiek'] },
  odtrutka: { kat: 'łup i rozwój', opis: 'Odtrutka wypita.', pola: ['x', 'y'], wysyla: ['walka'], czyta: ['main', 'hud'] },
  pasek_pekl: { kat: 'łup i rozwój', opis: 'Poziom w górę: pasek doświadczenia pełny. poziom: nowy poziom, ksiega: ile punktów księgi przyszło.', pola: ['ksiega', 'poziom', 'x', 'y'], wysyla: ['walka'], czyta: ['main', 'rysowanie', 'dzwiek'] },
  podniesione: { kat: 'łup i rozwój', opis: 'Bohater podniósł rzecz. rzecz: id; mowi: bohater sam wypowiada nazwę (v666).', pola: ['rzecz', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  punkt_ksiegi: { kat: 'łup i rozwój', opis: 'Punkt księgi. za: za co (pasek, boss, okolica).', pola: ['x', 'y', 'za'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  schyla: { kat: 'łup i rozwój', opis: 'Bohater się schyla (zwija posłanie).', pola: [], wysyla: ['walka'], czyta: ['rysowanie'] },
  sprzet_wypadl: { kat: 'łup i rozwój', opis: 'Z wroga wypadł sprzęt. id: jaki.', pola: ['id', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  ulepszenie: { kat: 'łup i rozwój', opis: 'Kupione albo zrobione ulepszenie (stół, kowal, przekucie). id.', pola: ['id'], wysyla: ['walka'], czyta: ['dzwiek'] },
  wybor: { kat: 'łup i rozwój', opis: 'Jest wybór ulepszeń (karty). Dziś nikt nie reaguje.', pola: [], wysyla: ['walka'], czyta: [] },
  wypad: { kat: 'łup i rozwój', opis: 'Ze skrzyni wypadły rzeczy. monety, rzeczy: lista ikon.', pola: ['monety', 'rzeczy', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie'] },
  zalozone: { kat: 'łup i rozwój', opis: 'Bohater założył sprzęt. id.', pola: ['id'], wysyla: ['walka'], czyta: ['main', 'dzwiek'] },
  lup_wypadl: { kat: 'łup i rozwój', opis: 'Na ziemi pojawił się łup do podniesienia. co: jaki (mikstura, piolun, ziele, sprzet albo rzecz z potwora, np. pazur), id: który sprzęt (tylko przy sprzet). Wysyłane przy każdym łupie kładzionym na ziemię: z wrogów, z bossa i rozsiane przed falą. Skrzynia w Krypcie daje rzeczy prosto do plecaka (zdarzenie wypad).', pola: ['co', 'id', 'x', 'y'], wysyla: ['walka'], czyta: [] },
  // ——— świat
  chata_wejscie: { kat: 'świat', opis: 'Bohater wszedł do chaty. Dziś nikt nie reaguje.', pola: [], wysyla: ['walka'], czyta: [] },
  chata_wyjscie: { kat: 'świat', opis: 'Bohater wyszedł z chaty. Dziś nikt nie reaguje.', pola: [], wysyla: ['walka'], czyta: [] },
  dorzucone: { kat: 'świat', opis: 'Polano dorzucone do ogniska.', pola: ['x', 'y'], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  drewno: { kat: 'świat', opis: 'Bohater wziął polano.', pola: [], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek', 'hud'] },
  drzwi: { kat: 'świat', opis: 'Drzwi chaty. otwarte: otwarte czy zamknięte.', pola: ['otwarte'], wysyla: ['walka'], czyta: ['main', 'dzwiek'] },
  echo: { kat: 'świat', opis: 'v624: echo jednej nocy na Kurhanie (gra/echa.js). co: wchodzi (scena rusza), rozsypka (bohater podszedł za blisko albo zaczęła się fala).', pola: ['co', 'x', 'y'], wysyla: ['echa'], czyta: ['dzwiek'] },
  sen: { kat: 'świat', opis: 'v626: zaczyna się sen przy posłaniu (gra.sen, ekran w main.js). co: dźwięk snu: noz, skrobanie, kroki, szept.', pola: ['co'], wysyla: ['walka'], czyta: ['dzwiek'] },
  kopiec_otwiera: { kat: 'świat', opis: 'Płyta kopca schodzi w ziemię.', pola: ['x', 'y'], wysyla: ['walka'], czyta: ['dzwiek'] },
  krok_bagno: { kat: 'świat', opis: 'Krok na bagnie. deski: na deskach czy w wodzie. Wysyła rysowanie.', pola: ['deski'], wysyla: ['rysowanie'], czyta: ['rysowanie', 'dzwiek'] },
  kruk_leci: { kat: 'świat', opis: 'Kruk zrywa się do lotu. Wysyła rysowanie.', pola: ['x', 'y'], wysyla: ['rysowanie'], czyta: ['rysowanie', 'dzwiek'] },
  krukDzwon: { kat: 'świat', opis: 'Dzwon w katedrze (kruki się zrywają).', pola: [], wysyla: ['walka'], czyta: ['rysowanie', 'dzwiek'] },
  odkryte: { kat: 'świat', opis: 'Bohater obejrzał miejsce w okolicy.', pola: ['x', 'y'], wysyla: ['walka'], czyta: ['rysowanie'] },
  pomruk: { kat: 'świat', opis: 'Pomruk z głębi kopca (ostatnia noc Kurhanu).', pola: [], wysyla: ['walka'], czyta: ['dzwiek'] },
  rozmowa: { kat: 'świat', opis: 'Zaczyna się rozmowa (z klęczącą wiedźmą).', pola: [], wysyla: ['walka'], czyta: ['main'] },
  sarkofag: { kat: 'świat', opis: 'Pęka sarkofag w Krypcie. Dziś nikt nie reaguje (dźwięk idzie przez probka).', pola: ['x', 'y'], wysyla: ['walka'], czyta: [] },
  urna: { kat: 'świat', opis: 'Urna przesuwa się w Krypcie. Dziś nikt nie reaguje.', pola: ['x', 'y'], wysyla: ['walka'], czyta: [] },
  zagadka: { kat: 'świat', opis: 'Zagadka urn w Krypcie rozwiązana, krata idzie w górę. Dziś nikt nie reaguje (dźwięk idzie przez probka).', pola: ['x', 'y'], wysyla: ['walka'], czyta: [] },
  zgrzyt: { kat: 'świat', opis: 'Urna na złym znaku w Krypcie. Dziś nikt nie reaguje.', pola: ['x', 'y'], wysyla: ['walka'], czyta: [] },
  // ——— noc i przejścia
  'do-kurhanu': { kat: 'noc i przejścia', opis: 'Wyruszenie do Kurhanu. Typ z pliku rozdziału (wyjscieRano.zdarzenie).', pola: [], wysyla: ['walka'], czyta: ['main'] },
  'do-wnetrza': { kat: 'noc i przejścia', opis: 'Zejście do wnętrza kopca (Krypta).', pola: [], wysyla: ['walka'], czyta: ['main'] },
  kondukt: { kat: 'noc i przejścia', opis: 'Fala „Kondukt” w Krypcie rusza. Dziś nikt nie reaguje.', pola: [], wysyla: ['walka'], czyta: [] },
  koniec: { kat: 'noc i przejścia', opis: 'Koniec gry (ekran końca).', pola: [], wysyla: ['walka'], czyta: ['main', 'rysowanie'] },
  'krypta-koniec': { kat: 'noc i przejścia', opis: 'Wyjście z Krypty schodami.', pola: [], wysyla: ['walka'], czyta: ['main'] },
  'kurhan-dalej': { kat: 'noc i przejścia', opis: 'Dojście do następnego obozu w Kurhanie (następna noc).', pola: [], wysyla: ['walka'], czyta: ['main'] },
  'na-bagno': { kat: 'noc i przejścia', opis: 'Wyruszenie na następną mapę (Bagno). Typ z pliku rozdziału (wyjscieRano.zdarzenie).', pola: [], wysyla: ['walka'], czyta: ['main'] },
  zmierzchOgien: { kat: 'noc i przejścia', opis: 'Zmierzch: rozbłysk ogniska.', pola: [], wysyla: ['walka'], czyta: ['rysowanie'] },
  zmierzchZycie: { kat: 'noc i przejścia', opis: 'Zmierzch: pierwszy próg (świat ożywa).', pola: [], wysyla: ['walka'], czyta: ['rysowanie'] },
  przewaga: { kat: 'noc i przejścia', opis: 'Odkrycie przed nocą zdradziło stronę kolejnej fali. nr: numer tej fali (od 1).', pola: ['nr', 'x', 'y'], wysyla: ['walka'], czyta: ['rysowanie'] },
  liczby_nocy: { kat: 'noc i przejścia', opis: 'Liczby do balansu po każdym świcie (v893): monety w sakwie, zarobione tej nocy, wypite i niewypite mikstury, upadki. Widać je pod F3.', pola: ['monety', 'zarobione', 'wypite', 'zostalo', 'upadki'], wysyla: ['walka'], czyta: ['main'] },
  karta_switu: { kat: 'noc i przejścia', opis: 'Karta świtu: krótkie podsumowanie nocy (upadki i parowania tej nocy, procent życia, z jakim bohater dotrwał do świtu).', pola: ['upadki', 'parowania', 'zycie'], wysyla: ['walka'], czyta: ['main'] },
  fala_odparta: { kat: 'noc i przejścia', opis: 'Fala odparta: ostatni wróg fali padł (przed nagrodą za falę idą grosze_z i doświadczenie). etap: numer odpartej fali (od 0), ostatnia: czy to była ostatnia fala nocy (zaraz świt).', pola: ['etap', 'ostatnia'], wysyla: ['walka'], czyta: [] },
  // ——— dźwięk
  probka: { kat: 'dźwięk', opis: 'Zagraj nagranie. n: nazwa, glos: głośność, odstep: najkrótszy odstęp, d, po, szansa. Wysyła walka i rysowanie.', pola: ['d', 'glos', 'n', 'odstep', 'po', 'szansa'], wysyla: ['rysowanie', 'walka'], czyta: ['rysowanie', 'dzwiek'] },
};

// Tylko ?test: ostrzeżenie w konsoli o zdarzeniu spoza spisu (raz na typ). Niczego nie zmienia w grze.
const TEST_ZD = typeof location !== 'undefined' && new URLSearchParams(location.search).has('test');
const zgloszone = new Set();
export function sprawdzZdarzenia(zd) {
  if (!TEST_ZD) return;
  for (const z of zd) {
    const t = z && z.typ;
    if (Object.prototype.hasOwnProperty.call(ZDARZENIA, t) && !ZDARZENIA[t].zarezerwowane) continue;
    if (zgloszone.has(t)) continue;
    zgloszone.add(t);
    console.warn(`[E0.4] zdarzenie spoza kontraktu: "${t}" — dopisz je w gra/zdarzenia.js i na tablicy`, z);
  }
}
