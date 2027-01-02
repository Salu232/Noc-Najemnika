# Wycina postacie z filmów Przemka (Gemini, białe tło) i składa klatki animacji w obrazy dla gry.
# Uruchomienie z korzenia repo: python3 narzedzia/wytnij-z-filmow.py
# Potrzebne: ffmpeg oraz Python z pakietami pillow, numpy i scipy (pip install pillow numpy scipy).
# Wynik: dla bohatera grafika/bohater.webp i gra/klatki-bohatera.js, dla potworów grafika/ghul.webp,
# grafika/kolos.webp i wspólny gra/klatki-wrogow.js (gdzie leży każda klatka, gdzie postać ma stopy
# i które klatki tworzą którą animację).
import json, os, subprocess, tempfile
import numpy as np
from PIL import Image
from scipy import ndimage

ZRODLA = 'grafika/zrodla'
# Filmy mają 24 klatki na sekundę i 4 sekundy (96 klatek). Animacja to (film, numery klatek liczone od 1).
# We wszystkich filmach postać stoi bokiem do nas i patrzy w prawo.
POSTACIE = {
    'bohater': {
        'obraz': 'grafika/bohater.webp',
        'stopy': (295, 345),      # punkt między stopami w spoczynku, w pikselach filmu zmniejszonego o połowę (640 × 360)
        'wys_film': 340,          # tyle pikseli ma stojący bohater w filmie zmniejszonym o połowę
        'wys_swiat': 100,         # tyle jednostek świata ma w grze (od czubka głowy do stóp)
        'skala_obrazu': 0.5,      # klatki do gry są jeszcze o połowę mniejsze: postać ma około 170 px wysokości
        'animacje': {
            'spoczynek': ('film-oddech', list(range(35, 74, 3))),          # jeden pełny oddech: klatka 75 wygląda jak 35
            'bieg':      ('film-bieg',   list(range(47, 72))),             # dwa kroki biegu: klatka 72 wygląda jak 47
            # bieg z mieczem w dłoni (Patryk z Flow, 24 XI 15:09, z klatki 88 filmu cięcia): pełny cykl 24 klatki, klatka 33 wygląda jak 9
            'bieg_miecz': ('film-bieg-miecz', list(range(9, 33))),
            # 30 XI (Patryk z Flow, 17:26): trucht w górę i w dół zamiast chodu (z kadrów chodu, ta sama skala i miejsce w kadrze).
            # Od nas: cykl 21 klatek, klatka 65 wygląda jak 44; nogi mijają się w 44 i 54 (głowa najniżej). Do nas, miecz w dłoni:
            # cykl 28 klatek, klatka 61 wygląda jak 33; nogi mijają się w 41 i 55. Do nas, miecz w pochwie (17:37, Patryk poprawił
            # Claude'a, który wziął ten film za „z mieczem”): cykl 26 klatek, 34→60, nogi mijają się w 34 i 47.
            # v166 (Patryk 17:51: w bok płynie, góra-dół „inaczej”): każda klatka filmu jak w biegu bokiem (25 na cykl), nie co druga.
            # Stare filmy chodu: film-chod-2 47–79, film-chod-przod 18–51, film-chod-przod-schowany 5–40.
            'chod_tyl':  ('film-trucht-tyl', list(range(44, 65))),
            'chod_przod': ('film-trucht-przod', list(range(41, 69))),
            # ten sam chód przodem, ale z mieczem w pochwie (Patryk z Flow, 27 XI): klatka 41 wygląda jak 5 (cykl 36 klatek)
            'chod_przod_s': ('film-trucht-przod-schowany', list(range(34, 60))),
            # picie mikstury i podnoszenie z ziemi (Patryk z Flow, 27 XI, z klatki filmu oddechu): miecz zostaje przy pasie
            'pije':     ('film-mikstura', list(range(3, 72, 3))),
            'podnosi':  ('film-podnosi', list(range(3, 72, 3))),
            'wyciaga':  ('film-miecz-wyciaga', list(range(19, 61, 2))),   # przodem do nas: ręka na rękojeści, wyciąga, unosi przed siebie; chowanie to ta sama animacja wstecz
            # spokojna postawa poza walką (Patryk, 24 XI 14:54: „jak stoi i nie walczy … to normalnie stoi”): początek filmu
            # wyciągania, zanim ręka sięgnie po miecz. Stoi prosto, przodem do nas, a z tej pozy płynnie zaczyna się wyciąganie.
            'stoi':     ('film-miecz-wyciaga', [1, 3, 5, 7, 9]),
            'zamach':    ('film-ciecie', [4, 8, 12, 16, 20, 24, 28, 31, 34, 37]),   # unosi miecz i odprowadza go nisko w lewo, za siebie
            'ciecie':    ('film-ciecie', [39, 41, 43, 45, 47, 49, 52, 55]),        # zamaszyste cięcie w prawo, ręka wyciągnięta
            'powrot':    ('film-ciecie', [58, 61, 64, 67, 70, 73, 76, 79, 82, 85, 88, 91, 94]),
            # cięcie z góry (Patryk z Flow, 30 XI 15:14, z klatki 88 filmu cięcia jako pierwszą i ostatnią): unosi miecz oburącz
            # nad głowę, tnie pionowo w dół przed sobą (klatki 31–39, każda), wraca do gardy. Kadr ten sam co w filmie cięcia.
            'zamach_g':  ('film-ciecie-gora', [5, 9, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31]),
            'ciecie_g':  ('film-ciecie-gora', [32, 33, 34, 35, 36, 37, 38, 39]),
            'powrot_g':  ('film-ciecie-gora', [41, 43, 45, 47, 49, 51, 53, 55, 58, 61, 64, 67, 70, 72]),
            # Finisz, co trzeci cios serii (Patryk z Flow, 1 XII 19:47, z klatki 88 filmu cięcia). Flow ciął w lewo, więc film
            # jest odbity w poziomie i przesunięty tak, by stopy stały jak w filmie cięcia (grafika/zrodla/film-finisz.mp4).
            # Unosi miecz za bark, obraca się z mieczem nad głową (pierwsze cięcie 30–37 pomijamy, gra zna tylko jedno)
            # i ciężko tnie skosem w przód, nisko; ostrze zostaje przy ziemi.
            'zamach_f':  ('film-finisz', [5, 9, 13, 16, 19, 21, 23, 25, 27, 29, 40, 42, 44, 46, 48]),
            'ciecie_f':  ('film-finisz', [49, 50, 51, 56, 57, 58, 60]),
            'powrot_f':  ('film-finisz', [61, 64, 67, 70, 73, 76, 79, 82, 85, 88, 91, 94]),
            # Trafiony (Patryk z Flow, 1 XII 19:47): głowa odskakuje, krok w tył, łapie równowagę i wraca do gardy.
            # Stary film-rana: [7, 10, 13, 16, 19, 22, 25, 28, 31, 34, 37].
            'rana':      ('film-rana-2', [7, 9, 11, 13, 16, 19, 22, 25, 28, 30, 32, 34, 36, 38, 40, 43, 46]),
            # Parowanie (Patryk z Flow, 1 XII 19:47): szybko podrywa miecz w prawo, iskry na ostrzu, odbija i wraca do skosu gardy.
            'parowanie': ('film-parowanie', [13, 15, 16, 17, 18, 19, 20, 21, 22, 24, 26, 28, 30, 32, 34]),
            'blok':      ('film-rana',   [49, 52, 55]),                    # miecz trzymany poziomo przed sobą (zapas, gdy nie ma filmu bloku)
            # blok z filmu Patryka z Flow (24 XI, 15:25), z klatki 88 filmu cięcia: unosi miecz poziomo przed głowę,
            # trzyma, cios w ostrze odpycha go o pół kroku. Klatki 35–39 pomijamy: złoty błysk uderzenia zasłania ciało.
            'blok_unosi': ('film-blok', [3, 5, 7, 9, 11, 13, 15, 17]),
            'blok_trzyma': ('film-blok', [17, 19, 21, 23, 25, 27, 29, 31, 33]),
            'blok_cios': ('film-blok', [41, 43, 45, 47, 49, 51, 53, 55, 57]),
            # Cofanie się w gardzie (Patryk z Flow, Veo, 25 XI 12:48, z klatki 88 filmu cięcia): w filmie idzie w miejscu do przodu,
            # więc gra puszcza go wstecz. Pętla: klatka 125 wygląda jak 73 (dwa kroki). Stopy idą za środkiem ciała.
            # cofanie w gardzie oburącz (Patryk z Veo, 25 XI 16:17, z kadru bloku). Veo kazał mu iść do przodu, więc klatki lecą wstecz:
            # 41→107 to pełny cykl dwóch kroków (prawa noga z przodu w 41 i 109). Stary film-cofa miał miecz w jednej ręce.
            'cofa': ('film-miecz-cofa-oburacz', list(range(107, 40, -2))),
            # postawa bojowa: miecz uniesiony przed sobą jak na końcu powrotu po cięciu (Patryk, 24 XI: w walce miecz ma być wyciągnięty)
            'gotowosc':  ('film-ciecie', [82, 85, 88, 91, 94]),
            # przewrót w przód przy uniku: od przysiadu do lądowania w przysiadzie z mieczem przed sobą
            'przewrot':  ('film-przewrot', [22, 25, 28, 31, 34, 37, 40, 43, 46, 49, 52]),
            # przewrót w dół (do nas) i w górę (od nas), filmy Patryka z Flow, 24 XI: w kadrze prawie nie przesuwa się,
            # więc stopy stoją w miejscu, a drogę robi gra. Od przysiadu przez koziołek do wstania.
            'przewrot_przod': ('film-przewrot-przod', list(range(18, 61, 3))),
            # W górę: sam koziołek (klatki 19–33) dostaje każdą klatkę filmu, a przysiad i wstawanie co drugą-trzecią,
            # żeby w 0,4 s uniku było go widać (Patryk, 24 XI 14:39: „jeszcze [nie] widać takiego fajnego przewrotu”).
            'przewrot_tyl':   ('film-przewrot-tyl', [14, 16, 18] + list(range(19, 34)) + [35, 37, 40, 43, 47]),
            # upadek po śmierci: osuwa się na kolana i pada na bok
            'upadek':    ('film-upadek', [22, 25, 28, 31, 34, 37, 40, 43, 46, 49, 52, 55, 58, 61, 64, 67, 70, 76]),
            # atak klątwy (R): unosi przeklętą prawą rękę, wali pięścią w ziemię, wstaje. Wybuch rysuje gra:
            # klatki 31–61 filmu pomijamy, bo fioletowy wybuch zasłania nogi.
            'klatwa_lad':    ('film-magia', [4, 8, 12, 16, 19, 22, 25, 28]),
            'klatwa_uderz':  ('film-magia', [64, 67, 70]),
            'klatwa_wstaje': ('film-magia', [73, 76, 79, 82, 85, 88, 91]),
            # Wir z bagna pod klawiszem 1 (Patryk z Flow, 3 XII, z klatki 88 filmu cięcia): unosi miecz oburącz, wbija go
            # w ziemię przed sobą (klatki 17–20), klęczy na nim, gdy wir wciąga potwory, potem wyrywa ostrze i wraca do gardy.
            'wir_lad':     ('bohater-wir', [2, 5, 8, 11, 13, 15, 16, 17, 18, 19, 20]),
            'wir_trzyma':  ('bohater-wir', [21, 24, 27, 30, 33, 36, 38]),
            'wir_wstaje':  ('bohater-wir', [41, 43, 45, 47, 49, 51, 54, 57, 60, 63, 66, 69, 72]),
            # Rzut bombą i nożami (Patryk z Flow, 3 XII 23:19, wybór Atiego: „bohater rzuca.mp4”): miecz przechodzi do lewej ręki
            # (8–17), prawa się cofa (18–32), wyrzut w 33–36 (lecący kamień Flow zdejmuje JEDNA_SKLADOWA; klatka 34 pominięta, bo kamień jest jeszcze w pięści), ręka wyciągnięta
            # (37–52), miecz wraca do gardy (53–70). Gra wypuszcza bombę albo nóż na klatce 35.
            'rzut':        ('bohater-rzut', [3, 7, 10, 13, 16, 19, 22, 25, 28, 31, 33, 35, 36, 37, 39, 42, 46, 50, 53, 56, 59, 62, 66, 70]),
            # v280: Doskok wędrowca, dar po wędrowcu (Patryk z Flow przez Atiego, 4 XII, z klatki 88 filmu cięcia): przysiad,
            # niski skok w prawo (29–37), obrót 360° ze smugą (38–56), powrót do gardy. Skok i obrót śledzą środek ciała,
            # bo drogę skoku robi gra.
            'doskok_z':    ('bohater-doskok', [17, 19, 21, 23, 25, 27]),
            'doskok_l':    ('bohater-doskok', [29, 30, 31, 32, 33, 34, 35, 36, 37]),
            'doskok_o':    ('bohater-doskok', [38, 40, 42, 44, 46, 48, 50, 52, 54, 56]),
            'doskok_k':    ('bohater-doskok', [58, 60, 62, 64, 66, 68, 70, 72]),
            # v286: siadanie przy ognisku (Ati z Flow, 4 XII 18:49, plan 5.10): siada na ziemi, kładzie miecz płasko obok, dłoń na rękojeści
            # (1–33), siedzi (pętla tam i z powrotem 35–53), podnosi miecz i wstaje do gardy (58–94). Kadr ten sam co w filmie cięcia.
            # v288 (Patryk: „żeby on siedział, a nie podnosił kolano i miecz”): pętla tylko z klatek, gdzie miecz już leży, a on siedzi (41–44; w 40 miecz ucięty)
            'siada':       ('bohater-siada', [1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34, 37, 41]),
            'siedzi':      ('bohater-siada', [41, 42, 43, 44, 44, 43, 42, 42]),
            'wstaje_o':    ('bohater-siada', [46, 50, 54, 58, 62, 66, 70, 74, 78, 82, 86, 90, 94]),
        },
        # W przewrocie bohater przesuwa się w kadrze o pół swojego wzrostu. W grze drogę przewrotu robi sam ruch,
        # więc stopy tych klatek idą za środkiem ciała: ciało zostaje tam, gdzie gra je stawia.
        'sledz': {'przewrot', 'cofa', 'doskok_l', 'doskok_o', 'doskok_k'},
    },
    # Bohater z mieczem dwuręcznym (Patryk z Flow, 24 XI 19:01, z klatki 88 filmu cięcia): osobny obraz, gra wczytuje go
    # obok zwykłego i bierze z niego te animacje, gdy w walce wybrany jest miecz dwuręczny. Pozostałe animacje zostają zwykłe.
    'bohater_wielki': {
        'obraz': 'grafika/bohater-wielki.webp',
        'stopy': (295, 345), 'wys_film': 340, 'wys_swiat': 100, 'skala_obrazu': 0.5,
        'animacje': {
            'zamach':     ('film-wielki-ciecie', [4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 50]),   # unosi miecz nad głowę i odprowadza go nisko w lewo
            'ciecie':     ('film-wielki-ciecie', [52, 58, 59, 60, 62, 64, 66]),   # szerokie cięcie w prawo; 53–57 pomijamy: smuga zostawia plamy
            'powrot':     ('film-wielki-ciecie', [70, 73, 76, 79, 82, 85, 88, 91, 94, 96]),
            # cięcie z góry (Patryk z Flow, 30 XI 15:14, z kadru dwuręcznego): unosi miecz poziomo nad głowę, rąbie pionowo w dół
            # przed sobą, ostrze zostaje przy ziemi, wraca do gardy. Klatki 36–42 pomijamy: Flow dorysował tam białą smugę.
            'zamach_g':   ('film-wielki-ciecie-gora', [5, 9, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31, 33]),
            'ciecie_g':   ('film-wielki-ciecie-gora', [34, 35, 43, 44, 45, 47, 49, 51]),
            'powrot_g':   ('film-wielki-ciecie-gora', [53, 55, 57, 59, 61, 63, 65, 67, 69, 71, 72]),
            'gotowosc':   ('film-wielki-ciecie', [88, 90, 92, 94, 96]),
            # pełny cykl 24 klatki (klatka 34 wygląda jak 10); nogi mijają się przy 0,10 i 0,64 cyklu, jak w zwykłym biegu z mieczem
            'bieg_miecz': ('film-wielki-bieg', list(range(10, 34))),
            # Film bloku (24 XI 19:01) to w środku pchnięcie (Patryk: „blokowanie wygląda jak atak”). Bierzemy z niego tylko
            # koniec: miecz postawiony pionowo przed ciałem. Unosi go z gardy (klatki wstecz), trzyma, cios lekko go odpycha.
            'blok_unosi':  ('film-wielki-blok', [96, 90, 84, 80, 77, 75]),
            'blok_trzyma': ('film-wielki-blok', [71, 72, 73, 74, 75]),
            'blok_cios':   ('film-wielki-blok', [72, 75, 78, 81, 78, 75, 72]),
            # cofanie się w gardzie (Patryk z Flow, 24 XI 19:46): tylna noga w tył, przednia dostawiona; klatka 91 wygląda jak 56.
            # W kadrze bohater sam odchodzi w lewo, więc stopy idą za środkiem ciała, a drogę robi gra.
            'cofa':        ('film-wielki-cofa', list(range(56, 91, 2))),
            # Filmy Patryka z Flow, Veo, 25 XI 13:59, z kadru z mieczem uniesionym przy barku.
            # Unik: rzuca się w bok, przetacza i wstaje. Leżenie (klatki 40–56) pomijamy, żeby w czasie uniku było widać ruch.
            'przewrot':    ('film-wielki-unik', [16, 20, 24, 28, 32, 36, 44, 60, 64, 68, 72, 76, 80, 84, 88, 92, 96, 100, 104, 108, 112]),
            # Trafiony: zgina się, miecz opada, potem wraca do gardy.
            'rana':        ('film-wielki-rana', [22, 26, 30, 34, 38, 42, 48, 56, 66, 76, 86, 96, 104, 110, 116, 122, 128]),
            # Klątwa: wyciąga lewą dłoń przed siebie. Fioletowy wybuch z filmu (klatki 68–124) pomijamy, wybuch rysuje gra.
            'klatwa_lad':    ('film-wielki-klatwa', [24, 28, 32, 36, 40, 44, 48]),
            'klatwa_uderz':  ('film-wielki-klatwa', [52, 56, 58]),
            'klatwa_wstaje': ('film-wielki-klatwa', [128, 136, 144, 152, 160, 168, 172, 176, 180, 184]),
            # Chowanie na plecy (Veo, 25 XI 14:13, z kadru z klatki 0 filmu cięcia). Wyciąganie to ta sama animacja wstecz, jak przy zwykłym.
            # Klatki 60–104 pomijamy: Veo dorysował tam drugi miecz w ręce. Po 56 ręka puszcza rękojeść nad barkiem, od 108 stoi z pustymi rękami.
            'wyciaga':     ('film-wielki-chowa', [121, 117, 113, 109, 57, 53, 49, 45, 41, 37, 33, 29, 25, 21, 17, 13, 9, 5, 1]),
            'stoi':        ('film-wielki-chowa', [125, 133, 141, 149, 157]),
            # Przewroty w dół (do nas) i w górę (od nas): druga próba z Veo (25 XI 15:08, prompt z osią czasu). Veo i tak zrobił
            # stanie na rękach zamiast koziołka (Patryk: „stanie na rękach zrobił”), więc bierzemy tylko przysiad, zwinięcie
            # w kulę i wstanie, a klatki z nogami w górze pomijamy (przód 91–115, tył 56–70). Drogę uniku robi gra.
            # 25 XI 20:15: środek koziołka (kula, przetoczenie przez plecy, wyjście) z póz Gemini; film składa narzedzia/przewrot-z-gemini.py
            'przewrot_przod': ('film-wielki-przewrot-przod-g', list(range(1, 14))),
            'przewrot_tyl':   ('film-wielki-przewrot-tyl-g', list(range(1, 14))),
        },
        'sledz': {'cofa', 'przewrot'},
    },
    'ghul': {
        'obraz': 'grafika/ghul.webp',
        'stopy': (285, 345), 'wys_film': 317, 'wys_swiat': 72, 'skala_obrazu': 0.4,
        'animacje': {
            'chod':       ('ghul-chod', list(range(39, 84, 3))),           # pełny cykl: klatka 84 wygląda jak 39
            'zamach':     ('ghul-atak', [7, 10, 13, 16, 19, 22, 25]),      # przyczaja się
            'skok':       ('ghul-atak', [28, 30, 32, 34, 36, 38, 40]),     # skacze z pazurami
            'odpoczynek': ('ghul-atak', [43, 46, 49, 52, 55]),             # ląduje i wraca do przysiadu
            'trafienie':  ('ghul-trafienie', [7, 10, 13, 16, 19, 22, 25, 28, 31, 34, 37, 40, 43, 46, 49, 52]),
            'smierc':     ('ghul-smierc', list(range(13, 80, 3))),         # krew, przewraca się na plecy, leży
            'trup':       ('ghul-smierc', [88]),
        },
    },
    # v513 (Sal, 19 XII): nowy Kolos z 4 czystych klipów 24 FPS (białe tło, kamera stoi), grafika/zrodla/kolos2-*.mp4.
    # Co druga klatka (~12 FPS). Czasy od Sala: chód 0,33–2,00 s, zamach 0,33–1,00, walnięcie 1,33–2,00, powrót 2,33–2,67,
    # śmierć 0,33–2,67, trafienie od 0,30 (wcześniej mignął cień). Klip „kollos-atak” pominięty (odłamki na ziemi).
    # Stary kolos: kolos-chod 47–95/3, kolos-atak 28–85, kolos-trafienie 28–61/3, kolos-smierc 25–73/3 i 85, stopy (270, 350), wys_film 344, skala 0.62.
    'kolos': {
        'obraz': 'grafika/kolos.webp',
        'stopy': (320, 308), 'wys_film': 218, 'wys_swiat': 165, 'skala_obrazu': 0.95,
        'sledz': ('chod',), 'srodek': 'glowa',
        'animacje': {
            'chod':       ('kolos2-chod', list(range(9, 49, 2))),          # pełny cykl: klatka 49 wygląda jak 9
            # v513b (Sal: „żywiej, nie jak golem w slow-mo”): szybki zamach w 4 klatkach i trzymanie pięści w górze (ostrzeżenie),
            # walnięcie 33→37 (kontakt w 37, w połowie skoku, razem z wstrząsem i kurzem w walka.js), trafienie bez końcówki powrotu
            'zamach':     ('kolos2-atak', [9, 15, 21, 27, 27, 27, 27, 27]),   # unosi pięści i trzyma
            'skok':       ('kolos2-atak', [33, 35, 37, 39]),               # wali obiema pięściami w ziemię
            'odpoczynek': ('kolos2-atak', [41, 49, 57, 61, 65]),           # wraca
            'trafienie':  ('kolos2-trafienie', list(range(8, 38, 2))),
            'smierc':     ('kolos2-smierc', list(range(9, 66, 2))),        # cały upadek
            'trup':       ('kolos2-smierc', [70]),
        },
    },
    # Boss ostatniej nocy: rycerz, który był tu przed nami (kartki dziennika), a w połowie walki klątwa robi z niego potwora.
    # Filmy Patryka z Veo, 25 XI wieczorem (grafika/zrodla/boss/rycerz-*.mp4). Faza 1: cięcie poziome i uderzenie w ziemię,
    # faza 2 (po przemianie): pchnięcie pazurem i cięcie z czerwoną błyskawicą. Ataki mają nazwy z przyrostkiem _<atak>.
    'rycerz': {
        'obraz': 'grafika/rycerz.webp',
        'stopy': (318, 324), 'wys_film': 293, 'wys_swiat': 150, 'skala_obrazu': 0.5,
        'sledz': ('chod', 'chod2'), 'srodek': 'glowa',
        'animacje': {
            'chod':                ('boss/rycerz-chod-w-miejscu', list(range(29, 134, 4))),  # dwa równe cykle kroków; rycerz-chod-a chodził nierówno i bujał się (Patryk, 25 XI 21:58)
            'zamach_ciecie':       ('boss/rycerz-ciecie-poziome', list(range(46, 71, 3))),   # unosi miecz za plecy
            'skok_ciecie':         ('boss/rycerz-ciecie-poziome', [73, 76, 79, 82, 94, 103, 106, 109, 112, 115]),   # cięcie w poprzek i z powrotem
            'odpoczynek_ciecie':   ('boss/rycerz-ciecie-poziome', list(range(118, 158, 4))),
            'zamach_uderzenie':    ('boss/rycerz-uderzenie-w-ziemie', list(range(19, 68, 4))),   # miecz nad głową
            'skok_uderzenie':      ('boss/rycerz-uderzenie-w-ziemie', [70, 73, 76, 79, 82]),
            'odpoczynek_uderzenie': ('boss/rycerz-uderzenie-w-ziemie', list(range(88, 134, 4))),
            'trafienie':           ('boss/rycerz-zachwianie', list(range(13, 74, 4))),
            'przemiana':           ('boss/rycerz-przemiana-b', list(range(25, 188, 4))),     # kuli się, pęka, rośnie mu pazur i kolce
            'chod2':               ('boss/rycerz-f2-chod', list(range(25, 146, 4))),
            'zamach_pazur':        ('boss/rycerz-f2-pazur-pchniecie', [16, 19, 22, 25, 28, 31]),   # 34–43: dziwne machnięcie mieczem, pomijamy
            'skok_pazur':          ('boss/rycerz-f2-pazur-pchniecie', [46, 49, 52, 55, 58, 64]),
            'odpoczynek_pazur':    ('boss/rycerz-f2-pazur-pchniecie', list(range(70, 110, 4))),
            # dwa mocne ataki 2. fazy z arkuszy póz Gemini (Patryk, 25 XI 22:40). Powtórzona poza to dłuższa klatka.
            # wbicie: unosi płonący pazur i wbija go w ziemię; doskok: kuca, skacze na bohatera, ląduje pazurem w ziemi.
            # wbicie: film Veo 4 s, sama łapa (26 XI). miecz: dawny film wbicia, w którym ogień przechodzi na ostrze. Wcześniej: wbicie z filmu Veo z pozy 1 i 5 arkusza (Patryk, 25 XI 23:19, trzeci z trzech: bokiem, bez dymu i bez odjazdu kamery)
            'zamach_wbicie':       ('boss/rycerz-f2-wbicie-lapa', [1, 5, 9, 13, 17, 21, 25, 29, 33, 37, 41, 45, 49]),
            'skok_wbicie':         ('boss/rycerz-f2-wbicie-lapa', [52, 55, 57, 59, 61, 63]),
            'odpoczynek_wbicie':   ('boss/rycerz-f2-wbicie-lapa', [65, 66, 67, 68, 69, 70, 71, 72]),
            'zamach_miecz':       ('boss/rycerz-f2-wbicie-3', [5, 13, 21, 29, 37, 45, 55, 65, 75, 85, 90, 95, 100, 105, 110, 114]),
            'skok_miecz':         ('boss/rycerz-f2-wbicie-3', [117, 120, 123, 126, 130, 135]),
            'odpoczynek_miecz':   ('boss/rycerz-f2-wbicie-3', [140, 147, 154, 161, 168, 175, 182, 189]),
            'zamach_doskok':       ('boss/rycerz-f2-doskok', [1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31]),
            'skok_doskok':         ('boss/rycerz-f2-doskok', [34, 37, 40, 43, 45, 47, 49, 51]),
            'odpoczynek_doskok':   ('boss/rycerz-f2-doskok', [53, 56, 59, 63, 67, 71, 75, 79, 83, 87, 91, 96]),
            'smierc':              ('boss/rycerz-f2-smierc-na-ziemi', list(range(25, 146, 4))),   # klątwa pali go od środka, pada
            'trup':                ('boss/rycerz-f2-smierc-na-ziemi', [181]),
        },
    },
    # Wiedźma z bagien (Patryk: obraz z Gemini i cztery filmy z Veo, 25 XI 14:45). W filmach ataku, trafienia i śmierci
    # patrzy w prawo jak w chodzie (Claude najpierw błędnie je odwrócił). Z ataku bierzemy unoszenie kostura, kulę i wyrzut ręki;
    # fioletowy promień z filmu (klatki 85–117) pomijamy, pocisk rysuje gra. Błyski trafienia (klatki 25–37) też.
    'wiedzma': {
        'obraz': 'grafika/wiedzma.webp',
        'stopy': (320, 349), 'wys_film': 340, 'wys_swiat': 108, 'skala_obrazu': 0.4,
        'animacje': {
            'chod':       ('wiedzma-chod', list(range(41, 100, 3))),      # klatka 100 wygląda prawie jak 41
            'zamach':     ('wiedzma-atak', [9, 17, 25, 33, 41, 49, 57, 65]),
            'skok':       ('wiedzma-atak', [81, 85, 89]),                  # wypuszcza kulę (dalej w filmie leci promień, ten pomijamy)
            'odpoczynek': ('wiedzma-atak', [121, 129, 137, 145, 153]),
            'trafienie':  ('wiedzma-trafienie', [41, 45, 49, 53, 57, 61, 65, 73, 81, 89, 97, 105, 113, 121, 137, 153]),
            'smierc':     ('wiedzma-smierc', [41, 45, 49, 57, 65, 73, 81, 85, 89, 93, 97, 129, 137, 145, 153, 161, 177]),   # pada i rozpływa się w kałużę błota (Patryk, 25 XI 16:35); sam wybuch błota (101–125) pomijamy
            'trup':       ('wiedzma-smierc', [189]),
        },
    },
    # Handlarz (Patryk, 26 XI): stary wędrowiec z plecakiem i latarnią. Czeka między falami; kiedy podchodzisz, pokazuje miksturę.
    'handlarz': {
        'obraz': 'grafika/handlarz.webp',
        'stopy': (312, 343), 'wys_film': 329, 'wys_swiat': 104, 'skala_obrazu': 0.5,
        'animacje': {
            'czeka':    ('handlarz-czeka', list(range(1, 72, 3))),        # klatka 72 wygląda jak 1
            'pokazuje': ('handlarz-pokazuje', list(range(1, 97, 3))),     # wyjmuje świecącą fiolkę i chowa ją z powrotem
        },
    },
    # Topielec z bagna (Patryk: obraz z Gemini i filmy z Veo, 27 XI 21:30). Wynurzenie z Veo nie wyszło (dwie postacie w kadrze),
    # więc wynurzanie robi gra (wyłazi spod ziemi i jaśnieje). Chód: klatka 95 wygląda jak 9. Atak: 49–64 pomijamy (odpryski błota),
    # trafienie od 25 (wcześniej w kadrze jest miecz), śmierć z rozbryzgiem wody, który klucz zdejmuje jako jasne tło.
    'topielec': {
        'obraz': 'grafika/topielec.webp',
        'stopy': (300, 344), 'wys_film': 330, 'wys_swiat': 92, 'skala_obrazu': 0.4,
        'animacje': {
            'chod':       ('topielec-chod', list(range(9, 95, 3))),
            'zamach':     ('topielec-atak', [1, 4, 7, 10, 13, 16]),            # pochyla się, ręce do przodu
            'skok':       ('topielec-atak', [19, 22, 25, 28, 31, 34, 37, 40, 43]),   # chwyta oburącz i ciągnie
            'odpoczynek': ('topielec-atak', [67, 70, 73, 76, 79, 82, 85, 88]),
            'trafienie':  ('topielec-trafienie', list(range(25, 74, 3))),
            'smierc':     ('topielec-smierc', list(range(7, 80, 3))),
            'trup':       ('topielec-smierc', [92]),
        },
    },
    # Utopiec, elita bagna: stary topielec z 26 XI (materialy/topielec-*.mp4), większy i twardszy. Filmu trafienia nie ma:
    # trafienie to pierwsze klatki śmierci (zatacza się), a śmierć kończy się kałużą błota.
    'utopiec': {
        'obraz': 'grafika/utopiec.webp',
        'stopy': (250, 350), 'wys_film': 323, 'wys_swiat': 118, 'skala_obrazu': 0.4,
        'animacje': {
            'chod':       ('utopiec-chod', list(range(1, 72, 3))),
            'zamach':     ('utopiec-atak', [13, 17, 21, 25, 29]),                   # pochyla się, ręce do przodu
            'skok':       ('utopiec-atak', [33, 37, 41, 45, 49, 53, 57]),           # rzuca się z łapami
            'odpoczynek': ('utopiec-atak', [61, 66, 71, 76, 81, 86, 91]),
            'trafienie':  ('utopiec-smierc', [7, 10, 13, 16, 19, 22, 25]),
            'smierc':     ('utopiec-smierc', list(range(28, 92, 3))),               # klęka i rozlewa się w błoto
            'trup':       ('utopiec-smierc', [96]),
        },
    },
    # Wiedźma, boss bagna (Patryk, 27 XI 21:47 obraz, 21:58 cztery filmy). Nie umiera: upadek kończy się na kolanach.
    'czarownica': {
        'obraz': 'grafika/czarownica.webp',
        'stopy': (280, 347), 'wys_film': 338, 'wys_swiat': 135, 'skala_obrazu': 0.4,
        'animacje': {
            'chod':       ('czarownica-chod', list(range(1, 95, 3))),
            'zamach':     ('czarownica-rzut', [7, 13, 19, 25, 31, 37, 43, 47]),      # unosi rękę, w dłoni zbiera się zielone światło
            'skok':       ('czarownica-rzut', [49, 52, 55, 58, 61, 64]),             # rzut ze smugą
            'odpoczynek': ('czarownica-rzut', [67, 71, 75, 79, 83, 87, 91]),
            'trafienie':  ('czarownica-trafienie', list(range(28, 73, 3))),        # wcześniej w kadr wlatuje zielona kula: pomijamy
            'upadek':     ('czarownica-upadek', list(range(31, 96, 3))),           # upuszcza kostur i klęka; ostatnia klatka to klęczenie
        },
    },
    # Pełzacz (obraz Przemka 25 XI, filmy 26 XI; na bagno od 27 XI 22:37, Patryk: „on miał być na bagna”). Niski, z pancerzem na grzbiecie.
    'pelzacz': {
        'obraz': 'grafika/pelzacz.webp',
        'stopy': (275, 336), 'wys_film': 311, 'wys_swiat': 66, 'skala_obrazu': 0.4,
        'animacje': {
            'chod':       ('pelzacz-chod', list(range(11, 97, 3))),
            'zamach':     ('pelzacz-atak', [11, 15, 19, 23, 27]),                 # przysiada
            'skok':       ('pelzacz-atak', [31, 35, 39, 43, 47, 51]),             # rzuca się z otwartą paszczą
            'odpoczynek': ('pelzacz-atak', [55, 59, 63, 67, 71]),
            'trafienie':  ('pelzacz-trafienie', list(range(11, 72, 4))),
            'smierc':     ('pelzacz-smierc', list(range(16, 62, 3))),             # przewraca się na grzbiet i opada na bok
            'trup':       ('pelzacz-smierc', [72]),
        },
    },
    # Potwory Kurhanu (filmy Przemka i Patryka, 2 XII 18:30; docs/kurhan-filmy-potworow.md). 72 klatki na film, postać patrzy w prawo.
    'umarlak': {   # wstaje z grobu, idzie powłócząc nogami, rzuca się z rękami; rozsypuje się w kości
        'obraz': 'grafika/umarlak.webp',
        'stopy': (287, 341), 'wys_film': 312, 'wys_swiat': 80, 'skala_obrazu': 0.4,
        'animacje': {
            'chod':       ('umarlak-chod', list(range(1, 72, 3))),
            'zamach':     ('umarlak-atak', [7, 10, 13, 16, 19, 22, 25]),
            'skok':       ('umarlak-atak', [28, 31, 34, 37, 41]),
            'odpoczynek': ('umarlak-atak', [43, 47, 51, 55, 59, 63, 67]),
            'trafienie':  ('umarlak-trafienie', list(range(10, 56, 3))),
            'smierc':     ('umarlak-smierc', list(range(16, 71, 3))),
            'trup':       ('umarlak-smierc', [70]),   # v237: film na końcu wraca do pierwszej klatki (stoi), ostatnia leżąca to 70
            'wstaje':     ('umarlak-wstaje', list(range(4, 71, 3))),
        },
    },
    'posag': {   # ożywiony posąg z mieczem: budzi się, kroczy, rąbie z góry; po trafieniu odpadają kamienie
        'obraz': 'grafika/posag.webp',
        'stopy': (322, 349), 'wys_film': 330, 'wys_swiat': 150, 'skala_obrazu': 0.6,
        'animacje': {
            'chod':       ('posag-chod', list(range(1, 72, 3))),
            # v252: nowy film ataku (Patryk z Flow, 3 XII, posag-atak2): unosi miecz oburącz wysoko nad głowę, trzyma,
            # rąbie z góry w ziemię (klatki 37–43), ostrze zostaje wbite w kurzu, potem je wyrywa. Stary: posag-atak 10–70.
            'zamach':     ('posag-atak2', [5, 9, 13, 17, 20, 23, 26, 29, 31, 33, 35, 36]),
            'skok':       ('posag-atak2', [37, 38, 39, 40, 41, 42, 43]),
            'odpoczynek': ('posag-atak2', [44, 46, 48, 51, 54, 57, 60, 64, 68, 72, 76, 80, 84, 88, 92]),
            'trafienie':  ('posag-trafienie', list(range(13, 59, 3))),
            'smierc':     ('posag-smierc', list(range(37, 71, 3))),
            'trup':       ('posag-smierc', [72]),
            'wstaje':     ('posag-budzi', list(range(1, 71, 3))),
        },
    },
    'upior': {   # unosi się, rzuca się szponami; rozwiewa się w strzępy
        'obraz': 'grafika/upior.webp',
        'stopy': (255, 330), 'wys_film': 285, 'wys_swiat': 88, 'skala_obrazu': 0.4,
        'animacje': {
            'chod':       ('upior-unosi', list(range(1, 72, 3))),
            'zamach':     ('upior-atak', [7, 10, 13, 16, 19, 22]),
            'skok':       ('upior-atak', [25, 28, 31, 34, 37]),
            'odpoczynek': ('upior-atak', [40, 44, 48, 52, 56, 60, 64]),
            'trafienie':  ('upior-smierc', [4, 7, 10, 13, 16, 19]),
            'smierc':     ('upior-smierc', list(range(19, 65, 3))),
            'trup':       ('upior-smierc', [64]),
            'wstaje':     ('upior-pojawia', list(range(40, 71, 3))),
        },
    },
    'szermierz': {   # Upadły Szermierz, elita: dwie szable, bieg, doskok z pchnięciem
        'obraz': 'grafika/szermierz.webp',
        'stopy': (270, 339), 'wys_film': 303, 'wys_swiat': 92, 'skala_obrazu': 0.4,
        'animacje': {
            'chod':       ('szermierz-bieg', list(range(13, 62, 3))),
            'zamach':     ('szermierz-doskok', [7, 10, 13, 16, 19]),
            'skok':       ('szermierz-doskok', [22, 25, 28, 31, 34, 37]),
            'odpoczynek': ('szermierz-doskok', [40, 45, 50, 55, 60, 65, 70]),
            'trafienie':  ('szermierz-trafienie', list(range(13, 56, 3))),
            'smierc':     ('szermierz-smierc', list(range(19, 69, 3))),
            'trup':       ('szermierz-smierc', [68]),   # v237: od 69 film wraca do stania
            'stoi':       ('szermierz-stoi', list(range(1, 72, 4))),
            'seria':      ('szermierz-seria', list(range(4, 70, 3))),
        },
    },
    'wedrowiec': {   # v240: wędrowiec Kurhanu (filmy Patryka z Flow, 2 XII): towarzysz przez trzy noce, w czwartej zdradza i jest bossem
        'obraz': 'grafika/wedrowiec.webp',
        'stopy': (305, 339), 'wys_film': 303, 'wys_swiat': 88, 'skala_obrazu': 0.4,
        'animacje': {
            'chod':       ('wedrowiec-chod', list(range(7, 70, 3))),
            'bieg':       ('wedrowiec-bieg', list(range(16, 71, 3))),
            'stoi':       ('wedrowiec-stoi', list(range(1, 71, 4))),
            'zamach':     ('wedrowiec-ciecie', [10, 13, 16, 19, 22, 25, 28, 31]),
            'skok':       ('wedrowiec-ciecie', [34, 37, 40, 43, 46, 49, 52]),
            'odpoczynek': ('wedrowiec-ciecie', [55, 58, 61, 64, 67, 70]),
            'seria':      ('wedrowiec-ciecie-2', list(range(7, 71, 3))),
            'parowanie':  ('wedrowiec-parowanie', list(range(10, 53, 3))),
            'trafienie':  ('wedrowiec-trafienie', list(range(10, 56, 3))),
            'smierc':     ('wedrowiec-smierc', list(range(19, 59, 3))),
            'trup':       ('wedrowiec-smierc', [64]),
            'siada':      ('wedrowiec-siedzi', list(range(13, 50, 3))),
            'siedzi':     ('wedrowiec-siedzi', list(range(49, 71, 3))),
            # v250 (filmy Patryka, 3 XII): odskok z mieczem nad głową; przyklęk (pierwsza sekunda z dziwnym kopnięciem pominięta),
            # klęczenie w pętli i wstawanie
            'odskok':     ('wedrowiec-odskok', list(range(21, 58, 2))),
            'przyklek':   ('wedrowiec-przyklek', list(range(29, 42, 2))),
            'kleczy':     ('wedrowiec-przyklek', list(range(45, 70, 4))),
            'wstaje_k':   ('wedrowiec-przyklek', list(range(71, 94, 3))),
            # v279 (film Patryka z Flow, 4 XII): młynek. Przysiad z mieczem za plecami, obrót z fioletowym wirem, powrót do postawy.
            'mlynek_z':   ('wedrowiec-mlynek', list(range(5, 30, 3))),
            'mlynek':     ('wedrowiec-mlynek', list(range(30, 54, 2))),
            'mlynek_k':   ('wedrowiec-mlynek', list(range(54, 73, 3))),
        },
    },
    'bestia': {   # czworonożny skoczek (Patryk z Omni Flash, 26 XI): biegnie, przysiada i skacze na bohatera
        'obraz': 'grafika/bestia.webp',
        'stopy': (347, 348), 'wys_film': 335, 'wys_swiat': 78, 'skala_obrazu': 0.4,
        'animacje': {
            'chod':       ('bestia-bieg', list(range(1, 72, 3))),
            'zamach':     ('bestia-doskok', [1, 4, 8, 12, 16]),
            'skok':       ('bestia-doskok', [20, 24, 28, 32, 36, 40]),
            'odpoczynek': ('bestia-doskok', [44, 48, 52, 56, 60, 64, 68, 72]),
            'trafienie':  ('bestia-smierc', [24, 26, 28, 30, 32]),
            'smierc':     ('bestia-smierc', [22, 24, 26, 28, 30, 32, 34, 36, 40, 44, 48, 52, 56, 60, 66]),   # do klatki 20 w kadr wchodzi czyjaś ręka (Patryk, 26 XI): ją pomijamy
            'trup':       ('bestia-smierc', [72]),
        },
    },
}
ODWROC = set()   # 25 XI 15:08: odwracanie filmów wiedźmy było błędem (patrzyła tyłem do bohatera), filmy zostają jak są
# W klatkach 39–49 cięcia smuga z filmu zasłania biodra i po jej zdjęciu zostaje dziura.
# Pas z dziurą bierzemy z klatki 55, w której bohater stoi w tym samym rozkroku, a smugi już nie ma.
LATKI = {('film-ciecie', k): 55 for k in (39, 41, 43, 45, 47, 49)}
# W filmie magii pod bohaterem zostaje popękana, jasna ziemia z fioletem. Zdejmujemy ją od wiersza 235 w dół.
ZIEMIA = {('film-magia', k) for k in [64, 67, 70, 73, 76, 79, 82, 85, 88, 91]}
PATRZY = 1                # w filmach postacie patrzą w prawo
# Film chodu przodem (Patryk z Flow, 24 XI) ma bohatera w innym miejscu kadru: środek ciała około 324 piksela, a nie 295.
# Stopy dla klatek tego filmu: środek kołysania ciała w cyklu i wiersz, w którym stopy mijają się na ziemi.
STOPY_FILMU = {'handlarz-pokazuje': (312, 350), 'film-chod-przod-schowany': (325, 348), 'bestia-bieg': (348, 337), 'boss/rycerz-f2-wbicie-3': (332, 333), 'boss/rycerz-f2-doskok': (332, 333), 'boss/rycerz-f2-wbicie-lapa': (332, 333), 'boss/arkusz-wbicie': (337, 445), 'boss/arkusz-doskok': (337, 445), **{f'boss/rycerz-f2-{n}': (337, 325) for n in ('chod', 'pazur-pchniecie', 'pazur-i-ciecie-blyskawica', 'smierc-na-ziemi')}, 'film-miecz-cofa-oburacz': (336, 346), 'wiedzma-atak': (340, 352), 'wiedzma-trafienie': (340, 352), 'wiedzma-smierc': (340, 352), 'film-chod-przod': (324, 346), 'film-trucht-przod': (324, 346), 'film-trucht-przod-schowany': (325, 348), 'film-miecz-wyciaga': (331, 340), 'film-przewrot-przod': (318, 327), 'film-przewrot-tyl': (321, 342), 'film-bieg-miecz': (292, 340), 'film-wielki-bieg': (285, 340), 'film-wielki-cofa': (283, 347)}
# W filmie wyciągania miecza (Patryk z Flow, 24 XI) bohater jest o 5% niższy w kadrze (321 zamiast 337 pikseli): klatki powiększamy.
# Przewroty w górę i w dół: stojący bohater ma tam 298 i 331 pikseli, a w chodzie przodem i plecami 327 i 340.
SKALA_FILMU = {'handlarz-pokazuje': 0.98, 'boss/rycerz-f2-wbicie-3': 1.34, 'boss/rycerz-f2-doskok': 1.34, 'boss/rycerz-f2-wbicie-lapa': 1.34, 'film-miecz-wyciaga': 1.05, 'film-przewrot-przod': 1.10, 'film-przewrot-tyl': 1.03, 'film-bieg-miecz': 1.04, 'film-wielki-cofa': 1.03}


