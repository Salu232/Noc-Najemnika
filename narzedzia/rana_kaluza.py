# v807: kałuża krwi pod Raną (300×130), kształt z szumu, żeby nie była owalem. python3 rana_kaluza.py <folder grafika>
import sys, cv2, numpy as np
from PIL import Image
r = np.random.default_rng(4); W, H = 300, 130; yy, xx = np.mgrid[:H, :W].astype(np.float32)
def sz(s): return cv2.resize(r.random((H // s + 3, W // s + 3)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) - .5
d = 1 - np.hypot((xx - 150) / 128, (yy - 62) / 47) + .55 * sz(44) + .28 * sz(18) + .10 * sz(7); br = np.clip(np.minimum(np.minimum(xx, W - 1 - xx) / 26, np.minimum(yy, H - 1 - yy) / 14), 0, 1)
A = np.clip(d * 7, 0, 1) * br; gr = np.clip(d * 2.2, 0, 1); gy = cv2.GaussianBlur(cv2.Sobel(gr, cv2.CV_32F, 0, 1, ksize=5), (0, 0), 2)
K = np.array([.115, .016, .018]) * (.75 + .5 * gr)[..., None] + np.array([.42, .10, .09]) * np.clip(gy * .10 - .05, 0, .6)[..., None] + np.array([.30, .12, .11]) * np.clip(sz(26) * 3 - .75, 0, .5)[..., None] * gr[..., None]
for _ in range(9): x, y, q = r.uniform(24, 276), r.uniform(18, 112), r.uniform(1.5, 4); m = np.clip(q - np.hypot(xx - x, (yy - y) * 1.9) + .5, 0, 1); A = np.maximum(A, m * .9)
Image.fromarray((np.dstack([np.clip(K, 0, 1), A * .94]) * 255).astype(np.uint8)).save(sys.argv[1] + '/rana-kaluza.webp', quality=90)
