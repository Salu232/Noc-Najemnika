# v756 (Sal, 26 XII: „czemu zmienia kolor, jak stoi, a jak idzie, to miecz jest jaki był… ma taką obwódkę białą”): chód z mieczem gotowym do mocnego ciosu.
# Składa się w grze z dwóch części: góra ciała z póz ładowania (mb0…mb1 i klatki pośrednie, więc żar ostrza pasuje) i nogi z klatek chodu.
# python3 chod_laduje.py <wynik.webp> <podglad.jpg>   wypisuje wpis do gra/boh-flow.js
import re, sys, os, numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', ''); s = open(G + 'gra/boh-flow.js', encoding='utf8').read(); A = {}
for m in re.finditer(r"plik: ?'([^']+)' ?, k: \{([^}]*)\}", s):
    if 'zar' in m[1] or 'chod-laduje' in m[1]: continue
    for k, v in re.findall(r'"?(\w+)"?:\[([^\]]*)\]', m[2]):
        if v and k not in A: A[k] = (m[1], [float(x) for x in v.split(',')])
def poza(k): p, v = A[k]; x, y, w, h = map(int, v[:4]); return Image.open(G + 'grafika/' + p).convert('RGBA').crop((x, y, x + w, y + h)), np.array([v[4] * w, v[5] * h])
def maska(wh, pol, z=4):
    m = Image.new('L', (wh[0] * z, wh[1] * z), 0); [ImageDraw.Draw(m).polygon([(x * z, y * z) for x, y in p], fill=255) for p in pol]; return np.asarray(m.resize(wh, Image.LANCZOS)).astype(float) / 255
# klamra pasa i obszar własnych nóg do zdjęcia, w pikselach pozy 0 i 1; odpowiadające sobie punkty, więc pozy pośrednie wychodzą z interpolacji
PAS = {'b': ((118, 128), (152, 88)), 'd': ((98, 163), (122, 125)), 'g': ((72, 108), (65, 81))}
NOGI0 = {'b': ([(83, 166), (99, 163), (108, 160), (112, 176), (106, 192), (92, 240), (55, 240), (66, 200), (80, 184)], [(131, 146), (138, 140), (144, 130), (200, 126), (200, 240), (140, 214), (137, 180)]),
         'd': ([(66, 195), (76, 199), (84, 190), (87, 212), (80, 276), (45, 276), (50, 230)], [(117, 186), (124, 197), (137, 190), (170, 200), (170, 276), (128, 276), (117, 222)]),
         'g': ([(50, 143), (62, 144), (84, 140), (90, 134), (112, 138), (112, 212), (46, 212), (46, 172)],)}
NOGI1 = {'b': ([(117, 126), (133, 124), (142, 120), (146, 132), (144, 146), (132, 178), (92, 178), (100, 140), (112, 132)], [(170, 106), (173, 93), (179, 80), (246, 76), (246, 178), (180, 158), (184, 132)]),
         'd': ([(88, 154), (100, 158), (108, 150), (112, 168), (104, 204), (72, 204), (76, 176)], [(140, 146), (148, 156), (164, 146), (206, 150), (206, 230), (150, 230), (142, 184)]),
         'g': ([(44, 118), (56, 122), (78, 116), (84, 108), (108, 112), (108, 180), (38, 180), (42, 146)],)}
def gora(l, i):   # góra ciała w stopniu naładowania i (0…7): obraz i miejsce klamry
    n = [0, 15, 30, 45, 60, 75, 88, 100][i]; k = 'm%s0' % l if n == 0 else 'm%s1' % l if n == 100 else 'm%s0_m%s1_%d' % (l, l, n); im, an = poza(k); a0, a1 = poza('m%s0' % l)[1], poza('m%s1' % l)[1]; t = n / 100
    P = lambda p, q: tuple(((1 - t) * (np.array(p) - a0) + t * (np.array(q) - a1)) + an); a = np.asarray(im).astype(float).copy()
    a[..., 3] *= 1 - maska(im.size, [[P(p, q) for p, q in zip(x, y)] for x, y in zip(NOGI0[l], NOGI1[l])]); return k, a, an, np.array(P(*PAS[l]))
