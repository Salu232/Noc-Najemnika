# B3 Jezioro: czyszczenie wzorca b3_jezioro.jpeg przed wzorzec.py. python3 jezioro-czysc.py <wzorzec.jpeg> <wynik.png>
# Znikają: nagłówek, podpisy z liniami, pomarańczowe jagody i liście, namalowana skrzynia (w grze stoi tu Skrzynia-4 z łupem). Wygasłe palenisko zostaje (bez ognia).
import sys, cv2, numpy as np
im = cv2.imread(sys.argv[1]); H, W = im.shape[:2]; K = W / 2000; rng = np.random.default_rng(3)
P = lambda p: (int(round(p[0] * K)), int(round(p[1] * K)))
def wiel(q, r=0): m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array([P(p) for p in q])], 255, cv2.LINE_AA); return cv2.GaussianBlur(m, (0, 0), r) if r else m
def kopia(q, dx, dy, r=4, jas=1):   # kawałek obrazu z miejsca przesuniętego o (dx, dy), jas: rozjaśnienie
    global im
    a = wiel(q, r)[..., None] / 255.; s = np.roll(np.roll(im, -int(round(dx * K)), 1), -int(round(dy * K)), 0); im = np.clip(im * (1 - a) + s.astype(np.float32) * jas * a, 0, 255).astype(np.uint8)
