# A1 Karawana (obóz 1): czyszczenie wzorca a1_karawana.jpeg przed wzorzec.py. python3 karawana-czysc.py <wzorzec.jpeg> <wynik.png>
# Punkty w pikselach podglądu 2000×1125. Rzeczy są wycinane po sylwetce (grabCut), podkład pod nimi uzupełniany, a kawałki wracają na swoje albo poprawione miejsce i w swojej skali
# (karawana-ksztalty.py). Znikają podpisy, płomienie, Starzec, totem (w grze stoi osobno na 480,4900) i las. Kowal i kowadło idą do osobnych obrazków (gra/rysowanie.js, stanowisko Kowala).
import sys, os, cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from importlib import import_module; KS = import_module('karawana-ksztalty').K
im = cv2.imread(sys.argv[1]); H, W = im.shape[:2]; K = W / 2000; rng = np.random.default_rng(5); WY = sys.argv[2][:-4]
P = lambda p: (int(round(p[0] * K)), int(round(p[1] * K)))
R = lambda x0, y0, x1, y1: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
def wiel(q, r=0): m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array([P(p) for p in q])], 255, cv2.LINE_AA); return cv2.GaussianBlur(m, (0, 0), r) if r else m
def kopia(q, dx, dy, r=4, jas=1):
    global im
    a = wiel(q, r)[..., None] / 255.; s = np.roll(np.roll(im, -int(round(dx * K)), 1), -int(round(dy * K)), 0); im = np.clip(im * (1 - a) + s.astype(np.float32) * jas * a, 0, 255).astype(np.uint8)
