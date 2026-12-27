# Klatka startowa bloku tyłem (Sal, 28.12, 0:02: „ale blok góra ma za długie nogi”): góra z rysunku bloku (blg/a1), obie nogi z rysunku ładowania tyłem (g7/a2), ta sama skala arkuszy.
# python3 blok_gora.py <folder z arkuszami> <folder wyjścia>
import sys, numpy as np, cv2
S, WY = sys.argv[1:3]; SK = 1.4; Z = np.array([64, 177, 0.]); H, W = 1664, 2496
def ark(p):
    A = cv2.imread(f'{S}/{p}').astype(np.float32); d = A[..., 1] - np.maximum(A[..., 0], A[..., 2]); al = 1 - np.clip((d - 22) / 60, 0, 1)
    A[..., 1] = np.minimum(A[..., 1], np.maximum(A[..., 0], A[..., 2]) + 8); return A, al
def pole(p): m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array(p)], 255); return cv2.GaussianBlur(m, (0, 0), .7) / 255.
A, al = ark('blg/a1.jpeg'); c, lb, st, _ = cv2.connectedComponentsWithStats((al > .4).astype(np.uint8)); i = np.bincount(lb[300:500, 1950:2050].ravel(), minlength=c)[1:].argmax() + 1
al = al * cv2.dilate((lb == i).astype(np.uint8), np.ones((5, 5), np.uint8))
al = al * (1 - pole([(2017, 647), (2021, 646), (2027, 639), (2033, 643), (2036, 655), (2039, 666), (2042, 663), (2048, 640), (2050, 603), (2056, 602), (2062, 592), (2071, 592), (2077, 598), (2080, 585), (2085, 585), (2091, 591), (2093, 578), (2099, 576), (2105, 580), (2108, 568), (2113, 568), (2119, 572), (2125, 571), (2170, 571), (2170, 780), (1990, 780), (1990, 660)]))
# 28.12, 0:36 Sal: „nie tak wygląda postawa” (kolana na boki) → nogi z rysunku chodu z ładowaniem tyłem (chg/a2, dół środek): kolana do przodu, tylna stopa na palcach
B, bl = ark('chg/a2.jpeg'); o = np.dstack([A * 0, al * 0])
nad = lambda C, a, o: np.dstack([C * a[..., None] + o[..., :3] * (1 - a[..., None]), a + o[..., 3] * (1 - a)])
def noga(o, pol, dx, dy): m = np.float32([[1, 0, dx], [0, 1, dy]]); a = bl * pole(pol); return nad(cv2.warpAffine(B, m, (W, H)), cv2.warpAffine(a.astype(np.float32), m, (W, H)), o)
o = noga(o, [(1068, 1410), (1075, 1398), (1086, 1389), (1096, 1398), (1102, 1414), (1108, 1426), (1096, 1450), (1110, 1480), (1095, 1497), (1060, 1485), (1040, 1455), (1058, 1415)], 864, -763)
o = noga(o, [(1206, 1351), (1215, 1343), (1224, 1330), (1231, 1325), (1240, 1317), (1251, 1310), (1290, 1325), (1290, 1400), (1280, 1475), (1200, 1490), (1175, 1482), (1175, 1440), (1192, 1385), (1200, 1362)], 862, -752)
# czarny cień pod rąbkiem, jak na rysunku
o = nad(A * 0 + 14, pole([(2052, 590), (2110, 560), (2113, 576), (2100, 590), (2084, 598), (2068, 600), (2056, 600)]), o)
o = nad(A, al, o); ys, xs = np.where(o[..., 3] > .5); M = np.float32([[SK, 0, 960 - 2005 * SK], [0, SK, 1020 - 735 * SK]])
Q = cv2.warpAffine(o.astype(np.float32), M, (1920, 1080), flags=cv2.INTER_CUBIC); a = Q[..., 3:].clip(0, 1); cv2.imwrite(WY + '/blok_gora_start.png', (Q[..., :3] + Z * (1 - a)).clip(0, 255).astype(np.uint8)); print(ys.min(), ys.max())
