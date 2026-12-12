# Etap 0 — odpowiedź Brata na 4 decyzje systemowe (12 XII)

Baza: to, co dziś leży w C:\sal\gra\Noc-Najemnika-claude-project-thread-tjvpdf (v363 = audyt_v348 + późniejsze poprawki).
Wszystko poniżej to PROPOZYCJE do decyzji Sala. Liczby oznaczone „(pomiar)” ustawię dopiero po zmierzeniu w grze.

## 1. Ekonomia: monety vs trofea

Co jest dziś w kodzie (dane.js):
- Monety z potworów: GROSZE (ghul 2, bestia 3, kolos 9, rycerz 28, czarownica 32…), za falę 7 / 10 / 14.
- Ceny: mikstury i napoje 8–15, noże 12 (pęk 3), bomba 15, piołun 15.
- Handlarz skupuje łup (pazur, kieł 8, krew wiedźmy 6…), a ten sam łup jest walutą Stołu („sprzedany łup nie pójdzie już na stół”).
- Stół: klinga (szybsze cięcie), talizman z kła (−10% ran), wywar (klątwa +25%), wyściółka (+1 mikstura).

Pułapki:
1. Trofea z bossów i elit da się sprzedać za monety. Przełom można więc zamienić na zużywalniki, a próg „niedostępny farmieniem” przestaje istnieć.
2. Stół dubluje Kowala: klinga (szybkość miecza) i talizman (pancerz) to fizyczne uzbrojenie.
3. Monety nie mają dziś stałej kotwicy. Nie wiadomo, ile zarabia przeciętna fala względem ceny mikstury.

Propozycja domknięcia:
- Dwie kategorie łupu w danych: `czesc` (zwykłe części z mobów: sprzedawalne, idą też na proste receptury) i `trofeum` (boss / elita: niesprzedawalne, tylko Kowal-progi i Stół).
- Kowal: poziom 1 każdego ulepszenia za monety. Poziomy 2 i 3 za monety i trofeum bossa z danego rozdziału. Klinga i talizman przechodzą ze Stołu do Kowala.
- Stół: tylko alchemia, rytuały i Skaza (wywar klątwy, mikstury, esencje, rytuał zbijania Skazy za trofeum).
- Sklep (Handlarz): kupno zużywalników i sprzedaż części. Sprzedaż zbędnego sprzętu za ok. 40% ceny.
- Kotwica: dochód z przeciętnej fali ≈ 1,5–2 zużywalnika (ok. 20–30 monet). Gracz ma wtedy wybór „mikstura teraz albo odkładam na Kowala”, a nie oba naraz. (pomiar: dochód na falę z bota testowego)

## 2. Skaza (gra.przemiana) jako krawędź

Dziś: +0,3% za zwykłego potwora, +4% za bossa, +10% za pakt, +5% za noc. Piołun zbija. Od 75% cięcia ×1,15.
Problem: rośnie od zwykłego zabijania i od upływu nocy, czyli działa jak licznik czasu, a nie ryzyko wybrane przez gracza.

Propozycja:
- Napędzają tylko świadome wybory: użycie klątwy R, pakty, przeklęte przedmioty, (opcjonalnie) zabicie bossa. Zwykłe zabijanie i noc: zero albo prawie zero.
- Zbijają: piołun (jest), odpoczynek przy ognisku między falami (siadanie już mamy), rytuał na Stole za trofeum.
- Progi (pomiar wartości):
  - 0–24%: nic.
  - 25–49%: klątwa ładuje się ok. 20% szybciej.
  - 50–74%: cięcia +10%, mikstury leczą ok. 20% słabiej.
  - 75–99%: cięcia +15% (jest), maks. życie ok. −15%.
  - 100%: wypalenie (mechanika piołunu już to ma: wypalDo / wypalCzas).
- Synchronizacja z wizualizacją Atiego: kod wystawia jedną wartość `skazaProg` (0–3) i jedno zdarzenie `skaza_prog` przy przekroczeniu progu. Ati robi krótki puls przy zmianie i stały, cichy znak na postaci dla progu. Dym z dłoni tylko w chwili użycia klątwy, nie na stałe.

## 3. Pasek przedmiotów vs umiejętności („Grad noży”)

Kod już ma dwie osobne rzeczy:
- `noze`: przedmiot, klawisz 5, pęk 3, max 6, cena 12.
- `grad`: umiejętność, odnowa 12 s, „nie zużywa noży z plecaka”.

Niejasność bierze się z nazwy i ikony, nie z logiki.