# v760: góra ciała w bloku (poza h.0, grafika/bohater-blok.webp) na tych samych nogach: klamra i obszar własnych nóg
BLOK = {'b': ((76, 133), ([(40, 167), (50, 169), (61, 165), (64, 176), (62, 235), (12, 235), (12, 203), (24, 189), (33, 186), (42, 180)], [(82, 158), (88, 148), (97, 149), (101, 146), (134, 146), (134, 230), (80, 230), (82, 178)])),
        'd': ((62, 98), ([(27, 131), (35, 128), (45, 131), (50, 122), (52, 135), (50, 147), (40, 152), (34, 199), (12, 199), (16, 160), (19, 148), (22, 138)], [(76, 118), (84, 124), (100, 118), (102, 130), (103, 150), (102, 165), (110, 199), (80, 199), (80, 160), (78, 146), (72, 132)])),
        'g': ((75, 148), ([(66, 202), (72, 195), (82, 193), (90, 185), (102, 190), (102, 266), (46, 266), (48, 216), (58, 212), (66, 214)],))}
def blok(l): im, an = poza('h%s0' % l); a = np.asarray(im).astype(float).copy(); a[..., 3] *= 1 - maska(im.size, BLOK[l][1]); return 'h%s0' % l, a, an, np.array(BLOK[l][0], float)
# v797: ta sama góra, gdy przyjmuje cios (h.1 i klatki pośrednie), żeby nie schodził niżej na kolana
BLOK1 = {'b': ((86, 144), ([(50, 181), (62, 179), (75, 177.5), (79, 187.5), (76.5, 240), (22, 240), (22, 215), (30, 199), (41, 194), (48, 190)], [(94.7, 165), (97, 158), (101, 159), (109, 152), (147, 150), (147, 234), (106, 234), (95, 185)])),
         'd': ((67, 106), ([(31, 141), (41, 138), (51.5, 140), (57, 133), (58, 144), (54.7, 157), (47, 168), (39, 194), (19, 194), (22, 166), (26, 154), (28, 148)], [(82, 131), (91, 135.5), (108, 131), (113, 144), (116, 160), (116, 181), (125, 215), (95, 215), (92, 168), (88, 156), (82, 144)])),
         'g': ((82, 148), ([(64, 205), (73, 199), (83, 197), (98, 186), (112, 189), (112, 259), (52, 259), (57, 228), (61, 222), (64, 214)],))}
def blok_cios(l, n):   # n: 25, 50, 75 albo 100
    k = 'h%s1' % l if n == 100 else 'h%s0_h%s1_%d' % (l, l, n); im, an = poza(k); a0, a1 = poza('h%s0' % l)[1], poza('h%s1' % l)[1]; t = n / 100; P = lambda p, q: tuple(((1 - t) * (np.array(p) - a0) + t * (np.array(q) - a1)) + an)
    a = np.asarray(im).astype(float).copy(); a[..., 3] *= 1 - maska(im.size, [[P(p, q) for p, q in zip(x, y)] for x, y in zip(BLOK[l][1], BLOK1[l][1])]); return k, a, an, np.array(P(BLOK[l][0], BLOK1[l][0]))
# --- nogi (v758): 6 póz kroku z Gemini (manekin_chod_laduje.py) i po dwie klatki pośrednie, razem 18 na dwa kroki; góra i peleryna wycięte według odległości od klamry pasa
import posrednie as po
PROG = {'b': [(-66, 90), (-46, 54), (999, 9)], 'd': [(-40, 92), (999, 9)], 'g': [(-64, 99), (-40, 56), (999, 9)]}   # do x: zostaje to, co niżej niż y; brzegi cięcia chowa peleryna z góry ciała
def _kl(a):
    k1, k2, f = a
    if f == 0: im, an = po.poza(k1)[:2]; return Image.fromarray(im.astype('uint8')), an
    im, ax, ay = po.klatka(k1, k2, f); return im, np.array([ax * im.width, ay * im.height])
