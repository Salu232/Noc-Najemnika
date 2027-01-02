# v702 (runda 5 Groka, R5-05 i R5-07): Samotna Chata: znika malowana mgła na brzegach obrazka (jasna plama na trakcie przy płocie), a koleiny na wjeździe
# nie zaczynają się już od prostej pionowej kreski, tylko wchodzą postrzępionym brzegiem w udeptane podwórko. python3 chata-skraj.py <wz-chata.webp sprzed v702> <wynik.webp>
import sys, numpy as np, cv2
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(np.float32); H, W = a.shape[:2]; r = np.random.default_rng(702)
st = lambda p, q, v: (lambda k: k * k * (3 - 2 * k))(np.clip((v - p) / (q - p), 0, 1))
def szum(s): return cv2.resize(r.random((int(H / s) + 3, int(W / s) + 3)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) - .5
x, y = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32)); rgb = a[..., :3]; al = a[..., 3] / 255
# 1. wjazd: odbite koleiny wchodzą w podwórko
X = 1065; g = szum(46) * 90 + szum(17) * 60 + szum(7) * 26; L0 = cv2.GaussianBlur(rgb.mean(2), (0, 0), 1.0) - cv2.GaussianBlur(rgb.mean(2), (0, 0), 16)
odb = rgb.copy(); n = 200; odb[:, X - n:X] = rgb[:, X:X + n][:, ::-1]
q = st(0, 34, x - (X - 74) + g * .9) * (x < X) * st(838, 872, y) * st(1000, 965, y); q *= 1 - st(1000, 1006, x) * st(1032, 1026, x) * st(885, 892, y)   # słupek płotu zostaje
rgb = rgb * (1 - q[..., None]) + odb * q[..., None]
# 2. mgła przy brzegu: szara, gładka, bez rysunku
hsv = cv2.cvtColor((rgb / 255).clip(0, 1), cv2.COLOR_RGB2HSV); s = cv2.GaussianBlur(hsv[..., 1], (0, 0), 5); lum = rgb.mean(2); det = np.sqrt(cv2.GaussianBlur((lum - cv2.GaussianBlur(lum, (0, 0), 5)) ** 2, (0, 0), 7))
odl = cv2.distanceTransform((np.pad(al, 1) > .06).astype(np.uint8), cv2.DIST_L2, 5)[1:-1, 1:-1]
mg = st(.30, .16, s) * st(7.5, 3.5, det) * st(230, 90, odl); mg = cv2.GaussianBlur(mg, (0, 0), 9)
kal = np.zeros((H, W), np.float32); [cv2.fillPoly(kal, [np.int32(w)], 1) for w in ([[1610, 800], [1780, 690], [1960, 690], [1960, 890], [1610, 900]], [[1060, 1090], [1200, 1060], [1360, 1090], [1360, 1230], [1060, 1230]])]; mg *= 1 - cv2.GaussianBlur(kal, (0, 0), 10)   # kałuże też są gładkie, one zostają
m2 = st(.12, .5, mg + szum(24) * .22 + szum(8) * .12)
domek = cv2.GaussianBlur(((y < 640) & (x > 640) & (x < 1470)).astype(np.float32), (0, 0), 6)
al = al * (1 - m2 * (1 - domek))
# 3. brzeg całości postrzępiony, a nie rozmyty
al = al * st(6, 58, odl + (szum(30) * 60 + szum(9) * 34) * st(150, 60, odl)) ** .9 * (1 - domek) + al * domek
Image.fromarray(np.dstack([rgb, al * 255]).clip(0, 255).round().astype(np.uint8)).save(sys.argv[2], quality=92, alpha_quality=100, method=6)
