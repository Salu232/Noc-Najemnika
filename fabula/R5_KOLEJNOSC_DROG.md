# NOC NAJEMNIKA — R5: kolejność dróg i karczmarka

Dokładka do `R5_SZKIC.md`, `R5A_WYSPA.md` i `R5B_ZRODLA.md`. Tamte pliki zostają bez zmian. Bez kodu.

**Przyjęte przez Sala 23.12:** kierunek A (Kopiec puszcza) i karczmarka (C) między drogami. Kierunek B (cena latarni) odłożony.

**Oznaczenia:** **[SAL]** to tekst Sala, słowo w słowo. **[DO AKCEPTACJI]** to moja propozycja, nie wchodzi nigdzie bez zgody.

---

## 1. Zasada

Zrost padł, więc rusza się to, co leży pod nim. Droga, którą gracz wybierze **drugą**, zastaje świat w gorszym stanie.

- **Zmienia się:** wygląd miejsc, siła fal, kilka zdań.
- **Nie zmienia się:** bossowie, poszlaki, listy, wybory i wyjście do R6. Nic z fabuły nie przepada.
- **Dobrawa zawsze żyje.** Na niej stoi opcja „Przekazać”.
- **Słowo „pieczęć” nie pada przed Kuźnią** (R5B). Tutaj mówimy tylko, że ziemia się rusza.

## 2. Rozstaj: gracz musi wiedzieć, że czas ucieka

Bez tego druga droga byłaby karą za coś, czego nikt nie zapowiedział.

- **Obraz:** ziemia lekko drży, z szybu Kopca idzie szary dym, ptaki odlatują.
- **B (myśl) [DO AKCEPTACJI]:** Zrost leży. Ziemia nie. Dokąd nie pójdę teraz, tam przyjdę za późno.
- **Przy wyborze drogi [DO AKCEPTACJI]:** Druga droga poczeka. Ale nie będzie taka sama.

## 3. Co się zmienia

### Najpierw Wyspa, potem Źródła

| Miejsce z R5B | Zmiana |
|---|---|
| Słup na trakcie | martwi leżą i wstają na trakcie **[SAL]** |
| Posterunek Trzymających | spalony **[SAL]**. Poszlaka zostaje: ogień obszedł tylko pierwsze łóżko, to bez imienia **[DO AKCEPTACJI]** |
| Skład ksiąg | bez zmian, tablice są w kamiennej części |
| Kuźnia i Źródła | bez zmian |
| Fale 1–3 | mocniejsze, fala 1 zaczyna się już na trakcie |

**Wiedźma, na początku spowiedzi [SAL]:** Poszedłeś po matkę. Ładnie. Tylko ziemia nie czekała.

### Najpierw Źródła, potem Wyspa

| Miejsce z R5A | Zmiana |
|---|---|
| Przeprawa | sztorm odcina wyspę **[SAL]**, więcej potworów z wody |
| Przystań | część pomostu zerwana, Starzec czeka na brzegu |
| Latarnia | świeci słabiej, ale świeci |
| Dom, cmentarzyk, studnia | bez zmian |
| Fale 1–3 | mocniejsze, fala 1 wychodzi z dwóch stron |

**Dobrawa, na początku rozmowy [DO AKCEPTACJI]:** Poszedłeś po prawdę. Rozumiem. Tylko morze nie czekało.

*(Celowo to samo zdanie co u Wiedźmy, odwrócone. Kto zagra drugi raz inną drogą, usłyszy to od razu.)*

## 4. Karczmarka: scena między drogami

**Kiedy:** zawsze po pierwszej drodze, w dzień, w wejściu na drugą.

**Obraz:** karczma we wsi pod lasem, ta z prologu. Na progu leży szare płótno **[SAL]**. Drzwi zabite od środka.

**Najpierw była Wyspa.** Gracz wie już od Starca, że brała od dwojga, więc mówi całość:
- **Karczmarka [SAL]:** Karmiłam cię za jej srebro. Sprzedałam cię za jego. Ze strachu, nie z chciwości.

**Najpierw były Źródła.** Gracz nie wie jeszcze o srebrze matki. Całe zdanie zepsułoby scenę ze Starcem na przystani, więc mówi tylko połowę:
- **Karczmarka [DO AKCEPTACJI]:** Sprzedałam cię za jego srebro. Ze strachu, nie z chciwości. A za czyje cię karmiłam, spytaj tego z latarnią.

**Wybór: Osłoń / Zostaw [SAL]**
- **Osłoń:** jedna krótka fala szarych opasek pod progiem. Flaga `KARCZMARKA_OSLONIETA`.
- **Zostaw:** odchodzisz, za plecami trzaska rygiel. Flaga `KARCZMARKA_ZOSTAWIONA`. Gra nie pokazuje, co było dalej.

**Skutek:** jedno zdanie w R6, bez nagród i kar w statystykach. *(Tekst dopiero, gdy powstanie R6.)*

## 5. Co trzeba zrobić

- **Grafika:** karczma z zewnątrz, spalony posterunek, zerwany pomost. Reszta to te same miejsca w innym świetle.
- **Głosy:** karczmarka (nowy głos, 2 kwestie), Wiedźma 1, Dobrawa 1, bohater 1.
- **Kod:** jedna flaga `R5_PIERWSZA` (wyspa albo zrodla) i warianty miejsc. Bez nowego bossa i nowych wrogów.

## 6. Pytania do Sala

1. Myśl na rozstaju i zdanie Dobrawy: zostają czy piszesz własne?
2. Skrócona kwestia karczmarki dla drogi „najpierw Źródła”: pasuje?
3. „Zostaw”: gra milczy o tym, co się z nią stało (tak proponuję), czy mówimy wprost?
