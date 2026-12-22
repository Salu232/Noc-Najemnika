# Kafel wody bez szwów z kawałków wzorca: łaty zszywane po linii najmniejszej różnicy (quilting), na końcu przenikane brzegi. Używa: jezioro-woda.py, mlyn-woda.py
import cv2, numpy as np
def szew(e):   # najtańsza ścieżka z góry na dół
    k = e.copy()
    for a in range(1, len(k)): l = np.r_[1e18, k[a - 1, :-1]]; r_ = np.r_[k[a - 1, 1:], 1e18]; k[a] += np.minimum(np.minimum(l, r_), k[a - 1])
    o = np.zeros(len(k), int); o[-1] = k[-1].argmin()
    for a in range(len(k) - 2, -1, -1): b = o[a + 1]; lo = max(0, b - 1); o[a] = lo + k[a, lo:b + 2].argmin()
    return o
def zszyj(wm, wolno, pp=100, ov=34, nx=10, ny=5, wyj=(1024, 512), ziarno=11, plasko=.8):   # wm: sama woda, wolno: gdzie wolno brać łaty
    wm = wm.astype(np.float32); los = np.random.default_rng(ziarno); uz = []; pelna = cv2.erode(wolno.astype(np.uint8), np.ones((pp, pp), np.uint8), anchor=(0, 0), borderValue=0); ys, xs = np.where(pelna > 0); kr = pp - ov
    C = np.zeros((ny * kr + ov, nx * kr + ov, 3), np.float32)
    for a in range(ny):
        for b in range(nx):
            Y0, X0 = a * kr, b * kr; best = None
            for n in los.integers(0, len(ys), 260):
                c = wm[ys[n]:ys[n] + pp, xs[n]:xs[n] + pp]; e_ = 0
                if b: e_ += ((c[:, :ov] - C[Y0:Y0 + pp, X0:X0 + ov]) ** 2).mean()
                if a: e_ += ((c[:ov] - C[Y0:Y0 + ov, X0:X0 + pp]) ** 2).mean()
                e_ = (e_ + 25) * (1 + 2.5 * sum(max(0, 1 - np.hypot(u - ys[n], v - xs[n]) / 70) for u, v in uz))   # ta sama łata nie wraca
                if best is None or e_ < best[0]: best = (e_, c, ys[n], xs[n])
            c = best[1]; uz.append(best[2:]); M = np.ones((pp, pp), np.float32)
            if b: o = szew(((c[:, :ov] - C[Y0:Y0 + pp, X0:X0 + ov]) ** 2).sum(2)); M[:, :ov] = np.minimum(M[:, :ov], (np.arange(ov)[None] >= o[:, None]))
            if a: o = szew(((c[:ov] - C[Y0:Y0 + ov, X0:X0 + pp]) ** 2).sum(2).T); M[:ov] = np.minimum(M[:ov], (np.arange(ov)[:, None] >= o[None]))
            M = cv2.GaussianBlur(M, (0, 0), 1.2)[..., None]; C[Y0:Y0 + pp, X0:X0 + pp] = C[Y0:Y0 + pp, X0:X0 + pp] * (1 - M) + c * M
    kH, kW, e = ny * kr, nx * kr, ov; c = C.copy(); r = np.linspace(0, 1, e)[None, :, None]; c[:, :e] = c[:, :e] * r + c[:, kW:kW + e] * (1 - r); c = c[:, :kW]; r = np.linspace(0, 1, e)[:, None, None]; c[:e] = c[:e] * r + c[kH:kH + e] * (1 - r); c = c[:kH]
    sr = cv2.GaussianBlur(np.tile(c, (3, 3, 1)), (0, 0), 40)[kH:2 * kH, kW:2 * kW]; c = np.clip(c - sr * plasko + sr.mean((0, 1)) * plasko, 0, 255); return cv2.resize(c, wyj, interpolation=cv2.INTER_CUBIC), (kW, kH)
