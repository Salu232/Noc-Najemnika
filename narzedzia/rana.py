# v807: arkusze Rany. python3 rana.py <folder z klatkami filmu otwarcia f001.png…> <folder grafika>
# rana-otwarcie.webp: 8 kolumn, klatka 190×422, 32 klatki. rana-zrenice.webp: 8 kolumn × 2 wiersze, 16 kierunków patrzenia (0 = w prawo, dalej zgodnie z zegarem)
import sys, os, cv2, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from rana_klatki import klatka
we, wy = sys.argv[1:3]; X0, X1, Y0, Y1 = 70, 620, 40, 1262; W, H = 190, 422
KL = [1] + list(range(20, 82, 2))
def zmniejsz(q):
    p = q[Y0:Y1, X0:X1]; g = cv2.resize(np.dstack([p[..., :3] * p[..., 3:], p[..., 3:]]).astype(np.float32), (W, H), interpolation=cv2.INTER_AREA); a = g[..., 3:]
    C = g[..., :3] / np.maximum(a, 1e-3); C = np.clip(C + .5 * (C - cv2.GaussianBlur(C, (0, 0), .9)), 0, 1); return (np.dstack([C, a]) * 255).round().astype(np.uint8)
def arkusz(L, nazwa, kol=8, **k):
    R = np.zeros(((len(L) + kol - 1) // kol * H, kol * W, 4), np.uint8)
    for n, q in enumerate(L): R[n // kol * H:n // kol * H + H, n % kol * W:n % kol * W + W] = q
    Image.fromarray(R).save(os.path.join(wy, nazwa), method=6, **k); print(nazwa, R.shape, os.path.getsize(os.path.join(wy, nazwa)))
if __name__ == '__main__':
    arkusz([zmniejsz(klatka(cv2.imread(f'{we}/f{i:03d}.png'))) for i in KL], 'rana-otwarcie.webp', quality=86, alpha_quality=90)
    I = cv2.imread(f'{we}/f096.png'); hsv = cv2.cvtColor(I, cv2.COLOR_BGR2HSV); oko = ((hsv[..., 2] > 118) & (hsv[..., 1] < 75)).astype(np.uint8); oko[:, :190] = 0; oko[:, 505:] = 0
    oko = cv2.morphologyEx(cv2.morphologyEx(oko, cv2.MORPH_CLOSE, np.ones((9, 9))), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))); n, L, st, ce = cv2.connectedComponentsWithStats(oko)
    E = [(k, *ce[k], st[k, 2], st[k, 3]) for k in range(1, n) if st[k, 4] > 230]; print('oczu', len(E)); yy, xx = np.mgrid[:1280, :720].astype(np.float32); Z = []
    for d in range(16):
        a = d / 16 * 2 * np.pi; C = np.zeros((1280, 720, 3), np.float32); A = np.zeros((1280, 720), np.float32)
        for k, x, y, w, h in E:
            M = cv2.GaussianBlur((L == k).astype(np.float32), (0, 0), 1.2); r = max(min(w, h) * .36, 7.5); cx, cy = x + np.cos(a) * w * .2, y + np.sin(a) * h * .2; q = np.hypot(xx - cx, yy - cy)
            te = np.clip(r - q + .5, 0, 1) * M; zr = np.clip(r * .6 - q + .5, 0, 1); bl = np.clip(r * .2 - np.hypot(xx - cx + r * .32, yy - cy + r * .36) + .5, 0, 1)
            K = np.array([.30, .15, .10]) * (1.35 - .75 * np.clip(q / r, 0, 1))[..., None]; K = K * (1 - zr[..., None]) + .012; K = K * (1 - bl[..., None]) + .9 * bl[..., None]; C = C * (1 - te[..., None]) + K * te[..., None]; A = np.maximum(A, te)
        Z.append(zmniejsz(np.dstack([C / np.maximum(A, 1e-3)[..., None], A])))
    arkusz(Z, 'rana-zrenice.webp', quality=88, alpha_quality=92)