def kluczuj(obraz, dol=0.80):
    """Zdejmuje białe tło, szary cień pod stopami i jasne efekty (smugi, iskry)."""
    a = np.asarray(obraz).astype(np.float32)
    lum = a.mean(2); sat = a.max(2) - a.min(2)
    H = a.shape[0]
    prog = np.full(lum.shape, 150.0); prog[int(H * dol):] = 92.0         # przy stopach leży szary cień: tam próg niższy
    jasne = (lum > prog) & (sat < 26 + np.clip(lum - 150, 0, None) * 0.5)
    lab, n = ndimage.label(jasne)
    brzeg = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    tlo = np.isin(lab, brzeg[brzeg > 0])
    if n:                                                                    # białe dziury między nogami to też tło
        srednia = ndimage.mean(lum, lab, range(1, n + 1)); roz = ndimage.sum(jasne, lab, range(1, n + 1))
        tlo |= np.isin(lab, np.nonzero(((srednia > 225) & (roz > 12)) | ((srednia > 200) & (roz > 40)))[0] + 1)
    postac = ~tlo
    lab2, n2 = ndimage.label(postac, structure=np.ones((3, 3)))
    if n2 > 1:                                                               # drobiny i iskry odpadają
        roz = ndimage.sum(postac, lab2, range(1, n2 + 1))
        postac = np.isin(lab2, np.nonzero(roz > max(150, roz.max() * 0.02))[0] + 1)
    dz, nd = ndimage.label(~postac)
    if nd:                                                                   # małe odblaski na stali zostają
        rozd = ndimage.sum(~postac, dz, range(1, nd + 1))
        postac |= np.isin(dz, np.nonzero(rozd < 25)[0] + 1)
    blisko = postac & ~ndimage.binary_erosion(postac, iterations=1)         # krawędź zmieszana z bielą
    alfa = postac.astype(np.float32)
    am = np.clip((250 - lum) / 140, 0.2, 1.0)
    alfa[blisko] = am[blisko]
    kol = a.copy(); m = blisko
    kol[m] = np.clip((a[m] - (1 - alfa[m])[:, None] * 255) / alfa[m][:, None], 0, 255)
    return Image.fromarray(np.dstack([kol, alfa * 255]).astype(np.uint8), 'RGBA')


