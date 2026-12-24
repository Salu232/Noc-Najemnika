# v694: dół malunku Karawany kończył się prostą linią, a malowany trakt nagle przechodził w koleiny gry. Dolny i zachodni skraj gaśnie teraz szarpaną granicą w trawę,
# a trakt gry wchodzi na malunek z daleka (drogiWierzch w kurhan.js). python3 karawana-skraj.py <wejście> <wyjście>
import sys, numpy as np, cv2
from PIL import Image
r = np.random.default_rng(694); a = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).copy(); H, W = a.shape[:2]
st = lambda p, q, v: (lambda k: k * k * (3 - 2 * k))(np.clip((v - p) / (q - p), 0, 1))
szum = lambda sx, sy: cv2.resize(r.random((H // sy + 3, W // sx + 3)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) - .5
# odległość od przezroczystego skraju malunku, liczona tylko dla dołu i lewego boku
d = cv2.distanceTransform((cv2.copyMakeBorder(a[..., 3], 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=0) > 100).astype(np.uint8), cv2.DIST_L2, 5)[1:-1, 1:-1]
x, y = np.meshgrid(np.arange(W), np.arange(H)); g = szum(150, 80) * 120 + szum(44, 30) * 60 + szum(7, 20) * 34
gdzie = np.maximum(st(860, 1010, y) * (1 - st(1250, 1500, x)), (1 - st(190, 330, x)) * st(560, 700, y))
f = st(34, 104, d + g); a[..., 3] = (a[..., 3] * (1 - gdzie * (1 - f))).round().astype(np.uint8)
Image.fromarray(a).save(sys.argv[2], quality=92, alpha_quality=100, method=6)
