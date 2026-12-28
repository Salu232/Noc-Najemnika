# v817 (Sal i Ati, 28.12: trzy filmy z Flow): picie mikstury prosto z filmu: lewa ręka puszcza miecz, bierze flaszkę z sakwy, pije, wraca do gardy.
# Pierwsza i ostatnia klatka filmu = garda s{b,d,g}0 z gry. python3 mikstura_flow7.py <folder z bok/ dol/ gora/ … f###.png> <folder na webp> <podglad.jpg>   linia arkusza w /tmp/ark7.txt
import sys, os, re, numpy as np, cv2
from PIL import Image, ImageDraw
FI, WY, POD = [os.path.abspath(p) for p in sys.argv[1:4]]; os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, '.'); sys.argv = ['x', 'x']
import posrednie as po
from ton_wspolny import lab, Q
from concurrent.futures import ThreadPoolExecutor
wz = open('blok_laduje_flow4.py', encoding='utf8').read(); exec(wz[wz.index('SW, SH, CX'):wz.index('def wielokat')]); exec(wz[wz.index('def zapisz'):wz.index('import pickle')]); R = {}
FILMY = {'b': ('bok', 2.262, 668.2, 657.3), 'd': ('dol', 2.257, 650.0, 648.9), 'g': ('gora', 2.262, 652.9, 666.2)}
N = 30; CZAS = np.interp(np.arange(N) / (N - 1), [0, .2, .36, .64, .82, 1], [3, 19, 29, 41, 51, 64])   # p w grze -> klatka filmu: sięga do sakwy, pije, chowa, chwyta miecz
W = np.concatenate([lab(a)[a[..., 3] > 200] for a in (po.poza(k)[0] for k in ('sb0', 'sd0', 'sg0'))]); qw = np.percentile(W[:, 0], Q); mw, sw = W.mean(0), W.std(0)
def gra(k):
    a, q = po.poza(k)[:2]; a = np.asarray(a).astype(np.float32); return cv2.warpAffine(np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3]]), np.float32([[1, 0, CX - q[0]], [0, 1, CY - q[1]]]), (SW, SH))
for l, (n, z0, x, y) in FILMY.items():
    P1, G = kl(f'{FI}/{n}/f001.png'), gra(f's{l}0'); best = (9e9,)
    for z in np.arange(z0 - .06, z0 + .061, .02):
        o = plotno(P1, z, x, y)[..., 3]
        for dx in np.arange(-4, 4.5, 1):
            for dy in np.arange(-4, 4.5, 1):
                e = float(np.abs(cv2.warpAffine(o, np.float32([[1, 0, dx], [0, 1, dy]]), (SW, SH)) - G[..., 3]).mean()); best = min(best, (e, z, dx, dy))
    e, z, dx, dy = best; print(l, 'błąd', round(e, 3), 'skala', round(z, 3), 'przesunięcie', dx, dy)
    with ThreadPoolExecutor(4) as p: L = ton(list(p.map(lambda i: plotno(kl(f'{FI}/{n}/f{int(round(CZAS[i])):03d}.png'), z, x - dx * z, y - dy * z), range(N))))
    for i, o in enumerate(L): R[f'{l}{i}'] = (o, CX, CY)
P = zapisz('bohater-mikstura-film.webp', list(R), R, 2048)
open('/tmp/ark7.txt', 'w').write("  miksturaFilm: { plik: 'bohater-mikstura-film.webp', k: {" + ','.join('mi%s:[%d,%d,%d,%d,%.4f,%.4f,1]' % (k, *v) for k, v in P.items()) + '} },')
C = Image.new('RGB', (12 * 190, 3 * 330), (92, 96, 78)); D = ImageDraw.Draw(C)
for r, l in enumerate(FILMY):
    for j, i in enumerate([-1, 0, 3, 6, 9, 12, 16, 19, 22, 25, 27, 29]):
        t = Image.fromarray(pr(gra(f's{l}0') if i < 0 else R[f'{l}{i}'][0])).crop((135, 60, 325, 390)); C.paste(t, (j * 190, r * 330), t); D.text((j * 190 + 4, r * 330 + 4), str(i), fill=(255, 230, 120))
    D.line((0, r * 330 + CY - 60, 2280, r * 330 + CY - 60), fill=(170, 60, 60))
C.save(POD, quality=90)
