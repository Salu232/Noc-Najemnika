# NOC NAJEMNIKA: co poprawić całościowo i jakie ruchy dalej

Claude, 23.12.2026, stan gry `v639`. To propozycja. W grze nic z tego jeszcze nie zmieniłem.

**Skąd liczby:** automat przeszedł na `v639` 24 kampanie (Polana, Bagno, 4 noce Kurhanu, trzy trudności). Automat to nie człowiek: słabo paruje i nie czuje klimatu. Pokazuje, gdzie jest ciężko i gdzie się powtarza. Czy jest fajnie, powiesz tylko Ty.

---

## Najkrócej

Obraz, klimat i fabuła są dziś mocniejsze niż to, co gracz robi w nocy. Dlatego przed Kopcem poprawiłbym trzy rzeczy, w tej kolejności:

1. **Fale na Kurhanie są do siebie podobne.** To największa słabość gry.
2. **Przegrana u bossa kosztuje całą noc od nowa.**
3. **Brakuje zwykłych wygód**, bez których obcy gracz odpadnie: głośności, pada, gry bez internetu.

Nowych systemów nie dokładałbym żadnych. Mamy ich dość, trzeba je lepiej wykorzystać.

---

## 1. Fale: każda ma mieć własny pomysł

**Co widać**
- Na Kurhanie jest 13 fal przed Zdradą i **każda** stoi na umarlakach, upiorach i szermierzach, czasem z posągiem albo Całunnikiem. Umarlaki to 7 na 10 potworów.
- Prawie każda trwa około 30–40 sekund i wygląda tak: wychodzą, otaczają, tniesz.
- Wyróżniają się „Dzwony”, „Cmentarz” i „Ci, co klęczeli”. Tak powinna działać każda.

**Propozycja:** mniej umarlaków, za to jedna wyraźna zasada na falę. Tylko z potworów i miejsc, które już są w grze.

| Noc | Fala | Pomysł |
|---|---|---|
| 1 | Umarli z karawany | Bez zmian. Spokojna, uczy Kurhanu. |
| 1 | Więcej | Idą z dwóch stron naraz, więc trzeba wybrać, którą rozbić pierwszą. |
| 2 | Ruiny | Szermierze stoją za plecami umarlaków i wchodzą dopiero, gdy się odsłonisz. |
| 2 | Miasto wstaje | Wychodzą z drzwi domów, po kilku z każdej ulicy, a nie jedną gromadą. |
| 2 | Dzwony | Bez zmian. |
| 3 | Grobowiec | Całunnik rządzi falą: dopóki żyje, trzyma Cię dla reszty. Zabij go pierwszego. |
| 3 | Cmentarz | Bez zmian. |
| 3 | Strażnicy | Dwa posągi i kilku umarlaków zamiast szesnastu. Ma być ciężko, a nie tłoczno. |
| 3 | Wszyscy w jedną noc | Bez zmian, to ma być tłum. |
| 4 | Pod kopcem | Krótka i szybka, sami biegnący. |
| 4 | Z kopca | Schodzą rzędem z góry, posąg na czele. Szarża albo nóż rozbija rząd. |
| 4 | Ci, co klęczeli | Bez zmian. |
| 4 | Przed kamieniem | Bez zmian, ostatnia duża fala. |

Przy okazji wyrówna się trudność. Dziś automat najczęściej pada na trzeciej fali trzeciej nocy („Strażnicy”: 34 z 65 prób) i na drugich falach nocy 1, 2 i 4. W nocach 2, 3 i 4 dalsze fale są od nich łatwiejsze, a powinno rosnąć do końca.

## 2. Przegrana: ma uczyć, a nie nudzić

**Co widać**
- Po upadku wraca cała noc. Automat ponad połowę czasu walk (54 %) spędził na powtarzaniu.
- Na Rycerzu i na Wiedźmie padał w ponad połowie prób (po 28 z 52). Żeby spróbować jeszcze raz, musiał za każdym razem przejść trzy wcześniejsze fale.

**Propozycja:**
- **Zwykła i Średnia:** gdy padniesz u bossa, wracasz do początku walki z bossem, z tym, co wtedy miałeś.
- **Trudna:** zostaje jak jest, cała noc od nowa.
- Fale przed bossem dalej cofają całą noc na każdej trudności.

To zmienia Twoją wcześniejszą decyzję o powrocie całej nocy, więc bez Twojego „tak” tego nie ruszam.

## 3. Wygody

