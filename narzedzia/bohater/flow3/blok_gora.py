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
# 28.12, 0:29 Sal: „bardziej chód niż na lekko zgiętej pozie” → obie nogi to ugięta noga z tego samego rysunku bloku, lewa odbita w lustrze i wysunięta do przodu (wyżej na obrazie)
B, bl = ark('blg/a1.jpeg'); o = np.dstack([A * 0, al * 0])
nad = lambda C, a, o: np.dstack([C * a[..., None] + o[..., :3] * (1 - a[..., None]), a + o[..., 3] * (1 - a)])
bl = bl * pole([(2058, 598), (2076, 618), (2066, 630), (2058, 641), (2048, 652), (2047, 660), (2051, 664), (2046, 680), (2012, 712), (2008, 760), (2110, 760), (2145, 640), (2145, 600), (2116, 570), (2108, 567), (2093, 578), (2078, 590)])
def noga(o, m): m = np.float32(m); return nad(cv2.warpAffine(B, m, (W, H), flags=cv2.INTER_CUBIC), cv2.warpAffine(bl.astype(np.float32), m, (W, H)), o)
Q = .95; X, Y = 2090, 600   # skala nóg i ich punkt stały (biodro)
o = noga(o, [[-Q, 0, 2 * 2014 - X + Q * X], [0, Q, Y - Q * Y - 42]])
o = noga(o, [[Q, 0, X - Q * X], [0, Q, Y - Q * Y - 18]])
# czarny cień pod rąbkiem, jak na rysunku
o = nad(A * 0 + 14, pole([(2052, 590), (2110, 560), (2113, 576), (2100, 590), (2084, 598), (2068, 600), (2056, 600)]), o)
o = nad(A, al, o); ys, xs = np.where(o[..., 3] > .5); M = np.float32([[SK, 0, 960 - 2005 * SK], [0, SK, 1020 - 735 * SK]])
Q = cv2.warpAffine(o.astype(np.float32), M, (1920, 1080), flags=cv2.INTER_CUBIC); a = Q[..., 3:].clip(0, 1); cv2.imwrite(WY + '/blok_gora_start.png', (Q[..., :3] + Z * (1 - a)).clip(0, 255).astype(np.uint8)); print(ys.min(), ys.max())
