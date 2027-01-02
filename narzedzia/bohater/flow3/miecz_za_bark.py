# Ładowanie tyłem: miecz leży nad prawym barkiem i idzie do tyłu, czyli do nas (Sal, 28.12, 1:05: „on powinien być z tyłu”). Miecz rysowany na futrze, a nie za nim; ostrze lekko szersze ku nam.
# python3 miecz_za_bark.py <klatka z rekaw.py> <wyjście> [kąt] [x jelca] [y jelca] [długość]
import sys, cv2, numpy as np
P, W = sys.argv[1:3]; KAT, GX, GY, DL = [float(v) for v in (sys.argv[3:7] + ['27', '1108', '464', '1.06'][len(sys.argv) - 3:])]
A = cv2.imread(P).astype(np.float32); h, s = A.shape[:2]; Z = np.array([64, 177, 0.])
def pole(p, b=.6): m = np.zeros((h * 4, s * 4), np.uint8); cv2.fillPoly(m, [(np.array(p) * 4).astype(int)], 255); return cv2.GaussianBlur(cv2.resize(m, (s, h), interpolation=cv2.INTER_AREA), (0, 0), b) / 255.
d = A[..., 1] - np.maximum(A[..., 0], A[..., 2]); al = 1 - np.clip((d - 22) / 60, 0, 1); C = A.copy(); C[..., 1] = np.minimum(C[..., 1], np.maximum(C[..., 0], C[..., 2]) + 8)
miecz = [(1157, 436), (1172, 436), (1180, 452), (1386, 306), (1404, 312), (1402, 352), (1200, 506), (1190, 512), (1200, 528), (1196, 540), (1184, 541), (1174, 520), (1172, 505), (1166, 490), (1160, 478)]
dlon = [(1140, 478), (1152, 474), (1161, 478), (1167, 491), (1173, 506), (1174, 520), (1166, 519), (1160, 502), (1150, 484)]
mm, mr = al * pole(miecz), al * 0; ba = al * (1 - pole(miecz, .5)) * (1 - pole(dlon, .5)); ba[430:545, 1174:1210] *= 1 - pole([(1172, 430), (1210, 430), (1210, 520), (1186, 541), (1177, 522)], .5)[430:545, 1174:1210]
C = np.where((al < .75)[..., None], np.minimum(C, 20), C)   # brzegi bez zieleni
ob = np.zeros((h, s)); ob[465:535, 1140:1200] = 1; ba = np.where((ob > 0) & (ba < .45), 0, ba); ob[513:] = 0; sk = (ob > 0) & (C[..., 2] - C[..., 0] > 38); C = np.where(sk[..., None], np.float32([18, 20, 24]), C)   # resztki dłoni
st = ((mm > .5) & (C.mean(2) > 48) & (C[..., 2] - C[..., 0] < 12) & (C[..., 1] - C[..., 2] < 12)).astype(np.uint8); st = cv2.morphologyEx(st, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); nn, lb, sx, _ = cv2.connectedComponentsWithStats(st); st = (lb == 1 + sx[1:, 4].argmax()).astype(np.uint8)
yy, xx = np.mgrid[:h, :s]; gl = ((xx - 1177) * .796 - (yy - 489) * .605) > 12   # głownia: brzeg z rysunku; jelec: stal + równy czarny obrys
mm = np.where(gl, mm, cv2.GaussianBlur(cv2.dilate(st, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))).astype(np.float32), (0, 0), .7)); C = np.where(((pole(miecz) > .5) & (st == 0) & ~gl)[..., None], np.minimum(C.mean(2, keepdims=True), 16), C)
c0 = np.array([1177., 489]); kier = np.array([1394., 324]) - c0; L = np.hypot(*kier); e = kier / L; n = np.array([-e[1], e[0]]); r = np.radians(KAT); f = np.array([np.cos(r), -np.sin(r)]); g = np.array([-f[1], f[0]]); G = np.array([GX, GY])
sr = [c0 + n * v + e * u for u, v in ((-20, -50), (-20, 50), (L, 50), (L, -50))]; do = [G + g * v * k + f * u * DL for u, v, k in ((-20, -50, 1), (-20, 50, 1), (L, 50, 1.35), (L, -50, 1.35))]
T = cv2.getPerspectiveTransform(np.float32(sr), np.float32(do)); w = lambda a, M: cv2.warpPerspective(a.astype(np.float32), M, (s, h), flags=cv2.INTER_CUBIC)
prz = np.float32([[1, 0, GX - 1177 + 4], [0, 1, GY - 489 + 3], [0, 0, 1]]); O = np.ones_like(A) * Z
def na(O, K, a): a = a.clip(0, 1)[..., None]; return K * a + O * (1 - a)
def kl(M, a): p = w(np.dstack([C * a[..., None], a]), M); return p[..., :3] / np.maximum(p[..., 3:], 1e-3), p[..., 3]
O = na(O, *kl(prz, mr)); O = na(O, C, ba); K, a = kl(T, mm); ci = cv2.GaussianBlur(np.roll(a, (9, -3), (0, 1)), (0, 0), 3) * .5 * ba; O = O * (1 - ci.clip(0, 1)[..., None]); O = na(O, K, a)
cv2.imwrite(W, O.clip(0, 255).astype(np.uint8))