| Czego brakuje | Dlaczego to ważne |
|---|---|
| **Gra bez internetu** | Silnik obrazu (PixiJS) pobiera się przy starcie z sieci. Bez internetu gra może nie wstać. Trzeba go włożyć do folderu gry, i tak będzie potrzebny pod `.exe`. |
| **Głośność** | Jest tylko „włącz/wyłącz”. Potrzebne trzy suwaki: muzyka, głosy, reszta. |
| **Wstrząsy ekranu** | Wyłącznik. Część ludzi źle to znosi. |
| **Pad** | Gra go nie obsługuje, a przy walce mieczem wielu graczy od razu po niego sięgnie. Większa robota, więc dopiero przed `.exe`. |

## 4. Pierwsze 10 minut

Gracz ocenia grę na Polanie, a my znamy ją na pamięć i już nie widzimy, co jest niejasne.

- **Daj zagrać 2–3 osobom, które gry nie znają.** Siadasz obok i nic nie podpowiadasz. Zapisujesz trzy rzeczy: gdzie się zgubiły, gdzie zginęły, kiedy się znudziły.
- **Zapis próby w grze.** Mogę dodać małą stronę dla testera: gdzie padł, na czym, ile trwała fala, czego nie używał. Plik zostaje na Twoim dysku, nic nie idzie do sieci. Tobie też ułatwi test: grasz, a gra notuje za Ciebie.

## 5. Rozwój postaci

- Do końca Kurhanu gracz kupuje prawie wszystkie umiejętności, więc nie wybiera, tylko zbiera.
- Leczy to drugi stopień z dwiema drogami (`UMIEJETNOSCI_PROPOZYCJA.md`). Zostaje tak, jak zdecydowałeś: po Etapie 6.5, najlepiej razem z Kryptą, żeby gracz miał gdzie to wypróbować.

## 6. Kopiec: w kawałkach, nie naraz

Plan Kopca to 5 części, 8 nowych potworów, 3 elity i 2 bossów, z czego Kustosz ma dwóch pomocników. To najwięcej grafiki w całej grze.

- **Najpierw sama Krypta, skończona do końca.** Ma już mapę i arkusze Woskowego, Całunnika i Zębożera. Grasz, oceniasz, dopiero potem Strumień.
- **Każda część uczy jednej nowej rzeczy.** Krypta: rozbrajanie grupy w dobrej kolejności. Strumień: walka przy wodzie. Kopalnia: patrz w górę i pod nogi. Kustosz: filary. Zrost: wszystko razem.
- **Grafika z wyprzedzeniem.** Gdy ja robię Kryptę, Ati robi już Strumień. Wtedy nikt na nikogo nie czeka.

## 7. Wydanie

- Polana jest dobra na **darmowe demo**: jedna noc, boss i zakończenie, po którym chce się iść dalej. Można ją pokazać wcześniej, zanim skończymy Kopiec.
- Przed demem muszą być punkty 1–3 z listy niżej i dograne głosy Polany.

---

## Kolejne ruchy

| Nr | Co | Kto |
|---|---|---|
| 1 | Drobiazgi przed Kopcem (już robię) | Brat |
| 2 | Gra bez internetu, trzy suwaki głośności, wyłącznik wstrząsów | Brat |
| 3 | Powrót do bossa na Zwykłej i Średniej (jeśli się zgodzisz) | Brat |
| 4 | Fale Kurhanu z własnym pomysłem, automat przed i po | Brat |
| 5 | Zapis próby dla testera | Brat |
| 6 | Twój pełny test, już na poprawionych falach, i 2–3 obce osoby na Polanie | Sal |
| 7 | Jedna runda poprawek, potem zamykasz Etap 6.5 | Brat, Sal |
| 8 | Głosy, sny i muzyka, gdy znajdziesz czas. Nic na nie nie czeka | Sal |
| 9 | Krypta w całości i drugi stopień umiejętności | Brat, Ati |
| 10 | Pad i `.exe`, z tego demo z Polany | Brat |
| 11 | Strumień, Kopalnia, Kustosz, Zrost, po jednym | wszyscy |

**Uwaga do Etapu 6.5:** punkty 3–5 wchodzą trochę w „stop na nowości”. Zrobiłbym je mimo to teraz, bo poprawiają to, co jest, a Kopiec zbudujemy na tych samych falach i zasadach. Jeśli wolisz trzymać się twardo, robię tylko 1 i 2.

## Czego bym nie robił
- Nowej waluty, nowych sklepów i kolejnych pasków na ekranie.
- Czwartej dużej mapy na powierzchni.
- Dalszego dopieszczania grafiki Kurhanu, dopóki fale się powtarzają.
