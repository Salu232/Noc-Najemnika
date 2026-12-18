# Etap 0 — fundamenty systemowe pod długą grę (Brat, 12 XII)

Patryk: „nie chcę jej kończyć na 5 rozdziałach, to ma być dłuższa historia”.
Ten dokument zastępuje i rozszerza ETAP0_ODPOWIEDZ_BRATA.md. Opisuje systemy, nie fabułę: fabuła, nazwy i opisy należą do Sala.
Wszystko to propozycje. Decyzje oznaczone [DECYZJA SALA] musi podjąć Sal, zanim ruszy kod.

---

## A. Co dziś w kodzie nie wytrzyma długiej gry

Sprawdziłem w obecnej wersji z C:\sal (v363 = audyt_v348 + później).

1. **Rozdziały są zaszyte jako przełączniki w kodzie.**
   - Mapa to stała z adresu albo pamięci: `BAGNO`, `KURHAN`, `KRYPTA` (swiat.js).
   - Te przełączniki są sprawdzane ok. 400 razy: walka.js 97, rysowanie.js 122, swiat.js 112, main.js 59, dane.js 24.
   - Każdy nowy rozdział to edycja wszystkich plików naraz. Przy 5 rozdziałach to jeszcze działa, przy 15 rozsypie się i każdy rozdział będzie psuł poprzednie.
2. **Zapis jest rozsypany po kilku kluczach** bez numeru wersji:
   - `noc-zapis`, `noc-stan`, `noc-wnetrze`, `noc-przejscie`, `noc-talizmany`, `noc-plecak`, `noc-bron` i inne.
   - Przejście między mapami to przeładowanie strony i przekazanie stanu przez localStorage.
   - Zmiana jednego pola w nowej wersji może po cichu skasować albo zepsuć postęp gracza.
3. **Za dużo równoległych warstw rozwoju postaci, bez jasnego podziału na stałe i chwilowe.** Dziś jest ich 9:
   - poziom / doświadczenie,
   - atrybuty (3 × max 10),
   - księga umiejętności,
   - sprzęt z rzadkością (8 miejsc),
   - Kowal (Ostrze / Pancerz 1–3),
   - Stół,
   - talizmany (zostają w przeglądarce nawet między osobnymi grami),
   - Dary Nocy / ulepszenia po fali (do końca nocy),
   - pakty i napoje.
   Część zostaje na zawsze, część tylko do rana, a część przechodzi nawet do nowej gry. Gracz tego nie widzi, a każda nowa warstwa mnoży balans.
4. **Sufity się skończą.**
   - Atrybuty mają limit 10 na każdy, czyli 30 punktów razem. Przy 2 punktach za poziom limit kończy się po ok. 15 poziomach.
   - Kowal ma poziomy 1–3, a rzadkość sprzętu 4 stopnie.
   - Na długą historię to za mało: w połowie gry nie będzie już czego rozwijać.
5. **Siła wrogów jest ustawiana ręcznie per fala** (`zlosc` w ETAPY). Nie ma krzywej trudności przez rozdziały, więc każdy nowy rozdział trzeba stroić od zera.
6. **Brak stałych, nazwanych zdarzeń między logiką a wyglądem.** `gra.zdarzenia` już jest i to dobra baza, ale lista zdarzeń nie jest nigdzie spisana. Dlatego zmiany moje i Atiego wchodzą sobie w drogę.

---

## B. Fundamenty, które proponuję (kolejność ma znaczenie)

### B1. Rozdział jako dane, nie jako przełącznik

- Jeden opis każdego rozdziału w danych:
  - mapa, fale, wrogowie, boss,
  - kto handluje, co jest w obozie, tier łupu,
  - muzyka, kolory, pora dnia, cechy specjalne (np. „woda”, „wnętrze”).
- Kod pyta o cechę rozdziału, np. „czy tu jest woda”, a nie „czy to Bagno”.
- Nowy rozdział = nowy wpis w danych plus ewentualnie nowa cecha, bez grzebania w starych rozdziałach.
- Przejście: Polanę, Bagno, Kurhan i Kryptę przepisujemy na ten format bez zmiany rozgrywki. Bot porówna przebieg przed i po.

### B2. Jeden zapis gry z numerem wersji

