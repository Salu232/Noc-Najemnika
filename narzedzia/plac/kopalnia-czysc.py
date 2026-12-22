# B5 Kopalnia w skale: czyszczenie wzorca b5_kopania.jpeg przed wzorzec.py. python3 kopalnia-czysc.py <wzorzec.jpeg> <wynik.png>
# Wzorzec odbity w lustrze: wejście na plac patrzy na trakt (prawy dół). Punkty niżej są w pikselach oryginału (podgląd 2000×1125), m() odbija je w poziomie.
# Znikają podpisy, płomienie, skrzynia (w grze stoi prawdziwa, otwierana) i las na półce. SPEC: ogień najwyżej subtelny, więc ciepła poświata na skałach jest zdjęta, zostaje chłód.
# Obok obrazu zostają: -skala.png (zachodni koniec urwiska, ostry brzeg) i -mrok0..2.png (ciemność w głębi szybu nad postacią).
import sys, cv2, numpy as np
im = cv2.imread(sys.argv[1])[:, ::-1].copy(); H, W = im.shape[:2]; K = W / 2000; rng = np.random.default_rng(5); WY = sys.argv[2][:-4]
P = lambda p: (int(round(p[0] * K)), int(round(p[1] * K)))
def wiel(q, r=0): m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array([P(p) for p in q])], 255, cv2.LINE_AA); return cv2.GaussianBlur(m, (0, 0), r) if r else m
m = lambda q: [[2000 - x, y] for x, y in q]
R = lambda x0, y0, x1, y1: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
def kopia(q, dx, dy, r=4, jas=1, lustro=None):   # q i przesunięcie w pikselach oryginału; lustro: źródło odbite wokół x (oryginał)
    global im
    a = wiel(m(q), r)[..., None] / 255.; z = im if lustro is None else cv2.warpAffine(im, np.float32([[-1, 0, 2 * (2000 - lustro) * K], [0, 1, 0]]), (W, H))
    s = np.roll(np.roll(z, int(round(dx * K)), 1), -int(round(dy * K)), 0); im = np.clip(im * (1 - a) + s.astype(np.float32) * jas * a, 0, 255).astype(np.uint8)
