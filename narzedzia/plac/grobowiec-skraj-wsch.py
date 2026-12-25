# v711 (runda 7 Groka, R7-02): malowana mgła za wschodnią ścianą i balustradą tarasu Grobowca ustępuje trawie gry. Tak samo jak grobowiec-skraj.py z v703.
# python3 grobowiec-skraj-wsch.py <wz-grobowiec.webp sprzed v711> <wynik.webp>
import sys, numpy as np, cv2
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(np.float32); H, W = a.shape[:2]; r = np.random.default_rng(711)
st = lambda p, q, v: (lambda k: k * k * (3 - 2 * k))(np.clip((v - p) / (q - p), 0, 1))
def szum(s): return cv2.resize(r.random((int(H / s) + 3, int(W / s) + 3)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) - .5
def wiel(l, b): m = np.zeros((H, W), np.float32); cv2.fillPoly(m, [np.int32(l)], 1); return cv2.GaussianBlur(m, (0, 0), b)
rgb = a[..., :3]; al = a[..., 3] / 255
zew = wiel([(2010, 0), (2010, 396), (2222, 440), (2230, 520), (2130, 640), (2250, 660), (2300, 700), (W, 760), (W, 0)], 2.5)      # wszystko na zewnątrz ściany i balustrady (kreska muru zostaje)
gl = wiel([(1950, 0), (1950, 420), (2200, 470), (2230, 560), (2290, 600), (W, 640), (W, 0)], 14); zn = st(.3, .7, gl + szum(34) * .5 + szum(11) * .3) * zew
hsv = cv2.cvtColor(rgb / 255, cv2.COLOR_RGB2HSV); s = cv2.GaussianBlur(hsv[..., 1], (0, 0), 6); lum = rgb.mean(2); det = np.sqrt(cv2.GaussianBlur((lum - cv2.GaussianBlur(lum, (0, 0), 5)) ** 2, (0, 0), 8))
mg = cv2.GaussianBlur(st(.34, .2, s) * st(8.5, 4., det), (0, 0), 8) * zew; zn = np.maximum(zn, st(.15, .6, mg + szum(34) * .3 + szum(11) * .16) * zew)
al = al * (1 - cv2.GaussianBlur(zn, (0, 0), 1.2)); print('ubyło', round(float((a[..., 3] / 255 - al).sum() / (a[..., 3] / 255).sum()), 3))
Image.fromarray(np.dstack([rgb, al * 255]).clip(0, 255).round().astype(np.uint8)).save(sys.argv[2], quality=92, alpha_quality=100, method=6)