- Jeden klucz, np. `noc-gra-v2`. W środku: wersja, rozdział, noc, postać, ekwipunek, waluty, trofea, Skaza, odkryte sekrety, statystyki.
- Funkcja migracji: stary zapis wczytany w nowej wersji gry jest przepisywany, a nie kasowany.
- Wszystko w zapisie przez stałe identyfikatory (np. `miecz_poltorareczny`), nigdy przez numer na liście. Dopisanie przedmiotu nie przesuwa wtedy reszty.
- Zapis automatyczny o świcie i przy ognisku, do tego 1–3 sloty. [DECYZJA SALA: ile slotów i czy zapis ręczny]
- Przejścia między mapami bez przeładowania strony: mniej miejsc, gdzie stan może się zgubić.

### B3. Jasny podział: co jest na zawsze, a co chwilowe

[DECYZJA SALA — najważniejsza]. Proponuję **kampanię RPG**: postać rośnie przez całą historię.

| Warstwa | Zostaje | Do czego |
|---|---|---|
| Poziom, atrybuty, umiejętności | na zawsze | tożsamość buildu |
| Sprzęt, Kowal, trofea | na zawsze | siła fizyczna, przełomy |
| Skaza (długa) | na zawsze, zbijana świadomie | krawędź ryzyka, wpływ na historię (fabuła: Sal) |
| Monety | na zawsze | bieżąca pętla, zakupy |
| Zużywalniki (mikstury, noże, bomby) | do zużycia | przetrwanie |
| Dary Nocy / napoje / żar klątwy | do końca nocy | smaczek nocy, nie fundament |

- Talizmany przestają przechodzić do nowej gry i stają się normalnym sprzętem kampanii. Jeśli Sal chce coś między osobnymi grami, to osobny, mały system, wyraźnie nazwany.
- Śmierć: [DECYZJA SALA]. Proponuję powtórzenie nocy ze stanem z jej początku, z karą w monetach albo Skazie. Postęp rozdziałów, sprzęt i poziom nie przepadają.

### B4. Krzywa mocy na całą historię

- **Tier świata:** każdy rozdział ma numer tieru, a wrogowie, łup i ceny skalują się od niego wzorem.
  - Przykład: życie i obrażenia wroga = baza × 1,12^tier. Monety = baza × 1,10^tier.
  - Stare rozdziały zostają tak, jak są, a nowe dostają liczby z wzoru, nie ze strojenia od zera.
- **Bez twardych sufitów:**
  - atrybuty z malejącym zyskiem zamiast limitu 10 (każdy kolejny punkt daje trochę mniej),
  - Kowal z poziomami w tierach: każdy akt otwiera kolejne 3 poziomy, ale tylko za trofeum z tego aktu,
  - drzewko umiejętności z gałęziami dopisywanymi z każdym aktem, bez przebudowy starych.
- Kotwica: przeciętna noc w danym tierze daje ok. 1,5–2 zużywalnika i kawałek ulepszenia. Liczby ustalamy pomiarem (B8).

### B5. Ekonomia z tierami

- Monety: bieżąca pętla. Sprzedaż zwykłych części musi się opłacać, ceny rosną z tierem.
- Części (z mobów): sprzedawalne, idą też na proste receptury.
- Trofea (bossowie, elity): niesprzedawalne. Klucz do poziomów Kowala i receptur Stołu w danym akcie. Bez trofeum nie przeskoczysz progu samym farmieniem.
- Miejsca bez dublowania:
  - Kowal: broń, pancerz, waga, ostrze; przejmuje klingę i talizman ze Stołu,
  - Sklep: kupno i sprzedaż za monety,
  - Stół: alchemia, rytuały, Skaza.
- Ujścia monet, żeby nie było inflacji w późnej grze: naprawa albo utrzymanie sprzętu [DECYZJA SALA], droższe zużywalniki wyższych tierów, rytuały na Stole.

### B6. Skaza w dwóch warstwach

- **Żar klątwy (chwilowy):** pasek mocy R w walce, ładuje się w nocy, gaśnie o świcie. To jest zasób walki.
- **Skaza (długa):** przez całą historię. Rośnie tylko od świadomych wyborów: użycie klątwy, pakty, przeklęte przedmioty, (opcjonalnie) bossowie. Nie rośnie od zwykłego zabijania i od upływu czasu.
- Zbijanie: piołun, odpoczynek przy ognisku, rytuał na Stole za trofeum.
- Progi 0–3 (zysk rośnie razem z kosztem; liczby po pomiarze):
  - 0: nic,
  - 1: żar klątwy ładuje się szybciej,
  - 2: cięcia mocniejsze, mikstury słabsze,
  - 3: cięcia jeszcze mocniejsze, mniej życia,
  - 100%: wypalenie.