def klatki_filmu(film, numery, katalog):
    if '/arkusz-' in film:                           # pozy z arkusza Gemini (narzedzia/arkusz-bossa.py): gotowe obrazy, numer to numer pozy
        return [Image.open(f'{ZRODLA}/{film}/{k:03d}.png').convert('RGB') for k in numery]
    wybor = '+'.join(f'eq(n\\,{k - 1})' for k in numery)
    plik = film.replace('/', '_')                    # filmy bossa leżą w podkatalogu boss/
    wyj = os.path.join(katalog, plik + '-%03d.png')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{ZRODLA}/{film}.mp4', '-vf', f"select='{wybor}',scale=640:360:flags=lanczos" + (',hflip' if film in ODWROC else ''), '-vsync', '0', wyj], check=True)
    obrazy = [Image.open(os.path.join(katalog, f'{plik}-{i + 1:03d}.png')).convert('RGB') for i in range(len(numery))]
    if film.startswith('boss/'):                     # filmy bossa mają ciemną ramkę na brzegach kadru: zamalowujemy ją bielą
        for o in obrazy:
            a = np.asarray(o).copy(); a[:6] = a[-12:] = 255; a[:, :6] = a[:, -6:] = 255; o.paste(Image.fromarray(a))
    return obrazy


def zdejmij_ziemie(rgba, zrodlo, od=235):
    """Od wiersza `od` w dół zostawia tylko ciemne (buty, spodnie) i ciepłe piksele (dłoń), bez fioletu i bez cienkich pęknięć."""
    a = np.asarray(rgba).copy(); s = np.asarray(zrodlo).astype(np.float32)
    lum = s.mean(2); sat = s.max(2) - s.min(2); r, g, b = s[..., 0], s[..., 1], s[..., 2]
    fiolet = (b > g + 35) & (r > g + 10)
    pas = np.zeros(lum.shape, bool); pas[od:] = True
    m = (a[..., 3] > 0) & ~fiolet & ~(pas & ~((lum < 95) | ((r - b > 12) & (lum < 200))))
    m = np.where(pas, ndimage.binary_opening(m, structure=np.ones((5, 5))), m)
    lab, n = ndimage.label(m, structure=np.ones((3, 3)))
    if n > 1: m = lab == np.argmax(ndimage.sum(m, lab, range(1, n + 1))) + 1
    dz, nd = ndimage.label(~m)
    if nd: m |= np.isin(dz, np.nonzero(ndimage.sum(~m, dz, range(1, nd + 1)) < 40)[0] + 1)
    a[..., 3] = np.where(m, a[..., 3], 0)
    dziury = m & (a[..., 3] == 0)                                            # zatkane dziurki: kolor z filmu
    a[dziury, :3] = s[dziury].astype(np.uint8); a[dziury, 3] = 255
    return Image.fromarray(a, 'RGBA')