def nogi(l):
    from multiprocessing import Pool
    with Pool(4) as pu: R = pu.map(_kl, [('q%s%d' % (l, i), 'q%s%d' % (l, (i + 1) % 6), f) for i in range(6) for f in (0, 1 / 3, 2 / 3)])
    m0, _ = poza('m%s0' % l); kx, ky = PAS[l][0]; sz = lambda im: cv2.cvtColor(np.asarray(Image.alpha_composite(Image.new('RGBA', im.size, (60, 60, 60, 255)), im))[..., :3], cv2.COLOR_RGB2GRAY); w0 = sz(m0)[ky - 52:ky + 14, kx - 30:kx + 24]; W = []
    for i, (im, an) in enumerate(R):
        r = cv2.matchTemplate(sz(im), w0, cv2.TM_CCOEFF_NORMED); y, x = np.unravel_index(r.argmax(), r.shape); p = np.array([x + 30, y + 52]); a = np.asarray(im).astype(float).copy(); yy, xx = np.mgrid[0:im.height, 0:im.width]; pr = np.zeros(im.size[::-1]); od = -999
        for do, g in PROG[l]: pr[(xx - p[0] >= od) & (xx - p[0] < do)] = g; od = do
        al = a[..., 3] * np.clip(yy - p[1] - pr, 0, 1); n_, et, st, _ = cv2.connectedComponentsWithStats((al > 30).astype('uint8')); a[..., 3] = al * np.isin(et, [q for q in range(1, n_) if st[q, 4] > 200])
        ys, xs = np.where(a[..., 3] > 8); b = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1); W.append((Image.fromarray(a.astype('uint8')).crop(b), p - b[:2], p - an)); print(l, i, round(float(r.max()), 2), p - an, file=sys.stderr)
    sr = np.array([w[2] for w in W]).mean(0); an0 = np.array(PAS[l][0]) - poza('m%s0' % l)[1]; print(l, 'klamra od kotwicy', sr.round(1), 'w staniu', an0, file=sys.stderr); return [(a, p, d - sr) for a, p, d in W]
def przytnij(a, *pkt): ys, xs = np.where(a[..., 3] > 8); x, y = xs.min(), ys.min(); return Image.fromarray(a.clip(0, 255).astype('uint8')).crop((x, y, xs.max() + 1, ys.max() + 1)), [p - (x, y) for p in pkt]
if __name__ == '__main__':
    kl = []; wsz = {}
    for l in 'bdg':
        for i in range(8): k, a, an, p = gora(l, i); im, (an, p) = przytnij(a, an, p); kl.append((k, im, [*p, *(an - p)]))
        k, a, an, p = blok(l); im, (an, p) = przytnij(a, an, p); kl.append((k, im, [*p, *(an - p)]))
        for i, (im, p, d) in enumerate(nogi(l)): kl.append(('n%s%d' % (l, i), im, [*p, *d]))
    X = Y = H = 0; SZ = 1400; poz = []
    for k, im, v in sorted(kl, key=lambda q: -q[1].height):
        if X + im.width + 2 > SZ: X = 0; Y += H + 2; H = 0
        poz.append((k, im, v, X, Y)); X += im.width + 2; H = max(H, im.height)
    O = Image.new('RGBA', (SZ, Y + H)); [O.paste(im, (x, y)) for _, im, _, x, y in poz]; O.save(sys.argv[1], quality=90, method=6)
    print("const CHOD_LAD = { plik: 'bohater-chod-laduje.webp', k: {" + ','.join('%s:[%d,%d,%d,%d,%s]' % (k, x, y, im.width, im.height, ','.join('%.1f' % q for q in v)) for k, im, v, x, y in poz) + '} };')
    D = {k: (im, v) for k, im, v in kl}; W = Image.new('RGB', (1800, 1500), (74, 82, 72))
    for r, l in enumerate('bdg'):
        for i in range(18):
            n = min(7, i // 2); g = gora(l, n)[0]; ni, nv = D['n%s%d' % (l, i)]; gi, gv = D[g]; cx, cy = (i % 9) * 200 + 120, r * 500 + (i // 9) * 250 + 130
            W.paste(ni, (round(cx + nv[2] - nv[0]), round(cy + nv[3] - nv[1])), ni); W.paste(gi, (round(cx + nv[2] - gv[0]), round(cy + nv[3] - gv[1])), gi)
    W.save(sys.argv[2], quality=88)
    W = Image.new('RGB', (1800, 1100), (74, 82, 72))
    for r, l in enumerate('bdg'):
        im, an = poza('h%s0' % l); W.paste(im, (round(110 - an[0]), round(r * 350 + 320 - an[1])), im)
        for i in range(0, 18, 2):
            ni, nv = D['n%s%d' % (l, i)]; gi, gv = D['h%s0' % l]; cx, cy = (i // 2) * 180 + 290, r * 350 + 320 - gv[3]
            W.paste(ni, (round(cx - gv[2] + nv[2] - nv[0]), round(cy + nv[3] - nv[1])), ni); W.paste(gi, (round(cx - gv[2] - gv[0]), round(cy - gv[1])), gi)
    W.save(sys.argv[2].replace('.jpg', '-blok.jpg'), quality=88)
