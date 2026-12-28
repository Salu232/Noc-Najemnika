# v808: krew z dłoni: 4 krople (wiersz 0) i 4 smugi mgiełki (wiersz 1), komórka 96×48. python3 rana_krew.py <folder grafika>
import sys, cv2, numpy as np
from PIL import Image
r = np.random.default_rng(3); W, H = 96, 48; R = np.zeros((2 * H, 4 * W, 4), np.float32); yy, xx = np.mgrid[:H, :W].astype(np.float32); yy += .5; xx += .5
def sz(sx, sy): return cv2.resize(r.random((H // sy + 3, W // sx + 3)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) - .5
for k in range(4):   # kropla: gruby przód (z prawej), zwężony ogon
    dl = (12, 20, 30, 40)[k]; g = (13, 12, 10.5, 9)[k]; x0 = 48 + dl * .5; u = np.clip((x0 - xx) / dl, 0, 1); pr = g * (1 - u) ** (.55 + .25 * k); sr = 24 + 1.6 * np.sin(xx / 9 + k)
    q = np.where(xx <= x0, np.abs(yy - sr) - pr, np.hypot(xx - x0, yy - sr) - g); A = np.clip(.5 - q, 0, 1); rant = np.clip((q + 3.2) / 3, 0, 1)
    K = np.array([.40, .035, .04]) * (1 - .72 * rant[..., None]) * (1.12 - .30 * (yy[..., None] - 12) / 24); b = np.exp(-(((xx - x0 - 1) / 5) ** 2 + ((yy - sr + g * .42) / 2.2) ** 2)); K = K + np.array([.62, .30, .27]) * b[..., None]
    R[:H, k * W:k * W + W] = np.dstack([np.clip(K, 0, 1), A])
for k in range(4):   # mgiełka: poszarpana smuga jak tusz w wodzie
    d = 1 - np.hypot((xx - 48) / 44, (yy - 24) / 15); A = np.clip(d + 1.0 * sz(26, 9) + .55 * sz(11, 5), 0, 1) ** 1.5 * np.clip(d * 3, 0, 1); K = np.array([.27, .02, .025]) * (1 + .7 * sz(17, 7))[..., None]
    R[H:, k * W:k * W + W] = np.dstack([np.clip(K, 0, 1), np.clip(A * .9, 0, 1)])
Image.fromarray((R * 255).round().astype(np.uint8)).save(sys.argv[1] + '/rana-krew.webp', quality=92, method=6)
