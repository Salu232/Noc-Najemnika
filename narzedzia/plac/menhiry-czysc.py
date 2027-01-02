# B8 Krąg Menhirów: czyszczenie wzorca b8_krąg_mechirów.jpeg przed wzorzec.py. python3 menhiry-czysc.py <wzorzec.jpeg> <wynik.png>
# Wzorzec odbity w lustrze: szerokie wejście patrzy na trakt (lewy dół). Punkty niżej są w pikselach oryginału (podgląd 2000×1125), m() odbija je w poziomie.
# Znikają podpisy, las i totem (w grze stoi osobno przy obozie 1, tak każe SPEC B8). Obok obrazu zostają: -kam.png (sylwetki kamieni) i -zar.png (fioletowe światło run jako osobna warstwa).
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
m = lambda q: [[2000 - x, y] for x, y in q]
KS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'menhiry-ksztalty.json')))   # bryły w pikselach oryginału: [punkty], [linia głębi]
# 1. linie i kropki podpisów, złote ramki
LIN = [(576, 320, 650, 362), (1347, 286, 1070, 535), (1482, 438, 1172, 597), (1567, 628, 1431, 674), (1557, 851, 1433, 920), (1327, 1043, 1424, 1043), (464, 551, 665, 677), (276, 740, 348, 779)]
RAM = [(326, 278, 576, 360), (1347, 243, 1535, 325), (1482, 396, 1730, 477), (1567, 587, 1768, 668), (1557, 810, 1738, 890), (1114, 1002, 1327, 1083), (235, 507, 464, 589), (100, 693, 276, 773)]
LIN = [(2000 - a, b, 2000 - c, d) for a, b, c, d in LIN]; RAM = [(2000 - c, b, 2000 - a, d) for a, b, c, d in RAM]
b, g, r = [im[..., i].astype(int) for i in range(3)]; ml = np.zeros((H, W), np.uint8)
for l in LIN: cv2.line(ml, P(l[:2]), P(l[2:]), 255, 12)
ml = cv2.dilate(cv2.bitwise_and(ml, ((r - b > 10) & (r > 120)).astype(np.uint8) * 255), np.ones((3, 3), np.uint8))
for l in LIN: cv2.line(ml, P((l[0], l[1] + 1)), P((l[2], l[3] + 1)), 255, 11); cv2.circle(ml, P(l[2:]), 9, 255, -1)
for q in RAM: cv2.rectangle(ml, P(q[:2]), P(q[2:]), 255, 9)
im = cv2.inpaint(im, ml, 4, cv2.INPAINT_TELEA); kopia(m(R(652, 664, 679, 692)), 2, 25, 3)
# 2. kamienie wycięte z lasu (grabCut z wielokątów)
kam = np.zeros((H, W), np.uint8)
for n, (q, _) in KS.items():
    z = wiel(m(q)); xs = [2000 - v[0] for v in q]; ys = [v[1] for v in q]; x0, x1, y0, y1 = [int(v * K) for v in (min(xs) - 14, max(xs) + 14, min(ys) - 14, max(ys) + 14)]
    gc = np.full((H, W), cv2.GC_BGD, np.uint8); gc[cv2.dilate(z, np.ones((9, 9), np.uint8)) > 0] = cv2.GC_PR_BGD; gc[z > 128] = cv2.GC_PR_FGD; gc[cv2.erode(z, np.ones((13, 13), np.uint8)) > 128] = cv2.GC_FGD
    w = gc[y0:y1, x0:x1].copy(); cv2.grabCut(im[y0:y1, x0:x1], w, None, np.zeros((1, 65)), np.zeros((1, 65)), 3, cv2.GC_INIT_WITH_MASK); w = np.where((w == 1) | (w == 3), 255, 0).astype(np.uint8)
    w = cv2.morphologyEx(cv2.morphologyEx(w, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); kam[y0:y1, x0:x1] = np.maximum(kam[y0:y1, x0:x1], w)
kam = cv2.GaussianBlur(kam, (0, 0), .8); cv2.imwrite(WY + '-kam.png', kam)
# 3. fioletowe światło run i dymu → osobna warstwa, pod nią szary kamień z ciemnymi rytami
f = im.astype(np.float32); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32) / K
d = np.sqrt(((xx - 1000) / 330) ** 2 + ((yy - 610) / 215) ** 2); w = np.clip(2.6 - 2.1 * d, 0, 1); w = np.maximum(w, cv2.GaussianBlur(wiel(m([[960, 480], [980, 390], [960, 330], [1000, 260], [1100, 260], [1110, 360], [1100, 480]])), (0, 0), 14) / 255.)
b_, g_, r_ = f[..., 0], f[..., 1], f[..., 2]; v = np.minimum(r_, b_) - g_; fio = np.clip((v - 5) / 24, 0, 1) * w; fs = np.maximum(fio, cv2.GaussianBlur(fio, (0, 0), 3) * .9)
jas = np.clip((g_ - 120) / 70, 0, 1) * np.clip(cv2.GaussianBlur(np.clip(v, 0, 80), (0, 0), 4) / 16, 0, 1) * w   # białe rdzenie rytów
fs = np.maximum(fs, jas); oto = cv2.GaussianBlur(np.minimum(g_, 104), (0, 0), 7); G = g_ * (1 - fs) + np.minimum(g_, oto * .96) * fs; ryt = cv2.GaussianBlur(np.clip(jas * 1.3, 0, 1), (0, 0), .8); 
DYM = [[[1112, 500], [1142, 500], [1138, 552], [1116, 556]], [[1152, 490], [1184, 515], [1184, 592], [1166, 592]], [[846, 495], [884, 490], [884, 548], [866, 560], [850, 545]], [[930, 415], [1012, 415], [1012, 545], [930, 545]], [[985, 255], [1110, 255], [1110, 420], [985, 420]], [[868, 590], [892, 590], [900, 690], [876, 690]], [[1106, 590], [1124, 590], [1124, 640], [1106, 640]]]   # smugi dymu: pod nimi czysty kamień
for q in DYM: ryt = ryt * (1 - cv2.GaussianBlur(wiel(m(q)), (0, 0), 3) / 255.); s_ = cv2.GaussianBlur(wiel(m(q)), (0, 0), 3) / 255. * np.clip(fs * 1.6, 0, 1); G = G * (1 - s_) + np.maximum(G, oto * .97) * s_
G = G * (1 - .5 * ryt)
baza = np.dstack([G * 1.05, G, G * .96]); zg = f * (1 - fs[..., None]) + baza * fs[..., None]; zar = np.clip(f - zg, 0, 255); zar[zar.max(2) < 4] = 0; cv2.imwrite(WY + '-zar.png', zar.astype(np.uint8)); im = np.clip(zg, 0, 255).astype(np.uint8)
# 4. płomyki świec (w grze palą się naprawdę)
SW = [(655, 533), (672, 545), (957, 426), (1095, 455), (1112, 440), (1214, 478), (1236, 478), (1319, 550), (1329, 748), (1316, 779), (592, 806), (612, 830), (633, 840)]
mp = np.zeros((H, W), np.uint8)
for x, y in SW: cv2.ellipse(mp, P((2000 - x, y - 2)), (int(6 * K), int(12 * K)), 0, 0, 360, 255, -1)
im = cv2.inpaint(im, mp, 4, cv2.INPAINT_TELEA)
# 5. podpis na trawie, totem i jego drobiazgi, las dookoła
wz = im.copy(); kopia(m(R(1098, 990, 1444, 1096)), 340, 0, 9); kopia(m(R(492, 936, 556, 1000)), -66, 4, 7)
gladko([m([[0, 0], [2000, 0], [2000, 1125], [1552, 1125], [1548, 940], [1544, 800], [1540, 700], [1530, 560], [1490, 500], [1440, 440], [1330, 400], [1240, 372], [1130, 358], [950, 358], [840, 372], [720, 392], [610, 428], [530, 460], [500, 540], [452, 620], [448, 700], [480, 800], [520, 880], [512, 940], [520, 1040], [540, 1125], [0, 1125]])], 9, .7, poza=cv2.dilate(kam, np.ones((9, 9), np.uint8)))
a = kam[..., None] / 255.; im = (im * (1 - a) + wz * a).astype(np.uint8); cv2.imwrite(sys.argv[2], im)
