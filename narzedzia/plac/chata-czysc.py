# B4 (1) Samotna chata: czyszczenie wzorca b1_samotna_chata.jpeg przed wzorzec.py. python3 chata-czysc.py <wzorzec.jpeg> <wynik.png>
# Wzorzec jest odbity w lustrze: trakt idzie z dołu w prawo i w górę, tak jak na mapie (z obozu 1 pod bramę SW). Współrzędne po odbiciu.
# Znikają podpisy z liniami i drzewa, które zasłaniały podpisy (w grze stoją tam prawdziwe). Obok zostają: -chata.png (sylwetka chaty) i -izba.png (wnętrze, widać je po wejściu).
import sys, cv2, numpy as np
im = cv2.imread(sys.argv[1])[:, ::-1].copy(); H, W = im.shape[:2]; K = W / 2000; rng = np.random.default_rng(5); WY = sys.argv[2][:-4]
P = lambda p: (int(round(p[0] * K)), int(round(p[1] * K)))
def wiel(q, r=0): m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array([P(p) for p in q])], 255, cv2.LINE_AA); return cv2.GaussianBlur(m, (0, 0), r) if r else m
def kopia(q, dx, dy, r=4, jas=1, lustro=None):   # kawałek obrazu z miejsca przesuniętego o (dx, dy), jas: rozjaśnienie, lustro: odbicie wokół x
    global im
    a = wiel(q, r)[..., None] / 255.; z = im if lustro is None else cv2.warpAffine(im, np.float32([[-1, 0, 2 * lustro * K], [0, 1, 0]]), (W, H)); s = np.roll(np.roll(z, -int(round(dx * K)), 1), -int(round(dy * K)), 0); im = np.clip(im * (1 - a) + s.astype(np.float32) * jas * a, 0, 255).astype(np.uint8)
