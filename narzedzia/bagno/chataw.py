# Chata wiedźmy (v591) z wzorców Sala bagno_chata_wiedzmy_wzor.png i _wnetrze.png (ten sam kadr): python3 -I chataw.py <wzor 2688×1512> <wnetrze 2688×1512> <wynik.png>
# Wynik: obraz i obok maski: -caly (pomost, pale, kładka bez wody), -chata (dach, ściany, weranda), -kociol, -poreczl, -poreczg, -poreczp, -pal; -wn.png wnętrze;
#   -przod (to, co w środku stoi przed bohaterem); gotowe kawałki BGRA: -izba, -zamk, -otw (drzwi). Punkty w pikselach podglądu 2000×1125.
# Namalowana woda jest niebieska, drewno brązowe, więc brzeg pali i poręczy daje różnica barw (klucz), a tu tylko wielokąty, w których go szukać.
import sys, cv2, numpy as np
im = cv2.imread(sys.argv[1]); wn = cv2.imread(sys.argv[2]); WY = sys.argv[3][:-4]; H, W = im.shape[:2]; K = W / 2000
def wiel(*L):
    m = np.zeros((H, W), np.uint8)
    for p in L: cv2.fillPoly(m, [np.round(np.array(p, float) * K * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    return m
def linie(*L):
    m = np.zeros((H, W), np.uint8)
    for *p, g in L:
        for a, b in zip(p, p[1:]): cv2.line(m, tuple(int(v * K * 16) for v in a), tuple(int(v * K * 16) for v in b), 255, int(round(g * K)), cv2.LINE_AA, 4)
    return m
def lub(*L):
    o = L[0]
    for q in L[1:]: o = np.maximum(o, q)
    return o
def klucz(o, prog=4):
    b, g, r = [cv2.GaussianBlur(o[..., i].astype(np.float32), (0, 0), 1.0) for i in range(3)]; m = ((r + g) / 2 - b > prog).astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))); m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    n, L, S, _ = cv2.connectedComponentsWithStats(m); maly = np.where(S[:, 4] < 260)[0]; m[np.isin(L, maly)] = 0; return m
