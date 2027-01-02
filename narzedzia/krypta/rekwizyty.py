# 27.12: pięć rekwizytów Krypty z zielonego tła na przezroczyste. python3 rekwizyty.py <katalog z malunkami> [podgląd.jpg]
import sys, cv2, numpy as np
from PIL import Image
ROZ = {'korona_swiec': 420, 'nisza_czaszki': 420, 'swiecznik': 460, 'tablica': 460, 'sciana_trzymajacych': 1100}; pod = []   # wysokość w px (x2 względem gry)
for n, wys in ROZ.items():
    im = cv2.imread(f'{WE}/{n}.png' if (WE := sys.argv[1]) else '').astype(np.float32); b, g, r = cv2.split(im); tlo = np.median(np.vstack([im[:12].reshape(-1, 3), im[-12:].reshape(-1, 3)]), 0)
    ziel = g - np.maximum(r, b); pel = tlo[1] - max(tlo[0], tlo[2]); al = 1 - np.clip((ziel - .1 * pel) / (.72 * pel), 0, 1)
    c = im.copy(); q = np.maximum(al, .08)[..., None]; c = np.where(al[..., None] < 1, (c - tlo * (1 - q)) / q, c); c[..., 1] = np.minimum(c[..., 1], np.maximum(c[..., 0], c[..., 2]) * 1.02 + 2); c = np.clip(c, 0, 255)
    N, L, st, _ = cv2.connectedComponentsWithStats((al > .4).astype(np.uint8)); maly = np.isin(L, [i for i in range(1, N) if st[i, 4] < 150]); al[maly] = 0
    ys, xs = np.where(al > .3); a = [max(0, xs.min() - 3), max(0, ys.min() - 3), xs.max() + 4, ys.max() + 4]; p = np.dstack([c * al[..., None], al * 255])[a[1]:a[3], a[0]:a[2]]; k = min(1, wys / p.shape[0])
    p = cv2.resize(p, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); A = p[..., 3:]; o = np.dstack([np.where(A > 0, p[..., :3] * 255 / np.maximum(A, 1), 0), A]).clip(0, 255).astype(np.uint8)
    Image.fromarray(cv2.cvtColor(o, cv2.COLOR_BGRA2RGBA)).save(f'grafika/krypta/{n}.webp', quality=90, alpha_quality=100, method=6)
    w = o.astype(float); al2 = w[..., 3:] / 255; pd = (w[..., :3] * al2 + np.array([150, 90, 160]) * (1 - al2)).astype(np.uint8); pod.append(cv2.resize(pd, (int(pd.shape[1] * 600 / pd.shape[0]), 600))); print(n, o.shape)
if len(sys.argv) > 2: cv2.imwrite(sys.argv[2], np.hstack(pod))
