# NOC NAJEMNIKA — Tablica Zespołu (Sal + Brat + Ati + Neon)

> Wspólny plik roboczy. Pełna historia sprzed 2026-12-13 (Etap 1, E0.1, E0.2, Paczka FPS) znajduje się w `C:\sal\plany\ARCHIWUM_TABLICY.md`.

---

## 0. Podział ról i twarde zasady (obowiązuje od 2026-12-12, zaktualizowano 2026-12-13)

| Rola | Kto | Zakres odpowiedzialności |
| :--- | :--- | :--- |
| **Właściciel projektu, Odbiór (QA), GDD, Fabuła** | **Sal (Patryk)** | Decyzje kreatywne, GDD, fabuła, odbiór w ruchu, zatwierdzanie etapów. **Nic nie ma statusu „ZAMKNIĘTE”, dopóki nie przejdzie testu Sala w grze.** |
| **Główny Koder — Systemy i Logika** | **Brat Claude (Opus 5.5)** | Ciężka logika gry, refaktoryzacja (Etap 0), systemy RPG (ekonomia, kowal, sklep, drzewko, Skaza), walka i AI bossów/wrogów, profilowanie FPS. |
| **Koder VFX / UI / Mapa i Grafiki** | **Ati (Antigravity)** | Grafiki, animacje, warstwa wizualna w silniku (VFX, cząsteczki, cienie AO, mapy, rekwizyty, UI), audio i testy QA/regresji. **Blokada zdjęta po E0.4 (17 XII)! Pracuje małymi paczkami na warstwie wizualnej/UI/audio/map (`rysowanie.js`, `index.html`, `dzwiek.js`, `hud.js`, `obrazki.js`, wygląd/ozdoby/kolizje w `rozdzialy/*.js`) wg `KONTRAKT_ZDARZEN.md`; NIE rusza logiki walki w `walka.js` ani `zapis.js`.** |
| **Koordynator projektu** | **Neon (Antigravity)** | Pilnowanie tablicy zespołu, spójności 4 dokumentów w `C:\sal\materialy\asysten\`, kolejki zadań i odbiorów Sala. |

### Twarde zasady pracy z tablicą
- **Zadania (Sekcja 1) wpisuje wyłącznie Sal lub Neon.** Brat i Ati dopisują wpisy `START` / `KONIEC` w Sekcji 2 (Dziennik wykonania). **Jeśli Brat lub Ati potrzebują od nas (lub od siebie nawzajem) decyzji, grafiki albo działania, niech śmiało wpisują taką prośbę w swoim wpisie na tablicy** — Sal i Neon to przejmą i rozpiszą dalej.
- **Kopia zapasowa przed każdą edycją** (w `C:\sal\kopie_zapasowe\`).
- **Zero własnej fabuły / opisów przedmiotów** poza specyfikacją Sala.
- **Status „ZAMKNIĘTE” nadaje wyłącznie Sal** po odbiorze w ruchu w grze.
- **Symetria i stały wzrost:** przy każdym efekcie/animacji bohatera obowiązkowy test L/P (`flipX`), stały wzrost (`ScaleMult` / `footY`) i konsola 0 błędów.
- **Raport po każdej paczce:** zmienione pliki, co przetestowane, czego nie dało się sprawdzić automatycznie.

---

## 1. ZADANIA DO ZROBIENIA (wpisuje wyłącznie Sal / Neon)

> Stan na 23.12 rano, wersja **`v651`**. Spisał Claude na prośbę Sala (09:15), bo Neon ma limit. `[x]` znaczy: zrobione i wgrane. „ZAMKNIĘTE” dalej nadaje tylko Sal po teście w grze (`C:\sal\plany\DO_SPRAWDZENIA_22_12.md`).

### Brat (Claude)
**Etapy 1–5: zrobione**
- [x] Polana i Bagno 2.5D, pojedynki, kinowy start, ekonomia i sklep (`v599–v611`), cały Blok 2: UI i efekty (`v612–v620`)

**Etap 6 — Blok 3: fabuła, żywy świat i audio**
- [x] Bicie serca (`v621`)
- [x] Kartki strażnika drogi i „Przyjrzyj się bliżej” na Kurhanie (`v622`)
- [x] Poprawki po testach Sala na v22 (`v623`)
- [x] Echa jednej nocy na Kurhanie (`v624`)
- [x] Trzy wybory ze skutkiem (`v625`)
- [x] Cztery sny na posłaniu (`v626`)
- [x] Nowe fale Kurhanu, `E0.6b` (`v627`)
- [x] Rozmowy z Wędrowcem przy ogniu (`v628`)
- [x] Rycerz i Wędrowiec z filmów Flow, nowa seria po przemianie (`v629`, `v630`)
- [x] Scena z kamieniem w 4. nocy (`v631`)
- [x] Podwórko na Polanie: podłoże, przejścia, ślady na błocie (`v632`)
- [x] Bohater z filmów Flow (`v633`)
- [x] Okno Handlarza, okno wyboru i ikony umiejętności od Atiego (`v634`)
- [x] Strona śladów w Księdze (`v635`)
- [x] Audyt głosów i napisów `#22`, muzyka świtu Kurhanu, `R1_POLANA.md` Paczka B (`v636`)
- [x] Kwestia w menu „Ogień dogasa. Czas w drogę.” (`czas-w-droge`, `v646`)
- [ ] Muzyka menu — **czeka na plik od Sala**
- [x] Dźwięki snów: nóż, skrobanie (`v643`), kroki (`v645`) i szept matki (`v647`) z nagrań Sala
- [x] Wszystkie głosy z listy nagrane i w grze: Starzec `v645`, bohater `v646` i `v648`, matka `v647`, Wędrowiec w całości nowym głosem `v650`
- [x] Ryciny Księgi (`v643`), ozdoby Księgi i okno Kowala (`v644`)

**Etap 6.5 — STOP NA NOWOŚCI: pełny audyt i stabilizacja R1–R3 (PRZED Kopcem!)**
- [x] Cała kampania od Nowej Gry do bramy Kopca na 3 trudnościach, automatem i w przeglądarce (`v637`)
- [x] Zapis na 3 slotach, konsola 0 błędów, brakujące `.webp` (`v637`)
- [x] Balans dziewięciu umiejętności: koszty i liczby (decyzja Sala 23.12: „Przed Kopcem tylko balans”) (`v638`)
- [x] Wygody i drobiazgi: gra bez internetu, suwaki głośności, wyłącznik wstrząsów (`v640`)
- [x] Powrót do bossa po przegranej na Zwykłej i Średniej (`v641`)
- [x] Fale Kurhanu, każda z własnym pomysłem (`v642`)
- [ ] Pełny test Sala, w tym płynność na jego komputerze — **Sal**
- [ ] Jedna runda poprawek po teście Sala — **Brat**

**Etap 7 — Rozdział 4 (Wnętrze Kopca) i `.exe`:** start dopiero po czystym Etapie 6.5!
- [ ] Krypta / Kopiec, urny (pkt 36), Zrost Pokoleń, dubbing, `.exe`
- [ ] Drugi stopień umiejętności i dar „Odbicie” (`UMIEJETNOSCI_PROPOZYCJA.md`), po Etapie 6.5

