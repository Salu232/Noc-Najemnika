# v807: czarna nić zszywa ranę (film Sala). Palce gasną w dwóch klatkach (we Flow odrywały się jak kikuty), mrugnięcie 38–45 pominięte (oczy mają być bez powiek).
# python3 rana_zszycie.py <folder klatek> <folder grafika>; 40 klatek, układ jak w rana.py
import sys, cv2, numpy as np
from concurrent.futures import ProcessPoolExecutor
import rana; from rana_klatki import klatka
we, wy = sys.argv[1:3]
def q(i): return klatka(cv2.imread(f'{we}/f{i:03d}.png'))
def mieszaj(a, b, t): A = a[..., 3:] * (1 - t) + b[..., 3:] * t; return np.dstack([(a[..., :3] * a[..., 3:] * (1 - t) + b[..., :3] * b[..., 3:] * t) / np.maximum(A, 1e-3), A])
def jedna(n):
    r = q(n) if isinstance(n, int) else mieszaj(q(n[0]), q(n[1]), n[2])
    r[..., 3] *= np.clip((1258 - np.arange(1280)) / 46, 0, 1)[:, None]; return rana.zmniejsz(r)
KL = [20, (22, 33, .4), (22, 33, .78), 33, 35, 37, (37, 47, .5)] + list(range(47, 80))
if __name__ == '__main__':
    with ProcessPoolExecutor(4) as e: L = list(e.map(jedna, KL))
    rana.wy = wy; rana.arkusz(L, 'rana-zszycie.webp', quality=86, alpha_quality=90)
