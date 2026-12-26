# v772 (Sal o v771: „ta ręka lata”): bieg w bok z mieczem trzymanym spokojnie. Góra ciała to siedem kolejnych klatek filmu z szarżą, w których dłoń z mieczem prawie stoi (99–105, tam i z powrotem, raz na krok),
# nogi z biegu bez broni (bohater-bieg-film.webp), bo tam nic ich nie zasłania. python3 bieg_miecz_spokojny.py <wynik.webp> <podglad.jpg>   wypisuje wpis do gra/boh-flow.js (klucze jb…)
import re, sys, os, json, numpy as np, cv2
from PIL import Image, ImageDraw
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); s = open(G + '/gra/boh-flow.js', encoding='utf8').read()
def pz(t): return {k: [float(x) for x in v.split(',')] for k, v in re.findall(r'"?(\w+)"?:\[([^\]]*)', t)}
NB = pz(re.search(r"plik: 'bohater-bieg-film.webp', k: \{(.*?)\}", s, re.S)[1]); FB = np.asarray(Image.open(G + '/grafika/bohater-bieg-film.webp').convert('RGBA')).astype(np.float32)
W = json.load(open(os.path.dirname(os.path.abspath(__file__)) + '/bieg_miecz_bok.json')); FM = np.asarray(Image.open(os.path.dirname(os.path.abspath(__file__)) + '/zrodlo_bieg_miecz_bok.webp').convert('RGBA')).astype(np.float32)
KOL = ['brb%d' % n for n in list(range(72, 94)) + [70, 71]]; PX, PY, H, SZ = 170, 250, 280, 380; SK = 1.06; Q = .5008   # Q: piksel arkusza na piksel filmu
def warstwa(A, v, sk, dx=0, dy=0, m=None):
    x, y, w, h, ax, ay = v[:6]; a = A[int(y):int(y + h), int(x):int(x + w)].copy()
    if m is not None: a[..., 3] *= m(a.shape, ax * w, ay * h)
    a[..., :3] *= a[..., 3:] / 255; M = np.float32([[sk, 0, PX - ax * w * sk + dx], [0, sk, PY - ay * h * sk + dy]]); return cv2.warpAffine(a, M, (SZ, H), flags=cv2.INTER_CUBIC).clip(0, 255)
def maska(pola, mieke=.9):   # pola w pikselach filmu względem kotwicy (560, 596)
    def f(sh, kx, ky):
        Z = 4; m = np.zeros((sh[0] * Z, sh[1] * Z), np.uint8)
        for p in pola: cv2.fillPoly(m, [np.round(((np.array(p, float) - [560, 596]) * Q + [kx, ky]) * Z).astype(int)], 255)
        return cv2.GaussianBlur(cv2.resize(m, (sh[1], sh[0]), interpolation=cv2.INTER_AREA), (0, 0), mieke).astype(np.float32) / 255
    return f
# przesunięcie bioder i jelca w klatkach 99–105 względem 101: (biodra x, y, jelec x, y, tył miecza: koniec ostrza x, y)
BI = {99: (3, 1), 100: (1, 0), 101: (0, 0), 102: (3, 5), 103: (6, 10), 104: (9, 14), 105: (11, 18)}
OST = {99: ((575, 381), (753, 473)), 100: ((572, 379), (749, 475)), 101: ((570, 378), (745, 479)), 102: ((573, 383), (747, 483)), 103: ((577, 388), (749, 487)), 104: ((581, 393), (755, 492)), 105: ((585, 397), (761, 497))}
def gora(n):
    bx, by = BI[n]; (jx, jy), (tx, ty) = OST[n]; d = np.array([tx - jx, ty - jy], float); d /= np.hypot(*d); q = np.array([-d[1], d[0]]); j, t = np.array([jx, jy], float), np.array([tx, ty], float)
    cialo = [(300, 100), (800, 100), (800, 400 + by), (690 + bx, 410 + by), (664 + bx, 396 + by), (652 + bx, 418 + by), (640 + bx, 438 + by), (610 + bx, 446 + by), (585 + bx, 440 + by), (560 + bx, 452 + by), (535 + bx, 440 + by), (520 + bx, 452), (300, 452)]
    miecz = [j - d * 60 + q * 14, j - d * 60 - q * 14, j - d * 2 - q * 32, j + d * 12 - q * 32, j + d * 16 - q * 14, t - q * 12, t + d * 10, t + q * 12, j + d * 14 + q * 15, j + d * 4 + q * 36, j - d * 14 + q * 36]
    return warstwa(FM, W['jb%d' % ((n - 101) % 26)], SK, m=maska([cialo, miecz]))
