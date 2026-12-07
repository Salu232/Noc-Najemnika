# Kurhan: grafiki dla Ati (2 XII 2026)

Lista od Claude'a na prośbę Patryka (5:16): „przygotuj Atiemu, co ma wygenerować, a ma tego sporo”.
Kolejność = ważność. Zrób najpierw grupę A: bez niej mapa wygląda jak polana z dopisanymi kamieniami.

## Zasady dla wszystkich obrazów
- **Wzór stylu:** dołącz do każdego polecenia `grafika/kurhan/kurhan.webp` (kopiec Ati). Ten sam tusz, te same chłodne szaro-niebieskie kamienie, zgaszone kolory, noc.
- **Widok:** z góry pod kątem, jak w grze (lekko z góry, „Tibia”), nie z boku i nie dokładnie z góry.
- **Rzeczy stojące** (drzewa, mury, nagrobki): przezroczyste tło (PNG z alfą). Jeśli generator nie umie alfy, to czyste białe tło, wytnę sam. Podstawa (miejsce, gdzie rzecz dotyka ziemi) na dole obrazu, bez cienia na ziemi, bez podłoża.
- **Kafle ziemi:** kwadrat, powtarzalne bez szwów, równe światło.
- Bez tekstu, bez ramek, bez postaci (chyba że napisano inaczej).
- Rozmiar: najlepiej 1024 px lub więcej po dłuższym boku; zmniejszę sam.
- Pliki wrzucaj jak dotąd do `C:\sal\grafika_test\` z nazwą z tabeli. Wstawiam je od razu po wrzuceniu.
- Masz już w planie po 08:00: `Upadły Szermierz`, `grobowiec` (1200×900), `ruiny-1..4`, `karawana` z herbem. Pasują do grupy B: ruiny-1..4 mogą być kawałkami murów z B2/B3, nie trzeba robić dwa razy.

## Głębia 2,5D (Patryk, 2 XII 5:20: „najważniejszy aspekt, na tym punkcie jestem najbardziej uczulony”)
Każda grafika musi trzymać tę samą głębię co chata, kopiec i kamień. Bez tego mapa robi się płaska i nic do siebie nie pasuje.
1. **Jeden kąt kamery dla wszystkiego:** lekko z góry, około 45°. Widać przednią ścianę i trochę wierzchu (górę muru, czubek nagrobka), nigdy sam bok ani sam dach z lotu ptaka.
2. **Bryła, nie płaska naklejka:** mury mają grubość (widać ich wierzch), nagrobki mają bok, wóz ma oś i koła z dwóch stron, drzewa mają korzenie wchodzące w ziemię.
3. **Jedno światło:** z lewej góry (jak na kopcu), ciemniejsza prawa i dolna strona każdej bryły. Cienia na ziemi nie rysuj, gra kładzie go sama.
4. **Podstawa na dole obrazu, płasko:** tam gdzie rzecz dotyka ziemi. Po tej linii gra liczy, co jest przed bohaterem, a co za nim.
5. **Rzeczy, do których się wchodzi, w dwóch warstwach:** zawalony dom, grobowiec, ruina wieży: osobno tył (tylne ściany i wnętrze) i osobno przód (przednia ściana / próg), te same wymiary i położenie co do piksela, jak `kamien-zgaszony` i `kamien-swiecacy`. Wtedy bohater może stanąć w środku i przednia ściana go zasłoni.
6. **Skala jak w grze:** bohater ma ok. 110 px wysokości przy szerokości kopca 1400; drzwi i okna muszą pasować do człowieka tej wielkości, nagrobek sięga mu do pasa, mur ruin od kolan do 2× jego wzrostu.

Po stronie gry (Claude): wszystko sortowane po podstawie, wysokie rzeczy przygasają, gdy bohater jest za nimi (jak drzewa), dwuwarstwowe budowle przód/tył, cienie pod bryłami. Zastępcze kształty rysowane teraz kodem (nagrobki, gruz, kopalnia) znikną, gdy przyjdą grafiki.

Wspólna końcówka polecenia (dopisz do każdego w grupach A–D):
> In exactly the hand-drawn ink style of the attached image: dark fantasy, muted cold colours, bold ink outlines, night. Seen from slightly above at an angle, like in a top-down 2D game. Transparent background (or pure white if transparency is not possible), no ground, no shadow, no text, no frame, no people.

## A. Najważniejsze (mapa)

| # | Plik | Co | Polecenie (EN) |
| --- | --- | --- | --- |
| A1 | `drzewa-kurhan.png` | Arkusz 6 drzew w nowym stylu Kurhanu (zamiast lasu z polany): martwe, poskręcane, bez liści, 2 z wiszącym mchem, 1 złamane, 1 pochylone; każde osobno z odstępem | A sprite sheet of 6 separate dead trees for a haunted barrow land: twisted bare trunks, gnarled branches, no leaves; two with hanging grey moss, one snapped in half, one leaning; each tree standing separately with clear empty space between them, roots visible at the base. |
| A2 | `ziemia-2.webp` | Drugi kafel ziemi: mniej płyt, więcej zeschłej trawy i ziemi (obecny powtarza się za równo) | A seamless tileable square ground texture seen from above: dry dead grass, dark earth, a few scattered small flat stones, patches of grey moss; no large paving slabs, no repeating pattern. Evenly lit, no shadows, no objects. |
| A3 | `krzaki-kurhan.png` | Arkusz 8 niskich rzeczy na ziemię: kępy suchej trawy, ciernie, kamienie z mchem, kości | A sprite sheet of 8 separate small ground props: clumps of dry grass, thorny bushes, mossy rocks, a scattered animal skull and bones; each separate with space between them. |

## B. Obozy (każda noc w innym)

| # | Plik | Co | Polecenie (EN) |
| --- | --- | --- | --- |
| B1 | `karawana.png` | Obóz 1: rozbity wóz kupiecki przewrócony na bok, złamane koło, porozrzucane skrzynie i worki, podarta plandeka | A wrecked merchant caravan wagon tipped on its side: broken wheel, torn canvas cover, spilled crates, sacks and barrels around it, a snapped wooden yoke; signs of a violent attack, a few arrows stuck in the wood. |
| B2 | `ruiny-mury.png` | Obóz 2, ruiny miasta: arkusz 6 kawałków murów do składania (prosty mur, narożnik, mur z oknem, zawalony fragment, łuk bramy, kolumna) | A sprite sheet of 6 separate pieces of ancient ruined town walls made of grey stone blocks: a straight wall segment, a corner, a wall with an empty window, a collapsed rubble section, a broken stone archway, a lone cracked column; overgrown with moss and ivy, each separate with space between them. |
| B3 | `ruiny-dom.png` | Obóz 2: zawalony dom bez dachu, widać wnętrze z gruzem | A ruined stone house with the roof fallen in, seen from above at an angle so the rubble-filled interior is visible: broken walls of different heights, a collapsed doorway, a fallen roof beam, weeds growing inside. |
| B4 | `bruk-ruin.webp` | Kafel starego bruku miasta (place w ruinach) | A seamless tileable square texture of old broken cobblestone town pavement seen from above: cracked uneven stones, missing stones with dirt and weeds in the gaps. Evenly lit, no shadows. |
| B5 | `grobowiec.png` | Obóz 3: kamienny grobowiec (mauzoleum) z uchylonymi drzwiami, posągi po bokach | A small ancient stone mausoleum with a heavy door left ajar and darkness inside, two weathered guardian statues beside the entrance, cracked steps, moss on the roof. |

## C. Zakątki (teraz rysowane kodem)

| # | Plik | Co | Polecenie (EN) |
| --- | --- | --- | --- |
| C1 | `nagrobki.png` | Arkusz 8 nagrobków: zaokrąglone, krzyże kamienne i drewniane, przechylone, jeden pęknięty, jeden z rozkopaną ziemią | A sprite sheet of 8 separate old gravestones: rounded headstones, stone and wooden crosses, some tilted, one cracked in half, one with freshly disturbed earth in front of it as if dug from below; each separate with space between them. |
| C2 | `wieza-ruina.png` | Ruina okrągłej strażnicy: zostały dolne mury, jeden wyższy fragment, gruz dookoła | The ruin of a round stone watchtower: only the lower walls remain in a broken ring, one taller jagged section still standing, rubble and fallen stones scattered around it. |
| C3 | `kopalnia.png` | Wejście do kopalni w zboczu, zabite deskami, drewniana rama, stary wózek | A collapsed mine entrance in a rocky hillside: a wooden timber frame, the dark opening boarded up with planks nailed crosswise from the inside, an old rusty mine cart and a lantern on the ground beside it. |
| C4 | `lodz.png` | Zbutwiała łódź na suchym dnie | An old rotten wooden rowing boat lying on dry cracked ground, planks broken, a single oar beside it. |
| C5 | `wisielec.png` | Wisielcze drzewo: wielki martwy dąb z jedną poziomą gałęzią i przeciętym sznurem | A huge dead oak tree with one long horizontal branch; a frayed rope hangs from the branch, cut short, swaying; crows perched on the top branches. |
| C6 | `dno-jeziora.webp` | Kafel: popękana zeschła ziemia dna jeziora | A seamless tileable square texture seen from above: dried cracked lake-bed mud, deep dark cracks, a few pale dead fish bones and shells. Evenly lit, no shadows. |

## D. Rzeczy do rozrzucenia (eksploracja)

| # | Plik | Co | Polecenie (EN) |
| --- | --- | --- | --- |
| D1 | `kamienie-stojace.png` | Arkusz 5 stojących kamieni (menhiry) z rytami, pasujących do kopca | A sprite sheet of 5 separate tall standing stones (menhirs) with faint carved runes, weathered and mossy, different heights, one fallen on its side; each separate with space between them. |
| D2 | `kartka-kurhan.png` | Strona dziennika na ziemi (inne kartki niż rycerza: poprzedni najemnik) | A single torn page from an old journal lying on the ground, stained with dirt and a dark smear, handwriting lines too small to read, a corner burnt. |
| D3 | `oboz-rzeczy.png` | Arkusz rzeczy z obozowisk: rozbity namiot, kociołek, posłanie, porzucony miecz | A sprite sheet of separate abandoned camp props: a collapsed small tent, an iron cooking pot on stones, a bedroll, a dropped sword stuck in the ground, an empty lantern; each separate with space between them. |

## E. Potwory Kurhanu (później, filmy przez Przemka)
Umarlak, upiór, ożywiony posąg, Upadły Szermierz: opisy w `docs/kurhan.md`, sekcja „Potwory Kurhanu”. Najpierw portret/klatka bazowa każdego (jak `wedrowiec_flow_baza_1280x720.png`), potem filmy.

## Wędrowiec (czeka na Przemka)
Brakuje filmów: ciecie-2, trafienie, smierc, siedzi-przy-ognisku. Baza: `materialy/kurhan/wedrowiec_flow_baza_1280x720.png`.
