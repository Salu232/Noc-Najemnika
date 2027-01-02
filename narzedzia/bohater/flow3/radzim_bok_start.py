# 28.12 (Sal: „to przygotuj"): klatka startowa do filmu Flow: Radzim idzie spokojnie bokiem. Klatka z jego filmu wedrowiec_krok.mp4 (62), ale ręka opuszczona, a szabla ostrzem w dół, jak w radzim_dol i radzim_gora.
# python3 radzim_bok_start.py <klatka filmu .png> <wynik radzim_bok_start.png>
import sys, numpy as np, cv2
RAMIE, OBROT, DLON, SZ = (647, 434), float(sys.argv[3]) if len(sys.argv) > 3 else 64, (721, 447), float(sys.argv[4]) if len(sys.argv) > 4 else 36
K = 3; X0, Y0, X1, Y1 = 470, 300, 860, 640
a = cv2.imread(sys.argv[1]).astype(np.float32)[Y0:Y1, X0:X1]
z = a[..., 1] - np.maximum(a[..., 0], a[..., 2]); al = 1 - np.clip((z - 14) / 50, 0, 1); a[..., 1] = np.minimum(a[..., 1], np.maximum(a[..., 0], a[..., 2]) + 3)
n, lb, st, _ = cv2.connectedComponentsWithStats((al > .4).astype(np.uint8)); al *= cv2.dilate((lb == 1 + np.argmax(st[1:, 4])).astype(np.uint8), np.ones((5, 5), np.uint8))
P = np.dstack([a * al[..., None], al * 255]); H, W = al.shape
P = cv2.GaussianBlur(cv2.resize(P, (W * K, H * K), interpolation=cv2.INTER_CUBIC).clip(0, 255), (0, 0), 1.1); A = np.clip((cv2.GaussianBlur(P[..., 3], (0, 0), 2.6) / 255 - .5) / .3 + .55, 0, 1); C = P[..., :3] / np.maximum(P[..., 3:], 30) * 255; w = cv2.erode((P[..., 3] > 235).astype(np.float32), np.ones((3, 3), np.uint8)); b = cv2.GaussianBlur(C * w[..., None], (0, 0), 2) / np.maximum(cv2.GaussianBlur(w, (0, 0), 2), .02)[..., None]; w = cv2.GaussianBlur(w, (0, 0), 1)[..., None]; C = C * w + np.minimum(b, 60) * .55 * (1 - w)
P = np.dstack([C * A[..., None], A * 255]).clip(0, 255)
pk = lambda x, y: ((x - X0) * K, (y - Y0) * K)
def wiel(*p, r=.8): m = np.zeros((H * K, W * K), np.uint8); cv2.fillPoly(m, [np.int32([pk(*q) for q in p])], 255); return cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), r)[..., None]
nad = lambda d, g: g + d * (1 - g[..., 3:] / 255)
def obr(o, c, kat, prz=(0, 0)):
    M = cv2.getRotationMatrix2D(pk(*c), -kat, 1); M[0, 2] += prz[0] * K; M[1, 2] += prz[1] * K; return cv2.warpAffine(o, M, (W * K, H * K), flags=cv2.INTER_CUBIC).clip(0, 255), M