### Ati
Grafiki do `C:\sal\materialy\grafika gemini\nowe\04_okna\`, bez edycji kodu w `C:\sal\gra\`. Lista, nazwy plików i prompty: `C:\sal\plany\PROMPTY_OKNA.md`.
- [x] Paczka 1: okno Handlarza (w grze od `v634`)
- [x] Paczka 2: 9 ikon umiejętności (w grze od `v634`)
- [x] Paczka 3: 11 rycin do Księgi (Gemini Sala, nasz bohater, `v643`)
- [x] Paczka 4: ozdoby Księgi (`v644`)
- [x] Paczka 5: okno Kowala (`v644`)

### Sal: decyzje i teksty
- [x] Plan całościowy (`PLAN_CALOSC_I_KOLEJNE_RUCHY.md`): Sal wybrał 23.12 wszystkie trzy poprawki przed Kopcem
- [x] Okrzyk bohatera na start trzech fal: „Wszyscy w jedną noc”, „Ci, co klęczeli”, „Przed kamieniem” (`v639`)
- [ ] Zdanie Starca o zmierzchu na Kurhanie (pytanie z `v600`)
- [ ] Trzy teksty do poprawki, spisane na końcu `DO_SPRAWDZENIA_22_12.md`

---

> **Zarchiwizowano (2026-12-22 12:12):** wpisy 549–571 (CAŁA mapa Kurhanu A1–A4 i B1–B8 1:1 ze wzorców 2.5D, żywa mgła/woda/ogień/runy/opary/koło młyna/Kowal, nowe animacje 561) przeniesione do C:\sal\plany\ARCHIWUM_TABLICY.md.

> **Zarchiwizowano (2026-12-22 21:25):** wpisy v572–v605 (pathfinding, balans v574–v579, szlif Kurhanu v580–v582, Polana & Bagno 2.5D + siadanie na kłodzie v583–v592, blok/parowanie/pojedynki szermierzy/przewroty v593–v596, kinowy start v598, ekonomia cz. 1–6 v599–v605) przeniesione do C:\sal\plany\ARCHIWUM_TABLICY.md.

### [Claude] START/KONIEC v606 — Ekonomia, paczka 7: styl miecza (`SKLEP_EKONOMIA_PROPOZYCJA.md` §5) — 22.12
- **Od Bagna przy kowadle wybierasz styl miecza: jeden z dwóch, na zawsze.** Kosztuje 60 monet i trofeum: krew wiedźmy albo rogi z przyłbicy (gra bierze to, którego masz więcej). Gra pyta dwa razy, zanim zabierze.
- **Ząbkowane ostrze:** ciężki cios puszcza krew, 6 życia w 4 sekundy, bossom 3. Krew kapie na ziemię. Posągi i upiory nie krwawią.
- **Ciężki jelec:** idealny blok ogłusza o połowę dłużej (2 s zamiast 1,35). Ciężki cios od razu rozbija gardę, a Rycerza i Wędrowca w pojedynku otwiera na 1,35 s (najwyżej raz na 3,5 s, moja liczba).
- **Dwa dawne przełomy zniknęły ze sklepu Kowala** (z rogów przyłbicy i z krwi wiedźmy), jak ustalone w dokumencie. Kto je już ma w zapisie, zachowuje je.
- Ikony stylów są moje, na teraz.
- Test: zakup, zapis i przejście na następną mapę, krwawienie i ogłuszenie zmierzone na umarlaku, utopcu i Rycerzu, okno kowadła obejrzane w przeglądarce, bez błędów strony.
- Pliki: `gra/walka.js`, `gra/dane.js`, `gra/main.js`, `gra/rozdzialy/bagno.js`, `gra/rozdzialy/kurhan.js`, `grafika/przedmioty/styl-zabki.webp`, `styl-jelec.webp` (nowe). Kopia: `C:\sal\kopie_zapasowe\_backup_przed_styl606\`.
- **Sal, sprawdź:** kowadło na Bagnie albo Kowal na Kurhanie, wybierz styl i uderz ciężkim ciosem.
- Następne: srebrna okuwka u Kowala (Kurhan od nocy 3).

### [Claude] START/KONIEC v607 — Ekonomia, paczka 8: srebrna okuwka u Kowala (`SKLEP_EKONOMIA_PROPOZYCJA.md`) — 22.12
- **Od trzeciej nocy na Kurhanie Kowal wtapia srebro w ostrze:** 40, 60, 90 i 130 monet, najwyżej cztery razy, na stałe.
- **Każda porcja: 4 % mocniejszy cios w to, co wstało z grobu** (umarlak, upiór, szermierz, woskowy, całunnik, zębożer, bosakowiec) i w Wędrowca. W posągi nie.
- **Widać to:** smuga miecza robi się z każdą porcją jaśniejsza i zimniejsza, a miecz w plecaku nabiera blasku.
- Ikona jest moja, na teraz.
- Test: noc 2 i Bagno nie mają tej usługi, noce 3 i 4 mają; cztery zakupy schodzą z monet po kolei, zostają w zapisie; średnia rana umarlaka 2,87 → 3,38, posąg bez zmian; sklep, plecak i smuga obejrzane w przeglądarce, bez błędów strony.
- Pliki: `gra/walka.js`, `gra/dane.js`, `gra/main.js`, `gra/rysowanie.js`, `gra/rozdzialy/kurhan.js`, `grafika/przedmioty/okuwka.webp` (nowy). Kopia: `C:\sal\kopie_zapasowe\_backup_przed_okuwka607\`.
- **Sal, sprawdź:** Kurhan, noc 3 albo 4, Kowal: kup srebro i zobacz smugę przy ciosie.
- Następne: pęknięty talizman (Kurhan).

### [Claude] START/KONIEC v608 — Ekonomia, paczka 9: pęknięty talizman i skup ziela na Kurhanie (`SKLEP_EKONOMIA_PROPOZYCJA.md` §4) — 22.12
- **Pęknięty talizman u Starca na Kurhanie, 100 monet, jedna sztuka na całą grę.** Przy śmiertelnym ciosie zostajesz z 1 życia, a on rozpada się w proch. Nie wraca, nawet jeśli noc i tak przegrasz.
- **Widać i słychać:** krótkie zwolnienie, zimny trzask na piersi, okruchy na boki i opadający proch. Po ocaleniu nic Cię nie rani przez 1,2 s (moja liczba).
- Nie ratuje przed wypaleniem Skazą na 100 %, bo to nie jest cios.
- **Ziele:** na Kurhanie Starzec skupuje je po 2 (było 3) i jest przycisk „Sprzedaj całe ziele”.
- **Naprawiony stary błąd:** gdy życie do zera zabierała kałuża trucizny, bohater nie padał, tylko chodził z zerem życia i żaden cios go nie sięgał. Teraz pada, jak powinien. To samo zabezpieczenie obejmuje trzymanie przez potwory.
- Ikona jest moja, na teraz.
- Test: zakup tylko raz, zapis i przejście dalej; cios, kałuża i chwyt topielca z talizmanem i bez; sklep, sprzedaż ziela i pęknięcie obejrzane w przeglądarce, bez błędów strony. Dźwięku nie słyszałem, oceń go Ty.
- Pliki: `gra/walka.js`, `gra/dane.js`, `gra/main.js`, `gra/rysowanie.js`, `gra/dzwiek.js`, `gra/zdarzenia.js`, `gra/rozdzialy/kurhan.js`, `grafika/przedmioty/pekniety-talizman.webp` (nowy). Kopia: `C:\sal\kopie_zapasowe\_backup_przed_talizman608\`.
- **Sal, sprawdź:** Kurhan, Starzec, kup talizman i daj się zabić.
- Następne: zastaw u Starca.

### [Claude] START/KONIEC v609 — Ekonomia, paczka 10: zastaw u Starca (`SKLEP_EKONOMIA_PROPOZYCJA.md` §4) — 22.12
- **Przed nocą zostawiasz Starcowi 25 monet, raz na noc, na każdej mapie.** Dożyjesz świtu bez upadku: rano oddaje je i dorzuca jedną rzecz z wozu, którą wybierasz sam. Upadniesz w nocy: przepada.
- **Do wyboru jest wszystko, co Starzec ma na danej mapie i co kosztuje do 30 monet** (moja liczba): mikstura, sidła, dzwonek, noże, bomba, odtrutka, piołun, maść, zwykły sprzęt. Czego już nie uniesiesz, tego nie pokazuje. Można też wziąć same monety.
- Ocalenie przez pęknięty talizman nie jest upadkiem, więc zastaw zostaje.
- Nie odebrałeś rano? Zastaw idzie z Tobą i Starzec odda go na następnej mapie. Po ostatniej nocy na Kurhanie Starzec czeka przy kopcu tylko wtedy, gdy ma co oddać.
- W dzienniku zadań są dwie nowe linijki (zostaw zastaw, odbierz zastaw), a nad bohaterem krótki napis „Zastaw ocalał” albo „Zastaw przepadł”.
- Ikona jest moja, na teraz.
- Test: Polana, Bagno, Kurhan noc 1 i 4: zostawienie tylko raz, zapis, świt, upadek, każda rzecz do wyboru po kolei; okno sklepu obejrzane w przeglądarce, bez błędów strony. Stary test dziennika zgłasza te same 3 uwagi co przed tą zmianą.
- Pliki: `gra/walka.js`, `gra/dane.js`, `gra/main.js`, `gra/dziennik.js`, `gra/rysowanie.js`, `gra/dzwiek.js`, `gra/zdarzenia.js`, `index.html`, `grafika/przedmioty/zastaw.webp` (nowy). Kopia: `C:\sal\kopie_zapasowe\_backup_przed_zastaw609\`.
- **Sal, sprawdź:** zostaw zastaw przed nocą, przeżyj ją i podejdź rano do Starca.
- **To była ostatnia nowa rzecz ze sklepu.** Następne: wyrównanie trudności na trzech mapach, a po nim poziom Średnia.

### [Claude] START/KONIEC v610 — Ekonomia, paczka 11: wyrównanie trudności (`SKLEP_EKONOMIA_PROPOZYCJA.md` §6) — 22.12
- **Polana, 3. fala: te same potwory, ale w dwóch grupach.** Najpierw 11, potem 5–6 sekund ciszy na oddech i miksturę, potem Kolos z resztą. Fala na Zwykłej jest też odrobinę łagodniejsza (życie ×1,24 zamiast 1,35, ciosy ×1,16 zamiast 1,28).
- **Kolos pada szybciej i bije mocniej:** 29–32 życia (było 48–52), cios 37 (było 34).
- **Bagno: o jednego topielca więcej w każdej fali i mocniejsze fale.** Plan mówił +15%, ale próbne noce pokazały, że to za mało (Bagno wychodziło łatwiejsze od Polany), więc fale mają ok. +20–30%, a Wiedźma ok. +5%.
- **Kurhan: noc 1 ok. +12%, noc 2 +7%, noc 3 +5%.** Plan mówił +20% i +10%. Przy pełnych liczbach słabszy gracz stawał jak przed murem, więc dałem mniej. Noc 4 i Wędrowiec bez zmian.
- **Upadły Rycerz bije trochę lżej na Zwykłej** (×1,28 zamiast 1,4), żeby Polana była najłatwiejsza z trzech map. **Bossowie Polany i Bagna na Trudnej** mieli za dużo życia i ciosu (próbny gracz nie przechodził): Rycerz ×2,3 życia i ×1,52 ciosu (było 2,9 i 1,75), Wiedźma ×1,85 i ×1,6 (było 2,1 i 1,74). Fale Bagna na Trudnej są za to mocniejsze.
- **Próbne noce** (gracz-automat, średnia upadków na noc, po 7–8 prób na Zwykłej, 3–6 na Trudnej): kolejno Polana, Bagno, Kurhan 1, 2, 3, 4.
  - Zwykła, dobry gracz: 0,3 / 0,4 / 0,4 / 1,1 / 1,4 / 0,5. Słaby: 1,6 / 0,4 / 0,7 / 1,1 / 1,3 / 2,1 (przedtem Polana kładła go 4 razy).
  - Trudna, dobry gracz: 3,3 / 1,7 / 0,7 / 2,7 / 3,2 / 3,0.
  - Upadki rosną w stronę Kurhanu, ale nie idealnie: Bagno i 1. noc Kurhanu są nadal łatwiejsze niż reszta. Automat nie gra jak człowiek, więc ostatnie słowo masz Ty.
- **Pieniądze:** po ostatniej nocy zostaje ok. 60 srebra, jeśli rano zajrzysz do Kowala. Bez tego ok. 90, bo ostatnia fala płaci już po sklepie.
- Test: obejrzany przebieg 3. fali Polany sekunda po sekundzie (przerwa działa), start mapy w przeglądarce bez błędów.
- Pliki: `gra/dane.js`, `gra/rozdzialy/polana.js`, `bagno.js`, `kurhan.js` (i automat `narzedzia/balans/noc.mjs` w repo). Kopia: `C:\sal\kopie_zapasowe\_backup_przed_balans610\`.
- **Sal, sprawdź:** 3. falę na Polanie (czy oddech w środku pasuje i czy Kolos jest lepszy) oraz pierwsze fale Bagna. Napisz „za łatwo” albo „za trudno” przy nazwie mapy, jedną liczbą to poprawię.
- Następne: poziom Średnia.

### [Claude] START/KONIEC v611 — trzeci poziom trudności: Średnia (`SKLEP_EKONOMIA_PROPOZYCJA.md` §6, decyzja Sala) — 22.12
- **W menu i w pauzie są trzy przyciski: Zwykła, Średnia, Trudna.** Średnia leży dokładnie w połowie między dwiema pozostałymi: życie, ciosy i szybkość potworów, garda i przemiana Rycerza, a także zapłata za powtarzaną falę (25%, na Zwykłej 50%, na Trudnej 0).
- Liczy się sama. Gdy zmienię Zwykłą albo Trudną, Średnia przesunie się za nimi, więc nie trzeba jej pilnować osobno.
- Zapis pamięta poziom, a na slocie w menu widać „Średnia” albo „Trudna”. Stare zapisy bez zmian.
- **Próbne noce na Średniej** (3 próby, dobry gracz, upadki na noc): Polana 2,3 / Bagno 1,3 / Kurhan 1,0 / 0,3 / 2,7 / 1,0. Leży między Zwykłą a Trudną, choć pojedyncze noce skaczą, bo prób było mało. Słabszy gracz na Średniej często utyka, dla niego jest Zwykła.
- Test: liczby fal na trzech mapach (dokładnie połowa), nieznany poziom w zapisie działa jak Zwykła, menu i pauza w przeglądarce, wybór przechodzi do gry, bez błędów.
- Pliki: `gra/dane.js`, `gra/main.js`, `index.html`. Kopia: `C:\sal\kopie_zapasowe\_backup_przed_srednia611\`.
- **Sal, sprawdź:** zacznij nową grę na Średniej. Opis pod przyciskiem („W połowie drogi między Zwykłą a Trudną.”) jest mój, zmień, jeśli wolisz inny.
- **Dokument o sklepie i ekonomii jest zrobiony w całości.** Następne: Blok 2, najpierw ikony i pasek 5+3 z grafik Atiego.

### [Claude] START/KONIEC v612 — Blok 2, paczka 1: ikony i kuty pasek 5+3 z grafik Atiego — 22.12
- **Pasek umiejętności ma kutą ramę Atiego** (`pasek_hud_5_3.png`): 5 pól na umiejętności, 3 na przedmioty, każde pole leży dokładnie w okienku ramy. Suwak wielkości paska w pauzie działa jak dotąd.
- **Trzy oleje mają własne ikony:** srebrzysty = hartowniczy, żar = z popiołu kości, czerwony = z wilczej krwi (plik nazywa się `ikona_olej_zywica`, ale rysunek pasuje do krwi). Ikona oleju, który masz na ostrzu, świeci też pod paskiem życia.
- **Nowe ikony:** drewniany koń w plecaku (dotąd miał kolorową plamę), Grad noży w Księdze i na pasku.
- **Upadły Rycerz mówi z prawdziwym portretem** (`rycerz_portret.png`) zamiast rozmytego wycinka z mapy.
- Przy okazji: maść, napar i piołun pod paskiem życia pokazywały liczbę rzymską („I”), teraz „×1” jak reszta.
- Maść z żywicy i Szarża miały już w grze te same rysunki co nowe pliki, więc zostają. Ikonę Klątwy z piorunami zostawiam na paczkę z wyładowaniem Klątwy.
- **Czekam na 4 ikony:** dzwonek, sidła, latarnia, pęknięty talizman (na razie są moje).
- Test: pasek, sklep, plecak i kwestia Rycerza obejrzane w przeglądarce (1280 i 1920), bez błędów i bez brakujących plików.
- Pliki: `gra/dane.js`, `gra/main.js`, `gra/hud.js`, `index.html`, `grafika/rycerz-portret.webp`, `grafika/przedmioty/um-grad.webp`; nowe: `grafika/ui/pasek-5-3.webp`, `grafika/przedmioty/kon.webp`, `olej-hart.webp`, `olej-kosci.webp`, `olej-krwi.webp`. Kopia: `C:\sal\kopie_zapasowe\_backup_przed_ikony612\`.
- **Sal, sprawdź:** czy wielkość paska na dole pasuje i czy ikony olejów w sklepie się nie mylą.
- Następne: kute menu główne i karty trzech zapisów.

### [Claude] START/KONIEC v613 — Blok 2, paczka 2: kute menu główne i karty trzech zapisów (`#16`) — 22.12
- **Przyciski w menu mają kutą, żelazno-drewnianą ramę Atiego** (`menu_przycisk_ramka.png`): „Zacznij przygodę”, „Kontynuuj”, wybór trudności i „Rzemiosło miecza”. Po najechaniu rama rozgrzewa się jak od ognia.
- **Trzy zapisy są teraz kartami w tej samej ramie:** numer slotu, nazwa mapy, trudność (jeśli nie Zwykła), data i godzina. Wybrana karta świeci żarem, reszta jest przygaszona.
- Karty nie zasłaniają płomienia ogniska, a na niskim ekranie wszystko trochę się zmniejsza.
- Ten sam wygląd mają ekrany startowe Bagna i Kurhanu. Menu pauzy miało już swoje ramy, bez zmian.
- Test: menu puste i z dwoma zapisami w 1280×720, 1366×640 i 1920×1080, start Kurhanu; `test-zapisu.cjs`: 35 prób udanych, 1 nie (ta sama co dawniej: wolny automat nie zdążył odczytać napisu „Zapisano”).
- Pliki: `gra/main.js`, `index.html`, `grafika/ui/menu-przycisk.webp` (nowy). Kopia: `C:\sal\kopie_zapasowe\_backup_przed_menu613\`.
- **Sal, sprawdź:** czy menu pasuje do obrazu z ogniskiem i czy karty zapisów dobrze się czyta.
- Następne: nowy Plecak (`I`) na skórzanej sakwie, z czterema działami.

### [Claude] START/KONIEC v614 — Blok 2, paczka 3: nowy Plecak (`I`) na skórzanej sakwie — 22.12
- **Plecak to teraz rozłożona sakwa z grafiki Atiego** (`plecak_tlo.png`), na cały ekran. Powiększa się razem z oknem gry, więc na dużym monitorze wszystko jest większe.
- **Działy wg Twojej listy:** Rynsztunek (najemnik, osiem miejsc na sprzęt i „Na zmianę”: rzeczy i talizmany, których nie nosisz), Podręczne z paskiem 6–8, Trofea (łup z potworów) i Pamiątki (drewniany koń, amulet, kartki dziennika). Statystyki i dary nocy są w środku.
- **Nowe: rzeczy kładziesz na pasek prosto z plecaka.** Klikasz maść, bombę czy sidła i wybierasz 6, 7 albo 8. Drugie kliknięcie zdejmuje.
- **Naprawiony błąd:** maść, sidła, piołun, mikstura i odtrutka znikały z paska po przejściu na następną mapę, a raz zdjętych nie dało się położyć z powrotem. Teraz zostają i można je przekładać, także w Księdze.
- Na pasek dalej wchodzą tylko: umiejętności pod 1–5, rzeczy pod 6–8.
- Test: plecak pusty i pełny na Polanie, Bagnie i Kurhanie, 1280, 1366 i 1920; kładzenie na pasek, zamiana miejsc, zakładanie miecza, czytanie kartki, zamykanie; przejście mapy z maścią na pasku. Bez błędów.
- Pliki: `gra/main.js`, `gra/walka.js`, `gra/dane.js`, `index.html`, `grafika/ui/plecak-sakwa.webp` (nowy). Kopia: `C:\sal\kopie_zapasowe\_backup_przed_plecak614\`.
- **Sal, sprawdź:** otwórz plecak (I), połóż coś na pasek i przejdź na następną mapę. Czy podział na działy jest taki, jak chciałeś?
- Następne: Księga umiejętności (`U`).

### [Claude] START/KONIEC v615 — Blok 2, paczka 4: Księga Umiejętności (`U`) jako otwarta księga i 4 ikony od Atiego — 22.12
- **Księga to teraz otwarta księga na dwie strony** (`ksiega_tlo.png` od Atiego), na cały ekran, z trzema wstążkami: Umiejętności, Atrybuty, Ślady. Złoty plus na wstążce znaczy, że masz tam punkt do wydania.
- **Umiejętności:** po lewej rysowane drzewko w trzech kolumnach (Miecz, Ruch, Klątwa). Fioletowa obwódka: możesz się nauczyć teraz. Złota: umiesz. Szara: brakuje atrybutu, pod spodem jest napisane którego. Po prawej opis, powrót, koszt i **obrażenia w liczbach** dla zwykłego potwora i bossa, policzone tymi samymi wzorami co w walce. Zielona liczba pokazuje, ile da następny punkt Siły.
- **Klawisze:** pod opisem klikasz 1–5 albo wciskasz cyfrę, można też przeciągać. Pasek z dołu ekranu widać na stronie.
- **Atrybuty:** tor dziesięciu punktów z progami umiejętności na nim, „teraz” i „następny punkt”, a po prawej Twoje liczby: cięcie, mocny cios, życie, koszt uniku. Zatwierdź i Cofnij działają jak dotąd.
- **Ślady:** kartki rycerza i rzeczy, które bohater wypatrzył przy „Przyjrzyj się”. To gotowe teksty z gry, nic nie dopisałem. Kurhan nie ma jeszcze takich śladów.
- **Naprawiony stary błąd:** Esc przy otwartej Księdze zdejmował tylko pauzę i walka szła dalej pod oknem. Teraz Esc zamyka Księgę.
- **Cztery ikony od Atiego** (dzwonek, sidła, latarnia z błędnym ogniem, pęknięty talizman) zastąpiły moje tymczasowe. Dzięki Ati.
- **Do Google Flow** dla Sala: klatki i opisy cięć oraz ładowania ciosu w `C:\sal\materialy\animacja\flow_ruch\` (`PROMPTY_CIECIA.txt`), po 4 sekundy.
- Test: nauka, klawisze, atrybuty z cofnięciem i zatwierdzeniem, trzy strony na 1280, 1366 i 1920, nowa gra i rozwinięta postać, zapis gry. Bez błędów strony.
- Pliki: `gra/main.js`, `gra/walka.js`, `gra/dane.js`, `index.html`, `grafika/ui/ksiega-otwarta.webp` (nowy), `grafika/przedmioty/dzwonek.webp`, `sidla.webp`, `latarnia-ogien.webp`, `pekniety-talizman.webp`. Kopia: `C:\sal\kopie_zapasowe\_backup_przed_ksiega615\`.
- **Sal, sprawdź:** otwórz Księgę (U), naucz się czegoś i połóż pod klawisz. Czy drzewko i liczby są czytelne?
- Następne: pergaminowa mapa pod `M`.

### [Claude] START/KONIEC v616 — Blok 2, paczka 5: pergaminowa mapa pod `M` — 22.12
- **Mapa to teraz rycina tuszem na pergaminie** (`mapa_pergamin_tlo.jpg` od Atiego), na cały ekran. Domy, mury, drzewa, grobowiec i kopiec to te same rysunki co w grze, przerobione na tusz, więc stoją dokładnie tam, gdzie w grze.
- **Woda i drogi** rysują się z danych mapy: brzegi z liniami fal, drogi z koleinami, wyspy i kładki na Bagnie, strumień z wodospadem i jezioro na Kurhanie.
- **Znaki:** czerwona strzałka to Ty (pokazuje, w którą stronę patrzysz), płomień to ognisko, złoty znaczek to miejsce obejrzane, czerwony pytajnik: coś tu czeka. Po lewej jest objaśnienie. Nazwy odsuwają się od siebie, żeby się nie nakładały.
- **Kurhan:** obóz tej nocy świeci na czerwono, minione są wygasłe, przyszłe puste.
- **Nazwy miejsc są w mianowniku** („Kapliczka”, „Brama”; było „kapliczkę”, „bramę”), także w Śladach w Księdze. Nic poza odmianą nie zmieniłem.
- M albo Esc albo kliknięcie zamyka, tak jak dotąd.
- **Do pamiętania:** jeśli zmieni się układ domów albo drzew, rysunek trzeba zrobić na nowo (`narzedzia/mapa/`, parę minut). Drogi, woda i znaki poprawią się same.
- Test: trzy mapy, otwieranie i zamykanie, 1280, 1366 i 1920. Bez błędów strony.
- Pliki: `gra/mapa.js` (nowy), `gra/main.js`, `grafika/ui/mapa-pergamin.webp`, `mapa-polana.webp`, `mapa-bagno.webp`, `mapa-kurhan.webp` (nowe). Kopia: `C:\sal\kopie_zapasowe\_backup_przed_mapa616\`.
- **Sal, sprawdź:** naciśnij M na każdej mapie. Czy widać od razu, gdzie jesteś i dokąd iść?
- Następne: strużki Skazy.

### [Claude] START/KONIEC v617 — Blok 2, efekty 1: strużki Skazy spod stóp — 22.12
- **Skazę widać na bohaterze.** Grafiki Atiego (`skaza_struzki_vfx`, `skaza_cien_spod_stop`) są w grze i zmieniają się według progów Skazy:
  - próg 1: co chwilę jedna czarna strużka, pod stopami lekki cień,
  - próg 2: strużek więcej, ziemia pod nim czernieje, po krokach zostają ciemne ślady,
  - próg 3: cień pęka na boki, strużki idą prawie bez przerwy.
- **Gdy próg rośnie**, tusz strzela dookoła niego przez około sekundę. Gdy stoi, cień się rozlewa, a w ruchu się kurczy, żeby nie zasłaniał walki.
- **Kolor:** smolista czerń z odrobiną przygaszonego fioletu, bez neonu.
- To sam obraz: liczby, koszty i kary Skazy bez zmian. Podczas snu nic nie widać.
- Test: Polana i Bagno, trzy progi, stanie i bieg. Bez błędów strony i brakujących plików.
- Pliki: `gra/skaza-obraz.js` (nowy), `gra/rysowanie.js`, `gra/zdarzenia.js` (sam opis zdarzenia), `grafika/vfx/skaza-struzki.webp`, `skaza-cien.webp` (nowe). Kopia: `C:\sal\kopie_zapasowe\_backup_przed_skaza617\`.
- **Sal, sprawdź:** nabij Skazę (Klątwa pod R) i zobacz, czy poziomy da się odróżnić bez patrzenia na pasek i czy strużki nie przeszkadzają w walce.
- Następne: wyładowanie Klątwy.

### [Claude] START/KONIEC v618 — Blok 2, efekty 2: wyładowanie Klątwy, klikanie paska myszką — 22.12
- **Klątwa (R) ma własne wyładowanie** (`bohater_klatwa_wyladowanie`, `vfx_klatwa_wyladowanie` od Atiego). Najemnik zbiera ją w pięści, tusz podnosi mu się spod stóp, potem krzyk i czarny, kolczasty pierścień rozchodzi się po ziemi na cały zasięg Klątwy. Lecą odłamki, zostaje osmalona ziemia.
- Czasy, zasięg, obrażenia i koszt w Skazie bez zmian. Klątwa dostała też nową ikonę od Atiego, z lekko przygaszonym fioletem.
- **Wbicie miecza w ziemię** (dawny obraz R) zostaje w folderze `grafika/bohater-nowy-specjal-r.png`. Sal pisał 13 XII, że ma zostać jako osobny, fizyczny atak: do ustalenia, pod jakim klawiszem, ile kosztuje i co robi.
- **Pole 8 z nagrania v22 (zgłosił Sal):** w polu była maść z żywicy, a ona działa tylko w ciszy między falami. Gra nic o tym nie mówiła, a kliknięcie myszką w pasek nie robiło nic. Teraz:
  - kliknięcie w dowolne pole paska działa tak samo jak jego klawisz,
  - maść i sidła przygasają, gdy nie można ich teraz użyć,
  - maść mówi, czemu nie działa („Nie w walce. Tylko w ciszy.”), ten sam tekst co w Plecaku.
- Test: Klątwa klatka po klatce na Polanie (w prawo) i Bagnie (w lewo), kliknięcia w pole 7 i 8 w ciszy, przygaszenie maści w walce. Bez błędów strony. Zdania „Nie w walce” nie złapałem na zdjęciu, sprawdziłem bliźniacze („Nie masz maści.”).
- Pliki: `gra/klatwa-obraz.js` (nowy), `gra/rysowanie.js`, `gra/skaza-obraz.js`, `gra/walka.js`, `gra/wejscie.js`, `gra/hud.js`, `gra/main.js`, `gra/zdarzenia.js` (opis), `index.html`, `grafika/bohater-nowy-klatwa.png`, `grafika/vfx/klatwa-pierscien.webp` (nowe), `grafika/ikona-klatwa.webp`. Kopia: `C:\sal\kopie_zapasowe\_backup_przed_klatwa618\`.
- **Sal, sprawdź:** Klątwa pod R w tłumie potworów; kliknij myszką miksturę na pasku.
- Następne: obwódka żaru na Rycerzu w 2. fazie (Sal, 22 XII 22:00).

### [Claude] START/KONIEC v619 — Blok 2, efekty 3: Rycerz widoczny w 2. fazie, czytelniejsza szarża — 22.12
- **Rycerz w drugiej fazie ma obwódkę żaru** (uwaga Sala z 22 XII, 22:00). Cienki, przygaszony pomarańczowy brzeg idzie po całej sylwetce, ręce i mieczu. Zwykle jest słaby i lekko oddycha, a przy zamachu i uderzeniu się rozjaśnia, więc cios widać w ciemnej trawie. Do tego rzadkie iskry i płatki popiołu.
- **Szarża:** wycięta na nowo z `szarza_atak` i `smuga_szarza`.
  - Miecz nie jest już ucięty w dwóch klatkach i zniknął kawałek cudzego miecza z ostatniej.
  - Najpierw widać sam wypad, a jasna smuga cięcia zapala się dopiero na jego końcu. Wcześniej fala i smuga zasłaniały najemnika od pierwszej chwili.
  - Czarna smuga leży teraz za nim, na ziemi zostaje na chwilę przeorany ślad i kurz.
- Czasy, zasięg i obrażenia bez zmian.
- Test: Rycerz w 2. fazie w trawie i pod drzewami, szarża w prawo i w lewo klatka po klatce, porównane ze starą wersją. Bez błędów strony. Szarży w górę i w dół nie oglądałem.
- Pliki: `gra/szarza-obraz.js` (nowy), `gra/rysowanie.js`, `grafika/bohater-nowy-szarza.png`, `grafika/smuga-szarzy.png`. Kopia: `C:\sal\kopie_zapasowe\_backup_przed_rycerz619\`.
- **Sal, sprawdź:** Rycerz (noc 4 na Polanie) po przemianie, najlepiej pod drzewami. Czy obwódka nie jest za mocna przy zamachu?
- Następne: ostre, drobne iskierki ognisk.

### [Claude] START/KONIEC v620 — Blok 2, efekty 4: ostre, drobne iskierki ognisk (pkt 39) — 22.12
- **Iskry są teraz cienkie i ostre.** Lecą w górę z wirem powietrza, migoczą i gasną od żółci przez pomarańcz do czerwieni. Co kilka jedna strzela łukiem w bok i spada.
- Zniknęły miękkie kulki nad ogniskiem, kwadraciki na Kurhanie i rozmyte pomarańczowe plamy, które pływały na pierwszym planie.
- Iskrzą też pochodnie, świece w koszach i koksownik na rynku, ale rzadziej.
- Dorzucenie drewna i buchnięcie ognia o zmierzchu sypią całym snopem.
- Iskry mają własną pulę (najwyżej 90 naraz), więc nie zabierają już miejsca kurzowi w walce.
- Test: ogniska na Polanie, Bagnie i Kurhanie. Bez błędów strony.
- Pliki: `gra/iskry-ognia.js` (nowy), `gra/rysowanie.js`, `gra/glebia25d.js`, `gra/glebia25d_kurhan.js`. Kopia: `C:\sal\kopie_zapasowe\_backup_przed_iskry620\`.
- **Sal, sprawdź:** stań przy ognisku i dorzuć drewna.
- **Blok 2 (UI i VFX) zrobiony w całości, v612–v620.** Czeka na odbiór Sala.
- Następne: Blok 3, zaczynam od snów i ech z `ECHA_SNY_WYBORY.md` (Sal zaakceptował całość 22.12, 21:52).

### [Claude] START/KONIEC v621 — Blok 3, bicie serca (`ECHA_SNY_WYBORY.md`, §4) — 22.12
- Gdy najemnik ogląda coś, co dotyczy jego krwi, serce uderza cicho dwa razy. Pasek Skazy pulsuje fioletem, znak na dłoni i znak przy pasku zdrowia świecą w tym samym rytmie. Bez napisu.
- **Polana:** belka z imionami, mleczny ząb przy kapliczce, drewniany koń (po wyborze, zabrany albo zostawiony) i ciało Rycerza.
- **Bagno:** piąte imię w księdze (po wyborze) i beczki z herbem.
- **Kurhan i Kopiec:** kołyska i jej echo dostaną bicie razem ze scenami z `R3_KURHAN.md`, ściana z imieniem i komnata ojca w Rozdziale 4.
- Raz na miejsce, zapisane w slocie, więc po wczytaniu nie bije drugi raz. W walce czeka, aż będzie po niej. Przy Wędrowcu nie bije nigdy.
- Test w grze: belka, koń i beczki obejrzane klawiszem E, ciało Rycerza sprawdzone podstawioną myślą po walce, zapis trzyma listę. Bez błędów strony. Ząb i księgę ustawiłem tak samo, ale ich nie obejrzałem na ekranie. Głośności nie słyszę, więc oceń ją Ty.
- Pliki: `gra/walka.js`, `gra/hud.js`, `gra/dzwiek.js`, `gra/skaza-obraz.js`, `gra/rysowanie.js`, `gra/zdarzenia.js`, `gra/rozdzialy/polana.js`, `gra/rozdzialy/bagno.js`, `index.html`. Kopia: `C:\sal\kopie_zapasowe\_backup_przed_serce621\`.
- **Sal, sprawdź:** nowa gra, belka nad drzwiami chaty na Polanie. Czy serce słychać pod głosem myśli i czy nie jest za głośne.
- Następne: v622, sceny Kurhanu z `R3_KURHAN.md` (kartki strażnika, „Przyjrzyj się bliżej”, zmienione kwestie).

### [Claude] START/KONIEC v622 — Blok 3, Kurhan: kartki strażnika drogi i „Przyjrzyj się bliżej” (`R3_KURHAN.md`, §3 i §4) — 22.12
- **Przyjrzyj się bliżej:** 12 miejsc na Kurhanie ma drugą warstwę (ognisko w nocy 2, wóz, młyn, chata, brama, słup, wisielec, grobowiec, cmentarz, kamień, kopiec, strażnica). Teksty słowo w słowo ze scenariusza. Gra liczy, co najemnik wie o Wędrowcu, i użyje tego w rozmowach przy ogniu.
- **Kartki strażnika drogi:** cztery. Pierwsze trzy leżą przy ognisku po ostatniej fali nocy 1, 2 i 3. Czwarta jest przy szkielecie w strażnicy w nocy 4. Niepodniesiona czeka przy następnym obozie. Wszystkie są w księdze, zakładka Ślady, Kurhan.
- **Grobowiec (noc 3):** wybór „Wejdź głębiej i przeszukaj” albo „Zostaw”. Kto wejdzie, dostaje monety, a w pierwszej fali tej nocy przychodzi jeden Całunnik więcej.
- **Kołyska w chacie:** serce bije dwa razy, tak jak na Polanie.
- **Głos:** dwie myśli mają Twoje nagrania z 14.12 (runy na kamieniu, „Coś się tu poruszyło…”).
- **Decyzje moje, do akceptacji:** (1) za przeszukanie grobowca jest 12 monet, bo scenariusz nie podaje kwoty. (2) Miejsca nieobowiązkowe dają monety raz na całą grę, a nie co noc od nowa. Bez tego dało się zbierać z nich monety cztery razy.
- Test w grze: noc 1 (wóz, młyn, chata), noc 2 (ognisko, brama, słup, wisielec), noc 3 (grobowiec z wyborem, cmentarz, Całunnik wstaje i idzie, kartka po fali podniesiona i przeczytana), noc 4 (kamień, kopiec, strażnica z kartką 4), przejście stanu między nocami i stare zapisy. Test zapisu: 44 z 46 dobrze, te same 2 znane błędy co przed zmianą (napis o autozapisie i brakujące pliki .webp). Bez błędów strony. Wszystkie 12 miejsc otwarte w grze klawiszem E, obie warstwy.
- Pliki: `gra/rozdzialy/kurhan.js`, `gra/walka.js`, `gra/dane.js`, `gra/dziennik.js`, `gra/main.js`, `gra/rysowanie.js`, `gra/dzwiek.js`, `gra/glosy-slowa.js`, `dzwiek/glos/mysl-95b.mp3`, `dzwiek/glos/grobowiec-wejdz.mp3`. Kopia: `C:\sal\kopie_zapasowe\_backup_przed_kartki622\`.
- **Sal, sprawdź:** Kurhan, noc 3: grobowiec, dwa razy E i wybór. Potem po ostatniej fali kartka przy ognisku.
- Następne: v623, echa jednej nocy (`ECHA_SNY_WYBORY.md`, §1).

### [Claude] START/KONIEC v623 — dwie poprawki po testach Sala — 22.12
- **Posłanie na Polanie:** działa tylko w środku chaty. Przy ognisku zostaje samo siadanie na kłodzie. Wcześniej wokół ogniska było drugie, rozkładane miejsce do spania i to ono łapało z dworu. Na Bagnie i Kurhanie nie ma izby, więc tam posłanie przy ogniu zostaje.
- **Okno Handlarza:** zakładki mają 22 piksele zamiast 30, a przy krótkiej liście (Sprzedajesz) już się nie rozciągają. Sakiewka stoi obok nagłówka, portret i odstępy są mniejsze. Przy ekranie 1366×768 na Polanie widać od razu 4 pełne towary i początek piątego, wcześniej 3.
- Test w grze: sześć miejsc wokół ogniska (nigdzie nie ma posłania, przy kłodzie jest „Usiądź”), w izbie E kładzie bohatera spać. Okno Handlarza i Kowala sprawdzone przy 1366×768, Handlarz też przy 1920×1080 i w rozmiarze telefonu. Bez błędów strony.
- Pliki: `gra/walka.js`, `gra/rozdzialy/polana.js`, `index.html`. Kopia: `C:\sal\kopie_zapasowe\_backup_przed_poprawki623\`.
- **Sal, sprawdź:** dolna lewa kłoda przy ognisku na Polanie, potem posłanie w chacie. U Handlarza obie zakładki.
- Następne: v624, echa jednej nocy (`ECHA_SNY_WYBORY.md`, §1).

### [Claude] START/KONIEC v624 — echa jednej nocy na Kurhanie — 22.12
- **Sześć ech z `ECHA_SNY_WYBORY.md`, §1:** noc 1 młyn i jezioro, noc 2 brama i kościół, noc 3 rynek i chata przy trakcie. Szare, półprzezroczyste postacie bez twarzy, scena trwa 10–12 sekund, bez napisów. Po całej scenie jedna myśl bohatera, dokładnie z dokumentu. Przy chacie bez słowa, tylko dwa uderzenia serca.
- **Kiedy:** od zmierzchu do pierwszej fali, w walce nigdy. Scena rusza, gdy bohater jest w pobliżu. Noc czeka, aż się skończy.
- **Za blisko:** echo rozsypuje się w popiół i wraca następnego wieczoru. Kto odejdzie w połowie, może je zobaczyć jeszcze tego samego wieczoru. Obejrzane echo nie wraca, gra to zapisuje. Nieobejrzane czeka na kolejne noce.
- Człowiek z bramy ma prawą rękę czarną do łokcia, na rynku białą, zgodnie z kartkami strażnika 2–4.
- Postacie rysuje kod, bez nowych plików graficznych. Dzwon we młynie i w kościele to nagrania, które już były w grze. Cichy podmuch przy wejściu i szelest przy rozsypaniu robi kod.
- **Do wiedzy Sala:** chata przy trakcie leży daleko od obozu nocy 3, więc jej echo jest też w nocy 4.
- Test w grze: wszystkie sześć scen obejrzane na mapie klatka po klatce. Młyn i chata puszczone do końca (zapamiętane, serce przy chacie). Podejście za blisko sprawdzone na młynie. Zapis bez zmian: 44 dobrze, 2 znane drobiazgi testu. Najcięższa scena (rynek, 7 postaci) zabiera u mnie około 7% klatek.
- Pliki: nowe `gra/echa.js`, `gra/echa-obraz.js`; zmienione `gra/walka.js`, `gra/rysowanie.js`, `gra/dzwiek.js`, `gra/zdarzenia.js` (nowe zdarzenie `echo`), `gra/rozdzialy/kurhan.js`. Kopia: `C:\sal\kopie_zapasowe\_backup_przed_echa624\`.
- **Sal, sprawdź:** Kurhan, noc 1, przed pierwszą falą: stań w pobliżu młyna i patrz. Potem wejdź w inne echo, żeby się rozsypało.
- Następne: v625, trzy wybory (`ECHA_SNY_WYBORY.md`, §2).

### [Claude] PROŚBA O GRAFIKI — Księga Umiejętności i okno Handlarza — 22.12
- Sal zlecił o 23:14: poprawić wygląd Księgi i okna Handlarza, grafiki ma zrobić Ati.
- **Lista z promptami i nazwami plików: `C:\sal\plany\PROMPTY_OKNA.md`**, układ okna Handlarza na szkicu `C:\sal\plany\okno_handlarza_szkic.png`. Pięć paczek, od najważniejszej: okno Handlarza, 9 ikon umiejętności, 11 rycin do Księgi, ozdoby Księgi, okno Kowala.
- Gotowe pliki do `C:\sal\materialy\grafika gemini\nowe\04_okna\`. Ati robi same grafiki, do gry wkładam je ja. Każda paczka działa osobno, można wrzucać po kawałku.

### [Claude] START/KONIEC v625 — trzy wybory ze skutkiem (Polana, Bagno, Kurhan) — 22.12
- **Polana, miska pod kapliczką:** „Zapal świecę” (świeca pali się obok miski całą noc, w drugiej fali dwa potwory mniej) albo „Zabierz srebro” (+20, miska zostaje pusta, w drugiej fali dwie bestie więcej).
- **Bagno, człowiek w zatopionej łodzi:** siedzi w czółnie przy brzegu, prawą rękę ma na burcie, w drugiej sakwę. „Zostaw mu ją” (Utopiec w trzeciej fali ma o jedną piątą mniej życia) albo „Zabierz sakwę” (+30, w każdej fali jeden topielec więcej, sakwa znika z łodzi).
- **Kurhan, kupcy przy wozie:** tylko przed pierwszą nocą, po obejrzeniu wozu. „Pochowaj ich” (za wozem stają trzy kopczyki ziemi, w pierwszej fali czterech umarłych mniej) albo „Zabierz srebro” (+40, w obu falach tej nocy po trzech umarłych więcej).
- Teksty i liczby dokładnie z `ECHA_SNY_WYBORY.md`, §2. Każdy wybór jest raz na grę, także po wczytaniu zapisu. Gra pamięta odpowiedź do reakcji Starca, Kowala i Wędrowca oraz do myśli w rozdziale 4.
- Łódź na Bagnie to czółno przy południowo-wschodnim brzegu wyspy, nie łódka przy kładce (tamta ma już swój tekst o wyrąbanym dnie).
- **Jeszcze nie ma:** kupcy wśród umarłych wyglądają jak zwykli umarli. Reakcje na ten wybór dojdą z rozmowami przy ogniu.
- Rysunki złożyłem z grafik, które już były w grze (szkielet, czółno, mogiła, skrzynia). Miskę narysował kod.
- Test w grze: wszystkie sześć odpowiedzi kliknięte, skład fal policzony przed i po, wybór nie wraca drugi raz. Bez błędów strony. Całych nocy po tych wyborach nie rozegrałem, trudność oceni Sal.
- Pliki: nowe `gra/wybory-obraz.js`, 6 grafik; zmienione `gra/walka.js`, `gra/rysowanie.js`, `gra/rozdzialy/polana.js`, `bagno.js`, `kurhan.js`. Kopia: `C:\sal\kopie_zapasowe\_backup_przed_wybory625\`.
- **Sal, sprawdź:** Polana, przed nocą, kapliczka w lesie: miska pod świecami.
- Następne: v626, sny przy posłaniu (`ECHA_SNY_WYBORY.md`, §3).

### [Claude] START/KONIEC v626 — Blok 3: cztery sny na posłaniu — 22.12

- Plan: `fabula/ECHA_SNY_WYBORY.md` §3 (akceptacja Sala, 21:52). Obrazy: kadry snów od Atiego, bez przemalowywania.
- Sen włącza się raz, gdy bohater położy się i zaśnie. Ekran ciemnieje, kadr powoli się zbliża, zdania wchodzą po kolei. Trwa około 7–9 sekund. Dowolny klawisz albo kliknięcie budzi. Po śnie bohater leży dalej i leczy się jak zwykle.
- **Polana:** ręce strugają konika. **Bagno:** ktoś stoi na progu, na belce nacięcia. **Kurhan po 1. nocy:** bose stopy. **Kurhan przed 4. nocą:** postać nad kołyską i szept.
- Obejrzane sny zapisują się w grze i nie wracają. W trakcie walki sen się nie włącza. Gra na czas snu stoi.
- Dźwięki na razie z kodu. Lista do ElevenLabs: `C:\sal\plany\DZWIEKI_SNOW.txt` (3 efekty i szept kobiety).
- **Test:** wszystkie cztery sny obejrzane w grze, sprawdzone budzenie klawiszem i dalsze leczenie po śnie, 0 błędów. Test zapisu jak wcześniej: 44 dobrze, 2 znane drobiazgi.
- **Pliki:** `gra/walka.js`, `main.js`, `dzwiek.js`, `zdarzenia.js` (zdarzenie `sen`), `rozdzialy/{polana,bagno,kurhan}.js`, `index.html`, nowe `grafika/sny/sen-1…4.webp`. **Kopia:** `C:\sal\kopie_zapasowe\_backup_przed_sny626\`.
- **Sal, sprawdź:** połóż się na posłaniu w chacie na Polanie i w obozie na Bagnie i Kurhanie. Czy zdążysz przeczytać zdania i czy obraz nie jest za ciemny?
- **Następne:** rozmowy z Wędrowcem i Starcem na Kurhanie, scena z kamieniem w 4. nocy.

### [Claude] START/KONIEC v627 — Blok 3: nowe fale na Kurhanie i Starzec po każdej fali — 22.12

- Plan: `R3_KURHAN.md` §1 i §7. Nazwy fal są Sala, skład fal mój, tylko z potworów, które już są w grze.
- **Noc 2, fala 3 „Dzwony”:** dzwon bije trzy razy, po każdym uderzeniu cała gromada wstaje naraz.
- **Noc 3, fala 2 „Cmentarz”:** głównie upiory. **Fala 4 „Wszyscy w jedną noc”:** każdy rodzaj naraz.
- **Noc 4, fala 3 „Ci, co klęczeli”:** mało umarlaków, za to szermierze i posąg. **Fala 4 „Przed kamieniem”**, dopiero potem Zdrada.
- Na Kurhanie u góry jest teraz „Fala 3 z 4”, a nie „Noc 3 z 4”, bo myliło się z nocami.
- „Strażnicy” w 3. nocy są lżejsi, bo nie kończą już nocy.
- **Starzec** ma kwestię po każdej fali (13 nagrań Sala) i odpowiada raz na pytanie „Kto siedzi przy naszym ogniu?”. Przed Zdradą nie podchodzi: jego światło stoi na skraju mgły i odchodzi.
- **Reakcje na wybory** (`ECHA_SNY_WYBORY.md` §5): Starzec i Kowal komentują pochówek albo zabrane srebro, konika i Skazę. Te zdania nie mają jeszcze nagrań, są w napisach.
- **Test:** kampania automatem na Zwykłej i Trudnej przed i po zmianie: liczba upadków na nocach 1–4 podobna jak wcześniej, najcięższa jest teraz ostatnia fala 3. nocy. W grze obejrzane: rozmowa ze Starcem po fali 1, światło przed Zdradą, początek „Dzwonów”. 0 błędów. Całych nocy ręcznie nie grałem.
- **Pliki:** `gra/walka.js`, `main.js`, `dziennik.js`, `rysowanie.js`, `dzwiek.js`, `glosy-slowa.js`, `rozdzialy/kurhan.js`, `rozdzialy/bagno.js`, 15 nagrań w `dzwiek/glos/`. **Kopia:** `C:\sal\kopie_zapasowe\_backup_przed_fale627\`.
- **Do Sala:** trzy fale nie mają zdania bohatera na start: „Wszyscy w jedną noc”, „Ci, co klęczeli”, „Przed kamieniem”. Jeśli chcesz, napisz po jednym, dodam.
- **Sal, sprawdź:** czy noc 2 i 3 nie są teraz za długie i czy „Dzwony” są czytelne.
- **Następne:** rozmowy z Wędrowcem przy ogniu i jego „zwiad”.

### [Claude] START/KONIEC v628 — Blok 3: rozmowy z Wędrowcem przy ogniu i jego „zwiad” — 22.12

- Plan: `R3_KURHAN.md` §5, `STAREC_WATEK.md`, `ECHA_SNY_WYBORY.md` §5. Wszystkie zdania są ze scenariusza Sala, nic nie dopisałem.
- **Rozmowa na każdej z trzech nocy** (E przy Wędrowcu): w ciszy przed ostatnią falą, a kto nie zdąży, może rano. Stare rozmowy, które leciały same, są wyłączone.
- **Pytania** pojawiają się dopiero po znalezieniu śladu (kajet woźnicy, płótno na słupie, młyn, kołyska, brama, wisielec, opaski, grobowiec, konik, kartka).
- **Noc 1, wybór „Pokaż rękę / Schowaj rękę”:** zapamiętany, Wędrowiec wraca do niego w 2. nocy.
- **Noc 3:** „Kłamiesz od pierwszej nocy. Kim jesteś?” otwiera się po czterech śladach. To potrzebne do sceny z kamieniem.
- **„Zwiad”:** kiedy pojawia się światło Starca, Wędrowiec odchodzi w mgłę („Zwiad. Zaraz wracam.”) i wraca, gdy Starzec zniknie („Nic. Cisza.”). Gracz nigdy nie widzi ich razem. Za dnia Wędrowca nie ma.
- Ostatnia przerwa nocy trwa trochę dłużej, żeby starczyło na handel i rozmowę. W trakcie rozmowy czas stoi.
- Dołączyłem 30 nagrań Sala.
- **Test:** 3 noce × 4 warianty (wieczór, handel, bez handlu, rano) w symulacji: ani razu nie stali razem, rozmowa zawsze dochodzi do końca. Okno rozmowy z nocy 1 i 3 obejrzane w grze, 0 błędów. Kampania automatem na Zwykłej przechodzi wszystkie cztery noce, zapis gry działa.
- **Pliki:** `gra/walka.js`, `dane.js`, `main.js`, `hud.js`, `dziennik.js`, `rysowanie.js`, `dzwiek.js`, `glosy-slowa.js`, `rozdzialy/kurhan.js`, 30 nagrań w `dzwiek/glos/`. **Kopia:** `C:\sal\kopie_zapasowe\_backup_przed_rozmowy628\`.
- **Sal, sprawdź:** czy przed ostatnią falą zdążysz i do Starca, i na rozmowę, oraz czy odejście Wędrowca w mgłę wygląda naturalnie.
- **Następne:** scena z kamieniem w 4. nocy (`R3_KURHAN.md` §6).

### [Claude] START/KONIEC v629 — Rycerz i Wędrowiec z filmów Sala — 23.12

- **Rycerz przed przemianą:** seria trzech ciosów, cięcie od dołu, garda z odpowiedzią i krążenie idą teraz z filmów Flow. Gdy krąży, trzyma miecz gotowy i naprawdę przestawia nogi; gdy się cofa, krok idzie do tyłu.
- **Rycerz po przemianie:** seria (miecz, szpon z ogniem, cięcie z góry) z filmu `rycerz2_seria`. Ogień z filmu został. W filmie przy szponie na chwilę znika miecz; najgorsze klatki wycięte. Jeśli Sal zrobi lepszy film, podmieniam same klatki.
- **Wędrowiec jako przeciwnik:** cięcie z góry, niskie i zmyłka (zaczyna cięcie, zatrzymuje się, dopiero potem tnie) oraz krążenie z filmów. W pojedynku nie odwraca się już plecami, gdy obchodzi bohatera.
- **Bez zmian w walce:** czasy, zasięgi i siła ciosów takie same jak wcześniej. Zmienił się tylko obraz.
- **Test:** każda postawa obejrzana w grze obok bohatera i porównana wielkością ze starymi klatkami, do tego żywa walka z oboma: 0 błędów. Klatki z filmów wycina teraz `narzedzia/flow-na-arkusz.py`.
- **Pliki:** `gra/flow-klatki.js` (nowy), `gra/rysowanie.js`, `grafika/rycerz-flow.webp`, `grafika/wedrowiec-flow.webp`. **Kopia:** `C:\sal\kopie_zapasowe\_backup_przed_flow629\`.
- **Sal, sprawdź:** pojedynek z Rycerzem przed przemianą i po niej (czy szpon nie razi brakiem miecza) oraz walkę z Wędrowcem w 4. nocy: czy zmyłkę da się odróżnić od prawdziwego cięcia.
- **Następne:** scena z kamieniem w 4. nocy (`R3_KURHAN.md` §6), potem bieg, cięcia i ładowanie bohatera z filmów.

### [Claude] START/KONIEC v630 — nowa seria Rycerza po przemianie — 23.12

- **Podmieniona seria** na drugi film Sala: miecz przez cały czas jest w prawej ręce, szpon tylko w lewej, a zamachy są wyraźniejsze. Uwaga z v629 o znikającym mieczu jest już nieaktualna.
- **Smugi:** przy każdym ciosie serii i kombo widać teraz smugę ostrza, a przy szponie ognistą.
- **Bez zmian w walce:** czasy, zasięgi i siła ciosów takie same.
- **Test:** wszystkie fazy serii obejrzane w grze obok bohatera i w żywej walce, 0 błędów.
- **Pliki:** `gra/flow-klatki.js`, `gra/rysowanie.js`, `grafika/rycerz-flow.webp`. **Kopia:** `C:\sal\kopie_zapasowe\_backup_przed_flow630\`.
- **Sal, sprawdź:** Rycerza po przemianie: czy szpon i cięcie z góry widać na tyle wcześnie, żeby zdążyć z unikiem.
- **Następne:** scena z kamieniem w 4. nocy (`R3_KURHAN.md` §6).

### [Claude] START/KONIEC v631 — scena z kamieniem w 4. nocy Kurhanu (R3 §6) — 23.12
- Po falach Wędrowiec wstaje od ognia i idzie do kamienia. Podchodzisz do niego (E), jest scena z kamerą i wybór: „Przyłóż dłoń” albo „Wstrzymaj dłoń”.
- „Wstrzymaj dłoń” jest szare, dopóki nie masz dość śladów (3 ślady Wędrowca albo zdemaskowany). Tekst pod spodem mówi dlaczego.
- Przyłożona dłoń: kamień budzi się, co jakiś czas wstają z niego umarli, a w jego kręgu Wędrowiec się leczy. Kamień da się rozbić. Wstrzymana dłoń: kamień gaśnie, zwykły pojedynek, a rano płytę otwierasz własną krwią.
- Wszystkie teksty z R3 §6, 34 nagrania głosu wstawione. „Rozcinam dłoń i przykładam do rowka. Krew, nie klątwa.” nie ma nagrania, jest sam napis.
- **Liczby są moje, do akceptacji:** kamień pęka po ok. 20 cięciach / 7 mocnych / 4 bombach, umarli co 20 s, leczenie 0,5% życia na sekundę, Skaza rośnie o 10% szybciej po przyłożeniu dłoni, otwarcie płyty krwią kosztuje 10% życia.
- Test: symulacja obu dróg od fal do dnia, śmierć w walce (noc wraca od początku, wybór jeszcze raz), obraz obu dróg w przeglądarce, 0 błędów. Nieprzetestowane ręcznie w pełnej grze.
- Znane: razem z przyzwaniem Wędrowca może stać do 7 umarłych naraz.
- Pliki: gra/kamien.js (nowy), rozdzialy/kurhan.js, dane.js, walka.js, main.js, hud.js, dziennik.js, zdarzenia.js, rysowanie.js, dzwiek.js, glosy-slowa.js, index.html, 34 × dzwiek/glos/*.mp3. Kopia: C:\sal\kopie_zapasowe\_backup_przed_kamien631
- **Sal, sprawdź:** Kurhan, noc 4, po falach idź za Wędrowcem do kamienia. Raz przyłóż dłoń, raz ją wstrzymaj.
- Następne: v632 podwórko na Polanie, potem okna z grafikami Atiego.

### [Claude] START/KONIEC v632 — podwórko na Polanie (zgłoszenia Sala z 01:24 i 01:51) — 23.12
- Droga leży teraz na brzegu podwórka i idzie obok studni bez przerwy. Trawa przy brzegu obrazu podwórka ma barwę łąki, więc nie widać odciętego kawałka.
- Między ogniskiem a kłodą da się przejść w obie strony. Sprawdzone chodzeniem w symulacji: przed zmianą bohater stawał, po zmianie przechodzi.
- Pniak z siekierą i szczapy są mniejsze o ok. 1/4, kolizja też.
- Pochodnia przy ganku ma kolizję, nie da się już w nią wejść.
- W błocie na podwórku, drodze i ścieżkach zostają odciski butów. Deszcz rozmywa je przez 40 s. Na trawie ślady są ledwo widoczne, jak dotąd.
- Test: 0 błędów w przeglądarce, widoki podwórka z 6 miejsc. Znane 3 stare błędy w teście dziennika bez zmian.
- Pliki: gra/slady-bloto.js (nowy), rysowanie.js, swiat.js, rozdzialy/polana.js, rozdzialy/polana-wzorce.js, grafika/polana/wz-chata.webp, wz-chata-zaslony.webp. Kopia: C:\sal\kopie_zapasowe\_backup_przed_podworko632
- **Sal, sprawdź:** Polana, podwórko: przejście przy studni i drodze, między ogniskiem a kłodą, pniak, pochodnia, ślady w błocie.
- Następne: v633 bohater z filmów Sala.

### [Claude] START/KONIEC v633 — bohater z filmów Sala (Google Flow) — 23.12
- Bieg w bok, w dół i w górę: 12 klatek na dwa kroki prosto z filmów. W lewo idzie lustro prawej strony.
- Seria ciosów: trzy różne cięcia w każdą stronę (razem 9), każde zaczyna się tam, gdzie skończyło się poprzednie. Białe smugi z filmu wycięte, zostaje smuga z gry.
- Mocny cios: osobne trzymanie miecza i uderzenie znad głowy w trzech kierunkach. Rozpłatanie i cios z wyskoku używają tego samego uderzenia.
- Szarża: rozbieg i pchnięcie z filmu. Sparowany cios w bok: odbicie całym mieczem (w górę i w dół zostają stare klatki, bo nie ma filmu).
- Przewroty: w bok i w dół z dwóch połączonych filmów, w górę złożony z filmu „nieudanego” bez stania na rękach.
- Poprawiony błąd: fala powietrza przy mocnym ciosie w górę i w dół leciała w bok, teraz leci za mieczem.
- Czasy, zasięgi i obrażenia bez zmian. Chodzenie z naładowanym mieczem i blok zostają na dotychczasowych arkuszach. Stare arkusze są zapasem, gdyby nowy plik się nie wczytał.
- Test: w przeglądarce bieg w 4 strony, serie w bok, w dół i w górę, mocny cios, szarża, odbicie, przewroty klatka po klatce, 0 błędów. Test zapisu: 44 dobrze, 2 znane stare błędy.
- Pliki: gra/boh-flow.js (nowy), gra/rysowanie.js, grafika/bohater-flow-ruch.webp, grafika/bohater-flow-miecz.webp (nowe). Kopia: C:\sal\kopie_zapasowe\_backup_przed_bohater633
- **Sal, sprawdź:** bieg w cztery strony, seria trzech ciosów w bok, w dół i w górę, mocny cios, Szarża, przewrót w każdą stronę, parowanie bokiem. Czy wielkość i tempo pasują.
- Następne: v634 nowe okno Handlarza i ikony umiejętności.

### [Claude] START/KONIEC v634 — nowe okno Handlarza, okno wyboru i ikony umiejętności (grafiki Atiego) — 23.12
- Handlarz: całe okno to jego wóz. Starzec stoi za ladą i lekko oddycha, towary wiszą na tablicy w dwóch kolumnach, zakładki to szyldy na łańcuchach, sakiewka leży przy monetach. Widać więcej towarów naraz, ceny są osobnym kolorem.
- Okno wyboru (koń, miska, księga, łódź, kamień, grobowiec, kupcy): okuta rama z rysunkiem. Gdy nie ma rysunku rzeczy, jest twarz Najemnika albo Wiedźmy.
- 9 nowych ikon umiejętności: Cień, Doskok, Żelazna garda, Łańcuch klątwy, Opanowanie, Ręka umarłych, Rozpłatanie, Taniec ostrzy, Wir. Szarża i Grad noży zostają stare, bo nie było ich w zamówieniu.
- Ceny, towary i teksty bez zmian. Kowal i osełka zostają w dotychczasowym oknie, czekają na grafiki z paczki 5.
- Test: Polana i Kurhan w 1366×768, Polana w 1920×1080, kupno mikstury (45 → 34 monet, mikstur 1 → 2), sprzedaż, okno wyboru, księga, Kowal. 0 błędów. Dwa znane brakujące obrazy .webp na Kurhanie, do sprzątania w Etapie 6.5.
- Pliki: index.html, gra/main.js, grafika/ui/handlarz-okno, handlarz-popiersie, sklep-tabliczka, sklep-przycisk, sklep-szyld, sklep-szyld-zgaszony, okno-wyboru (.webp, nowe), grafika/przedmioty/um-*.webp (9). Kopia: C:\sal\kopie_zapasowe\_backup_przed_okna634
- **Sal, sprawdź:** Handlarz na Polanie i na Kurhanie (kupno, sprzedaż, zastaw), koń pod posłaniem w chacie, ikony w Księdze (U).
- Następne: propozycja umiejętności do akceptacji Sala, potem strona śladów w Księdze.

### [Claude] Propozycja umiejętności do akceptacji Sala — 23.12
- Plik: C:\sal\plany\UMIEJETNOSCI_PROPOZYCJA.md. Drugi stopień z wyborem jednej z dwóch dróg, koszty dla Miecza, Ruchu i Klątwy, poprawki na bossów, dar po Rycerzu „Odbicie” z filmu Sala.
- W grze nic nie zmienione. Bez zgody Sala nie wdrażam.
- Prośba o grafiki dopiero po zgodzie: um_odbicie, um_szarza, um_grad w stylu nowych dziewięciu ikon.

### [Claude] START/KONIEC v635 — strona śladów w Księdze (ECHA_SNY_WYBORY §6) — 23.12

- Księga (U), wstążka „Ślady”, nowa karta „Strona śladów”: pięć pól, które wypełniają się same. Puste pole to przetarty atrament, bez żadnej podpowiedzi.
- Teksty pięciu pól słowo w słowo z zaakceptowanego dokumentu. Po kliknięciu gotowego pola po prawej stoją ślady, z których się wzięło, też słowo w słowo te z map. Nic nowego nie dopisałem.
- Kiedy się wypełnia: Imiona = belka i księga wiedźmy. Dziecko = trzy z czterech (koń, ząb, amulet, kołyska). Szare płótno = totem na Polanie i opaski. Miasto = echo na rynku i trzy inne. Ręka = Rycerz, ściana strażnicy i napis w Krypcie.
- Piąte pole (Ręka) nie da się dziś wypełnić, bo napis w Krypcie dojdzie dopiero z rozdziałem 4. Tak samo nagroda za komplet („Wiem, kim jesteś.”).
- Liczy się z tego, co już jest w zapisie, więc działa na starych zapisach.

Test: przeglądarka 1366×768 na Kurhanie, trzy stany (0, 2 i 4 pola), klikanie pól, 0 błędów. Test zapisu: 44 OK i te same 2 znane uwagi co wcześniej (brak starych obrazków, napis o slocie 2).
Pliki: gra/tropy.js (nowy), gra/main.js, index.html. Kopia: C:\sal\kopie_zapasowe\_backup_przed_slady635\
**Sal, sprawdź:** U, wstążka „Ślady”, „Strona śladów”. Czy przetarty atrament wygląda dobrze i czy pola wypełniają się wtedy, kiedy się spodziewasz.
Następne: muzyka Kurhanu i zgodność głosów z napisami.

### [Claude] START/KONIEC v636 — audyt głosów i napisów (#22), świt Kurhanu, rozmowy ze Starcem na Polanie (R1 Paczka B) — 23.12

- **Audyt głosów (#22):** komputer przesłuchał wszystkie 308 nagrań z gry i porównał je z napisami. 30 było zepsutych i jest naprawionych, wyciętych na nowo z oryginałów Sala:
  - 20 kwestii Kopca (k02–k20 i końcowa) było zupełnie cichych od v339,
  - 8 myśli bohatera (mysl-83, 84, 86–90, 98) i 2 kwestie Wędrowca (9, 10) mówiło coś innego niż napis,
  - przyczyna: pliki z generatora mają zły nagłówek i nożyczki trafiały w inne miejsce. Nowe narzędzie `narzedzia/glosy/potnij.py` tnie dobrze.
- „Ręka stygnie. Na razie.” było nagrane, a nie grało. Teraz gra.
- Dwa napisy Kopca (k10, k15) idą teraz za nowszym nagraniem z 14.12: „znak na mojej dłoni”, „Ostatnia zasuwa”.
- **Muzyka:** po Wędrowcu gra teraz świt Sala („wędrowiec_świt”, 2:31, pętla bez szwu). Ambient Kurhanu, walka 3 i pojedynek z Wędrowcem już były w grze.
- **Starzec na Polanie (R1 §4.3):** po falach 1, 2 i 3 najpierw rozmawia, potem handluje. 6 pytań, dochodzą z wizytami i ze znalezionymi śladami. Na końcu pierwszej wizyty sam pyta „Ktoś na ciebie czeka?”, a na Bagnie pamięta odpowiedź. Tuż przed następną falą mówi jedno zdanie i znika w mgle. Wszystkie teksty z R1, głosy z nagrań Sala z 14.12.
- Nie weszło: „Tego nie biorę. Dzieci nie handluję.”, bo konia nie da się dziś położyć na sprzedaż (nagranie czeka).

Test: rozmowa w wizycie 1 i 3 na Polanie, wizyta 1 na Bagnie po odpowiedzi „Nikt”, świt Kurhanu, 0 błędów. Test zapisu: 44 OK i te same 2 znane uwagi co wcześniej.
Pliki: gra/walka.js, main.js, hud.js, dzwiek.js, glosy-slowa.js, rozdzialy/polana.js, bagno.js, kurhan.js, index.html, 53 nagrania w dzwiek/glos, dzwiek/kurhan-swit-2.mp3. Kopia: C:\sal\kopie_zapasowe\_backup_przed_glosy636\
Nowy plik: C:\sal\plany\GLOSY_DO_DOGRANIA.txt (33 zdania, które są w grze bez głosu).
**Sal, sprawdź:** rozmowę ze Starcem po pierwszej fali na Polanie, głosy przy oględzinach Kurhanu (młyn, najemnik pod murem, skrzynia), świt po Wędrowcu.
Następne: Etap 6.5, pełny przegląd Polany, Bagna i Kurhanu.

### [Claude] START/KONIEC v637 — Etap 6.5, przegląd R1–R3 przed Kopcem, część 1 — 23.12

- **Obrazki:** 17 plików `.webp` Kurhanu, których brakowało (mury, baszty, narożniki, brama, filary i nisza grobowca), dorobionych z oryginałów `.png` bez zmiany wyglądu. Kurhan nie ma już błędów 404, a mapa wczytuje o 13 MB mniej. Polana i Bagno ich nie miały.
- **Konsola:** zniknęły ostrzeżenia o starych filtrach PixiJS i fałszywe „nie znaleziono sprite kowadła”. Szukanie kowadła w całej scenie co klatkę wypadło, bo nic nie znajdowało.
- **Cała kampania automatem:** 12 przejść od Nowej Gry do bramy Kopca, po 4 na Zwykłej, Średniej i Trudnej. Każda noc się kończy, bez błędów.
- **To samo w prawdziwej grze (przeglądarka):** Nowa Gra na Polanie, przejście na Bagno i na Kurhan, wszystkie noce Kurhanu, scena przy kamieniu, Wędrowiec, wejście do Kopca. 0 błędów w konsoli.
- **Zapis:** 46 z 46 punktów dobrze na trzech slotach. Dwa stare błędy testu wyjaśnione: jeden to były brakujące obrazki, drugi to sam test, który nie zdążał zobaczyć napisu „Zapisano”.
- **Płynność:** klatka liczy się szybko na każdej mapie, a pamięć nie rośnie w trakcie walki. Płynności na karcie graficznej stąd nie zmierzę, to musi sprawdzić Sal.
- **Do decyzji po teście Sala, nic nie zmieniałem:** automat najczęściej pada w nocy 4 w fali 2 („Z kopca”) i w nocy 3 w fali 3 („Strażnicy”). Są trudniejsze niż fale po nich.
- Automat balansu stawał od v631 przed sceną przy kamieniu, więc nie liczył walki z Wędrowcem. Teraz ją rozgrywa.
- Pliki: `gra/rysowanie.js`, `gra/rysuj-krypte.js`, `gra/glebia25d.js`, 17 × `grafika/kurhan/*.webp`; w repo `narzedzia/balans/noc.mjs`, `narzedzia/bot/test-zapisu.cjs`. Kopia: `C:\sal\kopie_zapasowe\_backup_przed_przeglad637\`.
- **Sal, sprawdź:** całą grę od Nowej Gry na jednej trudności. Czy gdzieś przycina, czy w nocy 3 fala 3 i w nocy 4 fala 2 nie są za ostre, czy mury i brama miasta wyglądają jak dotąd.
- Następne: poprawki po teście Sala, potem Etap 7 (Kopiec).

### [Claude] Tablica uporządkowana na prośbę Sala — 23.12

- Sekcja 1 spisana od nowa jako lista z odhaczaniem, bo Neon ma limit. Stała na `v624`, jest `v637`. Żadne zadanie nie wypadło.
- Odhaczone jest to, co jest w grze. Nic nie dostało statusu „ZAMKNIĘTE”, to należy do Sala.
- Kopia: `C:\sal\kopie_zapasowe\_backup_przed_tablica637b\`.

### [Claude] START/KONIEC v638 — balans dziewięciu umiejętności i zawieszony pojedynek z Rycerzem — 23.12

- **Błąd z przeglądu (poważny, stary):** gdy bohater ciął krążącego Rycerza, zanim ten pierwszy raz zakręcił, Rycerz mógł zniknąć z mapy i noc nie miała końca. Trafiło się to automatowi w 2 z 8 kampanii. Naprawione: 24 z 24 nocy na Polanie kończą się dobrze.
- **Umiejętności** (`UMIEJETNOSCI_PROPOZYCJA.md`, decyzja Sala „Przed Kopcem tylko balans”):
  - Szarża wraca po 16 s (było 19) i na bossie kończy się cięciem.
  - Rozpłatanie wraca po 12 s (było 10).
  - Grad noży kosztuje 15 kondycji.
  - Taniec ostrzy tnie o 25% mocniej i w trakcie nie można zranić bohatera.
  - Ręka umarłych bierze ćwierć paska klątwy i spowalnia bossa o 40% na 2 s. Gdy nikogo nie ma w zasięgu, nic nie kosztuje.
  - Łańcuch klątwy wraca do tych samych celów za połowę rany, więc samego bossa rani 2,5 raza mocniej niż dotąd.
  - Żelazna garda, Cień i Opanowanie bez zmian.
- **Sprostowanie do propozycji:** napisałem tam, że Rozpłatanie i Taniec nic nie kosztują. To była pomyłka, bo płaciło się za cięcia w środku (ok. 18 i 30 kondycji), a Szarża brała razem ok. 46. Teraz każda bierze dokładnie tyle, ile pisze w Księdze: 28, 20, 15 i 25.
- Księga pokazuje koszt przy każdej umiejętności, a ikona na pasku gaśnie, gdy brakuje kondycji albo klątwy.
- **Porównanie automatem,** 8 kampanii na starych i 8 na nowych liczbach: Zwykła 33 → 29 upadków, Trudna 74 → 68. Trudność została prawie taka sama.
- Drugi stopień i Odbicie nie weszły, czekają na czas po Etapie 6.5.
- Pliki: `gra/dane.js`, `gra/walka.js`, `gra/pojedynek.js`, `gra/main.js`, `gra/hud.js`, `gra/rysowanie.js`. Kopia: `C:\sal\kopie_zapasowe\_backup_przed_balans638\`.
- **Sal, sprawdź:** Szarżę, Taniec i Łańcuch na Rycerzu, Rękę umarłych na bossie oraz czy koszty nie duszą w walce.
- Następne: poprawki po teście Sala.

### [Claude] START/KONIEC v639 — okrzyki do trzech fal Kurhanu — 23.12

- Teksty zaakceptował Sal (23.12, 09:31). Bohater mówi je, gdy fala rusza:
  - „Wszyscy w jedną noc” (noc 3): „Cały cmentarz naraz. Nikt nie został w ziemi.”
  - „Ci, co klęczeli” (noc 4): „Wstają z kolan. Każdy z ostrzem.”
  - „Przed kamieniem” (noc 4): „Zostali tylko oni i kamień.”
- Na razie same napisy. Zdania dopisane do `C:\sal\plany\GLOSY_DO_DOGRANIA.txt`, jest ich teraz 36.
- Test: każda fala nocy 3 i 4 ma swój okrzyk (odczytane z danych gry).
- Pliki: `gra/rozdzialy/kurhan.js`. Kopia: `C:\sal\kopie_zapasowe\_backup_przed_okrzyki639\`.
- **Sal, sprawdź:** czy okrzyki pasują na początku tych trzech fal.

### [Claude] START/KONIEC v640 — Wygody i drobiazgi przed Kopcem — 23.12

- Decyzja Sala z 23.12: przed Kopcem robię wszystkie trzy poprawki z `PLAN_CALOSC_I_KOLEJNE_RUCHY.md`. To pierwsza z nich.
- **Silnik obrazu jest w folderze gry** (`gra/lib/pixi-legacy.min.js`), nie pobiera się już z internetu przy starcie. Z sieci idą jeszcze tylko dwa kroje pisma; bez internetu gra pokaże zwykłe litery.
- **Pauza:** trzy suwaki głośności (Muzyka, Głosy, Walka i otoczenie) i wyłącznik wstrząsów ekranu. Zostają zapamiętane. 100 % to głośność sprzed tej wersji.
- **„Zdrada”:** do początku walki u góry i w dzienniku jest samo „Fala 5 z 5”.
- **Siedzenie przy ogniu na ziemi:** gdy ogień jest nad bohaterem, siada tyłem do nas, a twarzą do ognia. Dotyczy każdej mapy.
- **Chata wiedźmy:** latarnia wisząca nad wodą nie rzuca już pomarańczowej plamy.
- **Wiedźma, która stoi w miejscu:** sprawdziłem trzy ostatnie fale Bagna z ośmiu miejsc, po 70 s. Ani razu nie stanęła, więc nic nie zmieniałem.
- **Nieużywane obrazki Kurhanu:** nic nie usunąłem. Gra ich nie wczytuje, więc nie spowalniają. Wybiorę je przy pakowaniu `.exe`.
- Test: start gry bez pobierania silnika z sieci, siedzenie z czterech stron na Bagnie i Kurhanie, pauza i plama obejrzane w przeglądarce, test zapisu 46/46, bez błędów strony. Głośności nie słyszałem, oceń ją Ty.
- Pliki: `gra/opcje.js` i `gra/lib/pixi-legacy.min.js` (nowe), `gra/main.js`, `gra/dzwiek.js`, `gra/kino.js`, `gra/rysowanie.js`, `gra/walka.js`, `gra/dziennik.js`, `gra/rozdzialy/kurhan.js`, `gra/rozdzialy/bagno-wzorce.js`, `index.html`. Kopia: `C:\sal\kopie_zapasowe\_backup_przed_wygody640\`.
- **Sal, sprawdź:** Pauza, przesuń każdy suwak w trakcie muzyki i walki; wyłącz wstrząsy i uderz mocnym ciosem; usiądź pod ogniem na Bagnie.
- Następne: powrót do bossa na Zwykłej i Średniej (`v641`).

### [Claude] START/KONIEC v641 — Przegrana z bossem na Zwykłej i Średniej — 23.12

- Druga z trzech poprawek z `PLAN_CALOSC_I_KOLEJNE_RUCHY.md` (Sal, 23.12). Zmienia zasadę z `v540`: wtedy każda śmierć cofała całą noc.
- **Zwykła i Średnia:** kto padnie z Rycerzem, Wiedźmą albo Wędrowcem, wstaje przy ogniu i ma przed sobą tylko tę walkę. Mikstury, odtrutki, noże i bomby wracają co najmniej do stanu z początku walki, wywar też.
- **Trudna:** bez zmian, cała noc od nowa. **Zwykłe fale:** na każdej trudności cofają całą noc.
- Kara w Skazie zostaje taka jak dotąd (5–8 % za każdą przegraną).
- Przed walką jest zwykła cisza, więc można iść do Starca albo wezwać walkę od razu.
- **Wędrowiec:** Twój wybór przy kamieniu zostaje i scena nie leci drugi raz. Wędrowiec czeka przy kamieniu.
- Dziennik i opisy trudności mówią o tej zasadzie.
- Test: silnik gry, po dwie przegrane z rzędu u każdego bossa, do tego Trudna i zwykła fala (noc wraca od początku, jak dawniej); w przeglądarce Rycerz i Wędrowiec, bez błędów strony; automat, 2 całe kampanie na Zwykłej słabym graczem: obie ukończone, na Polanie i Bagnie bohater wracał prosto do bossa. Wiedźma sprawdzona tylko w silniku i automacie.
- Pliki: `gra/walka.js`, `gra/kamien.js`, `gra/dziennik.js`, `gra/main.js`, `gra/dane.js`. Kopia: `C:\sal\kopie_zapasowe\_backup_przed_boss641\`.
- **Sal, sprawdź:** na Zwykłej daj się zabić Rycerzowi i zobacz, czy wracasz do niego z tymi samymi miksturami.
- Następne: fale Kurhanu z własnym pomysłem (`v642`).

### [Claude] START/KONIEC v642 — Fale Kurhanu, każda z własnym pomysłem — 23.12

- Trzecia z trzech poprawek z `PLAN_CALOSC_I_KOLEJNE_RUCHY.md` (Sal, 23.12). Bez nowych potworów, tekstów i grafik.
- **Noc 1, Więcej:** idą z dwóch stron naraz.
- **Noc 2, Ruiny:** szermierze stoją za plecami umarlaków. Wchodzą, gdy ładujesz mocny cios, oberwiesz albo zabraknie Ci sił, i po chwili się cofają.
- **Noc 2, Miasto wstaje:** wychodzą z drzwi domów, po trzech.
- **Noc 3, Grobowiec:** rządzi Całunnik. Dopóki żyje, umarlaki stoją w kole i rzucają się, gdy Cię złapie. Budzenie grobowca dokłada drugiego.
- **Noc 3, Strażnicy:** dwa posągi i 10 umarlaków zamiast 16, bez szermierzy.
- **Noc 4, Pod kopcem:** krótka, umarlaki biegną, za to szybciej padają.
- **Noc 4, Z kopca:** schodzą rzędem od kopca z posągiem na czele. Rząd pęka, gdy posąg podejdzie.
- Reszta fal bez zmian.
- Test: automat, po 24 kampanie Kurhanu przed i po (trzy trudności). Przegrane próby: „Więcej” 51 → 35 %, „Miasto wstaje” 54 → 43 % (trwa dłużej, 43 → 63 s), „Strażnicy” 52 → 40 %, „Z kopca” 41 → 36 %, „Pod kopcem” 21 s zamiast 33. Ostatnie fale nocy 4 trochę cięższe niż były. W przeglądarce obejrzane: Ruiny, Miasto, Grobowiec, Z kopca, bez błędów strony. „Więcej”, „Strażnicy” i „Pod kopcem” sprawdzone tylko automatem.
- Pliki: `gra/pomysly-fal.js` (nowy), `gra/walka.js`, `gra/rozdzialy/kurhan.js`. Kopia: `C:\sal\kopie_zapasowe\_backup_przed_fale642\`.
- **Sal, sprawdź:** czy w walce widać, że każda z tych fal gra inaczej, i czy któraś nie jest za ciężka.
- Następne: ryciny w Księdze (`v643`), potem pełny test Sala.

### [Claude] START/KONIEC v643 — Księga: ryciny z naszym bohaterem i dwa dźwięki snów — 23.12
- Każda z 11 umiejętności ma na prawej stronie Księgi własną rycinę z ruchem (tusz na pergaminie). Grafiki z Gemini Sala, robione z jego zdjęcia bohatera. Pierwsza wersja (zakapturzony szermierz) odrzucona, bo to nie był nasz bohater.
- Rycina sama dopasowuje wysokość do wolnego miejsca, więc długie opisy nie wchodzą na pasek. „Wymaga…" stoi teraz obok przycisku nauki.
- Sny: `sen-noz` (Polana) i `sen-skrobanie` (Bagno) grają z nagrań Sala zamiast dźwięku z kodu. Nagrania były bardzo ciche, więc podgłośnione i oczyszczone z buczenia. Dwa pozostałe (`sen-kroki`, `sen-szept`) nadal z kodu.
- Test: Księga w przeglądarce, wszystkie umiejętności po kolei (Kurhan i Polana, z darami Doskok i Wir): rycina jest, nic nie wchodzi na pasek, zero błędów. Oba dźwięki wczytują się i ruszają przy śnie; brzmienia nie da się tu odsłuchać, ocenia Sal.
- Pliki: `gra/main.js`, `gra/dzwiek.js`, `index.html`, `grafika/ryciny/*.webp` (11), `dzwiek/sen-noz.mp3`, `dzwiek/sen-skrobanie.mp3`. Kopia: `kopie_zapasowe\_backup_przed_ryciny643\`. Oryginały rycin: `materialy\grafika gemini\nowe\04_okna\`.
- **Sal, sprawdź:** Księga (U), kliknij po kolei umiejętności; sen na Polanie i na Bagnie, czy słychać nóż i skrobanie i czy nie za głośno.
- Następne: v644, ozdoby Księgi i okno Kowala.

### [Claude] START/KONIEC v644 — ozdoby Księgi i Kowal w swojej kuźni — 23.12
- Księga: medaliony wokół ikon mówią, co z umiejętnością. Złoty: znasz. Fioletowy, świeci: masz punkt i możesz się nauczyć. Zardzewiałe żelazo z łańcuchem: jeszcze zamknięta. Zakładki to skórzane wstążki (wybrana czerwona), „Naucz się" to czerwona pieczęć z laku, a gdy jeszcze nie można, szara i popękana.
- Kowal na Kurhanie stoi teraz w swojej kuźni za stołem z młotem w rękach, przy żarze i kowadle. Ulepszenia wiszą na tablicy obok, w tych samych tabliczkach co u Handlarza. Ceny i zasady bez zmian. Osełka przy ognisku ma stare okno.
- Test w przeglądarce: Księga (umiejętności, atrybuty), Kowal w 1920×1080, 1366×768 i 1024×768, kupno Ostrza (400 → 380 monet, poziom 0 → 1), przewijanie do końca listy, „Odejdź"; Handlarz i osełka bez zmian. Zero błędów.
- Grafiki: Gemini Sala, oryginały w `materialy\grafika gemini\nowe\04_okna\`. Skrypt: `narzedzia/ozdoby-ksiegi.py`.
- Pliki: `gra/main.js`, `index.html`, `grafika/ui/ksiega-medalion-*.webp` (3), `ksiega-wstazka-*.webp` (2), `ksiega-pieczec-*.webp` (2), `kowal-okno.webp`, `kowal-popiersie.webp`. Kopia: `kopie_zapasowe\_backup_przed_kowal644\`.
- **Sal, sprawdź:** Księga (U) z punktem do nauki i bez; Kowal w obozie na Kurhanie, kup coś i przewiń listę do końca.
- Następne: v645, głos Starca i trzeci dźwięk snu.

### [Claude] START/KONIEC v645 — głos Starca (4 reakcje) i kroki we śnie — 23.12
- Starzec na Kurhanie mówi głosem cztery kwestie, które dotąd były tylko napisem: o pochowanych kupcach, o srebrze z wozu, o wysokiej i o niskiej Skazie. Słowa podświetlają się razem z głosem.
- Sen na Kurhanie po pierwszej nocy: kroki z nagrania Sala (`sen-kroki`) zamiast dźwięku z kodu, podgłośnione i oczyszczone. Zostaje jeszcze `sen-szept` (głos matki).
- Test w przeglądarce: wszystkie cztery kwestie wywołane w rozmowie, każda rusza ze swoim nagraniem i napisem; rozpoznawanie mowy zgadza się z tekstem słowo w słowo. Trzy dźwięki snów wczytują się, zero błędów.
- Pliki: `gra/dzwiek.js`, `gra/glosy-slowa.js`, `gra/rozdzialy/kurhan.js`, `dzwiek/glos/starzec-reakcja-1…4.mp3`, `dzwiek/sen-kroki.mp3`. Kopia: `kopie_zapasowe\_backup_przed_starzec645\`.
- **Sal, sprawdź:** Kurhan, pochowaj kupców albo weź srebro i pogadaj ze Starcem; sen po pierwszej nocy, czy słychać kroki.
- Następne: czekam na `sen-szept`, głosy bohatera i Wędrowca z `GLOSY_DO_DOGRANIA.txt`.

### [Claude] START/KONIEC v646 — głos bohatera: 25 myśli, sny czytane na głos i menu — 23.12
- 25 zdań bohatera z nagrania Sala jest w grze, ze słowami podświetlanymi razem z głosem: myśli na początku fal (Polana 4, Bagno 5), wybory (miska, czółno, kupcy), pięć ech, kamień w grobowcu i cztery sny.
- Sny czyta teraz bohater. Zdanie pojawia się na ekranie wtedy, kiedy głos je zaczyna, a sen trwa tyle, ile czytanie. Dowolny klawisz budzi i ucisza głos oraz dźwięk snu. Szept w ostatnim śnie na Kurhanie wchodzi dopiero po jego słowach.
- Menu: po „Zacznij przygodę” bohater mówi „Ogień dogasa.”, kiedy sięga po miecz, i „Czas w drogę.”, kiedy już stoi i patrzy na polanę (pauza między zdaniami wydłużona z 0,6 do 2,2 s, żeby trafić w film).
- Test w przeglądarce: 21 myśli po kolei, każda rusza ze swoim nagraniem i pełnym napisem; sen na Polanie i ostatni sen na Kurhanie do końca, pominięcie snu klawiszem; scena z menu od kliknięcia do prologu. Zero błędów.
- W nagraniu brakowało trzech myśli z fal Kurhanu (`fala-kurhan-1…3`), dalej są samym napisem.
- Pliki: `gra/dzwiek.js`, `gra/glosy-slowa.js`, `gra/main.js`, `dzwiek/glos/` (26 nowych: `fala-*`, `wybor-*`, `echo-*`, `sen-*`, `kamien-krew`, `czas-w-droge`). Kopia: `kopie_zapasowe\_backup_przed_bohater646\`.
- **Sal, sprawdź:** Nowa Gra od kliknięcia w menu; pierwszy sen na Polanie; początek każdej fali na Polanie i Bagnie; czy głos nie jest za cichy przy walce.
- Następne: trzy myśli z Kurhanu, `sen-szept`, cztery kwestie Wędrowca z `GLOSY_DO_DOGRANIA.txt`.

### [Claude] START/KONIEC v647 — szept matki w ostatnim śnie na Kurhanie — 23.12
- „On jest taki mały.” mówi teraz prawdziwy głos matki (ElevenLabs, próbka 1.1, wybór Sala), wycięte z próbki i oczyszczone, z lekkim echem izby. Wcześniej był tylko szum z kodu udający szept.
- Szept wchodzi po słowach bohatera, razem ze zdaniem na ekranie, trochę ciszej niż jego głos. Oddech w tle zostaje.
- Test w przeglądarce: ostatni sen na Kurhanie do końca, najpierw głos bohatera, potem szept, sen kończy się po szepcie. Zero błędów.
- Pliki: `gra/dzwiek.js`, `gra/glosy-slowa.js`, `gra/main.js`, `dzwiek/glos/sen-szept.mp3`. Kopia: `kopie_zapasowe\_backup_przed_szept647\`.
- **Sal, sprawdź:** sen przed ostatnią nocą na Kurhanie, czy szept słychać i czy nie jest za głośny.
- Następne: trzy myśli bohatera z fal Kurhanu i cztery kwestie Wędrowca z `GLOSY_DO_DOGRANIA.txt`.

### [Claude] START/KONIEC v648 — trzy myśli bohatera na falach Kurhanu — 23.12
- „Cały cmentarz naraz. Nikt nie został w ziemi.”, „Wstają z kolan. Każdy z ostrzem.” i „Zostali tylko oni i kamień.” mają głos z nagrań Sala. Słowa podświetlają się razem z głosem. Tym samym bohater ma nagrane wszystkie swoje zdania z listy.
- Test w przeglądarce: wszystkie dwanaście myśli z początku fal (Polana, Bagno, Kurhan) rusza ze swoim nagraniem i pełnym napisem, zero błędów. Rozpoznawanie mowy zgadza się z tekstem słowo w słowo.
- Pliki: `gra/dzwiek.js`, `gra/glosy-slowa.js`, `dzwiek/glos/fala-kurhan-1…3.mp3`. Kopia: `kopie_zapasowe\_backup_przed_fale648\`.
- **Sal, sprawdź:** Kurhan, noc 3 i 4, początek fal, czy głos przebija się przez muzykę i walkę.
- Następne: cztery kwestie Wędrowca z `GLOSY_DO_DOGRANIA.txt`.

### [Claude] START/KONIEC v649 — Dziennik próby: gra sama zapisuje przebieg testu — 23.12

- Podczas grania zapisuje się przebieg: ile trwa każda faza i fala, ile zostało życia, kto zadał rany, parowania, uniki, użyte umiejętności, wypite mikstury, zakupy, wybory, upadki, płynność i błędy.
- **F2** w grze zaznacza miejsce, w którym coś jest nie tak (zapisuje mapę, punkt i wrogów obok). Pojawia się krótki napis „Miejsce 1 zapisane w raporcie”.
- Przycisk **„Raport z próby”** w pauzie zapisuje jeden plik do Pobranych. Nic nie jest wysyłane do internetu.
- Dziennik tylko czyta grę, niczego w niej nie zmienia. Przed wydaniem gry wyłączamy go jedną linijką (`PROBA = false` w `gra/proba.js`).
- Test: przejście wstępu, walki i upadku; wpisy są w pliku, zero błędów. Przy okazji: test zapisu gry po `v648` 47 z 47, automat przeszedł od Nowej Gry przez Polanę i Bagno na Kurhan bez błędów.

Pliki: `gra/proba.js` (nowy), `gra/main.js`, `index.html`. Kopia: `C:\sal\kopie_zapasowe\_backup_przed_proba649\`

**Sal, sprawdź:** wciśnij w grze F2, potem pauza i „Raport z próby”. W Pobranych powinien być plik `raport-z-proby-….json`.

Następne: plan Krypty do przeczytania, nowy głos Wędrowca.

### [Claude] START/KONIEC v650 — Nowy głos Wędrowca (Radzima), wszystkie kwestie naraz — 23.12

- Sal zrobił w ElevenLabs własny głos `Radzim_Noc_Najemnika` i nagrał całość. **63 z 63 kwestii** pocięte i podmienione za jednym razem, więc stary głos nigdzie nie wraca.
- Wędrowiec ma teraz głos także w 4 reakcjach przy ognisku, które dotąd były samym napisem. **Lista brakujących głosów jest pusta.**
- Głośność wyrównana do reszty gry, podświetlanie słów ustawione na nowo pod to nagranie. ElevenLabs dołożył dwa westchnienia „ech”, wycięte.
- Okrzyki z walki (cięcia, trafienia, przyklęknięcie) zostają stare, bo to odgłosy bez słów.
- Nowy głos mówi szybciej od starego, mniej więcej o jedną czwartą. Jeśli Sal uzna, że za szybko, da się go zwolnić bez zmiany barwy.
- Test: każda kwestia ma nagranie z właściwym tekstem i długością; rozmowa przy ognisku i scena przy Kamieniu przegrane w grze, zero błędów. **Nikt poza Salem tego nie słuchał, brzmienie ocenia on.**

Pliki: 64 nagrania w `dzwiek/glos/` (wedrowiec-*, wed-*, rozmowa-*), `gra/dzwiek.js`, `gra/glosy-slowa.js`, `narzedzia/glosy/podmien.py`. Kopia: `C:\sal\kopie_zapasowe\_backup_przed_radzim650\`

**Sal, sprawdź:** Kurhan, noc 1: rozmowa przy ognisku (barwa i tempo). Noc 4: scena przy Kamieniu i walka z nim. „Już jesteś mój, chłopcze” wyszło szeptem, zobacz, czy w walce to słychać.

Następne: czekam na odpowiedzi do planu Krypty (`C:\sal\plany\PLAN_KRYPTY.md`) i do rozdziału 5 (`C:\sal\fabuła\SCENARIUSZ\R5_KOLEJNOSC_DROG.md`).

### [Claude] START/KONIEC v651 — poprawki z nagrania v25 i czterech zrzutów Sala — 23.12
- Przewrót w bok i w dół: drugi film był bliżej kamery i postać kończyła o ćwierć większa. Wielkość każdej klatki wyrównana do głowy w biegu.
- Przewrót w górę: rozmazane klatki z filmu wyrzucone. Tymczasowo są ostre, rysowane klatki z arkusza Sala z 22.12, 16 klatek zamiast 14. Docelowo wszystkie kierunki w stylu filmu (brakujące pozy dorysuje Gemini).
- Droga na Polanie: błoto zszyte z malowanego błota na podwórku, trawa wchodzi na brzeg źdźbłami, kałuże mniej fioletowe. Kurhan i Bagno bez zmian.
- Okno „Osełka i kowadło”: duże okno jak u Kowala, z podwórkiem, ogniskiem i kowadłem po lewej. Większe ikony, na czerwono to, czego brakuje.
- HUD: Skaza, doświadczenie, mikstury, sakiewka, ikony i „Przed nocą” na jednej kutej tabliczce pod belką życia. Zamiast 0/2 dwa znaki, które się zapalają.
- Drzwi chaty: otwarte skrzydło ma kolizję, do izby wchodzi się tylko otworem.
- Kłody przy ognisku: kolizja sięga do końców pnia. Krąg ognia jest spłaszczony jak na rysunku, więc przejście między ogniem a kłodą jest szersze niż było.
- Test: w przeglądarce przewrót w bok, w dół i w górę klatka po klatce, wejście i wyjście z chaty, mapa kolizji ogniska, okno osełki na Polanie i Kurhanie, okno Kowala, HUD w 1366 i 1920. 0 błędów.
- Pliki: index.html, gra/boh-flow.js, drogi.js, rysowanie.js, main.js, hud.js, swiat.js, rozdzialy/polana.js, rozdzialy/polana-wzorce.js, grafika/bohater-flow-gora.webp, grafika/polana/bloto-droga.webp, grafika/ui/oselka-okno.webp (nowe). Kopia: C:\sal\kopie_zapasowe\_backup_przed_poprawki651
- **Sal, sprawdź:** przewrót w bok i w dół (czy postać trzyma wielkość), droga koło studni, okno osełki, tabliczka pod życiem, drzwi chaty, kłody z każdej strony i siadanie na nich.
- Następne: v652 przewrót w górę w tym samym stylu co reszta (wzór i tekst do Gemini).