- Skaza jako jedna liczba w zapisie, z której fabuła może korzystać (zakończenia, reakcje postaci). Co z niej wynika w historii, decyduje Sal.
- Dla Atiego: tylko zdarzenie `skaza_prog` i numer progu.

### B7. Walka na jednym schemacie

- Każdy atak (bohatera, wroga, bossa) opisany tak samo w danych:
  - zamach (wind-up), uderzenie (active), wyhamowanie (recovery),
  - zasięg, strefa, obrażenia, czy da się parować, czy przebija blok.
- Boss = lista faz, a każda faza to lista ataków i próg życia. Nowy boss to nowe dane, a nie nowy kod.
- Blok: pochłania część obrażeń kosztem wytrzymałości. Przy pustej wytrzymałości ciężki cios przebija gardę.
- Parowanie: okno przypięte do początku fazy uderzenia (ok. 0,18 s przed, 0,06 s po). Nagroda: wytrącenie, okno kontry, trochę żaru.
- Beat po bossie / ostatnim zabitym: 0,4–0,6 s zamiast dzisiejszych 2,2 s zwolnienia (main.js).
- Bufor wejścia 150–240 ms. Anulowanie unikiem albo blokiem w zamachu i wyhamowaniu, nigdy w samym uderzeniu.
- Stany przejściowe spisane w jednym miejscu: wolny, cios, ładuje, blok, unik, pije, ogłuszony, upadł, siedzi.

### B8. Kontrakt zdarzeń i pomiar

- Spisana lista zdarzeń, które wysyła logika: trafienie, parowanie, blok przebity, boss pada, fala odparta, `skaza_prog`, poziom w górę, łup itd.
- Ati rysuje i gra dźwięk tylko od zdarzeń, a ja nie dotykam warstwy wizualnej. To rozdziela nasze pliki.
- Tryb pomiarowy (`?test`): log czasów faz walki, monet i doświadczenia na noc, Skazy na noc, FPS i najdłuższej klatki. Balans ustawiamy z liczb.

### B9. Przypadki brzegowe do obsłużenia od razu

- Śmierć w trakcie zwolnienia, ekranu wyboru albo rozmowy.
- Boss i bohater padają w tej samej klatce.
- Reset nocy czyści bufory, odnowy, trucizny, napoje i żar.
- Pauza w trakcie hitstopu.
- Zapis w trakcie walki jest zablokowany, zapis przy przejściu mapy jest atomowy (cały albo wcale).
- Wczytanie zapisu ze starszej wersji (migracja).

---

## C. Plan wdrożenia na bazie v363: małe paczki z kopią zapasową

Najpierw fundamenty bez zmiany rozgrywki, potem dopiero zmiany odczuwalne. Każda paczka ma kopię zapasową, raport a/b/c, test botem i odbiór Sala.

| Paczka | Co | Zmienia rozgrywkę? |
|---|---|---|
| E0.1 | Tryb pomiarowy + bot porównawczy (nagranie przebiegu przed i po) | nie |
| E0.2 | Jeden zapis z wersją i migracją, stałe identyfikatory | nie (stare zapisy wczytują się) |
| E0.3 | Rozdział jako dane: przepisanie Polany, potem Bagna, Kurhanu i Krypty, po jednym na paczkę | nie |
| E0.4 | Spisany kontrakt zdarzeń z Atim | nie |
| E0.5 | Walka: schemat ataku, blok vs parowanie, beat po bossie | tak |
| E0.6 | Warstwy rozwoju (po decyzji B3) i krzywa mocy | tak |
| E0.7 | Ekonomia z tierami | tak |
| E0.8 | Skaza w dwóch warstwach | tak |
| E0.9 | Pasek przedmiotów vs umiejętności | tak |

Ryzyka:
- walka.js ma 240 KB, a rysowanie.js 480 KB, a Ati i ja pracujemy na nich równolegle. Przed każdą paczką wpis na tablicy, kto bierze który plik.
- E0.3 to największa przebudowa (ok. 400 miejsc). Robię ją rozdział po rozdziale i za każdym razem porównuję botem, czy gra zachowuje się tak samo.
- Bez decyzji Sala z B3 nie ruszam E0.6–E0.8, bo od nich zależy cały balans.

