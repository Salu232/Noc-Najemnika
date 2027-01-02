# v663 (Sal, Bagno: „te drzewa nie wyglądają, jakby były wtopione w podłoże”): olcha na szczudłach stoi na lądzie, więc pod korzeniami dostaje kopiec torfu z mchem
# zamiast czarnej dziury, a końce korzeni wchodzą w ziemię. python3 -I olcha-lad.py <katalog grafika> → bagno/drz-olcha-lad.webp i liczby do rozdzialy/bagno.js
import sys, numpy as np, cv2
G = sys.argv[1] + '/'; rd = lambda p: cv2.imread(G + p, cv2.IMREAD_UNCHANGED).astype(np.float32)
A = rd('bagno/drz-olcha.webp'); h, w = A.shape[:2]; PX, PD = 46, 44; H, W = h + PD, w + 2 * PX
f = np.zeros((H, W, 3), np.float32); a = np.zeros((H, W), np.float32); f[:h, PX:PX + w] = A[..., :3]; a[:h, PX:PX + w] = A[..., 3] / 255
b = ((f.min(2) > 118) & (a > .05)).astype(np.uint8); b[:int(.72 * h)] = 0; b = cv2.dilate(b, np.ones((3, 3), np.uint8)) > 0; a[b & (f.mean(2) > 95)] *= .12   # białe resztki tła między korzeniami
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); rng = np.random.default_rng(663); st = lambda x, u, v: np.clip((x - u) / (v - u), 0, 1) ** 2 * (3 - 2 * np.clip((x - u) / (v - u), 0, 1))
def szum(s): e = rng.random((int(H / s) + 3, int(W / s) + 3)).astype(np.float32); return cv2.resize(e, (W, H), interpolation=cv2.INTER_CUBIC)
def kafel(p, sk):
    t = rd(p)[..., :3]; t = cv2.resize(t, None, fx=sk, fy=sk, interpolation=cv2.INTER_AREA); return np.tile(t, (H // t.shape[0] + 2, W // t.shape[1] + 2, 1))[:H, :W]
cx, cy, rx, ry = PX + .466 * w, .908 * h, w * .53, 70   # kopiec: szeroki jak korzenie, niski
r = np.sqrt(((xx - cx) / rx) ** 2 + ((yy - cy) / np.where(yy < cy, ry * 1.1, ry * .78)) ** 2) + (szum(26) - .5) * .30 + (szum(9) - .5) * .16
K = 1 - st(r, .62, 1.0)
z = kafel('polana/poszycie.webp', .55) if len(sys.argv) < 3 else kafel(sys.argv[2], .55)
sz = z.mean(2, keepdims=True); z = (sz + (z - sz) * .8) * np.array([.80, .98, .92], np.float32)
z *= (.74 + .42 * st(cy + 10 - yy, -40, 55))[..., None] * (1.06 - .2 * st(xx, cx - rx * .4, cx + rx))[..., None]   # światło z góry i z lewej
c = cv2.GaussianBlur(np.roll(np.roll(a * (yy > .70 * h), 5, 0), 5, 1), (0, 0), 4.5); wn = np.exp(-(((xx - cx) / (rx * .42)) ** 2 + ((yy - (cy - 30)) / 26) ** 2))
z *= (1 - .55 * c)[..., None] * (1 - .42 * wn)[..., None]
# końce korzeni: każda kolumna gaśnie na ostatnich ~22 px, więc korzeń wchodzi w ziemię
dol = np.where(a > .35, yy, 0); lok = cv2.dilate(dol, np.ones((1, 9), np.uint8)).max(0); lok = cv2.GaussianBlur(lok[None], (0, 0), 3)[0]
a2 = a * np.where(yy > .8 * h, 1 - .92 * st(yy, lok[None] - 34, lok[None] - 8), 1)
# bryłki i mech przykrywają miejsce wejścia korzenia
al = a2 + K * (1 - a2); out = (f * a2[..., None] + z * (K * (1 - a2))[..., None]) / np.maximum(al, .004)[..., None]
cv2.imwrite(G + 'bagno/drz-olcha-lad.webp', np.dstack([np.clip(out, 0, 255), al * 255]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
print('ax %.3f ay %.3f wys %.3f' % ((.466 * w + PX) / W, .93 * h / H, 1.08))