def latka(rgba, dawca):
    """Wiersze, w których klatce brakuje ciała, a dawca je ma, bierze w całości z dawcy (z zapasem 6 wierszy)."""
    a = np.asarray(rgba).copy(); d = np.asarray(dawca)
    ad, af = d[..., 3] > 0, a[..., 3] > 0
    wiersze = [y for y in range(a.shape[0] * 2 // 5, a.shape[0]) if ad[y].sum() > 20 and (ad[y] & ~af[y]).sum() / ad[y].sum() > 0.3]
    if wiersze:
        y0, y1 = max(0, wiersze[0] - 6), min(a.shape[0] - 1, wiersze[-1] + 6)
        a[y0:y1 + 1] = d[y0:y1 + 1]
    return Image.fromarray(a, 'RGBA')


def srodek_glowy(rgba):
    """Środek głowy i barków: mediana kolumn w górnej ćwierci postaci. Miecz i pazur odstają w bok, głowa nie,
    więc chód bossa nie kołysze się już na boki (Patryk, 25 XI 21:46: „chodzenie ułomne, z boku na bok”)."""
    a = np.asarray(rgba)[..., 3] > 128
    ys = np.nonzero(a.any(1))[0]; y0 = ys[0]; y1 = y0 + max(8, (ys[-1] - y0) // 4)
    return float(np.median(np.nonzero(a[y0:y1])[1]))


def odbiel(rgba):
    """Poświata i obwódka zmieszane z białym tłem filmu stają się półprzezroczyste w swoim kolorze
    (Patryk, 25 XI 21:46: przemiana „jakby źle dodana na tle gry”, jasna obwódka jak na drzewach Przemka)."""
    a = np.asarray(rgba).astype(np.float32); kol, al = a[..., :3], a[..., 3] / 255
    mn = kol.min(2); m = (al > 0) & (mn > 90)
    nowa = np.clip(1 - mn / 255, 0.02, 1)
    kol2 = np.clip((kol - 255 * (1 - nowa[..., None])) / nowa[..., None], 0, 255)
    kol[m] = kol2[m]; al = np.where(m, al * np.clip((1 - mn / 255) * 1.15, 0, 1), al)
    return Image.fromarray(np.dstack([kol, al * 255]).astype(np.uint8), 'RGBA')


def srodek(rgba):
    """Środek ciała w poziomie: średnia kolumna nieprzezroczystych pikseli."""
    a = np.asarray(rgba)[..., 3] > 0
    return float(np.nonzero(a)[1].mean())


# Filmy, w których Flow dorysował coś lecącego obok postaci (kamień z rzutu): zostaje tylko największa spójna część obrazu.
JEDNA_SKLADOWA = {'bohater-rzut'}


def najwieksza(rgba):
    a = np.asarray(rgba).copy(); m = a[..., 3] > 20
    lab, n = ndimage.label(m, structure=np.ones((3, 3)))
    if n > 1: a[..., 3] = np.where(lab == np.argmax(ndimage.sum(m, lab, range(1, n + 1))) + 1, a[..., 3], 0)
    return Image.fromarray(a, 'RGBA')


def zrob(nazwa, cfg):
    animacje = cfg['animacje']
    potrzebne = {}                                   # każdy film czytamy raz: wszystkie potrzebne klatki razem z dawcami łat
    for film, numery in animacje.values(): potrzebne.setdefault(film, set()).update(numery)
    for (film, _), dawca in LATKI.items():
        if film in potrzebne: potrzebne[film].add(dawca)
    klatki, obrazy, anim = {}, [], {}
    with tempfile.TemporaryDirectory() as kat:
        kluczowane = {}
        for film, numery in potrzebne.items():
            numery = sorted(numery)
            for k, obr in zip(numery, klatki_filmu(film, numery, kat)):
                kluczowane[(film, k)] = zdejmij_ziemie(kluczuj(obr), obr) if (film, k) in ZIEMIA else kluczuj(obr)
                if film.startswith('boss/'): kluczowane[(film, k)] = odbiel(kluczowane[(film, k)])
                if film in JEDNA_SKLADOWA: kluczowane[(film, k)] = najwieksza(kluczowane[(film, k)])
        for an, (film, numery) in animacje.items():
            anim[an] = []
            sledz = an in cfg.get('sledz', ())
            stopy = STOPY_FILMU.get(film, cfg['stopy'])
            sr = srodek_glowy if cfg.get('srodek') == 'glowa' else srodek
            s0 = sr(kluczowane[(film, numery[0])]) if sledz else 0
            for k in numery:
                rgba = kluczowane[(film, k)]
                if (film, k) in LATKI: rgba = latka(rgba, kluczowane[(film, LATKI[(film, k)])])
                box = rgba.getbbox()
                kaw = rgba.crop(box)
                s = cfg['skala_obrazu'] * SKALA_FILMU.get(film, 1)
                w, h = max(1, round(kaw.width * s)), max(1, round(kaw.height * s))
                kaw = kaw.resize((w, h), Image.LANCZOS)
                sx = stopy[0] + (sr(rgba) - s0 if sledz else 0)
                klucz = f'{film}{k}' + ('s' if sledz else '')
                if klucz not in klatki:
                    klatki[klucz] = {'w': w, 'h': h, 'ax': round((sx - box[0]) / (box[2] - box[0]), 4), 'ay': round((stopy[1] - box[1]) / (box[3] - box[1]), 4)}
                    obrazy.append((klucz, kaw))
                anim[an].append(klucz)

    # układamy klatki półkami w obrazie szerokim na 2048 px
    SZER, ODST = 2048, 2
    x = y = ODST; wys_polki = 0
    for klucz, o in sorted(obrazy, key=lambda p: -p[1].height):
        if x + o.width + ODST > SZER: x = ODST; y += wys_polki + ODST; wys_polki = 0
        klatki[klucz]['x'], klatki[klucz]['y'] = x, y
        x += o.width + ODST; wys_polki = max(wys_polki, o.height)
    atlas = Image.new('RGBA', (SZER, y + wys_polki + ODST), (0, 0, 0, 0))
    for klucz, o in obrazy: atlas.paste(o, (klatki[klucz]['x'], klatki[klucz]['y']))
    atlas.save(cfg['obraz'], 'WEBP', quality=84, method=6)
    skala = cfg['wys_swiat'] / (cfg['wys_film'] * cfg['skala_obrazu'])
    print(nazwa, 'obraz', atlas.size, 'klatek', len(klatki), 'skala', round(skala, 4))
    return {'SKALA': round(skala, 4), 'PATRZY': PATRZY, 'ANIMACJE': anim, 'KLATKI': klatki}


OPIS = ('// Plik zrobiony przez narzedzia/wytnij-z-filmow.py z filmów Przemka. Nie poprawiaj ręcznie, tylko uruchom narzędzie jeszcze raz.\n'
        '// KLATKI: miejsce klatki w obrazie postaci (x, y, w, h) i stopy jako ułamek szerokości i wysokości (ax, ay).\n'
        '// ANIMACJE: które klatki po kolei tworzą daną animację. SKALA: ile jednostek świata ma jeden piksel obrazu. PATRZY: 1, bo w filmach postać patrzy w prawo.\n')

# Bez argumentów robi wszystkie postacie; z nazwami (np. bohater_wielki) tylko te.
import sys
wybrane = sys.argv[1:] or list(POSTACIE)
wynik = {nazwa: zrob(nazwa, cfg) for nazwa, cfg in POSTACIE.items() if nazwa in wybrane}
for nazwa, plik in (('bohater', 'gra/klatki-bohatera.js'), ('bohater_wielki', 'gra/klatki-bohatera-wielki.js'), ('handlarz', 'gra/klatki-handlarza.js')):
    if nazwa not in wynik: continue
    b = wynik.pop(nazwa)
    with open(plik, 'w', encoding='utf-8') as f:
        f.write(OPIS)
        f.write(f"export const SKALA = {b['SKALA']};\nexport const PATRZY = {b['PATRZY']};\n")
        f.write('export const ANIMACJE = ' + json.dumps(b['ANIMACJE'], ensure_ascii=False) + ';\n')
        f.write('export const KLATKI = ' + json.dumps(b['KLATKI'], ensure_ascii=False) + ';\n')
if wynik:
  # Gdy robimy tylko część potworów (np. topielec), reszta zostaje taka, jaka była w pliku.
  try:
    stary = open('gra/klatki-wrogow.js', encoding='utf-8').read().split('export const WROGOWIE_FILM = ', 1)[1].rsplit(';', 1)[0]
    wynik = {**json.loads(stary), **wynik}
  except (OSError, IndexError, ValueError):
    pass
  with open('gra/klatki-wrogow.js', 'w', encoding='utf-8') as f:
    f.write(OPIS)
    f.write('// Obraz każdego potwora: grafika/<nazwa>.webp.\n')
    f.write('export const WROGOWIE_FILM = ' + json.dumps(wynik, ensure_ascii=False) + ';\n')
