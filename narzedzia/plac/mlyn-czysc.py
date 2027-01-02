# B4 Stary młyn: czyszczenie wzorca b4_stary_młyn_nad_zatoką.jpeg przed wzorzec.py. python3 mlyn-czysc.py <wzorzec.jpeg> <wynik.png>
# Znikają podpisy z liniami i koło wodne (w grze kręci się osobno, gra/kolo.js); obok obrazu zostają: -kolo.png (tarcza rozwinięta do okręgu),
# -podpora.png (oś z łożem), -obrecz.png i -dno.png (pasy łopatek i desek bębna), -mlyn.png (sylwetka budynku), -trz*.png (maski trzcin).
import sys, cv2, numpy as np
im = cv2.imread(sys.argv[1]); H, W = im.shape[:2]; K = W / 2000; rng = np.random.default_rng(3); WY = sys.argv[2][:-4]
P = lambda p: (int(round(p[0] * K)), int(round(p[1] * K)))
def wiel(q, r=0): m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array([P(p) for p in q])], 255, cv2.LINE_AA); return cv2.GaussianBlur(m, (0, 0), r) if r else m
def kopia(q, dx, dy, r=4, jas=1):   # kawałek obrazu z miejsca przesuniętego o (dx, dy), jas: rozjaśnienie
    global im
    a = wiel(q, r)[..., None] / 255.; s = np.roll(np.roll(im, -int(round(dx * K)), 1), -int(round(dy * K)), 0); im = np.clip(im * (1 - a) + s.astype(np.float32) * jas * a, 0, 255).astype(np.uint8)
