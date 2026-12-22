# A3 Grobowiec: czyszczenie wzorca a3_grobowiec.jpeg przed wzorzec.py (v557). Wynik: PNG bez podpisów, linii, ogniska i 4 posągów
# (w grze posągi budzą się i schodzą z cokołów, więc rysuje je silnik), z dachem grobowca dołożonym z grafiki Sala grobowiec_nowy.png
# (na wzorcu dach ucina nagłówek). Współrzędne w px podglądu 2000×1125.
#   python3 grobowiec-czysc.py <a3_grobowiec.jpeg> <grobowiec_nowy.png> <wynik.png>
import sys, numpy as np, cv2
from scipy.ndimage import gaussian_filter
W = cv2.imread(sys.argv[1]); A = cv2.imread(sys.argv[2], -1); H, Wd = W.shape[:2]; K = Wd / 2000; im = W.copy()
los = np.random.default_rng(7)
def pt(p): return [int(round(p[0] * K)), int(round(p[1] * K))]
def mas(P, r=0):
    m = np.zeros((H, Wd), np.uint8); cv2.fillPoly(m, [np.array([pt(p) for p in P])], 255, cv2.LINE_AA); return cv2.GaussianBlur(m, (0, 0), r * K).astype(np.float32)[..., None] / 255 if r else m.astype(np.float32)[..., None] / 255
