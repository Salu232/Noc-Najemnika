# v679 (Sal: „te drogi powinny się łączyć, a nie urywa drogę przy wodzie”): namalowany trakt na wzorcu Karawany szedł prosto w jezioro.
# Górny koniec malunku gaśnie (szarpaną granicą) i dalej prowadzi zwykły trakt gry, który skręca obok młyna na północ.
# użycie: python3 karawana-trakt.py <wejście.webp> <wyjście.webp>
import sys, numpy as np
from PIL import Image
KX, KY, X0, Y0, F = .56548, .61756, 990.2, 4721.2, .62
L = [(1175,5560),(1290,5420),(1455,5318),(1621,5232),(1745,5135),(1830,5050),(1890,4965),(1900,4880),(1825,4775),(1720,4675),(1590,4540)]
im = Image.open(sys.argv[1]).convert('RGBA'); a = np.array(im).astype(np.float32); h, w = a.shape[:2]
yy, xx = np.mgrid[0:h, 0:w]; X = X0 + xx*KX; Y = Y0 + yy*KY; d = np.full((h, w), 1e9)
for (x0, y0), (x1, y1) in zip(L, L[1:]):
    dx, dy = x1-x0, (y1-y0)/F; t = np.clip(((X-x0)*dx + ((Y-y0)/F)*dy)/(dx*dx+dy*dy), 0, 1); d = np.minimum(d, np.hypot(X-x0-dx*t, (Y-y0)/F-dy*t))
rng = np.random.default_rng(5); szum = lambda s: np.array(Image.fromarray(rng.random((h//s+2, w//s+2)).astype(np.float32)).resize((w, h), 3)) - .5
n = szum(34)*.65 + szum(11)*.35; ss = lambda v: (lambda q: q*q*(3-2*q))(np.clip(v, 0, 1))
bok = ss((X-1790)/60) * ss((5110-Y)/50) * ss((X-np.interp(Y, [4775,4880,4965,5050,5110], [1825,1900,1890,1840,1790]))/25) * ss((d + n*70 - 70)/34)      # woda i błoto w jeziorze
kon = ss((X-1745)/60) * ss((4935 + n*90 - Y)/60)                                                                                                         # koniec malunku
a[..., 3] *= 1 - np.maximum(bok, kon); Image.fromarray(a.astype(np.uint8)).save(sys.argv[2], quality=90, method=6)