def gladko(L, r=6, ziarno=1, jas=1):   # miękkie wypełnienie z otoczenia (mgła, cień)
    global im
    q = 8; m2 = np.zeros((H, W), np.uint8)
    for p in L: cv2.fillPoly(m2, [np.array([P(v) for v in p])], 255)
    ma = (cv2.resize(m2, (W // q, H // q), interpolation=cv2.INTER_AREA) > 0).astype(np.uint8) * 255; s = cv2.inpaint(cv2.resize(im, (W // q, H // q), interpolation=cv2.INTER_AREA), ma, 6, cv2.INPAINT_TELEA)
    s = cv2.GaussianBlur(cv2.resize(s, (W, H), interpolation=cv2.INTER_CUBIC), (0, 0), 6); n = cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 1.3) * 11 + cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 7) * 40; s = np.clip(s.astype(np.float32) * jas + n[..., None] * ziarno, 0, 255); a = cv2.GaussianBlur(m2, (0, 0), r)[..., None] / 255.; im = (im * (1 - a) + s * a).astype(np.uint8)
R = lambda x0, y0, x1, y1: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
# linie i kropki
LIN = [(661, 276, 733, 354), (537, 431, 646, 562), (367, 571, 394, 571), (394, 571, 469, 634), (305, 803, 333, 803), (333, 803, 397, 871), (848, 889, 850, 840), (850, 840, 896, 700), (896, 700, 902, 688), (1394, 332, 1328, 444), (1402, 784, 1381, 784), (1381, 784, 1304, 862), (1220, 1033, 1246, 1033), (1246, 1033, 1309, 1072), (1788, 612, 1788, 672), (1788, 672, 1726, 778)]
KRO = [(733, 354), (646, 562), (469, 634), (397, 871), (902, 688), (896, 700), (1328, 444), (1304, 862), (1309, 1072), (1726, 778)]
b, g, r = [im[..., i].astype(int) for i in range(3)]; m = np.zeros((H, W), np.uint8)
for x0, y0, x1, y1 in LIN: cv2.line(m, P((x0, y0)), P((x1, y1)), 255, 11)
m = cv2.dilate(cv2.bitwise_and(m, ((r - b > 14) & (r > 120)).astype(np.uint8) * 255), np.ones((3, 3), np.uint8))
for l in LIN: cv2.line(m, P(l[:2]), P(l[2:]), 255, {333: 10, 848: 10, 850: 6}.get(l[0], 5))
for q in KRO: cv2.circle(m, P(q), 10, 255, -1)
im = cv2.inpaint(im, m, 5, cv2.INPAINT_TELEA)
# koło: tarcza rozwinięta do okręgu (środek, wektor w poziomie z biegiem osi, wysokość), dalej części nieruchome
C, U, Hk, OS = np.array([1316.2, 587.1]), np.array([98.6, -39.7]), 130.5, np.array([-40.9, -18.6]); RT = 236; N = 512
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32); X, Y = (xx - N / 2 + .5) / RT, (yy - N / 2 + .5) / RT
def rozw(x, y, o=(0, 0)): return cv2.remap(im, ((C[0] + o[0] + x * U[0]) * K).astype(np.float32), ((C[1] + o[1] + x * U[1] + y * Hk) * K).astype(np.float32), cv2.INTER_CUBIC).astype(np.float32)
def obr(kat): k = np.radians(kat); return X * np.cos(k) + Y * np.sin(k), Y * np.cos(k) - X * np.sin(k)   # skąd brać piksel, gdy wycinek ma się obrócić o kat (w lewo dodatnio)
fi = np.degrees(np.arctan2(-Y, X)) % 360; ro = np.hypot(X, Y); tar = np.zeros((N, N, 3), np.float32); ZR = [0, 45, 90, 135, 180]   # czyste wycinki obręczy: od tego kąta 45° w lewo
for i, z in enumerate([0, 1, 2, 3, 4, 1, 2, 3]): x, y = obr(ZR[z] - i * 45); s = rozw(x, y); q = (fi >= i * 45) & (fi < i * 45 + 45); tar[q] = s[q]
ta = np.clip((1.0 - ro) * RT / 1.2, 0, 1) * np.clip((ro - .782) * RT / 1.2, 0, 1)
for i, (z, od, sz) in enumerate([(0, -.008, .052), (45, .02, .06), (90, .026, .066), (135, .006, .046), (180, -.004, .046), (45, .02, .06), (90, .026, .066), (135, .006, .046)]):   # szprychy: kąt źródła, przesunięcie osi, pół szerokości
    x, y = obr(z - i * 45); s = rozw(x, y); k = np.radians(i * 45); wzd = X * np.cos(k) - Y * np.sin(k); pop = X * np.sin(k) + Y * np.cos(k) - od
    a = np.clip((sz - np.abs(pop)) * RT / 1.2, 0, 1) * np.clip((wzd - .08) * RT, 0, 1) * np.clip((.955 - wzd) * RT / 1.2, 0, 1); tar = tar * (1 - a[..., None]) + s * a[..., None]; ta = np.maximum(ta, a)