def pr(x0, y0, x1, y1): return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
def kop(P, dx, dy, r=2, z=None, jas=1):   # wielokąt P wypełniony tym, co leży o (dx, dy) dalej
    global im; q = mas(P, r); s = im if z is None else z; M = np.float32([[1, 0, -dx * K], [0, 1, -dy * K]]); s = cv2.warpAffine(s, M, (Wd, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    im = np.clip(im * (1 - q) + s * jas * q, 0, 255).astype(np.uint8)
def kopS(P, dx, dy, r=4, sg=22):   # kopia, która bierze kamień stamtąd, a światło z otoczenia miejsca, w którym ląduje (bez plam i ostrych krawędzi)
    global im; q8 = 8; m8 = cv2.dilate(cv2.resize((mas(P)[..., 0] > 0).astype(np.uint8), (Wd // q8, H // q8), interpolation=cv2.INTER_NEAREST), np.ones((3, 3), np.uint8))
    s = cv2.warpAffine(im, np.float32([[1, 0, -dx * K], [0, 1, -dy * K]]), (Wd, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT).astype(np.float32); G = lambda z: cv2.GaussianBlur(z, (0, 0), sg * K / q8)
    mal = lambda z: cv2.resize(z.astype(np.float32), (Wd // q8, H // q8), interpolation=cv2.INTER_AREA); w = (1 - m8.astype(np.float32))[..., None]; L = mal(im); T = np.zeros_like(L); wt = np.full(w.shape, 1e-6, np.float32)
    for k, wg in ((1, 1), (3, .05), (8, .002)): B = lambda z: cv2.GaussianBlur(z, (0, 0), sg * K / q8 * k).reshape(z.shape); T += wg * B(L * w); wt += wg * B(w)
    st = np.clip(T / wt / np.maximum(G(mal(s)), 1), .3, 2.2); st = cv2.resize(st, (Wd, H), interpolation=cv2.INTER_CUBIC); q = mas(P, r); im = np.clip(im * (1 - q) + s * st * q, 0, 255).astype(np.uint8)
def mgla(P, r=5, szum=7):   # rozmyta mgła lasu z otoczenia
    global im; q8 = 8; m = (mas(P)[..., 0] > 0).astype(np.uint8); mm = cv2.dilate(cv2.resize(m, (Wd // q8, H // q8), interpolation=cv2.INTER_AREA), np.ones((3, 3), np.uint8))
    s = cv2.inpaint(cv2.resize(im, (Wd // q8, H // q8), interpolation=cv2.INTER_AREA), mm * 255, 6, cv2.INPAINT_TELEA); s = cv2.GaussianBlur(cv2.resize(s, (Wd, H), interpolation=cv2.INTER_CUBIC), (0, 0), 6)
    s = s.astype(np.float32) + gaussian_filter(los.normal(0, szum, (H, Wd)), 1.2)[..., None]; q = mas(P, r); im = np.clip(im * (1 - q) + s * q, 0, 255).astype(np.uint8)
# 1. linie i kropki
m = np.zeros((H, Wd), np.uint8); b, g, r = [W[..., i].astype(int) for i in range(3)]; jasne = cv2.dilate(((r - b > 8) & (r > 105)).astype(np.uint8) * 255, np.ones((3, 3), np.uint8))
for x0, y0, x1, y1 in [(453, 327, 488, 354), (586, 600, 619, 625), (601, 733, 697, 767), (1061, 592, 1029, 623), (1428, 449, 1389, 477), (1540, 343, 1499, 312), (1432, 722, 1381, 681), (1432, 722, 1381, 783), (1612, 908, 1583, 880), (1539, 1003, 1504, 971)]:
    cv2.line(m, pt((x0, y0)), pt((x1, y1)), 255, 7); cv2.circle(m, pt((x1, y1)), 8, 255, -1)
cv2.circle(m, pt((542, 492)), 7, 255, -1)
im = cv2.inpaint(im, m, 5, cv2.INPAINT_TELEA)
# 2. najpierw wszystkie podpisy znikają pod mgłą (żeby kopie nie brały ramek), nagłówek i las za podpisami zostają tak na stałe
mgla(pr(-10, -10, 2010, 168), 3)
mgla(pr(196, 288, 440, 344), 6)
for R in [(420, 293, 457, 339), (1536, 324, 1838, 369), (344, 569, 590, 613), (372, 709, 605, 753), (464, 987, 640, 1031), (1057, 553, 1236, 598), (1424, 423, 1635, 468), (1428, 705, 1680, 750), (1608, 896, 1790, 940), (1535, 984, 1665, 1028)]: mgla(pr(*R), 1)
# 3. podpisy na kamieniu
kop([[440, 316], [472, 316], [474, 347], [447, 347]], 7, 28, 1); kop([[434, 283], [466, 283], [472, 318], [441, 318]], 8, 32, 1)           # łuk niszy
kop(pr(462, 562, 548, 620), 0, 50); kop([[540, 562], [597, 562], [597, 620], [540, 620]], -75, 50); kop(pr(343, 564, 474, 620), 106, 2)   # Cokoły: posadzka i krawędź stopni
kop([[338, 562], [412, 562], [417, 590], [400, 590], [338, 572]], -82, -31, 1)
kop(pr(456, 701, 522, 760), 84, -56); kop(pr(516, 701, 612, 760), 75, 50); kop(pr(366, 704, 470, 760), -108, 46); kop([[414, 700], [455, 700], [455, 762], [414, 762]], -107, -47, 1)   # Zapadnięty
kopS(pr(457, 980, 647, 1038), 90, -58)                                             # Aleja
kop(pr(1050, 546, 1185, 605), 120, 66); kop(pr(1176, 546, 1243, 605), 58, 66); kop([[1080, 546], [1243, 546], [1243, 594]], 0, -40, 1.5)   # Ognisko
kop(pr(1417, 416, 1530, 475), -332, -58); kop(pr(1520, 416, 1642, 475), 75, -50)   # Schody: posadzka tarasu
kop(pr(1421, 698, 1535, 757), 68, -50); kop(pr(1528, 698, 1612, 757), -20, -51); kop(pr(1650, 698, 1687, 757), 4, 53); kop([[1609, 698], [1648, 698], [1648, 757], [1609, 757]], 63, -52, 1)   # Ruiny
kop(pr(1601, 889, 1797, 947), 0, 50); kop(pr(1528, 977, 1672, 1035), 0, -49)       # Sarkofag, Koksowniki
def krazek(x, y, R=10): return [[x + R * np.cos(t), y + R * np.sin(t)] for t in np.arange(0, 6.28, .5)]
kop(krazek(619, 625), -36, 24); kop([[600, 725], [612, 725], [702, 757], [708, 770], [696, 780], [684, 770], [600, 740]], 26, 34); kop(krazek(1381, 783), 27, -25)
# posągi Gwardii (silnik stawia je na cokołach i budzi w 2. fali): za nimi stopnie, mur i posadzka, na cokole gładka płyta
def plyta(P, jas=1):   # wierzch cokołu: płaska płyta z narożnego bloku arkady, wpasowana w cztery rogi [lewy, tylny, prawy, przedni]
    global im; s_ = np.float32([pt(p) for p in [[1255, 918], [1279, 899], [1313, 908], [1290, 935]]]); d_ = np.float32([pt(p) for p in P]); w = cv2.warpPerspective(W, cv2.getPerspectiveTransform(s_, d_), (Wd, H), flags=cv2.INTER_CUBIC); q = mas(P, .5); im = np.clip(im * (1 - q) + w * jas * q, 0, 255).astype(np.uint8)
kop([[616, 596], [628, 556], [640, 541], [654, 546], [668, 580], [672, 606], [669, 650], [674, 662], [655, 664], [616, 660]], 78, -52)                                                # A
kop([[862, 398], [872, 380], [888, 370], [890, 480], [868, 486], [864, 440]], -56, 34); kop([[884, 370], [900, 378], [912, 400], [914, 480], [886, 486]], 42, 13)                       # B
kop([[1330, 560], [1346, 524], [1360, 518], [1362, 640], [1330, 640]], 64, 10); kop([[1358, 518], [1374, 528], [1386, 560], [1386, 632], [1358, 640]], 46, 16)                        # C
kop([[1112, 772], [1120, 740], [1140, 716], [1158, 724], [1172, 768], [1172, 852], [1112, 852]], 78, 6)                                                                              # D
plyta([[610, 664], [646, 648], [688, 657], [654, 676]]); plyta([[863, 486], [893, 471], [926, 481], [897, 496]]); plyta([[1320, 640], [1347, 622], [1391, 631], [1364, 649]]); plyta([[1099, 842], [1139, 820], [1182, 833], [1142, 853]], .85)
# ognisko rysuje silnik: płomień, belki i iskry z wzorca znikają, zostaje pieczęć
bb, gg, rr = [im[..., i].astype(int) for i in range(3)]; isk = ((rr - bb > 45) & (rr > 120)).astype(np.float32)[..., None] * mas(pr(945, 500, 1062, 612)); im = cv2.inpaint(im, cv2.dilate((isk[..., 0] > .5).astype(np.uint8) * 255, np.ones((7, 7), np.uint8)), 5, cv2.INPAINT_TELEA)
ob = cv2.warpAffine(im, np.float32([[-1, 0, 2 * 1005.5 * K], [0, -1, 2 * 688.5 * K]]), (Wd, H)); q = mas([[948, 655], [960, 622], [972, 610], [1032, 608], [1046, 622], [1056, 655]], 2); im = np.clip(im * (1 - q) + ob * q, 0, 255).astype(np.uint8)   # pieczęć jest symetryczna: jej tył z przodu
kop([[955, 515], [1048, 515], [1048, 592], [1030, 603], [968, 606], [955, 600]], -160, 35, 5, jas=1.12)
mgla([[1002 + 62 * np.cos(t), 681 + 36 * np.sin(t)] for t in np.arange(0, 6.28, .3)], 2, 16)
# 4. grobowiec i róg tarasu z grafiki Sala (ta sama kamera co wzorzec): kształt z grafiki, światło (ciepłe z koszy, zimne z wrót) z wzorca
k = A.shape[1] / 1000
def rejestr(L):
    s = np.float32([[a * k, b * k] for (a, b), _ in L]); d = np.float32([[a * K, b * K] for _, (a, b) in L]); return s, d
sG, dG = rejestr([((370, 208), (1208, 176.5)), ((587, 263), (1405.6, 221.6)), ((585, 290), (1401, 255.6)), ((478, 222), (1307, 188)), ((828, 172), (1616, 174)), ((815, 362), (1608, 300)), ((285, 185), (1134, 165)), ((280, 385), (1131, 337)), ((327, 402), (1168, 352)), ((365, 422), (1205.6, 367)), ((410, 428), (1236, 374)), ((502, 463), (1325, 404)), ((535, 462), (1353.5, 408)), ((575, 477), (1390.7, 414.6)), ((626, 490), (1440.5, 422)), ((670, 503), (1474.4, 426.3))])
HG = np.vstack([np.linalg.lstsq(np.c_[sG, np.ones(len(sG))], dG, rcond=None)[0].T, [0, 0, 1]])
HT, _ = cv2.findHomography(*rejestr([((785, 583), (1582, 505)), ((668, 503), (1474, 425)), ((815, 362), (1608, 300)), ((983, 388), (1761, 345)), ((885, 478), (1684, 402)), ((585, 570), (1403, 497))]), 0)
rgb = A[..., :3].astype(np.float32) * (A[..., 3:] / 255.)
def wstaw(Hm, P, wzor, r=2, sg=26):   # P: gdzie wstawić, wzor: skąd brać światło (wielokąty wzorca bez podpisów)
    global im; g_ = cv2.warpPerspective(rgb, Hm, (Wd, H), flags=cv2.INTER_CUBIC); a_ = cv2.warpPerspective(A[..., 3].astype(np.float32) / 255, Hm, (Wd, H), flags=cv2.INTER_LINEAR)[..., None]
    w = np.zeros((H, Wd, 1), np.float32)
    for q in wzor: w = np.maximum(w, mas(q))
    w = w * (a_ > .9) * (1 - (m[..., None] > 0)); bl = lambda z: cv2.GaussianBlur(z, (0, 0), sg * K); G2 = lambda z: cv2.GaussianBlur(z, (0, 0), 90 * K)
    st = (bl(im * w) + .02 * G2(im * w)) / np.maximum(bl(g_ * w) + .02 * G2(g_ * w), 1e-3); q = mas(P, r) * np.clip(a_ * 1.02, 0, 1); im = np.clip(im * (1 - q) + g_ * np.clip(st, .45, 2.2) * q / np.maximum(a_, .6) * np.minimum(a_ / .6, 1), 0, 255).astype(np.uint8)
oryg = im.copy()
wstaw(HT, [[1500, 420], [1535, 318], [1600, 296], [1775, 330], [1775, 372], [1640, 474], [1428, 474], [1426, 505], [1404, 498], [1392, 456], [1420, 424]], [[[1500, 425], [1540, 374], [1740, 374], [1640, 420], [1500, 420]], [[1400, 470], [1590, 470], [1590, 500], [1400, 500]], [[1605, 290], [1700, 290], [1700, 321], [1605, 321]]], 3, 40)
wstaw(HG, [[1124, 352], [1168, 364], [1240, 388], [1262, 384], [1330, 404], [1345, 414], [1392, 426], [1440, 430], [1478, 439], [1500, 420], [1608, 348], [1614, 312], [1636, 150], [1610, 60], [1450, 20], [1290, -5], [1140, 60], [1118, 160]], [[[1120, 172], [1625, 172], [1612, 320], [1530, 318], [1530, 372], [1478, 436], [1120, 350]]], 1.5)
q = mas([[1262, 240], [1346, 262], [1328, 268], [1326, 402], [1252, 378]], 3); im = np.clip(im * (1 - q) + oryg * q, 0, 255).astype(np.uint8)   # zimne światło we wrotach zostaje z wzorca
# 5. zapas u dołu (arkada stoi na samym brzegu wzorca, a brzeg gaśnie) i maska grobowca (pełna bryła mimo zaniku tła)
ZP = int(100 * K); gm = cv2.warpPerspective(A[..., 3], HG, (Wd, H)); gm = (gm * mas([[1118, 344], [1130, 352], [1168, 365], [1204, 376], [1240, 386], [1262, 380], [1330, 404], [1345, 412], [1392, 422], [1440, 427], [1478, 438], [1500, 418], [1590, 352], [1612, 350], [1614, 312], [1650, 150], [1610, 20], [1450, -20], [1290, -20], [1140, 20], [1105, 160]])[..., 0]).astype(np.uint8)
im = cv2.copyMakeBorder(im, 0, ZP, 0, 0, cv2.BORDER_REFLECT_101); gm = cv2.copyMakeBorder(gm, 0, ZP, 0, 0, cv2.BORDER_CONSTANT, value=0); H += ZP
mgla([[1222, 1126], [1322, 1122], [1360, 1226], [1190, 1226]], 5); mgla([[790, 1128], [830, 1128], [830, 1226], [780, 1226]], 5)
kopS([[600, 1114], [820, 1114], [820, 1230], [440, 1230], [560, 1160]], 232, -70)   # błoto obok alei
kopS([[150, 1114], [606, 1114], [560, 1150], [452, 1230], [60, 1230]], 154, -95, 3)   # Aleja Procesyjna biegnie dalej w dół, do traktu
# 6. v559 (Sal: „żeby ten ogień wyglądał żywiej”, „zmniejszyć ten blask”): namalowane płomienie nad koszami znikają (gra/plomien.js rysuje żywe), światło z wrót traci prześwietlenie
bb, gg, rr = [im[..., i].astype(int) for i in range(3)]; og = np.zeros((H, Wd), np.uint8)
for x0, y0, x1, y1 in [(1030, 298, 1082, 368), (1340, 408, 1394, 463), (474, 776, 522, 840), (778, 926, 832, 976), (1468, 916, 1518, 953)]: og[int(y0 * K):int(y1 * K), int(x0 * K):int(x1 * K)] = 255
og = cv2.dilate((((rr - bb > 70) & (rr > 150)).astype(np.uint8) * 255) & og, np.ones((9, 9), np.uint8)); im = cv2.inpaint(im, og, 6, cv2.INPAINT_TELEA)
q = np.maximum(mas([[1284, 262], [1350, 262], [1350, 408], [1290, 396]], 8), mas([[1286, 380], [1356, 408], [1336, 480], [1256, 575], [1140, 530], [1180, 430]], 16)); L_ = im.astype(np.float32).max(2, keepdims=True); im = np.clip(im * (1 - q * (1 - np.where(L_ > 78, (78 + (L_ - 78) * .5) / np.maximum(L_, 1), 1))), 0, 255).astype(np.uint8)
cv2.imwrite(sys.argv[3], im); cv2.imwrite(sys.argv[3].replace('.png', '-grob.png'), gm)