def nogi(i):
    v = NB[KOL[i]]
    def m(sh, kx, ky):
        yy, xx = np.mgrid[0:sh[0], 0:sh[1]].astype(np.float32); X, Y = xx - kx, yy - ky; g = np.clip((Y + 92) / 3, 0, 1); return g * (1 - np.clip((-21 + np.clip(-61 - Y, 0, 30) * .5 - X) / 2, 0, 1) * np.clip((-61 - Y) / 2, 0, 1))   # bez płaszcza za plecami
    return warstwa(FB, v, 1, m=m)
def klatka(i, dx=0, dy=0):
    f = 101 + i * 26 / 24; u = ((f - 99) % 13) / 13; t = 99 + 6 * (.5 - .5 * np.cos(2 * np.pi * u)); n = int(round(t)); g = gora(n)
    M = np.float32([[1, 0, dx], [0, 1, dy]]); g = cv2.warpAffine(g, M, (SZ, H)); l = nogi(i); o = g + l * (1 - g[..., 3:] / 255)
    nn, lb, st, _ = cv2.connectedComponentsWithStats((o[..., 3] > 40).astype(np.uint8)); d = 1 + np.argmax(st[1:, 4]); o *= cv2.dilate((lb == d).astype(np.uint8), np.ones((3, 3), np.uint8))[..., None]; return o, g, l   # bez strzępów płaszcza z biegu bez broni
if __name__ == '__main__':
    R = []
    for i in range(24):
        o = klatka(i)[0]; al = o[..., 3:]; o[..., :3] = np.where(al > 1, o[..., :3] / np.maximum(al, 1) * 255, 0); ys, xs = np.where(al[..., 0] > 6); x0, x1, y0, y1 = xs.min() - 1, xs.max() + 2, ys.min() - 1, ys.max() + 2
        R.append((o[y0:y1, x0:x1].clip(0, 255).astype(np.uint8), (PX - x0) / (x1 - x0), (PY - y0) / (y1 - y0)))
    x = y = hh = 0; ark = Image.new('RGBA', (2040, 1200)); K = {}
    for i, (a, ax, ay) in enumerate(R):
        h, w = a.shape[:2]
        if x + w > 2040: x = 0; y += hh + 2; hh = 0
        ark.paste(Image.fromarray(a), (x, y)); K['jb%d' % i] = [x, y, w, h, round(ax, 4), round(ay, 4)]; x += w + 2; hh = max(hh, h)
    ark.crop((0, 0, 2040, y + hh)).save(sys.argv[1], quality=92, method=6); print(json.dumps(K, separators=(',', ':')).replace('"', ''))
    P = Image.new('RGB', (6 * 320, 4 * 260), (95, 95, 88))
    for i, (a, ax, ay) in enumerate(R): im = Image.fromarray(a); P.paste(im, (int(i % 6 * 320 + 130 - ax * im.width), int(i // 6 * 260 + 245 - ay * im.height)), im); ImageDraw.Draw(P).text((i % 6 * 320 + 4, i // 6 * 260 + 4), str(i), fill='yellow')
    P.save(sys.argv[2], quality=90)