def gladko(L, r=6, ziarno=1, jas=1, poza=None):   # miękkie wypełnienie z otoczenia (cień, trawa)
    global im
    q = 8; m2 = np.zeros((H, W), np.uint8)
    for p in L: cv2.fillPoly(m2, [np.array([P(v) for v in m(p)])], 255)
    zr = m2 if poza is None else np.maximum(m2, poza); ma = (cv2.resize(zr, (W // q, H // q), interpolation=cv2.INTER_AREA) > 0).astype(np.uint8) * 255; s = cv2.inpaint(cv2.resize(im, (W // q, H // q), interpolation=cv2.INTER_AREA), ma, 6, cv2.INPAINT_TELEA)
    s = cv2.GaussianBlur(cv2.resize(s, (W, H), interpolation=cv2.INTER_CUBIC), (0, 0), 6); n = cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 1.3) * 11 + cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 7) * 40
    s = np.clip(s.astype(np.float32) * jas + n[..., None] * ziarno, 0, 255); a = cv2.GaussianBlur(m2, (0, 0), r)[..., None] / 255.; im = (im * (1 - a) + s * a).astype(np.uint8)
# 1. linie i kropki podpisów, złote ramki
LIN = [(727, 268, 832, 400), (1463, 255, 1353, 319), (1618, 405, 1525, 545), (1180, 475, 960, 561), (320, 668, 437, 752), (757, 740, 679, 634), (1180, 992, 1077, 853), (905, 1015, 842, 940), (1600, 952, 1464, 878)]
RAM = [(500, 207, 727, 289), (1463, 212, 1693, 294), (1618, 358, 1860, 440), (1180, 434, 1362, 515), (80, 625, 320, 706), (661, 741, 896, 823), (904, 989, 1100, 1071), (1179, 989, 1349, 1071), (1599, 913, 1801, 995)]
ml = np.zeros((H, W), np.uint8)
for a, b, c, d in LIN: cv2.line(ml, P((2000 - a, b + 1)), P((2000 - c, d + 1)), 255, 10); cv2.circle(ml, P((2000 - c, d)), 12, 255, -1)
im = cv2.inpaint(im, ml, 4, cv2.INPAINT_TELEA)
# 2. podpisy: skała, bruk i ściana urwiska skopiowane z sąsiedztwa
z = lambda q, d=8: R(q[0] - d, q[1] - d, q[2] + d, q[3] + d)
kopia(z(RAM[2]), -134, 0); kopia(z(RAM[1]), -283, -6); kopia(z(RAM[3]), 52, -118, jas=.86); kopia(z(RAM[0]), -244, 0)
kopia(R(205, 617, 330, 714), 112, -118, 5, .9); kopia(R(772, 733, 904, 831), 270, 57, 7); kopia(R(653, 733, 786, 831), 0, 102, 7)
kopia(R(1155, 964, 1373, 1096), 232, 0, 12); kopia(R(1591, 905, 1720, 1003), -138, 0, 6); kopia(R(888, 973, 1112, 1090), 226, -70, 7)
# 3. płomienie i iskry
mp = np.zeros((H, W), np.uint8)
for q in ([[727, 584], [728, 520], [745, 500], [762, 520], [766, 584]], [[1010, 494], [1014, 440], [1030, 425], [1046, 440], [1052, 494]], [[546, 720], [550, 660], [566, 640], [584, 660], [588, 720]], [[782, 658], [786, 612], [800, 590], [826, 590], [838, 612], [840, 658]]): cv2.fillPoly(mp, [np.array([P(v) for v in m(q)])], 255)
b, g, r = [im[..., i].astype(int) for i in range(3)]; gor = cv2.dilate((((r > 150) & (r - b > 75)) | (g > 135)).astype(np.uint8) * 255, np.ones((11, 11), np.uint8)); mp = cv2.bitwise_and(mp, gor)
im = cv2.inpaint(im, mp, 6, cv2.INPAINT_TELEA)
# 4. skrzynia we wnęce: ciemna skała i klepisko
gladko([[[398, 800], [398, 742], [424, 726], [470, 722], [502, 740], [502, 792], [470, 800]]], 4, .7, .62); kopia([[394, 806], [470, 790], [506, 784], [512, 806], [474, 836], [440, 832], [396, 822]], 84, 14, 5, .8)
# 5. las, półka i skały za zachodnim końcem urwiska → równe, ciemne poszycie; urwisko wraca na wierzch
ZACH = [[640, 262], [560, 292], [470, 298], [462, 330], [480, 352], [440, 372], [420, 398], [395, 412], [385, 432], [352, 462], [318, 486], [296, 506], [268, 520], [262, 548], [262, 590], [274, 622], [262, 660], [240, 700], [232, 742], [206, 780], [214, 820], [236, 868], [262, 900], [256, 930], [262, 952], [300, 966], [420, 960], [470, 900], [560, 860], [640, 700], [700, 300]]
sk = wiel(m(ZACH)); sk = cv2.GaussianBlur(sk, (0, 0), 1.6); cv2.imwrite(WY + '-skala.png', sk); wz = im.copy()
gladko([[[0, 0], [2000, 0], [2000, 150], [760, 150], [700, 196], [640, 250], [560, 280], [462, 290], [450, 330], [462, 352], [420, 366], [400, 398], [380, 408], [372, 430], [340, 456], [306, 480], [284, 500], [256, 514], [250, 548], [250, 590], [262, 622], [250, 660], [228, 700], [220, 742], [194, 780], [202, 820], [224, 868], [246, 900], [238, 950], [262, 985], [236, 1040], [230, 1125], [0, 1125]]], 9, 1, .8)
a = sk[..., None] / 255.; im = (im * (1 - a) + wz * a).astype(np.uint8)
# 6. chłód: ciepła poświata pochodni zdjęta ze skał i placu (najmniej przy wnęce ze skrzynią)
f = im.astype(np.float32); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32) / K; xx = 2000 - xx; c = np.clip(f[..., 2] - f[..., 0] - 6, 0, 255); w = .66 - .22 * np.exp(-(((xx - 545) / 190) ** 2 + ((yy - 790) / 150) ** 2))
f[..., 2] -= c * w; f[..., 1] -= c * w * .3; f[..., 0] += c * w * .2; im = np.clip(f, 0, 255).astype(np.uint8)
cv2.imwrite(sys.argv[2], im)
# 7. mrok szybu: trzy pasy, każdy z własną głębią
wn = cv2.GaussianBlur(wiel(m([[795, 624], [795, 496], [838, 412], [900, 392], [948, 440], [952, 562]])), (0, 0), 1.2) / 255.; t = np.clip((620 - (xx - 795) * .39 - yy) / 62, 0, 1); al = np.clip((896 - xx) / 95, 0, 1) * .62 * wn * t * t * (3 - 2 * t)
for i, (x0, x1) in enumerate([(790, 826), (826, 861), (861, 897)]): q = np.zeros((H, W, 4), np.uint8); q[..., :3] = (16, 12, 9); q[..., 3] = (al * ((xx >= x0) & (xx < x1)) * 255).astype(np.uint8); cv2.imwrite(f'{WY}-mrok{i}.png', q)
