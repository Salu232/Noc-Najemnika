# v703 (runda 5 Groka, R5-09: „niemal idealnie okrągły pierścień błota wokół ogniska”): w brzeg kręgu wchodzi trawa gry językami i pojedynczymi wyrwami, środek z popiołem zostaje.
# python3 krag-skraj.py <ognisko-krag.webp sprzed v703> <wynik.webp>
import sys, numpy as np, cv2
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(np.float32); H, W = a.shape[:2]; r = np.random.default_rng(709)
st = lambda p, q, v: (lambda k: k * k * (3 - 2 * k))(np.clip((v - p) / (q - p), 0, 1))
def szum(sx, sy): return cv2.resize(r.random((int(H / sy) + 3, int(W / sx) + 3)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) - .5
x, y = np.meshgrid(np.arange(W), np.arange(H)); d = np.hypot((x - W * .505) / (W * .44), (y - H * .5) / (H * .44))
n = d + szum(105, 74) * .62 + szum(34, 26) * .34 + szum(6, 15) * .22
a[..., 3] *= st(1.02, .72, n) * (.55 + .45 * st(.95, .5, n))
Image.fromarray(a.clip(0, 255).round().astype(np.uint8)).save(sys.argv[2], quality=92, alpha_quality=100, method=6)