def sylwetka(o, zew, wew, n=4):
    m = np.full((H, W), cv2.GC_BGD, np.uint8); m[zew > 128] = cv2.GC_PR_FGD; m[wew > 128] = cv2.GC_FGD
    ys, xs = np.where(zew > 0); a, b, c, d = max(0, ys.min() - 60), ys.max() + 60, max(0, xs.min() - 60), xs.max() + 60; w = m[a:b, c:d].copy(); cv2.grabCut(o[a:b, c:d], w, None, np.zeros((1, 65)), np.zeros((1, 65)), n, cv2.GC_INIT_WITH_MASK)
    q = np.zeros((H, W), np.uint8); q[a:b, c:d] = np.where((w == 1) | (w == 3), 255, 0); q = cv2.morphologyEx(cv2.morphologyEx(q, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    _, L, S, _ = cv2.connectedComponentsWithStats(q); return np.where(L == 1 + np.argmax(S[1:, 4]), 255, 0).astype(np.uint8)
def zapisz(n, m, r=.8): cv2.imwrite(f'{WY}-{n}.png', cv2.GaussianBlur(m, (0, 0), r))
i = np.minimum; nie = lambda m: 255 - m
kz, kw = klucz(im), klucz(wn)
# 1. pomost i kładka (pełne) oraz to, co stoi w wodzie albo na jej tle (z klucza)
POMOST = [[477, 640], [505, 632], [640, 560], [880, 560], [1285, 545], [1400, 585], [1560, 642], [1608, 652], [1611, 664], [1599, 672], [1599, 690], [1560, 714], [1440, 764], [1330, 813], [1240, 848], [1212, 864], [1100, 914], [985, 974], [962, 1000], [945, 1010], [925, 1011], [870, 994], [785, 949], [776, 938], [782, 932], [845, 897], [885, 879], [940, 845], [1000, 806], [1040, 784], [1026, 778], [880, 822], [835, 828], [700, 768], [600, 714], [490, 668], [478, 652]]
LATL = lub(wiel([[462, 548], [466, 536], [476, 526], [476, 500], [482, 500], [482, 526], [491, 536], [494, 548], [492, 570], [480, 577], [467, 570]]), linie([[461, 487], [470, 497], [484, 500], [499, 496], 7]))
LATP = lub(wiel([[1425, 460], [1431, 452], [1434, 436], [1441, 436], [1444, 452], [1449, 460], [1449, 480], [1437, 488], [1425, 480]]), linie([[1436, 412], [1437, 440], 4]))
WER = [[466, 476], [500, 448], [600, 395], [900, 395], [900, 640], [880, 706], [742, 742], [712, 738], [650, 706], [505, 660], [498, 640], [498, 505], [480, 497], [468, 488]]
POD = [[470, 640], [490, 672], [500, 690], [502, 758], [538, 758], [598, 803], [632, 803], [710, 859], [748, 859], [770, 836], [832, 880], [835, 898], [880, 898], [900, 868], [1048, 790], [1040, 760], [835, 800]]
KLL = [[765, 865], [775, 828], [800, 828], [925, 755], [945, 755], [1056, 690], [1080, 684], [1088, 700], [1085, 772], [1045, 788], [850, 899], [800, 937], [785, 932], [770, 915]]
WERN = [[466, 476], [500, 448], [600, 385], [650, 398], [872, 456], [884, 470], [884, 640], [880, 706]] + WER[5:]; DACHW = [[471, 475], [500, 450], [600, 398], [648, 402], [852, 466], [838, 488], [724, 576], [698, 568], [676, 551], [640, 554], [600, 532], [520, 497], [484, 484]]   # dach werandy jest siwy jak woda, więc cały z wielokąta
PODP = [[936, 990], [942, 1012], [960, 1012], [1070, 940], [1076, 983], [1106, 983], [1106, 925], [1120, 910], [1180, 880], [1199, 895], [1200, 934], [1227, 934], [1228, 880], [1244, 900], [1246, 938], [1288, 938], [1290, 885], [1380, 805], [1414, 830], [1415, 861], [1455, 861], [1457, 800], [1520, 730], [1553, 770], [1553, 794], [1590, 794], [1604, 690], [1600, 660], [1285, 780], [1210, 830], [960, 960]]
TYL = [[1283, 335], [1310, 345], [1400, 385], [1425, 372], [1458, 402], [1456, 424], [1428, 424], [1424, 440], [1424, 510], [1462, 516], [1580, 565], [1614, 620], [1614, 650], [1590, 650], [1290, 560]]
PARA = wiel([[1340, 440], [1366, 440], [1374, 475], [1372, 506], [1342, 495]], [[1345, 514], [1385, 527], [1385, 560], [1350, 548]])   # zielona para na tle wody
SZNUR = lub(linie([[1283, 342], [1300, 358], [1325, 378], [1360, 393], [1400, 403], [1450, 417], 5], [[1298, 356], [1299, 410], 4], [[1326, 378], [1326, 404], 4], [[1352, 392], [1352, 412], 4], [[1381, 402], [1381, 432], 4]), wiel([[1290, 415], [1298, 405], [1305, 418], [1305, 440], [1298, 448], [1291, 440]], [[1318, 420], [1326, 400], [1334, 420], [1331, 436], [1320, 436]], [[1342, 412], [1360, 412], [1358, 440], [1346, 435]], [[1370, 440], [1376, 432], [1392, 434], [1395, 448], [1386, 455], [1383, 470], [1376, 470], [1371, 455]]))
stale = lub(wiel(POMOST), LATL, LATP, SZNUR)
caly = lub(stale, i(kw, lub(wiel(WER), wiel(POD), wiel(KLL), wiel(PODP))), i(klucz(wn, 11), i(wiel(TYL), nie(PARA))))
# 2. chata z dachem
ZEW = [[590, 404], [544, 402], [540, 386], [566, 366], [618, 314], [656, 270], [682, 240], [670, 224], [670, 200], [684, 191], [720, 191], [745, 184], [758, 174], [792, 176], [800, 186], [820, 170], [838, 184], [876, 176], [900, 158], [918, 174], [960, 166], [996, 156], [984, 142], [1008, 132], [1022, 146], [1040, 138], [1042, 108], [1034, 100], [1034, 76], [1085, 64], [1129, 76], [1131, 100], [1126, 110], [1150, 96], [1186, 86], [1196, 104], [1186, 118], [1200, 135], [1216, 163], [1242, 205], [1268, 262], [1296, 298], [1316, 343], [1344, 360], [1338, 376], [1290, 394], [1290, 548], [870, 700]]
zw = wiel(ZEW); chata = sylwetka(im, zw, cv2.erode(zw, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (37, 37))))
DOLNA = [[1284, 400], [1284, 527], [1291, 533], [1291, 578], [1238, 604], [1195, 606], [1148, 603], [1127, 599], [1056, 622], [1050, 637], [1043, 640], [1041, 663], [1020, 668], [1018, 692], [1000, 698], [945, 709], [860, 710], [800, 706], [780, 690], [746, 690], [742, 742], [712, 738], [652, 706], [505, 658]]   # dół ścian razem z tym, co pod nimi stoi
sciany = wiel([[870, 440]] + DOLNA[:19] + [[860, 640]]); podl = wiel([[505, 640], [640, 560], [880, 560], [880, 690], [746, 690], [742, 742], [712, 738], [652, 706], [505, 658]])
wer = lub(i(kw, wiel(WERN)), wiel(DACHW), i(podl, wiel(WER)), LATL); werz = lub(i(kz, wiel(WER)), wer)
DRZ = [[1056, 477], [1117.5, 457], [1117.5, 598.5], [1056, 619]]; dziura = wiel(DRZ)
chata = i(lub(chata, sciany, werz), nie(dziura))
# 3. wnętrze i jego przód
BOK = [[596, 352], [622, 347], [1015, 226], [1024, 224], [1038, 229], [1284, 321]]
izba = lub(wiel(BOK + DOLNA[:19] + [[870, 640], [600, 470]]), wer)
PRZ = [[596, 352], [612, 350], [660, 362], [870, 449], [882, 456], [883, 496], [1256, 377], [1256, 325], [1286, 318]]
przod = i(lub(wiel(PRZ + DOLNA[:19] + [[860, 640], [596, 480]]), wer), nie(dziura))
# 3b. v663 (Sal: „fajnie by było, jakby dało się tak wejść”): ganek. Podłoga, skrzynie i ściana pod daszkiem zostają w tle (za bohaterem), a w zasłonie jest tylko to, co przed nim: dach, słupy, balustrada, pieniek i świece
GAN = [[526, 507], [545, 512], [598, 536], [612, 530], [655, 553], [688, 562], [720, 580], [748, 572], [856, 500], [856, 700], [848, 706], [806, 712], [795, 764], [742, 744], [652, 708], [505, 661], [505, 646], [526, 646]]
PRZEDG = lub(wiel([[716, 574], [749, 568], [749, 737], [717, 739]], [[504, 486], [525, 486], [527, 643], [504, 643]], [[639, 627], [648, 623], [656, 630], [654, 703], [638, 702]], [[688, 688], [706, 686], [706, 726], [690, 725]], [[741, 742], [745, 724], [752, 716], [752, 690], [759, 678], [769, 690], [773, 700], [780, 698], [784, 732], [793, 738], [790, 748], [778, 752], [745, 753]], [[846, 470], [872, 480], [872, 700], [853, 700]]),
  linie([[518, 579], [650, 632], 12], [[536, 590], [536, 650], 9], [[555, 598], [556, 662], 11], [[577, 610], [578, 672], 11], [[600, 618], [601, 684], 11], [[624, 628], [624, 694], 11], [[690, 566], [718, 616], 7], [[772, 558], [742, 612], 8], [[526, 532], [547, 508], 8], [[748, 566], [852, 514], 12], [[669, 664], [706, 682], 7], [[679, 680], [700, 692], 9], [[505, 660], [652, 707], [742, 744], [795, 765], 5]))
gan = i(wiel(GAN), nie(PRZEDG)); caly = lub(caly, i(gan, nie(i(wiel([[526, 500], [622, 530], [622, 590], [606, 600], [526, 632]]), nie(kw))))); chata = i(chata, nie(gan)); przod = i(przod, nie(gan))
# 4. kocioł z trójnogiem, poręcze, pale przed pomostem
kociol = lub(wiel([[1296, 588], [1330, 577], [1366, 588], [1366, 600], [1372, 610], [1373, 632], [1361, 648], [1345, 657], [1315, 657], [1297, 646], [1287, 628], [1288, 610], [1296, 600]], [[1270, 658], [1278, 642], [1296, 638], [1366, 638], [1383, 638], [1391, 655], [1386, 676], [1366, 685], [1346, 691], [1308, 691], [1284, 681], [1272, 670]], [[1314, 460], [1347, 460], [1343, 500], [1321, 500]]), linie([[1326, 490], [1241, 668], 9], [[1337, 490], [1414, 668], 9], [[1331, 498], [1331, 580], 11]))
poreczg = lub(wiel([[838, 737], [853, 729], [870, 737], [871, 893], [855, 896], [838, 893]], [[1020, 674], [1034, 665], [1047, 674], [1047, 794], [1021, 796]]), linie([[868, 748], [1022, 697], 12]))
poreczl = lub(wiel([[1057, 692], [1068, 685], [1079, 692], [1078, 776], [1059, 775]], [[924, 765], [935, 757], [946, 764], [947, 858], [934, 859], [924, 851]], [[778, 840], [788, 832], [799, 838], [804, 936], [787, 930]]), linie([[798, 855], [930, 786], 10], [[800, 893], [932, 823], 9], [[944, 777], [1060, 716], 10], [[946, 814], [1060, 752], 9], [[770, 871], [788, 862], 11], [[776, 909], [788, 902], 11], [[1074, 710], [1082, 708], 12], [[1074, 740], [1084, 737], 12]))
poreczp = lub(wiel([[936, 897], [947, 890], [959, 897], [961, 1011], [938, 1010]], [[1078, 814], [1090, 807], [1101, 814], [1102, 977], [1090, 983], [1078, 977]], [[1203, 745], [1214, 739], [1226, 747], [1224, 926], [1212, 933], [1201, 927]]), linie([[956, 915], [1082, 836], 10], [[1100, 829], [1206, 768], 9], [[1100, 861], [1206, 804], 9], [[1053, 893], [1082, 876], 11], [[927, 934], [942, 923], 13], [[927, 972], [942, 961], 13]))
pal = wiel([[1248, 771], [1258, 761], [1278, 760], [1286, 771], [1285, 929], [1268, 937], [1247, 927]])
caly = lub(caly, poreczl, poreczp, poreczg, pal)
for n, m in dict(caly=caly, chata=chata, przod=przod, kociol=kociol, poreczl=poreczl, poreczg=poreczg, poreczp=poreczp, pal=pal).items(): zapisz(n, m)
# 5. cień na wodzie pod pomostem: woda z wzorca, miękko wtopiona (zamiast cienia kontaktowego gry, który ciemnił też deski)
pc = wiel([[480, 665], [490, 775], [610, 828], [735, 885], [800, 935], [945, 1000], [1090, 985], [1270, 940], [1430, 868], [1570, 800], [1600, 690], [1290, 600], [900, 700]])
cv2.imwrite(WY + '-podcien.png', (cv2.GaussianBlur(pc, (0, 0), 24 * K) * .7).astype(np.uint8))
# 6. v592: izba „bez ściany od drzwi”: wysoka ściana zasłaniała podłogę i bohatera, więc w obrazie izby zostaje z niej niski próg, a za nim domalowana podłoga
#    (deski z pomostu wzorca, ten sam kierunek), nogi stołka i stołu. Sama ściana jest osobno (-przod) i w grze lekko prześwituje przed bohaterem.
def podloga(o):
    baza = lambda x: 677 - .31 * (x - 880)
    LATKA = [[1128, 668], [1222, 640], [1228, 690], [1222, 733], [1150, 752], [1108, 735], [1108, 690]]; m = wiel(LATKA).astype(np.float32) / 255; f = np.zeros((H, W, 3), np.float32); wg = np.full((H, W, 1), 1e-4, np.float32)
    for dx, dy in [(a * 82 - (b % 2) * 37 - b * 7, -a * 24 + (b % 2) * 11 - b * 47) for a in range(-4, 5) for b in range(-2, 8)]:
        M = np.float32([[1, 0, dx * K], [0, 1, dy * K]]); q = cv2.warpAffine(im, M, (W, H)).astype(np.float32); w = cv2.warpAffine(cv2.GaussianBlur(cv2.erode(m, np.ones((9, 9))), (0, 0), 5), M, (W, H))[..., None] ** 3; f += q * w; wg += w
    f = f / wg
    X, Y = np.meshgrid(np.arange(W) / K, np.arange(H) / K); cien = np.full((H, W), .74, np.float32)
    def plama(p, r, s): nonlocal cien; cien = cien * (1 - s * cv2.GaussianBlur(wiel(p), (0, 0), r * K).astype(np.float32) / 255)
    plama([[975, 440], [1085, 500], [1145, 474], [1040, 420]], 9, .55); plama([[985, 470], [1035, 470], [1030, 484], [992, 484]], 5, .35)          # pod stołem i stołkiem
    plama([[1140, 455], [1284, 505], [1284, 535], [1140, 485]], 8, .4); plama([[882, 640], [1050, 588], [1050, 610], [882, 665]], 6, .3); plama([[1125, 560], [1256, 520], [1256, 545], [1125, 585]], 6, .3)
    swiatlo = np.exp(-(((X - 1010) / 120) ** 2 + ((Y - 520) / 70) ** 2))[..., None] * np.array([.02, .10, .18])                                 # ciepło od świecy na stole
    f = f * (cien[..., None] + swiatlo)
    tyl = lambda x: 441 + .353 * (x - 1015) - 6; S2 = wiel([[1040, 330], [1290, 330], [1290, tyl(1290)], [1040, tyl(1040)]]).astype(np.float32)[..., None] / 255   # nad tą linią jest tylna ściana, nie podłoga
    rs = np.random.default_rng(5); sz = sum(cv2.resize(rs.normal(0, 1, (H // d, W // d)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) * s for d, s in ((60, 7), (22, 5), (7, 3))); tynk = np.array([70, 84, 92]) * (.8 + .1 * np.clip((X[..., None] - 1130) / 130, 0, 1)) + sz[..., None] * .8
    f = f * (1 - S2) + tynk * S2
    for g, c, d in ((13, (15, 19, 23), 4), (9.5, (44, 60, 78), 4), (1.6, (60, 80, 100), 7)): cv2.line(f, (int(1036 * K), int((tyl(1036) - d) * K)), (int(1290 * K), int((tyl(1290) - d) * K)), c, max(1, int(g * K)), cv2.LINE_AA)   # belka przy podłodze
    def noga(o, x, y0, y1, g=5.5):
        for v, c in ((g / 2 + 1.5, (14, 18, 22)), (g / 2, (42, 60, 80))): cv2.fillPoly(o, [np.array([[(x - v) * K, y0 * K], [(x + v) * K, y0 * K], [(x + v) * K, (y1 - (g / 2 + 1.5 - v)) * K], [(x - v) * K, (y1 + 2 - (g / 2 + 1.5 - v)) * K]]).astype(int)], c, cv2.LINE_AA)
        cv2.fillPoly(o, [np.array([[(x - g / 2) * K, y0 * K], [(x - g * .1) * K, y0 * K], [(x - g * .1) * K, (y1 - 2) * K], [(x - g / 2) * K, (y1 - 1.5) * K]]).astype(int)], (58, 80, 104), cv2.LINE_AA)
    noga(f, 1134, 412, 468, 6); noga(f, 1085, 436, 495, 8); noga(f, 996, 455, 478, 4.5); noga(f, 1026, 452, 474, 4.5); noga(f, 1012, 455, 484, 4.5)
    PRZED = wiel([[983, 600], [992, 590], [1034, 590], [1044, 600], [1046, 680], [983, 690]], [[934, 634], [944, 622], [955, 610], [975, 622], [988, 636], [986, 700], [936, 700]], [[882, 600], [892, 588], [906, 592], [912, 620], [934, 690], [882, 700]], [[1144, 580], [1152, 558], [1160, 558], [1166, 572], [1178, 552], [1186, 552], [1198, 590], [1190, 602], [1146, 602]], [[1192, 548], [1200, 540], [1256, 516], [1284, 520], [1295, 535], [1294, 590], [1234, 600], [1194, 590]])
    P0 = 24; pas = lambda a, b, d: [[a, baza(a) - d], [b, baza(b) - d]]
    F = i(lub(wiel([[883, 494], [1256, 371], [1269, 368], [1269, 532], [1256, baza(1256) - P0], [1132, baza(1132) - P0], [1118, 602], [1056, 622], [1046, baza(1046) - P0], [883, baza(883) - P0]])), nie(PRZED)); F = i(F, nie(wiel([[884, 380], [1010, 380], [1035, 445], [1006, 455], [884, 497]])))
    a = cv2.GaussianBlur(F, (0, 0), .8).astype(np.float32)[..., None] / 255
    gora = np.clip((Y - (494 - .3298 * (X - 883))) / 14, 0, 1)[..., None]; tw = (S2 > .5) & (X[..., None] > 1147)                                     # tynk wtopiony od góry w prawdziwą ścianę
    zr = cv2.warpAffine(o, np.float32([[1, 0, 0], [0, 1, 16 * K]]), (W, H)); f = np.where(tw, f * gora + zr * (1 - gora), f); r = o * (1 - a) + f * a
    for x0, x1 in ((883, 1046), (1132, 1256)):                                                                                                  # ścięta góra progu: belka z ciemnym obrysem
        b = np.zeros_like(r); c0, c1 = [tuple(int(v * K) for v in q) for q in pas(x0, x1, P0)]; mm = np.zeros((H, W), np.uint8); cv2.line(mm, c0, c1, 255, int(9 * K), cv2.LINE_AA); mm = i(mm, nie(PRZED)); r = r * (1 - mm[..., None] / 255.) + np.array([16, 20, 24]) * (mm[..., None] / 255.)
        mm[:] = 0; cv2.line(mm, c0, c1, 255, int(6 * K), cv2.LINE_AA); mm = i(mm, nie(PRZED)); r = r * (1 - mm[..., None] / 255.) + np.array([62, 84, 104]) * (mm[..., None] / 255.)
    for x in (1051, 1124): q = r.copy(); noga(q, x, baza(x) - 42, baza(x) - 1, 9); mm = nie(PRZED)[..., None] / 255.; r = q * mm + r * (1 - mm)                 # ucięte słupki po bokach drzwi
    return np.clip(r, 0, 255).astype(np.uint8)
izbaOb = podloga(wn)
bgra = lambda n, o, m: cv2.imwrite(f'{WY}-{n}.png', np.dstack([o, cv2.GaussianBlur(m, (0, 0), .8)]))
bgra('izba', izbaOb, izba); bgra('zamk', im, cv2.dilate(dziura, np.ones((3, 3), np.uint8))); bgra('otw', wn, cv2.dilate(dziura, np.ones((3, 3), np.uint8)))
cv2.imwrite(sys.argv[3], im); cv2.imwrite(WY + '-wn.png', wn); print('ok', W, H)
