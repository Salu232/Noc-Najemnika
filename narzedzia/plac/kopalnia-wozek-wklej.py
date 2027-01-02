# v783: poprawiony wózek (kopalnia-wozek.py) wraca na tło Kopalni i do pasków zasłon. python3 kopalnia-wozek-wklej.py <stary wycinek> <nowy wycinek> <tło wejście/wyjście> <zasłony wejście/wyjście>
import sys, numpy as np
from PIL import Image
a, b = [np.asarray(Image.open(p).convert('RGB')).astype(int) for p in sys.argv[1:3]]; m = np.abs(a - b).max(2) > 0; X0, Y0 = 560, 660
T, Z = [np.asarray(Image.open(p).convert('RGBA')).copy() for p in sys.argv[3:5]]
P = [[652,2,33,117,600,725],[687,2,33,149,632,713],[722,2,33,160,664,701],[757,2,33,161,696,691],[792,2,33,152,728,691],[827,2,27,114,760,719]]; r = m.copy()
for ax, ay, w, h, x, y in P:
    yy, xx = np.nonzero(m[y - Y0:y - Y0 + h, x - X0:x - X0 + w]); Z[ay + yy, ax + xx, :3] = b[y - Y0 + yy, x - X0 + xx]; Z[ay + yy, ax + xx, 3] = 255; r[y - Y0 + yy, x - X0 + xx] = False
yy, xx = np.nonzero(r); T[Y0 + yy, X0 + xx, :3] = b[yy, xx]; print(m.sum(), r.sum())
for t, p in ((T, sys.argv[3]), (Z, sys.argv[4])): Image.fromarray(t).save(p, quality=92, alpha_quality=100, method=6)