def gladko(L, r=6, ziarno=1, jas=1):   # miękkie wypełnienie z otoczenia (mgła, cień)
    global im
    q = 8; m2 = np.zeros((H, W), np.uint8)
    for p in L: cv2.fillPoly(m2, [np.array([P(v) for v in p])], 255)
    ma = (cv2.resize(m2, (W // q, H // q), interpolation=cv2.INTER_AREA) > 0).astype(np.uint8) * 255; s = cv2.inpaint(cv2.resize(im, (W // q, H // q), interpolation=cv2.INTER_AREA), ma, 6, cv2.INPAINT_TELEA)
    s = cv2.GaussianBlur(cv2.resize(s, (W, H), interpolation=cv2.INTER_CUBIC), (0, 0), 6); n = cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 1.3) * 11 + cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 7) * 40
    s = np.clip(s.astype(np.float32) * jas + n[..., None] * ziarno, 0, 255); a = cv2.GaussianBlur(m2, (0, 0), r)[..., None] / 255.; im = (im * (1 - a) + s * a).astype(np.uint8)
R = lambda x0, y0, x1, y1: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
# 1. linie i kropki, potem złote ramki (żeby nie wracały w kopiach)
LIN = [(1358, 292, 1231, 386), (1460, 492, 1286, 569), (1083, 784, 1023, 706), (1514, 942, 1443, 889), (605, 381, 652, 586), (423, 516, 484, 556), (464, 835, 567, 769), (742, 943, 827, 823)]
b, g, r = [im[..., i].astype(int) for i in range(3)]; m = np.zeros((H, W), np.uint8)
for l in LIN: cv2.line(m, P(l[:2]), P(l[2:]), 255, 11)
m = cv2.dilate(cv2.bitwise_and(m, ((r - b > 10) & (r > 120)).astype(np.uint8) * 255), np.ones((3, 3), np.uint8))
for l in LIN: cv2.line(m, P(l[:2]), P(l[2:]), 255, 6); cv2.circle(m, P(l[2:]), 9, 255, -1)
for q in [(1083, 784, 1267, 896), (1515, 934, 1705, 1016), (246, 800, 464, 882), (498, 941, 748, 1024), (215, 470, 423, 553), (1460, 448, 1677, 530)]: cv2.rectangle(m, P(q[:2]), P(q[2:]), 255, 9)
im = cv2.inpaint(im, m, 4, cv2.INPAINT_TELEA)
# 2. podpisy na ziemi: „Znak Klątwy” (trawa i błoto traktu), „Główny Trakt” (trawa przy trakcie)
kopia([[1066, 772], [1280, 772], [1280, 850], [1066, 850]], 214, 24, 6); kopia([[1066, 818], [1130, 830], [1180, 824], [1280, 832], [1280, 910], [1066, 910]], 198, 14, 7)
kopia(R(1504, 924, 1716, 984), -205, -132, 8, .9); kopia(R(1504, 974, 1716, 1028), -205, -182, 9, .8)
# 3. ziemia poza namalowaną płytą: trawa przed płotami, żeby plac nie kończył się równą krawędzią
gladko([[[500, 860], [560, 868], [640, 906], [700, 944], [760, 990], [850, 1052], [960, 1118], [960, 1125], [500, 1125]]], 8, 1.1)
for x, y, l in [(590, 912, 0), (668, 966, 1), (560, 966, 1), (770, 1030, 0), (668, 1024, 0), (860, 1086, 1), (770, 1088, 1)]: kopia([[x - 90, y - 24], [x + 90, y - 24], [x + 90, y + 24], [x - 90, y + 24]], (1390 if not l else 2 * 1390 - 1390) - x, 822 - y, 11, .9, lustro=1390 if l else None)
gladko([[[180, 380], [420, 380], [420, 640], [430, 720], [180, 720]], [[440, 380], [600, 380], [600, 520], [560, 560], [440, 560]], [[600, 380], [690, 380], [690, 500], [625, 520], [600, 520]], [[1500, 380], [1700, 380], [1700, 660], [1512, 660], [1500, 600]], [[1380, 380], [1500, 380], [1500, 560], [1440, 560], [1380, 520]], [[180, 720], [400, 720], [470, 800], [470, 900], [180, 900]]], 9, .8)
cv2.imwrite(sys.argv[2], im)
# 4. sylwetka chaty (strzecha, komin, ściany) wycięta z leśnego tła
B = [[757, 412], [785, 365], [815, 340], [835, 290], [860, 252], [855, 236], [870, 234], [885, 228], [896, 226], [894, 212], [932, 196], [974, 212], [974, 232], [968, 252], [1010, 268], [1012, 254], [1024, 262], [1038, 260], [1036, 272], [1072, 290], [1088, 292], [1100, 304], [1122, 302], [1150, 306], [1164, 320], [1186, 320], [1186, 334], [1210, 340], [1242, 336], [1240, 356], [1258, 366], [1284, 386], [1310, 412], [1340, 440], [1376, 470], [1370, 486], [1342, 478], [1342, 606], [1348, 620], [1346, 642], [1206, 690], [1130, 746], [1090, 730], [1076, 700], [980, 656], [900, 630], [780, 566], [786, 440], [762, 434]]
z = wiel(B); gc = np.full((H, W), cv2.GC_BGD, np.uint8); gc[cv2.dilate(z, np.ones((11, 11), np.uint8)) > 0] = cv2.GC_PR_BGD; gc[z > 128] = cv2.GC_PR_FGD; gc[cv2.erode(z, np.ones((17, 17), np.uint8)) > 128] = cv2.GC_FGD; y0, y1, x0, x1 = [int(v * K) for v in (150, 770, 700, 1430)]
wyc = gc[y0:y1, x0:x1].copy(); cv2.grabCut(im[y0:y1, x0:x1], wyc, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK); q = z.copy(); q[y0:y1, x0:x1] = np.where((wyc == 1) | (wyc == 3), 255, 0); dol = wiel(R(700, 480, 1430, 780)); q = np.where(dol > 0, z, q)
q = cv2.morphologyEx(cv2.morphologyEx(q, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); cv2.imwrite(WY + '-chata.png', cv2.GaussianBlur(cv2.erode(q, np.ones((3, 3), np.uint8)), (0, 0), .8))
# 5. izba: klepisko z desek, ściany od środka (tynk i słupy z zewnątrz chaty, przyciemnione), komin schodzi z dachu na podłogę
F, Pr, L, T, WYS = np.float32([1130, 706]), np.float32([1336, 606]), np.float32([792, 562]), None, 128; T = L + Pr - F; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32) / K
A = np.stack([L - F, Pr - F], 1); Ai = np.linalg.inv(A); u = Ai[0, 0] * (xx - F[0]) + Ai[0, 1] * (yy - F[1]); v = Ai[1, 0] * (xx - F[0]) + Ai[1, 1] * (yy - F[1])   # u wzdłuż długiej ściany, v w głąb
o = np.zeros((H, W, 4), np.float32); n1 = cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 1.2) * 3; n2 = cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 14) * 22
nr = np.floor(v * 9.4); fr = v * 9.4 - nr; prz = np.modf(np.sin(nr * 12.9898) * 43758.5)[0]; ud = u * 2.6 + prz * 3; styk = np.minimum(ud - np.floor(ud), np.ceil(ud) - ud) * 130
sloj = np.sin((v * 9.4 * 7 + np.sin(u * 26 + nr * 2) * .5) * 3.1) * 3.2 + np.sin(u * 60 + nr * 7) * 1.5; ton = 1 + .2 * np.modf(np.sin((nr + np.floor(ud) * 7.3) * 78.233) * 9631.7)[0]
deska = np.stack([46 + sloj, 60 + sloj * 1.1, 74 + sloj * 1.2], -1) * ton[..., None]; rysa = np.clip(np.minimum(np.minimum(fr, 1 - fr) * 11, styk) / 1.5, 0, 1); deska *= (.28 + .72 * rysa)[..., None]
pod = (u >= 0) & (u <= 1) & (v >= 0) & (v <= 1); cien = np.clip(np.minimum((1 - u) * 3.2, (1 - v) * 2.4), 0, 1); o[pod, :3] = (deska * (.62 + .5 * cien + n2 * .012)[..., None] + n1[..., None])[pod]; o[pod, 3] = 1
def sciana(a, bb, xs, szer, baza, jas):   # ściana od a do bb: powtarzany kawałek muru z zewnątrz: xs początek, szer szerokość, baza(x) dolna krawędź
    t = (xx - a[0]) / (bb[0] - a[0]); dol = a[1] + (bb[1] - a[1]) * t; h = dol - yy; k = (xx - a[0]) / szer; i = np.floor(k); fr = k - i; fr = np.where(i % 2 < 1, fr, 1 - fr); sx = xs + fr * szer; sy = baza(sx) - h
    t_ = cv2.remap(im, (sx * K).astype(np.float32), (sy * K).astype(np.float32), cv2.INTER_CUBIC).astype(np.float32); sz = t_.mean(2, keepdims=True); t_ = sz * np.float32([.86, 1, 1.12]) * .75 + t_ * .25
    m = (t >= 0) & (t <= 1) & (h >= 0) & (h < WYS); o[m, :3] = (t_ * (jas * np.clip(.4 + h / 22, 0, 1) * np.clip(1.15 - h / 190, 0, 1))[..., None])[m]; o[m, 3] = np.clip((WYS - h) / 16, 0, 1)[m]
