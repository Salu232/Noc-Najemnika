# v809: krew z dłoni do Rany, z filmu Sala (Flow, krew_lot.mp4, 72 klatki PNG). Komórka 504×96, 8 kolumn × 9 wierszy. python3 rana_krew.py <folder klatek> <folder grafika>
import sys, glob, cv2, numpy as np
from PIL import Image
f = sorted(glob.glob(sys.argv[1] + '/*.png')); X0, X1, SR = 38, 1246, 360; WY = (X1 - X0) * 96 / 504
R = np.zeros((9 * 96, 8 * 504, 4), np.float32)
for i, p in enumerate(f[:72]):
    I = cv2.imread(p).astype(np.float32) / 255; B, G, C = I[..., 0], I[..., 1], I[..., 2]; tlo = np.median(I[:60].reshape(-1, 3), 0)
    a = np.clip(1 - (G - np.maximum(C, B)) / (tlo[1] - max(tlo[0], tlo[2])), 0, 1); A = np.clip((a - .05) / .80, 0, 1)
    K = np.clip((I - tlo * (1 - a[..., None])) / np.maximum(a[..., None], .10), 0, 1)[..., ::-1]
    m = np.clip(1 - A, 0, 1)[..., None] ** .6; K = K * (1 - m) + np.array([.30, .03, .035]) * m   # mgiełka i brzegi: kolor krwi, bez zieleni
    K[..., 1] = np.minimum(K[..., 1], K[..., 0] * .62); K = np.clip(K, 0, 1)
    P = np.dstack([K * A[..., None], A]); y0 = SR - WY / 2
    P = cv2.resize(P[int(y0):int(y0 + WY), X0:X1], (504, 96), interpolation=cv2.INTER_AREA)
    al = P[..., 3:]; P[..., :3] = np.where(al > .004, P[..., :3] / np.maximum(al, .004), 0); y, x = i // 8 * 96, i % 8 * 504; R[y:y + 96, x:x + 504] = P
Image.fromarray((np.clip(R, 0, 1) * 255).round().astype(np.uint8)).save(sys.argv[2] + '/rana-krew.webp', quality=88, method=6)