def gladko(m2, r=6, ziarno=1, jas=1, poza=None):   # miękkie wypełnienie z otoczenia; m2: maska
    global im
    q = 8; zr = m2 if poza is None else np.maximum(m2, poza); ma = (cv2.resize(zr, (W // q, H // q), interpolation=cv2.INTER_AREA) > 0).astype(np.uint8) * 255; s = cv2.inpaint(cv2.resize(im, (W // q, H // q), interpolation=cv2.INTER_AREA), ma, 6, cv2.INPAINT_TELEA)
    s = cv2.GaussianBlur(cv2.resize(s, (W, H), interpolation=cv2.INTER_CUBIC), (0, 0), 6); n = cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 1.3) * 11 + cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 7) * 40
    s = np.clip(s.astype(np.float32) * jas + (n[..., None] + BL) * ziarno, 0, 255); a = cv2.GaussianBlur(m2, (0, 0), r)[..., None] / 255.; im = (im * (1 - a) + s * a).astype(np.uint8)
def wielM(L): m = np.zeros((H, W), np.uint8); [cv2.fillPoly(m, [np.array([P(v) for v in p])], 255) for p in L]; return m
# faktura ubitego błota z wolnego kawałka placu (sam szczegół), powtórzona lustrem na całość
x0, y0, x1, y1 = [int(v * K) for v in (742, 742, 850, 850)]; t = im[y0:y1, x0:x1].astype(np.float32); t = t - cv2.GaussianBlur(t, (0, 0), 14); t = np.concatenate([t, t[:, ::-1]], 1); t = np.concatenate([t, t[::-1]], 0); t = np.clip(t, -26, 26); kaf = lambda t: np.tile(t, (H // t.shape[0] + 2, W // t.shape[1] + 2, 1)); m_ = cv2.resize(cv2.GaussianBlur(rng.normal(0, 1, (H // 16, W // 16)).astype(np.float32), (0, 0), 2.4), (W, H), interpolation=cv2.INTER_CUBIC); m_ = np.clip(m_ / m_.std() * 1.4 + .5, 0, 1)[..., None]; BL = (kaf(t)[:H, :W] * m_ + kaf(t[:, ::-1])[61:61 + H, 97:97 + W] * (1 - m_)) * .8
# 1. linie, kropki, ramki
LIN = [(929, 276, 1012, 338), (727, 417, 868, 551), (512, 450, 568, 487), (431, 609, 504, 660), (1388, 236, 1332, 272), (1636, 522, 1545, 464), (1473, 728, 1394, 780), (463, 999, 364, 951)]
RAM = [(662, 238, 928, 310), (614, 371, 828, 416), (369, 424, 512, 470), (207, 584, 431, 629), (1388, 208, 1615, 254), (1636, 491, 1841, 563), (1473, 690, 1705, 765), (1445, 959, 1675, 1004), (463, 965, 696, 1037)]
ml = np.zeros((H, W), np.uint8)
for a, b, c, d in LIN: cv2.line(ml, P((a, b + 1)), P((c, d + 1)), 255, 10); cv2.circle(ml, P((c, d)), 12, 255, -1)
im = cv2.inpaint(im, ml, 4, cv2.INPAINT_TELEA)
# 2. sylwetki
def sylwetka(q, zapas=10):
    z = wiel(q); xs = [v[0] for v in q]; ys = [v[1] for v in q]; a0, a1, b0, b1 = [int(v * K) for v in (min(xs) - 16, max(xs) + 16, min(ys) - 16, max(ys) + 16)]
    gc = np.full((H, W), cv2.GC_BGD, np.uint8); gc[cv2.dilate(z, np.ones((7, 7), np.uint8)) > 0] = cv2.GC_PR_BGD; gc[z > 128] = cv2.GC_PR_FGD; gc[cv2.erode(z, np.ones((zapas, zapas), np.uint8)) > 128] = cv2.GC_FGD
    w = gc[b0:b1, a0:a1].copy(); cv2.grabCut(im[b0:b1, a0:a1], w, None, np.zeros((1, 65)), np.zeros((1, 65)), 3, cv2.GC_INIT_WITH_MASK); w = np.where((w == 1) | (w == 3), 255, 0).astype(np.uint8)
    w = cv2.morphologyEx(cv2.morphologyEx(w, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); m = np.zeros((H, W), np.uint8); m[b0:b1, a0:a1] = w; return cv2.GaussianBlur(m, (0, 0), .8)
MA = {n: np.maximum.reduce([sylwetka(q, k.get('zapas', 10)) if not k.get('wprost') else wiel(q, 1) for q in k['w']]) for n, k in KS.items()}; org = im.copy()
# 3. podkład: ziemia pod przesuwanymi rzeczami, pod ogniem i podpisami
ruch = np.maximum.reduce([MA[n] for n, k in KS.items() if k.get('d') or k.get('s') or k.get('osobno')]); ruch = cv2.dilate((ruch > 40).astype(np.uint8) * 255, np.ones((15, 15), np.uint8))
CIEN = [[[498, 640], [612, 640], [650, 740], [745, 720], [752, 870], [740, 890], [600, 886], [540, 900], [400, 890], [372, 790], [392, 700], [440, 660]], [[712, 540], [840, 520], [848, 600], [720, 616]], [[700, 690], [735, 625], [880, 700], [870, 750], [800, 750]], [[948, 690], [1092, 620], [1140, 660], [1010, 750], [950, 730]], [[480, 455], [760, 455], [760, 600], [480, 600]], [[822, 580], [860, 560], [866, 480], [890, 470], [940, 470], [962, 560], [990, 590], [990, 660], [900, 690], [830, 660]]]
gladko(np.maximum(ruch, wielM(CIEN + [R(a - 8, b - 8, c + 8, d + 8) for a, b, c, d in (RAM[1], RAM[2], RAM[3])])), 6, 1, .96, poza=cv2.dilate((np.maximum(MA['woz'], MA['beczki-l']) > 40).astype(np.uint8) * 255, np.ones((9, 9), np.uint8)))
kopia(R(1464, 682, 1612, 773), 92, 84, 7); kopia(R(1437, 951, 1612, 1012), -170, -6, 7); kopia(R(455, 957, 704, 1045), 0, -84, 7)
ml = np.zeros((H, W), np.uint8)
for q in (R(1452, 672, 1625, 692), R(485, 1038, 712, 1058)): ml = np.maximum(ml, wielM([q]))
im = cv2.inpaint(im, ml, 5, cv2.INPAINT_TELEA); kopia(R(1448, 666, 1628, 698), 20, -60, 5); kopia(R(480, 1032, 716, 1062), 40, -44, 5)
b, g, r = [im[..., i].astype(int) for i in range(3)]; fio = cv2.dilate((((b - g) > 22) & ((r - g) > 14)).astype(np.uint8) * 255 & wielM([R(320, 860, 520, 1040)]), np.ones((21, 21), np.uint8)); gladko(np.maximum(fio, wielM([[[395, 895], [470, 895], [480, 985], [395, 985]]])), 7, 1, .95)
b, g, r = [im[..., i].astype(int) for i in range(3)]; gor = ((r > 165) & (r - b > 95)).astype(np.uint8) * 255; gor &= wielM([R(860, 370, 985, 640), R(400, 640, 760, 830), R(300, 800, 420, 960)]); im = cv2.inpaint(im, cv2.dilate(gor, np.ones((7, 7), np.uint8)), 4, cv2.INPAINT_TELEA)
# 4. las dookoła → ciemne poszycie, fioletowe znaki i totem też
KEEP = [[415, 432], [470, 392], [600, 372], [760, 352], [900, 336], [1000, 326], [1120, 330], [1230, 392], [1350, 398], [1440, 404], [1540, 380], [1640, 398], [1664, 450], [1610, 520], [1580, 610], [1610, 690], [1590, 780], [1600, 880], [1560, 960], [1420, 1000], [1240, 1030], [1080, 1080], [1000, 1125], [470, 1125], [500, 1050], [440, 1000], [414, 930], [372, 880], [340, 790], [350, 670], [372, 560]]
gladko(255 - wielM([KEEP]), 16, .55, .86)
# 5. kawałki wracają: d = przesunięcie, s = skala wokół punktu o
def przenies(i, k):
    s, (dx, dy), (ox, oy) = k.get('s', 1), k.get('d', (0, 0)), k.get('o', (0, 0)); A = np.float32([[s, 0, (ox * (1 - s) + dx) * K], [0, s, (oy * (1 - s) + dy) * K]]); return cv2.warpAffine(i, A, (W, H), flags=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC)
def popiol(i, sz, kol): L = cv2.GaussianBlur(np.minimum(i, 175).astype(np.float32).mean(2), (0, 0), 1)[..., None]; return L * sz * np.float32([.94, .98, 1.06]) + np.float32(kol)   # zar bez koloru
def cieplo(i, w):   # ciepła poświata ognia zdjęta (ogień w grze świeci sam)
    f = i.astype(np.float32); c = np.clip(f[..., 2] - f[..., 0] - 8, 0, 255) * w; f[..., 2] -= c; f[..., 1] -= c * .3; f[..., 0] += c * .15; return np.clip(f, 0, 255)
def elip(L, r=1): m = np.zeros((H, W), np.uint8); [cv2.ellipse(m, P((x, y)), P((a, b)), 0, 0, 360, 255, -1, cv2.LINE_AA) for x, y, a, b in L]; return cv2.GaussianBlur(m, (0, 0), r)
def nal(cel, src, m): a = m[..., None] / 255.; return (cel * (1 - a) + src * a).astype(np.uint8)
def kamien(cel, e, x, y, s, jas):   # kopia kamienia e (elipsa) w innym miejscu i skali
    A = np.float32([[s, 0, (x - e[0] * s) * K], [0, s, (y - e[1] * s) * K]]); return nal(cel, cv2.warpAffine(org, A, (W, H), flags=cv2.INTER_AREA) * jas, cv2.warpAffine(elip([e], .7), A, (W, H)))
# wygasłe palenisko: popiół, zwęglone polana i pełny krąg kamieni (tył był za płomieniem)
KA = [(844, 621, 13.5, 11.8), (855, 639.5, 15, 11.8), (881, 649, 15.8, 11.8), (910, 653, 16, 12.4), (938.5, 648.5, 15.4, 11.6), (959.5, 636.5, 15.4, 12), (970, 619.5, 13.6, 12.2), (957.5, 602.5, 12.6, 9.6), (855.5, 604.5, 12.6, 10)]; WN = (907, 617, 57, 36)
kr = nal(org, np.float32([24, 24, 26]) + BL * .35 + cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 2.2)[..., None] * 34, elip([WN], 2))
for e, x, y, s, js in ((8, 869, 593, .84, .8), (7, 945, 592, .84, .8), (2, 887, 587, .74, .72), (4, 929, 587, .74, .72), (3, 908, 585, .74, .7)): kr = kamien(kr, KA[e], x, y, s, js)
kr = nal(kr, popiol(org, .33, [9, 9, 10]), wiel([[857, 622], [889, 604], [896, 596], [905, 586], [914, 580], [917, 592], [934, 606], [955, 622], [946, 634], [926, 646], [904, 646], [880, 640], [868, 633]], 1.5)); kr = nal(kr, org, elip(KA, .7)); MA['krag'] = np.maximum(elip([WN], 1), elip(KA + [(869, 593, 10.5, 8.4), (945, 592, 10.5, 8), (887, 587, 11.6, 8.7), (929, 587, 11.4, 8.6), (908, 585, 11.8, 9)], .8))
# kuźnia polowa: wygaszona, płomień rysuje gra
pi = nal(org, popiol(org, .33, [8, 9, 13]), wiel([[651, 812], [652, 802], [660, 797], [662, 786], [700, 786], [702, 797], [708, 804], [708, 814], [698, 823], [682, 827], [664, 826]], 1.2))
for e, x, y, s, js in (((656.5, 795, 8.6, 6.4), 670, 791, 1, .82), ((707, 795, 8, 6.4), 695, 791, 1, .82), ((656.5, 795, 8.6, 6.4), 683, 789.5, .95, .76)): pi = kamien(pi, e, x, y, s, js)
MA['palenisko'] = np.maximum(MA['palenisko'], elip([(681, 806, 45, 21)], 1))
for n, k in KS.items():
    if k.get('osobno'): continue
    z = kr if n == 'krag' else pi if n == 'palenisko' else org; a = przenies(MA[n], k); MA[n] = a; q = przenies(z, k)
    if k.get('d') or k.get('s'): c = cv2.GaussianBlur(np.roll(a, int(7 * K), 0), (0, 0), 7 * K)[..., None] / 255.; im = (im * (1 - .5 * c)).astype(np.uint8)   # miękki cień pod przestawionym
    a = a[..., None] / 255.; im = (im * (1 - a) + q * a).astype(np.uint8)
# 6. złote koło na czerwonej plandece (o nim mówi bohater przy wozie)
g = np.zeros((H, W), np.uint8); c = P((1078, 372)); A = np.float32([[1, .16], [.30, 1.02]])
def pk(t, r_): v = A @ np.float32([np.cos(t) * r_, np.sin(t) * r_]); return (int(c[0] + v[0] * K), int(c[1] + v[1] * K))
for r_, gr in ((27, 5), (6, 5)): cv2.polylines(g, [np.array([pk(t, r_) for t in np.linspace(0, 6.283, 48)])], True, 255, gr, cv2.LINE_AA)
for j in range(8): cv2.line(g, pk(j * .7854, 6), pk(j * .7854, 27), 255, 4, cv2.LINE_AA)
b, gg, r = [im[..., i].astype(int) for i in range(3)]; czer = cv2.GaussianBlur(((r - gg > 18)).astype(np.float32), (0, 0), 1.5); a = (cv2.GaussianBlur(g, (0, 0), .9) / 255. * czer * .82 * np.clip(.75 + rng.normal(0, .12, (H, W)), .4, 1))[..., None]; L = im.mean(2, keepdims=True) / 82.; im = np.clip(im * (1 - a) + np.float32([64, 142, 192]) * np.clip(L, .5, 1.5) * a, 0, 255).astype(np.uint8)
# 7. poświata
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32) / K; w = .5 + .12 * np.exp(-(((xx - 880) / 260) ** 2 + ((yy - 640) / 170) ** 2)); im = cieplo(im, w).astype(np.uint8); cv2.imwrite(sys.argv[2], im)
for n in MA:
    if not KS[n].get('osobno'): cv2.imwrite(f'{WY}-{n}.png', MA[n])
# 8. Kowal i kowadło jako osobne obrazki w grafika/kurhan (rysuje je gra/kowal.js; ta sama barwa co wzorzec): kowal, kowadło bez iskier, iskry
def barwa(i): f = np.power(np.clip(i, 0, 255).astype(np.float32) / 255, .9) * 1.06; g = f.mean(2, keepdims=True); return np.clip((g + (f - g) * .84) * np.float32([.92, .98, 1.03]), 0, 1) * 255
hot = lambda i: np.clip((i[..., 2].astype(np.float32) - 150) / 70, 0, 1) * np.clip((i[..., 2].astype(np.float32) - i[..., 0] - 60) / 60, 0, 1)
KZ = {'kowal': cieplo(org, np.full((H, W), .3, np.float32)), 'kowadlo': org.copy()}; LICO = [[557, 750], [600, 731.5], [622, 727], [612, 741], [571, 757]]
h = (cv2.dilate(hot(org), np.ones((7, 7), np.uint8)) > .06).astype(np.uint8) * 255 & wielM([[[552, 752], [566, 700], [612, 700], [614, 744], [604, 776], [572, 776]]]); q = cv2.GaussianBlur(cv2.inpaint(org, h, 6, cv2.INPAINT_TELEA), (0, 0), .8)
li = wiel(LICO, .8)[..., None] / 255.; pl = np.float32([104, 108, 112]) + BL * .5 - 16 * np.clip((np.mgrid[0:H, 0:W][1][..., None] / K - 560) / 50, 0, 1); q = q * (1 - li) + pl * li; kr_ = np.zeros((H, W), np.uint8); cv2.polylines(kr_, [np.array([P(v) for v in LICO])], True, 255, 2, cv2.LINE_AA); kr_ = kr_[..., None] / 255. * .85; q = q * (1 - kr_) + np.float32([16, 17, 20]) * kr_
KZ['kowadlo'] = cieplo(q, np.full((H, W), .75, np.float32))
for n in ('kowal', 'kowadlo', 'iskry'):
    if n == 'iskry': a = hot(org) * wiel([[556, 752], [568, 700], [612, 700], [612, 744], [590, 754]], 2); r = org
    else: a = MA[n].astype(np.float32); r = barwa(KZ[n])
    ys, xs = np.where(a > 20); y0, y1, x0, x1 = ys.min() - 2, ys.max() + 3, xs.min() - 2, xs.max() + 3; cv2.imwrite(f'grafika/kurhan/kowal-{"kuznia" if n == "kowadlo" else "iskry" if n == "iskry" else "przy-kowadle"}.webp', np.dstack([r, a])[y0:y1, x0:x1].round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 92]); print(n, (x1 - x0, y1 - y0), 'lewy górny róg', round(x0 / K, 1), round(y0 / K, 1))
