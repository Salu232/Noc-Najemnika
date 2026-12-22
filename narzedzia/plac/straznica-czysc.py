# B6 Ruiny strażnicy: czyszczenie wzorca b6_ruiny straznica.jpeg przed wzorzec.py. python3 straznica-czysc.py <wzorzec.jpeg> <wynik.png>
# Znikają podpisy z liniami, namalowane płomienie (żywe rysuje gra/plomien.js) i skrzynia (w grze stoi prawdziwa, otwierana). Dół obrazu dostaje 90 px zapasu.
# Obok obrazu zostają: -wzgorze.png (sylwetka wzgórza na tle nieba), -wnetrze.png (izba na dole wieży, widać ją po wejściu).
import sys, cv2, numpy as np
im = cv2.imread(sys.argv[1]); H, W = im.shape[:2]; K = W / 2000; rng = np.random.default_rng(3); WY = sys.argv[2][:-4]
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
    s = cv2.GaussianBlur(cv2.resize(s, (W, H), interpolation=cv2.INTER_CUBIC), (0, 0), 6); n = cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 1.3) * 11 + cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 7) * 40; s = np.clip(s.astype(np.float32) * jas + n[..., None] * ziarno, 0, 255); a = cv2.GaussianBlur(m2, (0, 0), r)[..., None] / 255.; im = (im * (1 - a) + s * a).astype(np.uint8)
