# B7 Drzewo Wisielca: czyszczenie wzorca b7_drzewo_wisielca.jpeg przed wzorzec.py. python3 wisielec-czysc.py <wzorzec.jpeg> <wynik.png>
# Wzorzec odbity w lustrze: wejście na polanę patrzy na trakt z bramy NW (prawy dół). Współrzędne po odbiciu, podgląd 2000×1125.
# Obok obrazu zostają: -dab.png (sylwetka dębu z gałęziami), -pale.png (pale i łańcuchy) i -sznur.png (pętla, w grze lekko się kołysze).
import sys, os, json, cv2, numpy as np
im = cv2.imread(sys.argv[1])[:, ::-1].copy(); H, W = im.shape[:2]; K = W / 2000; rng = np.random.default_rng(5); WY = sys.argv[2][:-4]
P = lambda p: (int(round(p[0] * K)), int(round(p[1] * K)))
def wiel(q, r=0): m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array([P(p) for p in q])], 255, cv2.LINE_AA); return cv2.GaussianBlur(m, (0, 0), r) if r else m
def kopia(q, dx, dy, r=4, jas=1, lustro=None):   # kawałek obrazu z miejsca przesuniętego o (dx, dy), jas: rozjaśnienie, lustro: odbicie wokół x
    global im
    a = wiel(q, r)[..., None] / 255.; z = im if lustro is None else cv2.warpAffine(im, np.float32([[-1, 0, 2 * lustro * K], [0, 1, 0]]), (W, H)); s = np.roll(np.roll(z, -int(round(dx * K)), 1), -int(round(dy * K)), 0); im = np.clip(im * (1 - a) + s.astype(np.float32) * jas * a, 0, 255).astype(np.uint8)