REKA = wiel((650, 417), (657, 424), (667, 433), (675, 437), (688, 436), (700, 437), (711, 436), (722, 432), (729, 434), (731, 440), (733, 446), (729, 453), (722, 457), (713, 458.5), (704, 455.5), (692, 463), (687, 459), (674, 460), (664, 458), (655, 451), (646, 443), (640, 435), (645, 423))
SZABLA = wiel((708, 422), (716, 422), (722, 431), (726, 431), (790, 340), (806, 335), (806, 352), (736, 437), (743, 446), (738, 451), (735, 452), (730, 459), (722, 463), (714, 462), (710, 470), (700, 470), (700, 460), (709, 455), (716, 459), (726, 456), (732, 447), (724, 440), (714, 429))
PLASZCZ = wiel((655, 408), (649, 420), (641, 433), (633, 445), (622, 464), (612, 490), (598, 540), (530, 600), (530, 380), (640, 380))
reka, szabla = P * REKA * (1 - SZABLA * 0), P * SZABLA
# ostrze narysowane od nowa wzdłuż krzywizny (powiększenie z filmu robiło z niego piłę): środek, szerokość i barwa wygładzone wzdłuż klingi
g0 = np.array(pk(729.5, 435.)); u = np.array([.68, -.733]); u /= np.linalg.norm(u); v = np.array([-u[1], u[0]]); yy, xx = np.mgrid[0:H * K, 0:W * K].astype(np.float32); t = (xx - g0[0]) * u[0] + (yy - g0[1]) * u[1]; q = (xx - g0[0]) * v[0] + (yy - g0[1]) * v[1]; ma = (P[..., 3] > 128) & (abs(q) < 60) & (t > 0); TT = int(t[ma].max()); Tk = np.arange(2, TT - 1)
br = [np.percentile(q[ma & (abs(t - k) < 1.5)], [1, 99]) for k in Tk]; lo, hi = np.array(br).T; w = np.where(Tk > TT - 45, 4., 1.); lo, hi = [np.poly1d(np.polyfit(Tk, h, 5, w=w)) for h in (lo, hi)]
prz = np.linspace(0, 1, 41); sr = np.array([[cv2.getRectSubPix(P[..., :3].astype(np.float32), (1, 1), tuple(float(c) for c in g0 + u * k + v * (lo(k) + (hi(k) - lo(k)) * p)))[0, 0] for p in prz] for k in Tk], np.float32); sr = cv2.GaussianBlur(sr, (0, 0), sigmaX=1, sigmaY=14, borderType=cv2.BORDER_REPLICATE)
l_, h_ = lo(t), hi(t); sz = np.maximum(h_ - l_, .5); pq = (q - l_) / sz; KL = cv2.remap(sr, (np.clip(pq, 0, 1) * 40).astype(np.float32), np.clip(t - 2, 0, len(Tk) - 1).astype(np.float32), cv2.INTER_LINEAR); od = np.minimum(q - l_, h_ - q); KA = np.clip(od / 1.4 + .6, 0, 1) * np.clip(t / 3, 0, 1) * np.clip((TT - t) / 2, 0, 1); KL = KL * np.clip(od / 5, .1, 1)[..., None] * 1.12
klinga = np.dstack([KL * KA[..., None], KA * 255]).clip(0, 255).astype(np.float32); szabla = nad(szabla * (1 - np.clip((t - 1) / 3, 0, 1) * (abs(q) < 40))[..., None], klinga)
B = P * (1 - np.maximum(REKA, SZABLA)); B[:, (700 - X0) * K:][:(480 - Y0) * K] = 0
# pierś pod ręką: pikowany kaftan przeniesiony z dołu, z ciemnym brzegiem z przodu
PIERS = wiel((640, 415), (657, 411), (663, 420), (665, 432), (664, 445), (663, 462), (640, 466), (622, 462), (630, 440)); T = np.float32([[1, 0, 1 * K], [0, 1, -20 * K]]); kaf = cv2.warpAffine(P, T, (W * K, H * K)); kaf2 = cv2.warpAffine(P, np.float32([[1, 0, 1 * K], [0, 1, -34 * K]]), (W * K, H * K))
gr = np.clip((np.arange(H * K) / K + Y0 - 436) / 6, 0, 1)[:, None, None]; kaf = kaf * gr + kaf2 * (1 - gr); kaf = kaf[..., :3] / np.maximum(kaf[..., 3:], 40) * 255 * .8; kaf = np.where(kaf.sum(-1, keepdims=True) < 20, np.float32([22, 27, 31]), kaf)
br = cv2.GaussianBlur((PIERS[..., 0] > .5).astype(np.float32), (0, 0), 3.2); kaf = kaf * np.clip((br - .5) / .35, .12, 1)[..., None]; piers = np.dstack([kaf * PIERS, PIERS * 255])
O = nad(piers, B)
r2, M = obr(reka, RAMIE, OBROT, (1, -2)); d = M @ np.array([*pk(*DLON), 1]); s2 = cv2.warpAffine(szabla, cv2.getRotationMatrix2D(pk(*DLON), -(OBROT + SZ), 1) + np.array([[0, 0, d[0] - pk(*DLON)[0]], [0, 0, d[1] - pk(*DLON)[1]]]), (W * K, H * K), flags=cv2.INTER_CUBIC).clip(0, 255)
cien = cv2.GaussianBlur(np.roll(r2[..., 3], (4, -5), (0, 1)), (0, 0), 5)[..., None] / 255 * .5; O[..., :3] *= 1 - cien
yy, xx = np.mgrid[0:H * K, 0:W * K]; bark = np.clip((17 - np.hypot(xx / K + X0 - 650, yy / K + Y0 - 432)) / 2, 0, 1)[..., None]; O = nad(O, s2); O = nad(O, r2); O = nad(O, reka * bark)   # bark zostaje na swoim miejscu, pod nim opuszczona ręka

O = nad(O, P * PLASZCZ * (1 - REKA))
# białe dziurki w płaszczu
j = ((O[..., :3].min(-1) > 70) & (O[..., 3] > 200)).astype(np.uint8); j[:, (610 - X0) * K:] = 0; j[:(520 - Y0) * K] = 0; j = cv2.GaussianBlur(cv2.dilate(j, np.ones((9, 9), np.uint8)).astype(np.float32), (0, 0), 1.5)[..., None]; O[..., :3] = O[..., :3] * (1 - j) + np.float32([26, 24, 22]) * j
bl = cv2.GaussianBlur(O, (0, 0), 2.2); O[..., :3] = np.clip(O[..., :3] + .7 * (O[..., :3] - bl[..., :3]) * (O[..., 3:] > 250), 0, 255)
n, lb, st, _ = cv2.connectedComponentsWithStats((O[..., 3] > 100).astype(np.uint8)); O *= cv2.dilate((lb == 1 + np.argmax(st[1:, 4])).astype(np.uint8), np.ones((7, 7), np.uint8))[..., None]
ys, xs = np.where(O[..., 3] > 128); cx = (640 - X0) * K; T = np.float32([[1, 0, 960 - cx], [0, 1, 985 - ys.max()]]); O = cv2.warpAffine(O, T, (1920, 1080)); cv2.imwrite(sys.argv[2], (O[..., :3] + np.float32([64, 177, 0]) * (1 - O[..., 3:] / 255)).clip(0, 255).astype(np.uint8)); print(ys.min(), ys.max(), xs.min(), xs.max())