R = lambda x0, y0, x1, y1: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
# 1. linie i kropki, potem złote ramki (żeby nie wracały w kopiach)
LIN = [(448, 281, 554, 327), (389, 467, 471, 509), (1203, 253, 1113, 354), (1461, 360, 1342, 470), (1603, 485, 1480, 565), (1710, 626, 1630, 673), (1642, 975, 1555, 901), (441, 857, 537, 910), (1223, 1025, 1139, 868)]
b, g, r = [im[..., i].astype(int) for i in range(3)]; m = np.zeros((H, W), np.uint8)
for l in LIN: cv2.line(m, P(l[:2]), P(l[2:]), 255, 11)
m = cv2.dilate(cv2.bitwise_and(m, ((r - b > 10) & (r > 110)).astype(np.uint8) * 255), np.ones((3, 3), np.uint8))
for l in LIN: cv2.line(m, P(l[:2]), P(l[2:]), 255, 5); cv2.circle(m, P(l[2:]), 10, 255, -1)
for q in [(223, 818, 441, 896), (1223, 987, 1455, 1065), (1642, 945, 1834, 1024), (1603, 445, 1830, 524), (1461, 320, 1684, 399)]: cv2.rectangle(m, P(q[:2]), P(q[2:]), 255, 9)
im = cv2.inpaint(im, m, 5, cv2.INPAINT_TELEA)
# 2. podpisy na ziemi: „Skaliste Wzgórze” (stopa skał i trawa), „Zwalone Kamienie” (urwisko)
kopia([[212, 850], [330, 838], [452, 838], [452, 906], [212, 906]], 560, 142, 7); kopia([[330, 846], [452, 842], [452, 906], [330, 906]], 420, 108, 8)
kopia([[212, 806], [452, 806], [452, 838], [400, 850], [330, 846], [212, 856]], 132, -46, 5, .8)
kopia(R(1212, 978, 1346, 1078), -132, 24, 8, .95); kopia(R(1330, 976, 1466, 1078), 0, 24, 9, .85, lustro=1254)
kopia([[1104, 346], [1120, 366], [1160, 320], [1146, 302]], 24, 15, 3)   # ślad linii na dachu składzika
# 3. płomienie: przy drzwiach dwa łuczywa i kosz
bb, gg, rr = [im[..., i].astype(int) for i in range(3)]; og = np.zeros((H, W), np.uint8)
for x0, y0, x1, y1 in [(702, 545, 724, 594), (820, 512, 842, 558), (680, 672, 722, 714)]: og[int(y0 * K):int(y1 * K), int(x0 * K):int(x1 * K)] = 255
kopia(R(700, 544, 725, 590), -3, -52, 3, 1.05); kopia([[818, 512], [842, 512], [842, 548], [834, 556], [822, 556]], 30, 4, 4, .95); kopia([[678, 670], [724, 670], [722, 704], [712, 712], [690, 712], [680, 704]], 52, 2, 5, .95)
bb, gg, rr = [im[..., i].astype(int) for i in range(3)]; og = cv2.dilate((((rr - bb > 95) & (rr > 175)).astype(np.uint8) * 255) & og, np.ones((9, 9), np.uint8)); im = cv2.inpaint(im, og, 6, cv2.INPAINT_TELEA)
q = np.maximum.reduce([wiel(R(660, 540, 760, 640), 34), wiel(R(650, 660, 750, 740), 34), wiel(R(800, 510, 850, 580), 22)])[..., None] / 255.; L_ = im.astype(np.float32).max(2, keepdims=True); im = np.clip(im * (1 - q * (1 - np.where(L_ > 88, (88 + (L_ - 88) * .55) / np.maximum(L_, 1), 1))), 0, 255).astype(np.uint8)   # blask przygaszony
# 4. skrzynia w składziku: ciemna ściana i klepisko
kopia([[1022, 398], [1090, 398], [1090, 434], [1064, 444], [1030, 436], [1024, 420]], 66, -4, 3, .75); kopia([[1022, 424], [1092, 424], [1092, 452], [1056, 466], [1024, 446]], 22, 34, 4, .72)
# 5. zapas u dołu: trawa i mgła pod głazem i urwiskiem
ZP = int(90 * K); im = cv2.copyMakeBorder(im, 0, ZP, 0, 0, cv2.BORDER_REFLECT_101); H += ZP
kopia([[140, 1116], [440, 1116], [440, 1230], [140, 1230]], 24, -108, 8, .95); kopia([[420, 1118], [500, 1112], [610, 1116], [610, 1230], [420, 1230]], 430, -122, 9, .95); kopia([[590, 1116], [700, 1112], [770, 1128], [770, 1230], [590, 1230]], 268, -120, 9, .95); kopia([[750, 1132], [960, 1132], [960, 1230], [750, 1230]], 100, -130, 9, .9)
gladko([[[930, 1118], [2010, 1100], [2010, 1230], [930, 1230]]], 14, .6)
cv2.imwrite(sys.argv[2], im)
# 6. sylwetka wzgórza: ostra na tle nieba, u dołu i po bokach gaśnie w mgle
B = [[345, 645], [368, 612], [395, 597], [412, 590], [413, 550], [420, 522], [435, 513], [446, 518], [447, 535], [456, 527], [456, 505], [485, 491], [494, 498], [494, 513], [503, 508], [503, 480], [535, 468], [536, 440], [536, 395], [532, 350], [535, 290], [536, 255], [545, 250], [546, 240], [565, 226], [580, 228], [592, 240], [594, 247], [605, 247], [625, 235], [640, 220], [660, 216], [682, 218], [686, 228], [700, 236], [703, 244], [715, 252], [724, 262], [727, 272], [740, 280], [742, 295], [750, 305], [757, 302], [765, 310], [766, 282],
     [774, 278], [776, 276], [789, 274], [800, 285], [802, 296], [808, 305], [811, 320], [813, 338], [818, 345], [818, 370], [816, 400], [817, 440], [826, 437], [826, 425], [848, 412], [868, 417], [868, 428], [876, 424], [876, 402], [910, 386], [935, 378], [938, 375], [924, 367], [938, 352], [965, 345], [1035, 310], [1040, 302], [1098, 286], [1104, 300], [1110, 307], [1185, 345], [1222, 365], [1220, 372], [1212, 385], [1228, 380], [1254, 392], [1254, 405], [1270, 412], [1270, 430], [1285, 440], [1296, 430], [1312, 410],
     [1325, 402], [1347, 393], [1372, 403], [1385, 420], [1395, 455], [1400, 478], [1420, 480], [1435, 500], [1470, 510], [1500, 520], [1522, 550], [1532, 578], [1560, 590], [1580, 608], [1592, 650], [1606, 700], [1625, 730], [1645, 755], [1660, 800], [1690, 900], [1690, 1210], [200, 1210], [200, 860], [240, 770], [310, 720]]
