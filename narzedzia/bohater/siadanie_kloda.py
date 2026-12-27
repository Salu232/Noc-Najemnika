# v770 (Sal: „siedzenie na tych belkach kiepsko ta animacja wygląda”): siadanie na kłodzie, 24 klatki od stania do siedzenia i 3 klatki oddechu.
# Każda klatka ma wpisane miejsce względem siedziska (LAWKI siad). Stopy zostają w miejscu, a cofa się i opada ciało; od tyłu buty chowają się za krawędzią kłody.
# python3 siadanie_kloda.py <wynik.webp> <podglad.jpg>   wypisuje wpis do gra/boh-flow.js (klucze f…)
import sys, os
_a = sys.argv; sys.argv = ['x', 'wb0_kb0_50']; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import posrednie as po, numpy as np
from PIL import Image, ImageDraw
sys.argv = _a; K = 1 / 2.27; ILE = 24
# stopy (środek obu podeszew) względem kotwicy w pozach w0, k3, k4; koniec: kotwica pozy k4 względem siedziska; start: gdzie staje przed kłodą (świat, bez lustra)
D = {'d': dict(st=[(5, -8), (16, -1), (21, 2)], kon=(8.4, 48.6), start=None), 'g': dict(st=[(3.5, -13.5), (16, -23.5), (19, -31)], kon=(8.4, 35.4), start=(12, -9))}
# v788 (Sal: „klatki się zmieniają, bo widać na bohaterze różnice”): tam, gdzie jeden rysunek zastępował drugi, przez kilka klatek oba są w tej samej pozie i przechodzą w siebie
def mieszana(a, b, u, od=.24, do=.76):
    if not od < u < do: return po.klatka(a, b, u)
    w = (u - od) / (do - od); w = w * w * (3 - 2 * w); R = []
    for zr in (a, b):
        po.WYMUS = zr; im, ax, ay = po.klatka(a, b, u); po.WYMUS = None; R.append((im, round(ax * im.width), round(ay * im.height)))
    X, Y = max(r[1] for r in R), max(r[2] for r in R); W, H = X + max(r[0].width - r[1] for r in R), Y + max(r[0].height - r[2] for r in R); s = np.zeros((H, W, 4)); al = np.zeros((H, W, 1))
    for (im, x, y), k in zip(R, (1 - w, w)):
        t = Image.new('RGBA', (W, H)); t.paste(im, (X - x, Y - y)); t = np.asarray(t).astype(float); kk = t[..., 3:] / 255 * k; s[..., :3] += t[..., :3] * kk; s[..., 3:] += kk; al = 1 - (1 - al) * (1 - t[..., 3:] / 255 * min(1, 2 * k))   # ciało zostaje pełne, zmieniają się tylko kolory
    s = np.dstack([s[..., :3] / np.maximum(s[..., 3:], 1e-4), al * 255]); return Image.fromarray(s.clip(0, 255).astype(np.uint8)), X / W, Y / H
def klatka(l, j):
    w, k3, k4 = f'w{l}0', f'k{l}3', f'k{l}4'; d = D[l]; S = [np.array(x, float) for x in d['st']]; kon = np.array(d['kon'], float)
    if j >= ILE: im, ax, ay = po.klatka(k3, k4, (.97, .94, .91)[j - ILE]); f = 2
    else:
        f = 2 * j / (ILE - 1); a, b, u = (w, k3, f) if f < 1 else (k3, k4, f - 1)
        if l == 'g' and f < 1 and .5 < u < .7: u = .5 if u < .6 else .7   # w tym kawałku prawa dłoń się rozmazuje
        if u < .01 or u > .99: im, an = po.poza(a if u < .01 else b)[:2]; im = Image.fromarray(im.astype(np.uint8)); ax, ay = an[0] / im.width, an[1] / im.height
        else: im, ax, ay = mieszana(a, b, u) if l == 'd' else po.klatka(a, b, u)
    st = S[0] + (S[1] - S[0]) * f if f < 1 else S[1] + (S[2] - S[1]) * min(1, f - 1)
    if l == 'd': kot = kon + S[2] - st   # stopy stoją przez cały czas
    else: p0 = np.array(d['start']) / K + S[0]; p1 = kon + S[2]; e = np.clip((f - .75) / 1.0, 0, 1); e = e * e * (3 - 2 * e); kot = p0 + (p1 - p0) * e - st
    A = np.array([ax * im.width, ay * im.height]) - kot   # siedzisko w pikselach obrazu
    if l == 'g' and f <= 1.5:
        a = np.asarray(im).astype(np.float32).copy(); yy, xx = np.mgrid[0:im.height, 0:im.width]; kr = -6 / K + .46 * (xx - A[0]); x0 = A[0] + (-6 - 4) / K   # krawędź kłody; płaszcz na lewo od nóg układa się na niej
        a[..., 3] *= np.where((xx > x0) | (f < 1.05), np.clip(kr - (yy - A[1]) + 1, 0, 1), 1); im = Image.fromarray(a.astype(np.uint8))
    import cv2; a = np.asarray(im).copy(); n, lab, st_, _ = cv2.connectedComponentsWithStats((a[..., 3] > 30).astype(np.uint8)); a[np.isin(lab, [i for i in range(1, n) if st_[i, 4] < 120])] = 0; return Image.fromarray(a), A
def jedna(t): return klatka(*t)
if __name__ == '__main__':
    from multiprocessing import Pool
    KL = [(l, j) for l in 'gd' for j in range(ILE + 3)]
    with Pool(4) as pu: F = pu.map(jedna, KL, chunksize=4)
    X = Y = H = 0; SZ = 2046; o = []; pol = []
    for im, _ in F:
        if X + im.width > SZ: X = 0; Y += H + 2; H = 0
        pol.append((X, Y)); X += im.width + 2; H = max(H, im.height)
    A = Image.new('RGBA', (SZ, Y + H)); W = Image.new('RGB', (9 * 210, 6 * 230), (74, 82, 72)); Dr = ImageDraw.Draw(W)
    for n, ((l, j), (im, an), (x, y)) in enumerate(zip(KL, F, pol)):
        A.paste(im, (x, y)); o.append(f'f{l}{j}:[{x},{y},{im.width},{im.height},{an[0] / im.width:.4f},{an[1] / im.height:.4f},1]'); X, Y = 210 * (n % 9) + 90, 230 * (n // 9) + 165
        if l == 'g': Dr.polygon([(X - 80, Y - 13 - 37), (X + 110, Y - 13 + 50), (X + 110, Y + 60), (X - 80, Y + 15)], fill=(84, 66, 46))
        else: Dr.polygon([(X - 80, Y - 55), (X + 100, Y + 10), (X + 100, Y + 50), (X - 80, Y - 10)], fill=(84, 66, 46))
        W.paste(im, (int(round(X - an[0])), int(round(Y - an[1]))), im); Dr.text((X - 88, Y - 160), f'{l}{j}', fill=(255, 230, 90))
    A.save(sys.argv[1], quality=90, method=5); W.save(sys.argv[2], quality=90); print("  kloda: { plik: 'bohater-kloda.webp', k: {" + ','.join(o) + '} },')