cv2.imwrite(WY + '-kolo.png', np.dstack([np.clip(tar, 0, 255), ta * 255]).astype(np.uint8))
# pasy bębna: x wzdłuż obręczy (kąt), y w głąb osi; -obrecz: łopatki z zewnątrz, -dno: deski od środka
def pas(r_, k0, k1, w=720, h=96): a, t = np.meshgrid(np.radians(np.linspace(k0, k1, w)), np.linspace(0, 1, h)); mx = C[0] + r_ * np.cos(a) * U[0] + t * OS[0]; my = C[1] + r_ * (np.cos(a) * U[1] - np.sin(a) * Hk) + t * OS[1]; return cv2.remap(im, (mx * K).astype(np.float32), (my * K).astype(np.float32), cv2.INTER_CUBIC)
L = pas(1.0, 100, 240); m = np.zeros(L.shape[:2], np.uint8); cv2.line(m, (28, 98), (166, 2), 255, 13); L = cv2.inpaint(L, m, 5, cv2.INPAINT_TELEA)   # bez zwisającej liny
cv2.imwrite(WY + '-obrecz.png', np.hstack([cv2.resize(L[:, 7:82], (64, 64), interpolation=cv2.INTER_AREA), cv2.resize(L[:, 77:152], (64, 64), interpolation=cv2.INTER_AREA)]))   # dwie łopatki z odstępem, powtarzane 12 razy
L = pas(.79, 60, -80); sr = np.median(L[8:50, 330:420].reshape(-1, 3), 0); D = np.ones((64, 256, 3), np.float32) * sr; zi = cv2.GaussianBlur(np.tile(rng.normal(0, 1, (64, 256)), (1, 3)), (0, 0), sigmaX=1, sigmaY=9)[:, 256:512] * 34   # deski dna: barwa z wzorca, słoje wzdłuż osi
for i in range(8): D[:, i * 32:i * 32 + 32] *= rng.uniform(.8, 1.25); D[:, i * 32:i * 32 + 2] *= .35; D[:, i * 32 + 2:i * 32 + 4] *= 1.25
D = D + zi[..., None]; D[:3] *= .5; D[-3:] *= .5; cv2.imwrite(WY + '-dno.png', np.clip(D, 0, 255).astype(np.uint8))
PO = [[1150 + x / 3.2256, 420 + y / 3.2256] for x, y in [(482, 560), (490, 500), (530, 468), (575, 465), (610, 490), (612, 515), (650, 520), (672, 580), (690, 580), (727, 600), (727, 640), (708, 655), (745, 795), (780, 805), (783, 855), (802, 920), (725, 952), (668, 915), (570, 955), (570, 1030), (492, 1070), (422, 1035), (436, 920), (482, 905), (505, 710), (497, 695), (497, 645), (525, 630), (488, 595)]]
DZ = [[1150 + x / 3.2256, 420 + y / 3.2256] for x, y in [(590, 702), (656, 668), (702, 826), (562, 888)]]; a = cv2.GaussianBlur(cv2.erode(np.minimum(wiel(PO), 255 - wiel(DZ)), np.ones((3, 3), np.uint8)), (0, 0), .9)
cv2.imwrite(WY + '-podpora.png', np.dstack([im, a])[P((0, 550))[1]:P((0, 760))[1], P((1270, 0))[0]:P((1410, 0))[0]])
# podpisy: najpierw złote ramki, żeby nie wracały w kopiach
m = np.zeros((H, W), np.uint8)
for x0, y0, x1, y1 in [(103, 767, 305, 840), (742, 889, 954, 962), (1052, 997, 1220, 1070), (1402, 747, 1625, 821)]: cv2.rectangle(m, P((x0, y0)), P((x1, y1)), 255, 9)
im = cv2.inpaint(im, m, 4, cv2.INPAINT_TELEA)
gladko([R(236, 384, 524, 478), R(142, 524, 378, 620), R(398, 228, 646, 324)], 8, .6)      # niebo i mgła z lewej
gladko([R(1688, 530, 1890, 622), R(1408, 284, 1594, 380)], 8, .6)
kopia(R(92, 757, 316, 850), 30, 112, 9)                                                            # „Błotnisty Dojazd”: trawa i błoto spod ramki
kopia([[732, 866], [900, 866], [900, 893], [880, 897], [862, 908], [838, 914], [815, 930], [790, 934], [768, 948], [745, 952], [728, 962]], 4, -66, 4); kopia([[800, 880], [966, 880], [966, 990], [728, 990], [728, 966], [800, 940]], 6, 80, 11); kopia([[890, 884], [964, 884], [964, 990], [880, 990]], -112, 84, 9); kopia([[896, 880], [965, 880], [965, 898], [896, 898]], 30, -4, 3); BR = [[728, 964], [745, 953], [768, 949], [790, 935], [815, 931], [838, 915], [862, 909], [880, 898], [905, 893], [930, 896]]
kopia(BR[:8] + [[880, 960], [728, 976]], 6, 80, 3)   # „Wisząca Latarnia”: brzeg i woda, wzdłuż brzegu mokry pas i jasna krawędź wody
for d_, sz, bar, al in ((-4, 9, (26, 32, 36), .5), (3, 1.6, (176, 178, 168), .5), (9, 1.2, (150, 150, 138), .25)):
    n_ = np.zeros((H, W), np.uint8); cv2.polylines(n_, [np.array([P((x + (3 if d_ > 5 else 0), y + d_ + 2 * np.sin(x * .13 + d_))) for x, y in np.stack([np.linspace(728, 930, 60), np.interp(np.linspace(728, 930, 60), [q[0] for q in BR], [q[1] for q in BR])], 1)])], False, 255, max(1, int(sz * K)), cv2.LINE_AA); a_ = cv2.GaussianBlur(n_, (0, 0), 3 if sz > 5 else .7)[..., None] / 255. * al; a_ = a_ if sz > 5 else a_ * np.clip(cv2.resize(rng.normal(.5, .55, (H // 24, W // 24)), (W, H), interpolation=cv2.INTER_CUBIC), 0, 1)[..., None]; im = (im * (1 - a_) + np.array(bar) * a_).astype(np.uint8)
kopia(R(1042, 987, 1140, 1080), -96, 0, 9); kopia(R(1128, 987, 1230, 1080), -100, 0, 9)          # „Kępy Trzcin”: woda
kopia(R(1452, 728, 1648, 832), 200, 28, 11); kopia(R(1378, 728, 1475, 832), 196, 4, 11)                                                       # „Drewniana Kładka”: woda
kopia([[1288, 872], [1318, 880], [1346, 800], [1346, 778], [1330, 800], [1296, 846]], 86, 41, 2.5)                    # kładka przejrzysta: linia podpisu szła przez poręcz i deski, kawałek z sąsiedniego przęsła
kopia([[838, 894], [862, 894], [862, 820], [838, 820]], -26, 2, 4); kopia([[846, 826], [866, 826], [914, 690], [896, 690]], 24, 11.5, 2)   # ślad linii na ziemi i na stopniach
# koło znika z tła: w środku cień ściany i nabrzeża
t = np.linspace(0, 2 * np.pi, 60); EL = lambda o, r_: [[C[0] + o[0] + r_ * np.cos(a) * U[0], C[1] + o[1] + r_ * (np.cos(a) * U[1] - np.sin(a) * Hk)] for a in t]; m = np.maximum(wiel(EL((0, 0), 1)), wiel(EL(OS, 1))); m = np.maximum(m, wiel(PO)); m = np.maximum(m, wiel([[1224, 412], [1310, 416], [1330, 460], [1230, 470]])); m = np.minimum(cv2.dilate(m, np.ones((9, 9), np.uint8)), 255 - wiel([[1100, 380], [1283, 380], [1283, 424], [1228, 470], [1185, 560], [1100, 640]]))
org = im.copy(); c_, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE); kon = [(q[:, 0] / K).tolist() for q in c_]
kopia([[1160, 560], [1290, 500], [1290, 640], [1180, 770], [1150, 770]], -46, 22, 6, .7); kopia([[1200, 500], [1295, 440], [1300, 640], [1200, 700]], -84, 60, 6, .6)          # ściana młyna za kołem
kopia([[1285, 420], [1400, 440], [1420, 560], [1390, 640], [1285, 640]], 128, -30, 9, .5)      # nabrzeże
kopia([[1180, 690], [1300, 640], [1420, 610], [1430, 780], [1180, 780]], 176, 30, 10, .9)       # woda i piana pod kołem
a = cv2.GaussianBlur(m, (0, 0), 2)[..., None] / 255.; im = (org * (1 - a) + im * a).astype(np.uint8)
cv2.imwrite(sys.argv[2], im)
# sylwetka budynku (dach wystaje poza tło), dociągnięta do rysunku
B = [[575, 577], [607, 547], [647, 517], [663, 507], [663, 424], [634, 417], [700, 353], [738, 321], [773, 309], [772, 270], [799, 261], [826, 272], [823, 297], [862, 283], [960, 246], [1040, 210], [1100, 184], [1123, 172], [1134, 180], [1180, 250], [1217, 303], [1226, 330], [1260, 358], [1311, 396], [1302, 402], [1284, 398], [1284, 620], [1118, 772], [857, 760], [600, 760], [590, 600]]
z = wiel(B); gc = np.full((H, W), cv2.GC_BGD, np.uint8); gc[cv2.dilate(z, np.ones((17, 17), np.uint8)) > 0] = cv2.GC_PR_BGD; gc[z > 128] = cv2.GC_PR_FGD; gc[cv2.erode(z, np.ones((15, 15), np.uint8)) > 128] = cv2.GC_FGD; y0, y1, x0, x1 = [int(v * K) for v in (150, 620, 560, 1330)]
wyc = gc[y0:y1, x0:x1].copy(); cv2.grabCut(im[y0:y1, x0:x1], wyc, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK); q = z.copy(); q[y0:y1, x0:x1] = np.where((wyc == 1) | (wyc == 3), 255, 0); q = cv2.morphologyEx(cv2.morphologyEx(q, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
cv2.imwrite(WY + '-mlyn.png', cv2.GaussianBlur(cv2.erode(q, np.ones((3, 3), np.uint8)), (0, 0), .9))
# maski trzcin i linek poręczy: bohatera zasłaniają listki i linka, a nie kawałek wody
f = cv2.GaussianBlur(im, (0, 0), .8).astype(np.float32); G_ = f[..., 1]; zdz = np.clip((G_ - f[..., 0] - 6) / 10, 0, 1) * np.clip((G_ - f[..., 2] + 5) / 5, 0, 1); klos = np.clip((f[..., 2] - f[..., 0] - 24) / 12, 0, 1); klos = np.where(cv2.GaussianBlur(klos, (0, 0), 3) > .25, klos, 0)
for n, q in {'trzd': [[1245, 1125], [1250, 1080], [1262, 1030], [1300, 990], [1390, 990], [1440, 1010], [1450, 1050], [1440, 1100], [1420, 1125]], 'trzp': [[1590, 890], [1650, 850], [1740, 855], [1760, 930], [1730, 980], [1650, 975], [1605, 985]], 'trzs': [[1600, 710], [1600, 640], [1640, 600], [1690, 625], [1705, 700], [1690, 715]], 'trzl': [[395, 1090], [385, 1040], [440, 990], [500, 990], [560, 1040], [570, 1080], [520, 1110]]}.items():
    m = wiel(q, 1) / 255.; a = np.maximum(cv2.morphologyEx(zdz, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)), klos) * m; yy = np.arange(H)[:, None] / K; dno = max(v[1] for v in q); a = np.maximum(a, np.clip((yy - dno + 34) / 20, 0, 1) * cv2.GaussianBlur((a > .5).astype(np.float32), (0, 0), 5) * 1.6 * m); cv2.imwrite(WY + f'-{n}.png', (np.clip(a, 0, 1) * 255).astype(np.uint8))
PRZ, TYL = [(992, 730), (1073, 775), (1157, 820), (1243, 863), (1331, 905), (1417, 950), (1510, 995)], [(1065, 697), (1151, 741), (1235, 784), (1323, 825), (1409, 866), (1495, 906), (1585, 953)]
L_ = cv2.GaussianBlur(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), (0, 0), .6)
for n, S_ in (('linkap', PRZ), ('linkat', TYL)):   # linka zwisa między słupkami, przebieg dociągnięty do najjaśniejszej smugi drewna
    m = np.zeros((H, W), np.uint8)
    for (x0, y0), (x1, y1) in zip(S_, S_[1:]):
        u = np.linspace(.05, .95, 30); X_ = x0 + (x1 - x0) * u; best = None
        for zw in np.arange(0, 15, 1.):
            for d0 in np.arange(-8, 9, 2.):
                Y_ = y0 + d0 + (y1 - y0) * u + zw * 4 * u * (1 - u); ix = np.clip((X_ * K).astype(int), 0, W - 1); iy = np.clip((Y_ * K).astype(int), 6, H - 7); px = im[iy, ix].astype(float); q = (px[:, 2] - px[:, 0]).mean() + .4 * L_[iy, ix].mean() - .4 * (L_[iy - 5, ix].mean() + L_[iy + 5, ix].mean()) / 2
                if best is None or q > best[0]: best = (q, Y_)
        cv2.polylines(m, [np.array([P(v) for v in zip(X_, best[1])])], False, 255, 9, cv2.LINE_AA)
    cv2.imwrite(WY + f'-{n}.png', cv2.GaussianBlur(m, (0, 0), .8))