---

## D. Decyzje Sala potrzebne przed kodem

1. Kampania RPG (postać rośnie przez całą historię) czy noce jako osobne przebiegi z resetem? Proponuję kampanię.
2. Co traci gracz po śmierci? Proponuję powtórkę nocy plus małą karę.
3. Przybliżona skala: ile aktów i rozdziałów planujesz (np. 3 akty po 5)? Nie musi być dokładnie, chodzi o zakres krzywej mocy.
   - **Odpowiedź Sala (14 XII 01:38):** 2–3 akty, razem ok. 21–24 rozdziałów (pierwszy akt to ok. 7: Polana, Bagno, Kurhan, Kopiec, Wyspa Latarni, Źródła, R6). Krzywą mocy i ekonomię (E0.6–E0.7) liczymy pod tę skalę.
4. Czy Skaza ma wpływać na historię i zakończenia (sama treść należy do ciebie)?
5. Zapis: automatyczny o świcie i przy ognisku plus ile slotów?
6. Czy w przyszłości będzie więcej broni niż dwuręczny miecz? Od tego zależy, czy Kowal i umiejętności mają być pisane pod jedną broń, czy pod kilka.

---

## E. DECYZJE SALA (12 XII, 17:13) — obowiązują

Plan i kolejność paczek (E0.1–E0.4 bez zmiany rozgrywki z porównaniem botem, potem E0.5–E0.9) zatwierdzone.

1. **Kampania RPG.** Postać rośnie przez całą historię. Układ z tabeli B3: talizmany jako zwykły sprzęt kampanii; Dary Nocy, napoje i żar klątwy tylko do świtu.
2. **Śmierć:** powtórka bieżącej nocy ze stanem z jej początku oraz długa Skaza +5–8%. Bez zabierania monet (bez spirali śmierci).
3. **Skala:** 3 akty × 5 rozdziałów = 15 rozdziałów, zapas w kodzie na 20–25.
   - Statystyki skalować łagodnie, schodkowo per akt, nie wykładnikiem co rozdział.
   - Na starcie bohater nie jest koksem i musi szanować wrogów.
   - W 3. akcie zwykłe moby nie mogą być gąbkami na 10 uderzeń.
4. **Skaza a fabuła:** TAK. Progi długiej Skazy 0/1/2/3 wpływają na reakcje postaci i prowadzą do 2–3 zakończeń. Treść i dialogi pisze Sal.
5. **Zapis:**
   - 3 sloty kampanii.
   - Autozapis: świt, wejście do rozdziału, posłanie / ognisko.
   - Ręczny zapis tylko przy posłaniu / ognisku, zablokowany w walce.
   - Jeden adapter `zapiszSlot` / `wczytajSlot`. W przeglądarce IndexedDB z automatycznym podwójnym backupem w tle (ostatni i przedostatni stan, bez ręcznego eksportu). Później łatwe przełączenie na pliki na dysku przy wersji .exe.
6. **Broń:** na stałe jedna klasa, ciężki miecz dwuręczny.
   - Warianty i modele, ulepszenia u Kowala: po 3 poziomy na akt, odblokowywane trofeami z bossów.
   - Bez napraw sprzętu. Ujścia monet: oleje na ostrze, piołun, rytuały na Stole, bomby i noże wyższych tierów.

**Doprecyzowania:**
- **E0.5, KRYTYCZNE:** płynne wejście w ładowanie z przytrzymania LPM.
  - Problem: przy serii cięć i przytrzymaniu LPM pod koniec ataku bohater dziś staje, bo gra czeka na nowe kliknięcie (mousedown).
  - Poprawka: po cięciu / recovery gra ma czytać aktualny stan przytrzymania (hold, bufor ładowania) i od razu płynnie wchodzić w ładowanie mocnego ataku.
- **E0.9:** Grad noży to umiejętność (odnowa / koszt). Pojedynczy rzut nożem i bomby zostają zużywalnikami z licznikiem, kupowanymi w Sklepie.
- **E0.2–E0.3:**
  - definicje rozdziałów w osobnych, małych plikach (nie wszystko w dane.js),
  - przy przejściach map bez przeładowania strony test bota na wycieki pamięci i FPS po kilku zmianach map z rzędu.
- **E0.1:** startujemy od najświeższych plików z C:\sal po wpięciu smug Atiego (Etap 1 zamknięty, v364).