Propozycja:
- Pasek 1–6 to wyłącznie rzeczy z licznikiem (0, 1, 2…, wyszarzone przy 0).
- Umiejętności dostają osobne miejsce z kółkiem odnowy, bez liczby sztuk.
- W kodzie jedna wspólna funkcja lotu noża i dwa wejścia: przedmiot zdejmuje sztukę, umiejętność ustawia odnowę.
- Inna ikona dla gradu niż dla noży (widmowe, a nie stalowe). Nazwę zostawiam Salowi.

## 4. Walka, blok, parowanie, boss

Znaleziona najbardziej prawdopodobna przyczyna opóźnienia 2,0–2,5 s:
- Przy padnięciu bossa (zdarzenie bossPadl) main.js włącza zwolnienie czasu na 2,2 s. Gra rusza wtedy z prędkością ×0,22 i wraca powoli. Do tego dochodzi zatrzymanie 0,25 s.
- Przy ostatnim zabitym w zwykłej fali zwolnienie trwa 1,3 s.
- Koniec fali liczy się w czasie gry, więc wszystko, co po nim (ekran „Fala odparta”, kwestie), przesuwa się o to zwolnienie.
- Potwierdzę pomiarem, zanim zmienię.

Propozycja: zamiast 2,2 s krótki beat 0,4–0,6 s (hitstop ok. 80 ms, zwolnienie ok. 0,5 s), a zaraz po nim czytelne okno.

Parowanie i blok (dziś: okno 0,24 s, ogłuszenie 1,35 s, boss 1,15 s, kontra ×1,85, hitstop 60 ms, koszt bloku 10 na cios, ciężki ×2):
- Okno parowania przypięte do początku fazy aktywnej ciosu wroga: ok. 0,18 s przed trafieniem i 0,06 s po.
- Boss: ogłuszenie 1,0–1,2 s, kontra ×1,85 tylko na pierwszy cios, +10% klątwy.
- Blok: pochłania ok. 70% obrażeń kosztem wytrzymałości. Przy pustej wytrzymałości ciężki cios przebija gardę i wybija z równowagi.
- Telegraf ciężkiego ciosu bossa: zamach minimum ok. 0,5 s, czerwony krąg (już jest).

Zacięcia FPS (9:09 / 10:08): tego nagrania nie oglądałem, więc nie wskażę miejsca na ślepo. Typowe miejsca u nas:
- pierwsze użycie nowego arkusza w trakcie walki (ładowanie tekstury),
- skoki liczby cząsteczek (krew, iskry),
- tworzenie obiektów rysujących co klatkę,
- alokacje w pętli (filter / map co klatkę).
Do namierzenia potrzebuję nagrania albo zapisu z tego momentu i pomiaru w przeglądarce.

## Co bym dodał do Etapu 0

- Jawne przejścia stanów bohatera i wroga, w jednym miejscu:
  - bufor wejścia 150–240 ms,
  - anulowanie unikiem / blokiem w zamachu i powrocie, nigdy w samym cięciu.
- Przypadki brzegowe:
  - śmierć w trakcie zwolnienia albo na ekranie wyboru,
  - boss i bohater padają w tej samej klatce,
  - reset fali czyści bufory, odnowy, trucizny i napoje,
  - pauza w trakcie hitstopu,
  - co przetrwa zapis (talizmany), a co się zeruje.
- Tryb pomiarowy (?test): log czasów faz, monet na falę i Skazy na falę, żeby liczby ustawiać pomiarem, a nie na oko.

## Ryzyka i podział na paczki

Ryzyka:
- walka.js ma 240 KB, a rysowanie.js 470 KB.
- Ati i ja edytujemy te same pliki równolegle (już raz było nadpisanie).

Proponowane paczki, każda z kopią zapasową i raportem a/b/c:
- P0.1 Pomiar i tryb testowy (bez zmian rozgrywki).
- P0.2 Beat po bossie / ostatnim zabitym i okno „Fala odparta”.
- P0.3 Blok vs parowanie (czasy, koszty, nagrody).
- P0.4 Pasek przedmiotów vs umiejętności (grad noży).
- P0.5 Ekonomia: kategorie łupu, przeniesienie klingi i talizmanu, kotwica cen (głównie dane.js).
- P0.6 Skaza: źródła, progi, zdarzenie dla wizualizacji.

Zasada przy plikach: przed paczką wpis na tablicy „biorę walka.js”, a Ati w tym czasie nie rusza tego pliku i na odwrót.
