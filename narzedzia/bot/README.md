# Bot porównawczy (E0.1)

Gra ten sam fragment nocy na Polanie: ten sam zegar, to samo ziarno losowania i te same wejścia. Co 0,5 s zapisuje stan gry:
czas, faza, bohater, życie, monety, Skaza, zabici, wrogowie.

- Dwa przebiegi tej samej wersji dają **identyczny** zapis. Sprawdzone 12 XII: 3 przebiegi po 40 s gry.
- Z `?pomiar` zapis jest ten sam co bez niego, więc tryb pomiarowy nie zmienia rozgrywki.
- Bot wychwytuje nawet drobną zmianę. Przy teście z +1 monetą za ghula różnica wyszła dokładnie przy pierwszym zabitym ghulu.

Od E0.2 każda przebudowa: zapis „przed” (stara wersja) i „po” (nowa) muszą być identyczne.

```
node bot-porownawczy.cjs graj http://localhost:8767/index.html przed.json 40
node bot-porownawczy.cjs graj http://localhost:8768/index.html po.json 40
node bot-porownawczy.cjs porownaj przed.json po.json
```

Wymaga Node i Playwright z Chromium. Zmienne środowiskowe:
- `PIXI=ścieżka` — lokalna kopia pixi-legacy.min.js, gdy nie ma dostępu do CDN,
- `POMIAR=1` — bot gra z `?pomiar`, a raport pomiaru trafia do pliku wynikowego.

Żeby przebiegi były powtarzalne, bot:
- steruje zegarem przeglądarki (klatki co 16 ms, kroki są wielokrotnością 16 ms),
- rozdziela losowanie na logikę gry i rysowanie, a strumień rysowania dostaje nowe ziarno co klatkę,
- trzyma drgania kamery na zero (są tylko wizualne, ale losowo przesuwały celowanie myszą),
- czeka, aż doczytają się wszystkie obrazki.

## Test zapisu (E0.2)

`test-zapisu.cjs` sprawdza moduł `gra/zapis.js` i jego podpięcie w grze: zapis i wczytanie, podwójną kopię, uszkodzony zapis (wczytuje kopię), zapis z nowszej wersji gry, zapasowy localStorage bez IndexedDB, przeniesienie starego „Kontynuuj” do slotu 1, slot niesiony przy przejściu mapy i zapis o świcie po bossie. Od E0.2b też: wybór slotu w menu, autozapis przy wejściu w rozdział i przy ognisku rano, ręczny zapis w pauzie i jego blokadę w nocy i w walce.

```
ADR=http://localhost:8767 node test-zapisu.cjs
```