z = wiel(B); gc = np.full((H, W), cv2.GC_BGD, np.uint8); gc[cv2.dilate(z, np.ones((13, 13), np.uint8)) > 0] = cv2.GC_PR_BGD; gc[z > 128] = cv2.GC_PR_FGD; gc[cv2.erode(z, np.ones((13, 13), np.uint8)) > 128] = cv2.GC_FGD; y0, y1, x0, x1 = [int(v * K) for v in (190, 800, 300, 1720)]
wyc = gc[y0:y1, x0:x1].copy(); cv2.grabCut(im[y0:y1, x0:x1], wyc, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK); q = z.copy(); q[y0:y1, x0:x1] = np.where((wyc == 1) | (wyc == 3), 255, 0); q = cv2.morphologyEx(cv2.morphologyEx(q, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
q = cv2.GaussianBlur(cv2.erode(q, np.ones((3, 3), np.uint8)), (0, 0), .9).astype(np.float32)
OKNA = [[[603, 318], [605, 285], [612, 275], [620, 284], [621, 311]], [[670, 303], [671, 278], [678, 266], [686, 280], [687, 303]]]   # przez okna korony wieży widać las, a nie niebo wzorca
for o in OKNA: q *= 1 - wiel(o, .8) / 255.
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32) / K; zan = np.clip((1010 - yy - np.clip(xx - 1450, 0, 400) * .75 - np.clip(380 - xx, 0, 200) * 2.2) / 120, 0, 1); q *= zan * zan * (3 - 2 * zan); lew = np.clip((xx - 262 + np.clip(720 - yy, 0, 200)) / 100, 0, 1); q *= lew * lew * (3 - 2 * lew)
cv2.imwrite(WY + '-wzgorze.png', q.astype(np.uint8))
# 7. izba na dole wieży: mur od środka (kawałki spomiędzy okien korony, zawinięte wokół izby) i kamienna posadzka z dziedzińca
CX, CY, RX, RY, WYS = 678, 590, 115, 52, 82; o = np.zeros((H, W, 4), np.float32); th = np.arccos(np.clip((xx - CX) / RX, -1, 1)); tyl = CY - RY * np.sin(th); h_ = tyl - yy
D_ = np.degrees(th); T_ = D_ % 48; T_ = np.where(T_ < 24, T_, 48 - T_); ks = np.radians(np.where((D_ // 48) % 2 < 1, 60 + T_, 95 + T_ * 21 / 24)); sx = CX + RX * np.cos(ks); sy = 385 - RY * np.sin(ks) - np.abs((h_ + 88) % 176 - 88)   # w górę do 88 px, dalej odbicie
mur = cv2.remap(im, (sx * K).astype(np.float32), (sy * K).astype(np.float32), cv2.INTER_CUBIC).astype(np.float32); osw = .42 + .3 * np.sin(th) * np.clip(1 - h_ / WYS, 0, 1); osw = osw * np.clip(.35 + h_ / 16, 0, 1)
pod = np.roll(np.roll(im, -int(247 * K), 1), -int(92 * K), 0).astype(np.float32); el = np.hypot((xx - CX) / RX, (yy - CY) / RY); osp = (.62 - .32 * np.clip(el, 0, 1) ** 3)
wm = ((h_ >= 0) & (h_ < WYS) & (np.abs(xx - CX) < RX)); o[..., :3] = np.where(wm[..., None], mur * osw[..., None], pod * osp[..., None]); o[..., 3] = np.where(wm, np.clip((WYS - h_) / 14, 0, 1), el < 1); o[..., 3] = np.where((yy > tyl) & (yy < CY), np.abs(xx - CX) < RX, o[..., 3])
o[..., 3] = cv2.GaussianBlur(o[..., 3], (0, 0), 1.2) * 255; cv2.imwrite(WY + '-wnetrze.png', np.clip(o, 0, 255).astype(np.uint8))
