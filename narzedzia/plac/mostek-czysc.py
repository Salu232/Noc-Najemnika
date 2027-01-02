# B2 Strumyk i mostek: czyszczenie wzorca b2_strumyk_mostek.jpeg przed wzorzec.py. python3 mostek-czysc.py <wzorzec.jpeg> <wynik.png>
# Wzorzec jest odbity w lustrze: w grze trakt idzie z lewej u góry (brama SE) w dół w prawo, a strumień z prawej u góry do jeziora. Wszystkie
# współrzędne po odbiciu. Znikają: nagłówek, podpisy z liniami, ognisko (na mapie są tylko 4 obozowe) i jego pomarańczowy blask.
import sys, cv2, numpy as np
im = cv2.imread(sys.argv[1])[:, ::-1].copy(); H, W = im.shape[:2]; K = W / 2000; rng = np.random.default_rng(4)
P = lambda p: (int(round(p[0] * K)), int(round(p[1] * K)))
def wiel(q, r=0): m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array([P(p) for p in q])], 255, cv2.LINE_AA); return cv2.GaussianBlur(m, (0, 0), r) if r else m
def kopia(q, dx, dy, r=4):   # kawałek obrazu z miejsca przesuniętego o (dx, dy)
    global im
    a = wiel(q, r)[..., None] / 255.; s = np.roll(np.roll(im, -int(round(dx * K)), 1), -int(round(dy * K)), 0); im = (im * (1 - a) + s * a).astype(np.uint8)
R = lambda x0, y0, x1, y1: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
LIN = [(368, 413, 464, 468), (358, 657, 454, 738), (387, 1000, 488, 928), (800, 730, 862, 800), (1228, 356, 1120, 486), (1387, 477, 1302, 546), (1602, 579, 1491, 561), (1437, 1006, 1563, 908)]
b, g, r = [im[..., i].astype(int) for i in range(3)]; m = np.zeros((H, W), np.uint8)
for x0, y0, x1, y1 in LIN: cv2.line(m, P((x0, y0)), P((x1, y1)), 255, 11)
m = cv2.bitwise_and(m, ((r - b > 14) & (r > 100)).astype(np.uint8) * 255); m = cv2.dilate(m, np.ones((5, 5), np.uint8))
for l in LIN: cv2.circle(m, P(l[2:]), 10, 255, -1); cv2.line(m, P(l[:2]), P(l[2:]), 255, 5)
for x0, y0, x1, y1 in [(794, 712, 805, 756), (120, 948, 141, 984)]: cv2.rectangle(m, P((x0, y0)), P((x1, y1)), 255, -1)   # skrawki ramek
im = cv2.inpaint(im, m, 5, cv2.INPAINT_TELEA)
kopia(R(1378, 440, 1566, 508), 18, 72, 7); kopia(R(1552, 440, 1612, 508), -36, 72, 7); kopia(R(1598, 440, 1674, 508), -150, 66, 7)          # „Uszkodzona barierka”: woda spod ramki
kopia(R(132, 953, 397, 1050), 255, 74, 7)                                              # „Kamieniste koryto”: woda
kopia([[118, 364], [377, 364], [377, 458], [118, 458]], 0, -100, 6)                    # „Kamień graniczny”: ciemny las
kopia(R(136, 610, 300, 706), 4, -104, 5); kopia(R(290, 610, 368, 706), -86, -106, 5)     # „Wierzby”: gałęzie wierzby
kopia([[634, 676], [738, 676], [742, 770], [634, 770]], -140, 14, 5)                  # „Zatopione koło”: skały brzegu
kopia([[728, 674], [808, 674], [806, 706], [792, 740], [728, 748]], 0, -80, 3)        # i kamienie przyczółka
kopia([[738, 748], [794, 738], [812, 772], [738, 772]], 120, -14, 4)                  # i woda pod łukiem
kopia(R(1228, 960, 1447, 1057), -14, -106, 6)                                            # „Błotnisty trakt”: trawa
q = 8; m2 = np.zeros((H, W), np.uint8); cv2.rectangle(m2, P((1594, 534)), P((1777, 628)), 255, -1); cv2.rectangle(m2, P((1216, 280)), P((1480, 374)), 255, -1); cv2.fillPoly(m2, [np.array([P(p) for p in [[1700, 640], [1820, 640], [1830, 830], [1700, 830]]])], 255)
ma = (cv2.resize(m2, (W // q, H // q), interpolation=cv2.INTER_AREA) > 0).astype(np.uint8) * 255; s = cv2.inpaint(cv2.resize(im, (W // q, H // q), interpolation=cv2.INTER_AREA), ma, 6, cv2.INPAINT_TELEA)
s = cv2.GaussianBlur(cv2.resize(s, (W, H), interpolation=cv2.INTER_CUBIC), (0, 0), 6); a = cv2.GaussianBlur(m2, (0, 0), 5)[..., None] / 255.; im = (im * (1 - a) + s * a).astype(np.uint8)   # „Omszały mostek” (ciemny las nad brzegiem), „Szybki nurt” i ognisko (i tak pod zanikiem)
f = im.astype(np.float32); po = wiel([[1430, 560], [2000, 560], [2000, 1125], [1430, 1125]], 26) / 255.; lum = f @ np.array([.114, .587, .299], np.float32)   # blask ogniska: pomarańcz → zwykła ziemia
nad = np.clip((f[..., 2] - f[..., 0] - 26) / 60, 0, 1) * po; cel = lum[..., None] * np.array([.86, .99, 1.06], np.float32); f = f * (1 - nad[..., None]) + cel * nad[..., None]
im = np.clip(f, 0, 255).astype(np.uint8); cv2.imwrite(sys.argv[2], im)
# maski roślin (zielone na niebieskim): trzciny i wierzba zasłaniają bohatera listkami, a nie kawałkiem wody
f = cv2.GaussianBlur(im, (0, 0), 1).astype(np.float32); zie = np.clip((np.maximum(f[..., 1], f[..., 2]) - f[..., 0] - 1) / 10, 0, 1)
for n, q in {'trzc1': [[326, 800], [360, 750], [440, 745], [480, 860], [440, 895], [345, 885]], 'trzc2': [[925, 960], [936, 880], [985, 845], [1056, 832], [1078, 890], [1072, 960], [1040, 1004], [945, 1004]], 'trzc3': [[676, 1125], [690, 1000], [770, 962], [845, 1005], [806, 1060], [786, 1125]],
             'trzc4': [[1512, 680], [1512, 590], [1555, 566], [1600, 566], [1652, 600], [1636, 684]], 'wierzba': [[-5, 515], [50, 486], [110, 464], [160, 480], [208, 508], [225, 528], [276, 545], [288, 586], [335, 602], [364, 636], [374, 700], [372, 760], [320, 880], [170, 840], [150, 960], [50, 930], [60, 830], [-5, 840]]}.items():
    a = cv2.morphologyEx(zie, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)) * (wiel(q, 1) / 255.)
    if n == 'wierzba': a = np.maximum(a, wiel([[92, 700], [130, 700], [190, 735], [140, 765], [128, 830], [150, 900], [60, 890], [88, 830], [98, 780], [70, 740]], 1) / 255.)
    cv2.imwrite(sys.argv[2].replace('.png', f'-{n}.png'), (a * 255).astype(np.uint8))
