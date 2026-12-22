# B8 Krąg Menhirów (Miejsce Mocy): opis dla wzorzec.py, po menhiry-czysc.py. Zapisuje menhiry.json. Punkty w pikselach oryginału (podgląd 2000×1125), na końcu wszystko odbija m().
import json
KS = json.load(open(__file__.replace('.py', '-ksztalty.json'))); Z, SC, KO, WI = [], [], [], []
m = lambda q: [[2000 - x, y] for x, y in q]
def z(id, pelne, linia, pas=24, bez=[], **k): Z.append({'id': id, 'pelne': [m(q) for q in pelne], 'linia': sorted(m(linia)), 'pas': pas, 'bez': bez, **k})
def bel(x0, y0, x1, y1, g=5): d = ((x1 - x0) ** 2 + (y1 - y0) ** 2) ** .5; nx, ny = -(y1 - y0) / d * g / 2, (x1 - x0) / d * g / 2; return [[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]
def sc(P, g=6):
    for a, b in zip(m(P), m(P)[1:]): SC.append([*a, *b, g])
def ro(q, d=5):   # wielokąt powiększony o d od środka (potem przycina go sylwetka)
    cx, cy = sum(v[0] for v in q) / len(q), sum(v[1] for v in q) / len(q); return [[x + (d if x > cx else -d), y + (d if y > cy else -d)] for x, y in q]
GL = {'A': 44, 'B': 40, 'C': 40, 'D': 40, 'E': 44, 'F': 52, 'G': 48, 'G2': 16, 'H': 50, 'I': 48, 'W6': 34, 'r1': 14, 'idol': 18}   # głębokość bryły na ziemi
for n, (q, l) in KS.items():
    z(n, [q if n in ('H', 'W7', 'idol') else ro(q, 3)], l, tylko='kam')
    if n in GL: WI.append(m(l + [[x, y - GL[n]] for x, y in reversed(l)]))
WI.append(m([[905, 640], [950, 686], [1002, 670], [1072, 638], [1104, 606], [1094, 578], [1040, 578], [955, 604]]))   # ołtarz
# murki między menhirami i domknięcie kręgu (zostaje jedno szerokie wejście, na wzorcu kamienna ścieżka)
sc([(1395, 832), (1456, 790), (1478, 738), (1444, 640), (1406, 594), (1335, 582), (1330, 532), (1288, 502), (1235, 466), (1180, 474), (1132, 452), (1126, 438), (950, 438), (940, 462), (850, 458), (800, 474), (727, 494), (690, 538), (652, 546), (604, 586), (604, 680), (545, 706), (564, 766), (604, 800), (604, 846), (668, 852), (760, 876), (806, 896), (850, 936), (930, 944), (1000, 932), (1112, 928), (1150, 912), (1212, 900), (1236, 914)], 12)
# świece: słupki zasłaniają, płomyki rysuje gra (gra/plomien.js)
SW = [('s1', [(655, 541, 14, 573), (672, 550, 11, 573)]), ('s2', [(957, 433, 13, 470)]), ('s3', [(1095, 461, 11, 480), (1112, 446, 13, 480)]), ('s4', [(1214, 485, 13, 516), (1236, 485, 13, 516)]), ('s5', [(1319, 557, 14, 588)]), ('s6', [(1329, 756, 14, 800), (1316, 785, 14, 815)]), ('s7', [(592, 812, 17, 862), (612, 836, 16, 876), (633, 846, 13, 872)])]
PL, SWI = [], []
for n, L in SW:
    d = max(q[3] for q in L); z(n, [[[x - s / 2, y - 3], [x + s / 2, y - 3], [x + s / 2 + 3, y1 - 8], [x + s / 2 + 9, y1], [x - s / 2 - 9, y1], [x - s / 2 - 3, y1 - 8]] for x, y, s, y1 in L], [[L[0][0], d]]); x = sum(q[0] for q in L) / len(L); KO.append([2000 - x, d - 8, 12 if len(L) < 3 else 20])
    for q in L: PL.append([2000 - q[0], q[1] - 1, 5, 15, d + 2])
    y = min(q[1] for q in L); SWI.append([2000 - x, d, round((d - y) * .94), .42 if len(L) < 3 else .5, 1])
KO += [[2000 - x, y, r] for x, y, r in [(768, 922, 15), (795, 962, 16), (720, 896, 12), (557, 822, 14), (492, 624, 18), (490, 668, 20), (504, 716, 16)]]
O = {'id': 'menhiry', 'srodek': [1000, 640], 'swiat': [7220, 3090], 'skX': .86, 'skY': .94, 'promien': 760, 'skala': 1.344, 'atlasWys': 4096, 'kadr': [330, 190, 1680, 1115], 'pelne': ['kam'],
 'brzeg': m([[470, 690], [480, 620], [512, 540], [560, 480], [620, 446], [720, 412], [830, 386], [950, 368], [1130, 368], [1250, 396], [1340, 430], [1440, 480], [1500, 560], [1520, 700], [1530, 820], [1540, 920], [1490, 1000], [1350, 1035], [1000, 1035], [700, 1040], [570, 1010], [510, 900], [480, 800]]),
 'zanik': 95, 'strzep': 12, 'ciemnyBrzeg': .4, 'tint': '0xb6b7b8', 'gamma': .87, 'jasnosc': 1.06, 'nasycenie': .84, 'mnoznikBGR': [.92, .98, 1.03],
 'obszar': m([[410, 700], [430, 580], [520, 430], [640, 270], [860, 200], [1200, 215], [1420, 330], [1560, 500], [1610, 700], [1640, 900], [1590, 1060], [1400, 1110], [1000, 1110], [640, 1110], [480, 1020], [420, 860]]),
 'mglaZywa': {'podstawa': .08, 'brzeg': .5, 'od': 50, 'do': 98, 'bez': [m([[520, 460], [620, 310], [880, 230], [1240, 250], [1420, 370], [1470, 560], [1480, 760], [1240, 920], [1100, 930], [800, 940], [600, 860], [530, 700]])]},
 'zar': {'kadr': [780, 200, 1220, 800], 'bryla': m(ro(KS['olt'][0], 4)), 'maska': 'kam', 'linia': m(KS['olt'][1]), 'sekret': 'oltarz'},
 'runy': [[1000, 650, 175, 92, 16]], 'plomienie': PL, 'swiatla': SWI,
 'zaslony': Z, 'sciany': SC, 'kola': KO, 'wielokaty': WI, 'mgly': [[440, 700, 380, 190], [1560, 720, 380, 190], [1000, 990, 640, 170], [1000, 330, 700, 160]]}
json.dump(O, open(__file__.replace('.py', '.json'), 'w'))