def gladko(L, r=6, ziarno=1, jas=1, poza=None):   # miękkie wypełnienie z otoczenia (mgła, cień); poza: maska rzeczy, z których nie brać barwy
    global im
    q = 8; m2 = np.zeros((H, W), np.uint8)
    for p in L: cv2.fillPoly(m2, [np.array([P(v) for v in p])], 255)
    zr = m2 if poza is None else np.maximum(m2, poza); ma = (cv2.resize(zr, (W // q, H // q), interpolation=cv2.INTER_AREA) > 0).astype(np.uint8) * 255; s = cv2.inpaint(cv2.resize(im, (W // q, H // q), interpolation=cv2.INTER_AREA), ma, 6, cv2.INPAINT_TELEA)
    s = cv2.GaussianBlur(cv2.resize(s, (W, H), interpolation=cv2.INTER_CUBIC), (0, 0), 6); n = cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 1.3) * 11 + cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 7) * 40
    s = np.clip(s.astype(np.float32) * jas + n[..., None] * ziarno, 0, 255); a = cv2.GaussianBlur(m2, (0, 0), r)[..., None] / 255.; im = (im * (1 - a) + s * a).astype(np.uint8)
R = lambda x0, y0, x1, y1: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
def pas(L, d=0, mn=1):   # gałąź: pasek o zmiennej szerokości
    m = np.zeros((H, W), np.uint8)
    for q in L:
        for (x0, y0, w0), (x1, y1, w1) in zip(q, q[1:]):
            n = max(2, int(np.hypot(x1 - x0, y1 - y0) / 2))
            for i in range(n + 1): t = i / n; cv2.circle(m, P((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t)), max(1, int(round(((w0 + (w1 - w0) * t) * mn + d) * K))), 255, -1)
    return m
def wytnij(pewne, moze, dalej, kadr, ile=4):   # grabCut: pewne, prawdopodobne i pas wokół
    gc = np.full((H, W), cv2.GC_BGD, np.uint8); gc[dalej > 0] = cv2.GC_PR_BGD; gc[moze > 0] = cv2.GC_PR_FGD; gc[pewne > 0] = cv2.GC_FGD; x0, y0, x1, y1 = [int(v * K) for v in kadr]; w = gc[y0:y1, x0:x1].copy()
    cv2.grabCut(im[y0:y1, x0:x1], w, None, np.zeros((1, 65)), np.zeros((1, 65)), ile, cv2.GC_INIT_WITH_MASK); q = np.zeros((H, W), np.uint8); q[y0:y1, x0:x1] = np.where((w == 1) | (w == 3), 255, 0); return q
# 1. linie i kropki podpisów, złote ramki
LIN = [(689, 284, 800, 330), (1202, 545, 1120, 574), (1255, 681, 1144, 752), (743, 676, 869, 735), (1630, 797, 1532, 829), (1574, 951, 1462, 998), (354, 837, 427, 813), (474, 985, 604, 891)]
b, g, r = [im[..., i].astype(int) for i in range(3)]; m = np.zeros((H, W), np.uint8)
for l in LIN: cv2.line(m, P(l[:2]), P(l[2:]), 255, 12)
m = cv2.dilate(cv2.bitwise_and(m, ((r - b > 10) & (r > 120)).astype(np.uint8) * 255), np.ones((3, 3), np.uint8))
for l in LIN: cv2.line(m, P(l[:2]), P(l[2:]), 255, 6); cv2.circle(m, P(l[2:]), 9, 255, -1)
for q in [(453, 248, 689, 320), (1202, 511, 1389, 582), (1255, 645, 1470, 717), (562, 640, 743, 712), (1630, 763, 1845, 834), (1574, 915, 1788, 987), (153, 802, 354, 873), (289, 950, 474, 1022)]: cv2.rectangle(m, P(q[:2]), P(q[2:]), 255, 9)
im = cv2.inpaint(im, m, 4, cv2.INPAINT_TELEA)
# kończyny dębu: [x, y, pół szerokości] wzdłuż gałęzi
KS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'wisielec-ksztalty.json'))); KON, PIEN, PAL, LAN = [KS[n] for n in ('KON', 'PIEN', 'PAL', 'LAN')]   # gałęzie [x, y, pół szerokości], pień z korzeniami, pale, łańcuchy
# 2. sylwetka dębu: gałęzie z grabCut, pień i korzenie z wielokąta
kor = wiel(PIEN); q = wytnij(np.maximum(pas(KON, mn=.45), cv2.erode(kor, np.ones((15, 15), np.uint8))), np.maximum(pas(KON, .4), kor), np.maximum(pas(KON, 4), cv2.dilate(kor, np.ones((9, 9), np.uint8))), (590, 165, 1390, 830))
dol = wiel(R(700, 570, 1200, 830)); q = np.where(dol > 0, kor, np.minimum(q, np.maximum(pas(KON, 1.3), cv2.dilate(kor, np.ones((5, 5), np.uint8))))); q = cv2.morphologyEx(q, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
ma = cv2.resize(cv2.dilate(q, np.ones((13, 13), np.uint8)), (W // 4, H // 4), interpolation=cv2.INTER_NEAREST); las = cv2.resize(cv2.inpaint(cv2.resize(im, (W // 4, H // 4), interpolation=cv2.INTER_AREA), ma, 5, cv2.INPAINT_TELEA), (W, H), interpolation=cv2.INTER_CUBIC)   # las widziany w rozwidleniach gałęzi znika
bl = np.abs(cv2.cvtColor(cv2.GaussianBlur(im, (0, 0), .8), cv2.COLOR_BGR2LAB).astype(int) - cv2.cvtColor(las, cv2.COLOR_BGR2LAB)); bl = cv2.morphologyEx(((bl[..., 0] < 15) & (bl[..., 1] + bl[..., 2] < 12)).astype(np.uint8) * 255, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); q[(bl > 0) & (pas(KON, mn=.86) == 0) & (dol == 0) & (cv2.erode(kor, np.ones((15, 15), np.uint8)) == 0)] = 0
n, et, st, _ = cv2.connectedComponentsWithStats(q); dab = np.where(et == 1 + np.argmax(st[1:, 4]), 255, 0).astype(np.uint8)
cv2.imwrite(WY + '-dab.png', cv2.GaussianBlur(dab, (0, 0), .8))
# 3. pętla: osobny kawałek, pod nią tło bez sznura (węzły na konarze zostają)
SZN = [[(1095, 456, 4), (1094, 518, 4)], [(1079, 506, 3), (1086, 511, 3), (1090, 519, 3)], [(1090, 521, 6.5), (1090, 543, 6.5)], [(1097, 521, 6.5), (1097, 543, 6.5)], [(1092, 546, 4), (1084, 560, 4), (1079, 576, 4), (1079, 592, 4), (1085, 602, 4), (1094, 605, 4), (1104, 601, 4), (1110, 590, 4), (1109, 574, 4), (1104, 560, 4), (1097, 546, 4)]]
s_ = wytnij(pas(SZN, mn=.5), pas(SZN, .8), pas(SZN, 4), (1060, 440, 1130, 625)); s_[:int(457 * K)] = 0; s_ = cv2.morphologyEx(np.minimum(s_, pas(SZN, 2.4)), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)); cv2.imwrite(WY + '-sznur.png', np.dstack([im, cv2.GaussianBlur(s_, (0, 0), .8)]))
m = pas(SZN, 3.5); m[:int(461 * K)] = 0; im = cv2.inpaint(im, m, 5, cv2.INPAINT_TELEA)
# 4. pale z czaszkami i łańcuchy: kształty zostają, las za nimi znika
pal = np.zeros((H, W), np.uint8)
for v in PAL.values(): pal = np.maximum(pal, wiel(v))
pal = cv2.erode(pal, np.ones((2, 2), np.uint8)); lan = pas([[(x, y, 5.2) for x, y in v] for v in LAN.values()]); pal = cv2.GaussianBlur(np.maximum(pal, lan), (0, 0), .9); cv2.imwrite(WY + '-pale.png', pal)
# 5. podpisy na ziemi: trawa, mgła i błoto z sąsiedztwa
wz = im.copy(); poza = cv2.dilate(np.maximum(dab, pal), np.ones((9, 9), np.uint8))
kopia(R(550, 628, 756, 676), 0, -76, 7); kopia(R(550, 664, 756, 726), 0, -74, 8, .96); kopia(R(1190, 500, 1402, 596), -620, 62, 7); kopia(R(1244, 676, 1484, 732), -36, 76, 9, 1.02); kopia(R(1244, 634, 1484, 686), 0, -56, 8)
kopia([[380, 938], [486, 938], [486, 1004], [440, 988], [380, 960]], 94, 45, 3); kopia(R(1560, 900, 1810, 1000), -158, 34, 9)
# 6. las i ciemne rogi planszy: w grze stoją tam prawdziwe drzewa
gladko([[[0, 0], [2000, 0], [2000, 700], [1680, 700], [1664, 620], [1600, 560], [1500, 476], [1400, 450], [1250, 440], [1000, 440], [800, 440], [640, 462], [480, 520], [400, 580], [350, 660], [352, 700], [366, 790], [366, 880], [388, 926], [388, 950], [440, 979], [486, 999], [492, 1060], [470, 1125], [0, 1125]], [[1640, 690], [2000, 690], [2000, 1125], [1720, 1125], [1690, 1000], [1610, 900], [1614, 770]]], 9, .7, poza=poza)
a = np.maximum(dab, pal)[..., None] / 255.; im = (im * (1 - a) + wz * a).astype(np.uint8); cv2.imwrite(sys.argv[2], im)
