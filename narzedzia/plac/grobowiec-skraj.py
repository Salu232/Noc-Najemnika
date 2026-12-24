# v703 (runda 5b Groka, R5b-03: „jasna, rozmyta szaro-biała plama podłoża przed arkadą kolumnady”): malowana mgła na zewnątrz kolumnady Grobowca ustępuje trawie gry
# (żywa mgła zostaje, kładzie ją gra). python3 grobowiec-skraj.py <wz-grobowiec.webp sprzed v703> <wynik.webp>
import sys, numpy as np, cv2
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(np.float32); H, W = a.shape[:2]; r = np.random.default_rng(703)
st = lambda p, q, v: (lambda k: k * k * (3 - 2 * k))(np.clip((v - p) / (q - p), 0, 1))
def szum(s): return cv2.resize(r.random((int(H / s) + 3, int(W / s) + 3)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) - .5
P = lambda q: [int(round((q[0] - 4343.7) / .90774)), int(round((q[1] - 3170.8) / .98214))]   # świat -> obrazek
rgb = a[..., :3]; al = a[..., 3] / 255
hsv = cv2.cvtColor(rgb / 255, cv2.COLOR_RGB2HSV); s = cv2.GaussianBlur(hsv[..., 1], (0, 0), 6); lum = rgb.mean(2); det = np.sqrt(cv2.GaussianBlur((lum - cv2.GaussianBlur(lum, (0, 0), 5)) ** 2, (0, 0), 8))
zew = np.zeros((H, W), np.float32); cv2.fillPoly(zew, [np.int32([P(q) for q in [(4300, 3100), (5570, 3100), (5545, 3425), (5270, 3590), (5150, 3600), (4830, 3790), (4660, 3890), (4470, 4000), (4300, 4040)]])], 1); zew = cv2.GaussianBlur(zew, (0, 0), 9)
mg = cv2.GaussianBlur(st(.34, .2, s) * st(8.5, 4.0, det), (0, 0), 8) * zew
gl = np.zeros((H, W), np.float32); cv2.fillPoly(gl, [np.int32([P(q) for q in [(4300, 3100), (5545, 3100), (5520, 3400), (5250, 3560), (5130, 3575), (4800, 3745), (4640, 3820), (4460, 3880), (4300, 3900)]])], 1)   # za kolumnadą znika wszystko, także obrysy murów (stoją w zasłonach)
gl = st(.3, .7, cv2.GaussianBlur(gl, (0, 0), 16) + szum(34) * .5 + szum(11) * .3); zn = np.maximum(st(.15, .6, mg + szum(34) * .3 + szum(11) * .16) * zew, gl)
al = al * (1 - cv2.GaussianBlur(zn, (0, 0), 1.5))
print('ubyło', round(float((a[..., 3] / 255 - al).sum() / (a[..., 3] / 255).sum()), 3))
Image.fromarray(np.dstack([rgb, al * 255]).clip(0, 255).round().astype(np.uint8)).save(sys.argv[2], quality=92, alpha_quality=100, method=6)
