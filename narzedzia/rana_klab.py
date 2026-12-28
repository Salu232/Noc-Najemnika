# v810: kłąb śluzu i kości (portal Rana). Film Sala klab_rusza.mp4 (96 klatek PNG) + obrazek klab_lezy.jpeg (dół kałuży, który film uciął).
# python3 rana_klab.py <folder klatek> <klab_lezy.jpeg> <folder grafika>  ->  rana-klab.webp: 48 klatek 288×176, 8 kolumn; ostatni, 7. wiersz: bryła w locie
import sys, glob, cv2, numpy as np
from PIL import Image
X0, X1, Y0, Y1, W, H = 205, 1075, 244, 776, 288, 176
O = cv2.resize(cv2.imread(sys.argv[2]), (1280, 1280), interpolation=cv2.INTER_AREA)[280:280 + 800].astype(np.float32) / 255
def klucz(I):
    tlo = np.median(I[:60].reshape(-1, 3), 0); B, G, R = I[..., 0], I[..., 1], I[..., 2]
    a = np.clip(1 - (G - np.maximum(R, B)) / (tlo[1] - max(tlo[0], tlo[2])), 0, 1); A = np.clip((a - .30) / .55, 0, 1)
    C = np.clip((I - tlo * (1 - a[..., None])) / np.maximum(a[..., None], .15), 0, 1); C[..., 1] = np.minimum(C[..., 1], np.maximum(C[..., 2], C[..., 0]) * 1.0); return np.dstack([C[..., ::-1], A])
KO = klucz(O); f = sorted(glob.glob(sys.argv[1] + '/*.png')); w = np.clip((np.arange(800) - 672) / 34, 0, 1)[:, None, None]
def kom(P):
    P = P.copy(); P[..., :3] *= P[..., 3:]; P = cv2.resize(P[Y0:Y1, X0:X1], (W, H), interpolation=cv2.INTER_AREA); al = P[..., 3:]; P[..., :3] = np.where(al > .004, P[..., :3] / np.maximum(al, .004), 0); return P
R = np.zeros((7 * H, 8 * W, 4), np.float32); K = []
for i, p in enumerate(f[::2]):
    F = np.zeros((800, 1280, 4), np.float32); F[:720] = klucz(cv2.imread(p).astype(np.float32) / 255); K.append(F * (1 - w) + KO * w); R[i // 8 * H:i // 8 * H + H, i % 8 * W:i % 8 * W + W] = kom(K[-1])
# bryła w locie: kopiec bez kałuży, od dołu domknięty swoim ciemniejszym odbiciem
yy, xx = np.mgrid[:800, :1280].astype(np.float32); cx, sr = 640, 575
for n, i in enumerate((0, 14, 26, 34)):
    G = K[i].copy(); D = np.zeros_like(G); src = np.clip((sr - (np.arange(800) - sr) * 1.5), 0, 799).astype(int); D = G[src].copy(); D[..., :3] *= .5
    M = np.where(yy[..., None] < sr, G, D); r = np.hypot((xx - cx) / 275, (yy - sr) / np.where(yy < sr, 330, 150)); kat = np.arctan2(yy - sr, xx - cx); br = 1 + .06 * np.sin(kat * 5 + n) + .05 * np.sin(kat * 9 + 2 * n)
    M[..., 3] *= np.clip((br - r) / .05, 0, 1); rant = np.clip((r - br + .12) / .1, 0, 1)[..., None] * (yy[..., None] > sr - 60); M[..., :3] *= 1 - .75 * rant; R[6 * H:, n * W:n * W + W] = kom(M)
R[..., :3] *= .92
Image.fromarray((np.clip(R, 0, 1) * 255).round().astype(np.uint8)).save(sys.argv[3] + '/rana-klab.webp', quality=88, method=6)