def gladko(L, r=6, ziarno=1):   # miękkie wypełnienie z otoczenia (mgła, ciemny las)
    global im
    q = 8; m2 = np.zeros((H, W), np.uint8)
    for p in L: cv2.fillPoly(m2, [np.array([P(v) for v in p])], 255)
    ma = (cv2.resize(m2, (W // q, H // q), interpolation=cv2.INTER_AREA) > 0).astype(np.uint8) * 255; s = cv2.inpaint(cv2.resize(im, (W // q, H // q), interpolation=cv2.INTER_AREA), ma, 6, cv2.INPAINT_TELEA)
    s = cv2.GaussianBlur(cv2.resize(s, (W, H), interpolation=cv2.INTER_CUBIC), (0, 0), 6); n = cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 1.3) * 11 + cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 7) * 40; s = np.clip(s.astype(np.float32) + n[..., None] * ziarno, 0, 255); a = cv2.GaussianBlur(m2, (0, 0), r)[..., None] / 255.; im = (im * (1 - a) + s * a).astype(np.uint8)
R = lambda x0, y0, x1, y1: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
LIN = [(766, 514, 702, 597), (942, 601, 885, 633), (1422, 267, 1338, 360), (1601, 350, 1533, 404), (1655, 480, 1560, 502), (1548, 662, 1462, 615), (1586, 860, 1500, 815), (366, 917, 238, 669)]
b, g, r = [im[..., i].astype(int) for i in range(3)]; m = np.zeros((H, W), np.uint8)
for x0, y0, x1, y1 in LIN: cv2.line(m, P((x0, y0)), P((x1, y1)), 255, 11)
m = cv2.dilate(cv2.bitwise_and(m, ((r - b > 14) & (r > 100)).astype(np.uint8) * 255), np.ones((5, 5), np.uint8))
for l in LIN: cv2.circle(m, P(l[2:]), 10, 255, -1); cv2.line(m, P(l[:2]), P(l[2:]), 255, 5)
im = cv2.inpaint(im, m, 5, cv2.INPAINT_TELEA)
f = im.astype(np.float32); po = np.maximum(wiel(R(0, 330, 130, 560), 8), wiel(R(1660, 280, 1990, 470), 10)) / 255.; lum = f @ np.array([.114, .587, .299], np.float32)   # pomarańczowe jagody, liście i kropka na pniu → zgaszona zieleń
nad = np.clip((f[..., 2] - f[..., 1] - 7) / 16, 0, 1) * po; f = f * (1 - nad[..., None]) + lum[..., None] * np.array([.78, 1.03, .98], np.float32) * nad[..., None]; im = np.clip(f, 0, 255).astype(np.uint8)
gladko([R(114, 217, 390, 330)]); gladko([R(1406, 187, 1606, 298)]); gladko([R(1584, 289, 1864, 401)]); gladko([R(1568, 808, 1765, 924)], 8, .15)   # „Czarne Rozlewisko”, „Stara Łódź”, „Skrzynia”, „Niska Mgła”: mgła i ciemny las
kopia(R(1640, 426, 1742, 532), -1068, -10, 9, .62); kopia(R(1806, 426, 1898, 532), -1232, -12, 9, .6); kopia(R(1728, 436, 1822, 532), -1708, 300, 9, 1.05)   # „Wygasłe Ognisko”: trawa spod ramki
kopia(R(1592, 336, 1700, 401), -4, 62, 7); kopia(R(1690, 346, 1864, 401), -76, 58, 8)                  # dół „Skrzyni”: trawa
kopia(R(300, 902, 558, 1012), 262, 6, 9)                                                                    # „Błotnista Ścieżka”: ciemna woda
kopia(R(928, 560, 1173, 636), 6, 80, 9)                                                                      # „Pal Cumowniczy”: woda
kopia(R(667, 424, 742, 520), -92, -6, 6); kopia(R(732, 424, 796, 520), -130, -6, 6); kopia(R(780, 470, 928, 520), 40, 62, 8); kopia(R(780, 424, 928, 480), -60, -76, 8)   # „Zrujnowany Pomost”: trawa z lewej, dalej i tak wpływa strumień
kopia([[1534, 656], [1760, 656], [1760, 716], [1534, 716]], 6, 58, 7); kopia([[1538, 614], [1700, 614], [1700, 664], [1538, 664]], -182, -8, 5); kopia([[1690, 640], [1756, 620], [1756, 664], [1690, 664]], -240, -8, 5)   # „Kępy Trzcin”: woda spod ramki i nasada trzcin z sąsiedniej kępy
kopia([[1448, 440], [1466, 368], [1500, 362], [1584, 378], [1588, 440]], 118, 14, 6); kopia([[1448, 430], [1588, 430], [1588, 462], [1545, 484], [1500, 476], [1458, 464]], 108, 45, 6)          # skrzynia: trawa i ubita ziemia
zr = [(1090, 215), (1010, 240), (960, 262), (830, 330), (760, 372)]   # ścieżka od traktu do paleniska: ziemia z namalowanej ścieżki
for i, (x, y) in enumerate([(1640, 190), (1636, 214), (1630, 238), (1622, 262), (1614, 286), (1605, 310), (1597, 334), (1588, 358), (1578, 382), (1566, 406), (1552, 430)]):
    sx, sy = zr[i * 2 % 5]; r = 27 + 3 * (i % 3); kopia([[x + r * 1.15 * np.cos(t), y + r * .7 * np.sin(t)] for t in np.linspace(0, 6.28, 20)], sx - x, sy - y, 9)
for q in (R(1690, 618, 1744, 631), R(1806, 374, 1880, 390), R(1745, 433, 1822, 448)): im = cv2.inpaint(im, wiel(q), 4, cv2.INPAINT_TELEA)
cv2.imwrite(sys.argv[2], im)
# maski trzcin (źdźbła zielone na wodzie i na ziemi, kłosy brązowe): bohatera zasłaniają listki, a nie kawałek brzegu
f = cv2.GaussianBlur(im, (0, 0), .8).astype(np.float32); B, G, R_ = f[..., 0], f[..., 1], f[..., 2]
zdz = np.clip((G - B - 6) / 10, 0, 1) * np.clip((G - R_ + 3) / 5, 0, 1); klos = np.clip((R_ - B - 30) / 12, 0, 1); klos = np.where(cv2.GaussianBlur(klos, (0, 0), 3) > .25, klos, 0)
for n, q in {'trzl': [[300, 700], [312, 648], [352, 636], [440, 640], [452, 610], [476, 615], [490, 660], [520, 650], [525, 720], [500, 752], [430, 775], [345, 772]], 'trzl2': [[205, 860], [212, 800], [250, 765], [312, 830], [312, 868]], 'trz1': [[925, 380], [940, 310], [1100, 260], [1115, 330], [1100, 400], [1082, 440], [1080, 466], [945, 456]],
             'trz2': [[1085, 400], [1100, 260], [1160, 205], [1420, 235], [1490, 300], [1485, 420], [1390, 400], [1388, 335], [1370, 324], [1250, 350], [1170, 380]], 'trzp': [[1305, 470], [1325, 380], [1370, 360], [1418, 372], [1446, 440], [1440, 480], [1400, 490], [1320, 492]],
             'trzd1': [[1200, 560], [1205, 510], [1230, 458], [1290, 465], [1310, 520], [1288, 588], [1215, 588]], 'trzd2': [[1280, 540], [1350, 520], [1400, 500], [1480, 500], [1505, 560], [1500, 652], [1330, 645], [1290, 620]], 'trzd3': [[1558, 620], [1585, 545], [1640, 560], [1690, 580], [1790, 590], [1770, 640], [1740, 664], [1565, 664]]}.items():
    m = wiel(q, 1) / 255.; a = np.maximum(cv2.morphologyEx(zdz, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)), klos if n != 'trz2' else 0) * m; yy = np.arange(H)[:, None] / K; dno = max(v[1] for v in q)
    a = np.maximum(a, np.clip((yy - dno + 34) / 20, 0, 1) * cv2.GaussianBlur((a > .5).astype(np.float32), (0, 0), 5) * 1.6 * m)   # u nasady kępa jest gęsta i ciemna
    cv2.imwrite(sys.argv[2].replace('.png', f'-{n}.png'), (np.clip(a, 0, 1) * 255).astype(np.uint8))
