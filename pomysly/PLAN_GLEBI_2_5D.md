# PLAN DOPRACOWANIA GŁĘBI 2.5D — ROZDZIAŁY 1–3 (POLANA, BAGNO, KURHAN)

Cel: Wzmocnić poczucie przestrzeni, masy obiektów i czytelność w walce na silniku PixiJS w przeglądarce, bez obciążania FPS-ów ciężkimi filtrami na żywo.

---

## 1. ZADANIA DLA CLAUDE'A (KOD / PIXIJS / SILNIK)

### A. Cienie kontaktowe i osadzenie obiektów (Priorytet #1)
- [ ] **Owalne cienie pod aktorami i łupem:** Dodać lekki, półprzezroczysty czarny owal rysowany bezpośrednio pod stopami bohatera, wszystkich potworów, zwierząt (lis, szczury) oraz leżącego łupu (działa na wszystkich 3 mapach, szczególnie w nocy i podczas „Żywego Zmierzchu”).
- [ ] **Cienie pod konstrukcjami na wodzie (Bagno i Kurhan):** Pod każdą drewnianą kładką, mostkiem oraz palami chaty wiedźmy renderować ciemny pas cienia na warstwie wody/błota tuż pod obiektem, aby odciąć drewno od tafli.
- [ ] **Cienie u podstawy rekwizytów:** Dodać krótki cień kontaktowy pod skrzyniami, kapliczką, nagrobkami, kamieniami i beczkami.

### B. Sortowanie 2.5D, paski i zasłanianie gracza (Priorytet #2)
- [ ] **Weryfikacja punktów podstawy (foot Y):** Sprawdzić linię sortowania Z/Y dla dużych brył ciętych na pionowe paski (chata na Polanie, chata wiedźmy, mury i 12 domów w rombie Kurhanu, kopiec), aby górne partie zawsze czysto przykrywały postać przechodzącą „za” obiektem.
- [ ] **Przejrzystość przy zasłonięciu bohatera:** Gdy najemnik wejdzie za gęstą koronę drzewa, mur ruin lub ścianę chaty i zostanie zasłonięty, obniżyć lekko krycie zasłaniającego elementu (do ~65–70%) albo wyświetlić delikatny obrys/poświatę sylwetki gracza.
- [ ] **Wnętrze chaty na Polanie:** Przy wejściu do izby (znikanie dachu) delikatnie przyciemnić/stonować podłoże izby względem trawy na zewnątrz, żeby wyraźnie zaznaczyć głębię pomieszczenia.

### C. Rozwarstwienie planów i woda (Priorytet #3)
- [ ] **Kontrast planów (Tło vs Strefa Walki):** Lekko zgasić kontrast i nasycenie dalszych elementów tła (drzewa na skraju Polany, odległe wyspy Bagna, dalekie ruiny i wzgórza Kurhanu), aby sylwetki wrogów i smugi ciosów mocniej odcinały się na pierwszym planie.
- [ ] **Styk z płytką wodą (Bagno i strumyk w Kurhanie):** Dodać delikatny krąg zmarszczek na wodzie wokół nóg postaci/potworów wchodzących do płytkiej wody oraz płynne wynurzanie topielców/utopców z ciemniejszej warstwy głębi.
- [ ] **Optymalizacja pasków i filtrów na Kurhanie:** Drobne rekwizyty (kamyki, małe kępki trawy, szczątki) trzymać jako pojedyncze sprite'y sortowane po podstawie zamiast ciąć na wiele pasków; unikać nakładania ciężkich filtrów PixiJS na całe kontenery naraz.

---

## 2. ZADANIA DLA ATIEGO (GRAFIKA / WARSTWY / NAKŁADKI)

- [ ] **Uniwersalny sprite cienia kontaktowego:** Przygotować 2–3 warianty miękkiego, ciemnego owalu/pasa cienia na przezroczystym tle (mały pod stopy/łup, szeroki pod kładki/mostki, nieregularny pod głazy/ruiny).
- [ ] **Krawędzie brzegów i schodów 2.5D:** Przygotować ciemniejsze nakładki styków brzegu wysp z wodą na Bagnie oraz wyraźniejsze cienie pod stopniami schodów i progami w ruinach miasta Kurhanu.
- [ ] **Paralaksa pierwszego planu:** Upewnić się, że elementy dolnej paralaksy (gałęzie, trawy, kamienie na krawędzi ekranu) mają lekko ciemniejszy, stonowany walor, żeby nie konkurowały o uwagę z walką na środku ekranu.

---

## 3. DO ODHACZENIA PRZEZ PATRYKA (TESTY I AKCEPTACJA)

- [ ] Test przejścia za chatą na Polanie, chatą na Bagnie oraz między murami miasta w Kurhanie (czy nic nie „skacze” między warstwami i czy zawsze widać gracza).
- [ ] Test czytelności podczas największej fali na Bagnie i 4. nocy w Kurhanie (czy w tłumie z deszczem/mgłą łatwo utrzymać wzrok na bohaterze).
- [ ] Kontrola FPS na pełnej mapie Kurhanu po dodaniu cieni kontaktowych.