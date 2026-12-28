# v816 (Sal i Ati, 28.12: filmy z Flow): spokojne stanie z mieczem na plecach, oddech i wiatr w płaszczu, prosto z filmu, w pętli 3 s.
# Pierwsza i ostatnia klatka filmu = poza w{b,d,g}0 z gry (skala i kotwica jak w miecz_flow5.py). Koniec pętli przechodzi płynnie w początek.
# python3 stoi_flow6.py <folder z stoi_bok/ stoi_dol/ stoi_gora/ … f###.png> <folder na webp> <podglad.jpg>   wypisuje linię arkusza do /tmp/ark6.txt
import sys, os, re, numpy as np, cv2
from PIL import Image, ImageDraw
FI, WY, POD = [os.path.abspath(p) for p in sys.argv[1:4]]; os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, '.'); sys.argv = ['x', 'x']
import posrednie as po
from ton_wspolny import lab, Q
from concurrent.futures import ThreadPoolExecutor
wz = open('blok_laduje_flow4.py', encoding='utf8').read(); exec(wz[wz.index('SW, SH, CX'):wz.index('def wielokat')]); exec(wz[wz.index('def zapisz'):wz.index('import pickle')]); R = {}
FILMY = {l: v for l, v in {'b': ('stoi_bok', 2.358, 643.9, 664.4), 'd': ('stoi_dol', 2.358, 655.6, 665.1), 'g': ('stoi_gora', 2.358, 629.6, 675.0)}.items() if os.path.isdir(f'{FI}/{v[0]}')}
N, KON = 36, 5
W = np.concatenate([lab(a)[a[..., 3] > 200] for a in (po.poza(k)[0] for k in ('wb0', 'wd0', 'wg0'))]); qw = np.percentile(W[:, 0], Q); mw, sw = W.mean(0), W.std(0)
def gra(k):
    a, q = po.poza(k)[:2]; a = np.asarray(a).astype(np.float32); return cv2.warpAffine(np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3]]), np.float32([[1, 0, CX - q[0]], [0, 1, CY - q[1]]]), (SW, SH))
for l, (n, z, x, y) in FILMY.items():
    P1 = kl(f'{FI}/{n}/f001.png')
    pusto = None
    if l == 'b':   # daleka poła płaszcza wylatywała przed bohatera pod wiatr i znikała przy ruszaniu: z przodu zostaje tylko obrys z pierwszej klatki
        m = cv2.dilate((P1[..., 3] > 100).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))).astype(np.float32); m[:, :655] = 1; m[:300] = 1; pusto = cv2.GaussianBlur(m, (0, 0), 1.2)[..., None]
    def klatka(i):
        a = kl(f'{FI}/{n}/f{1 + i * 2:03d}.png'); a = a * pusto if pusto is not None else a; return plotno(a, z, x, y)
    with ThreadPoolExecutor(4) as p: L = list(p.map(klatka, range(N)))
    G = gra(f'w{l}0'); best = min((float(np.abs(cv2.warpAffine(L[0], np.float32([[1, 0, dx], [0, 1, dy]]), (SW, SH))[..., 3] - G[..., 3]).mean()), dx, dy) for dx in np.arange(-6, 6.5, .5) for dy in np.arange(-12, 6.5, .5)); print(l, 'dopasowanie do pozy z gry: błąd, dx, dy', best)
    T = np.float32([[1, 0, best[1]], [0, 1, best[2]]]); L = [cv2.warpAffine(o, T, (SW, SH)) for o in L]
    for j in range(KON): u = (j + 1) / (KON + 1); i = N - KON + j; L[i] = L[i] * (1 - u) + L[0] * u
    for i, o in enumerate(ton(L)): R[f'{l}{i}'] = (o, CX, CY)
P = zapisz('bohater-stoi-film.webp', list(R), R, 2048)
open('/tmp/ark6.txt', 'w').write("  stoiFilm: { plik: 'bohater-stoi-film.webp', k: {" + ','.join('st%s:[%d,%d,%d,%d,%.4f,%.4f,1]' % (k, *v) for k, v in P.items()) + '} },')
C = Image.new('RGB', (10 * 190, len(FILMY) * 330), (92, 96, 78)); D = ImageDraw.Draw(C)
for r, l in enumerate(FILMY):
    for j, i in enumerate([-1, 0, 5, 10, 14, 18, 23, 28, 33, 35]):
        t = Image.fromarray(pr(gra(f'w{l}0') if i < 0 else R[f'{l}{i}'][0])).crop((135, 60, 325, 390)); C.paste(t, (j * 190, r * 330), t); D.text((j * 190 + 4, r * 330 + 4), str(i), fill=(255, 230, 120))
    D.line((0, r * 330 + CY - 60, 1900, r * 330 + CY - 60), fill=(170, 60, 60))
C.save(POD, quality=90)