sciana(L, T, 1138, 58, lambda x: 703 - (x - 1130) * .485, .52); sciana(T, Pr, 1066, 66, lambda x: 706 - (1130 - x) * .426, .42)
# komin z paleniskiem pod dachową rurą
ko = np.float32([[898, 545], [898, 330], [960, 330], [960, 545], [932, 560]]); mk = wiel(ko) > 0; sy = 236 + np.mod(yy - 330, 48); s = cv2.remap(im, ((xx - 0) * K).astype(np.float32), (sy * K).astype(np.float32), cv2.INTER_CUBIC).astype(np.float32); o[mk, :3] = (s * (.42 + .2 * np.clip((yy - 380) / 160, 0, 1))[..., None])[mk]; o[mk, 3] = np.clip((yy - 392) / 40, 0, 1)[mk]
pal = cv2.GaussianBlur(wiel([[906, 548], [906, 512], [916, 502], [928, 508], [932, 518], [932, 558]]), (0, 0), 2) / 255.; o[..., :3] *= (1 - pal * .85)[..., None]
# na podłodze: słoma spadła ze strzechy i połamane deski spod drzwi
def rzut(q, dx, dy, jas, al):   # q: gdzie leży, (dx, dy): skąd brać
    a = (cv2.GaussianBlur(wiel(q), (0, 0), 2.2) / 255. * al * (o[..., 3] > .5))[..., None]; s = np.roll(np.roll(im, -int(round(dx * K)), 1), -int(round(dy * K)), 0).astype(np.float32) * jas; o[..., :3] = o[..., :3] * (1 - a) + s * a
rzut([[985, 540], [1010, 522], [1060, 528], [1085, 548], [1070, 566], [1020, 566]], -30, -90, .5, .9); rzut([[1120, 650], [1150, 640], [1190, 644], [1176, 664], [1140, 670]], -60, -230, .5, .85)
rzut([[1218, 590], [1250, 574], [1290, 594], [1290, 612], [1262, 620], [1240, 616]], -16, 86, .55, .9)
o[..., 3] = cv2.GaussianBlur(o[..., 3], (0, 0), 1) * 255; cv2.imwrite(WY + '-izba.png', np.clip(o, 0, 255).astype(np.uint8))
