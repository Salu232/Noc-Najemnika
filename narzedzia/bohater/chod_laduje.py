# v756 (Sal, 26 XII: „czemu zmienia kolor, jak stoi, a jak idzie, to miecz jest jaki był… ma taką obwódkę białą”): chód z mieczem gotowym do mocnego ciosu.
# Składa się w grze z dwóch części: góra ciała z póz ładowania (mb0…mb1 i klatki pośrednie, więc żar ostrza pasuje) i nogi z klatek chodu.
# python3 chod_laduje.py <wynik.webp> <podglad.jpg>   wypisuje wpis do gra/boh-flow.js
import re, sys, os, numpy as np, cv2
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
# --- nogi: klatki chodu z grudnia bez jasnej obwódki, bez peleryny i tułowia; klamra pasa w klatce 0 i co wyciąć
ARK = {'b': 'bok', 'd': 'dol', 'g': 'gora'}; KLAMRA = {'b': (168, 174), 'd': (170, 178), 'g': (180, 180)}
PEL = {'b': {0: [(0, 0), (320, 0), (320, 181), (128, 181), (122, 215), (112, 236), (94, 246), (0, 262)], 2: [(0, 0), (320, 0), (320, 181), (136, 181), (134, 212), (133, 230), (122, 238), (0, 250)]},
       'd': {0: [(0, 0), (320, 0), (320, 181), (130, 181), (128, 212), (117, 236), (94, 246), (0, 262)], 2: [(0, 0), (320, 0), (320, 181), (138, 181), (136, 215), (136, 236), (0, 250)]},
       'g': {0: [(0, 0), (320, 0), (320, 190), (170, 190), (160, 215), (130, 226), (100, 240), (0, 250)], 2: [(0, 0), (320, 0), (320, 190), (170, 190), (150, 212), (120, 228), (0, 250)]}}
SKN = 0.954; ZLE = {'b': {3: 2, 9: 8}, 'd': {11: 10}, 'g': {}}
def nogi(l):
    im = Image.open(G + 'grafika/bohater-plynny-ladowanie-chod-%s.webp' % ARK[l]).convert('RGBA'); W = []; g0 = None
    for i in range(12):
        j = ZLE[l].get(i, i); a = np.asarray(im.crop((j * 320, 0, j * 320 + 320, 320))).astype(np.float32).copy(); sz = cv2.cvtColor(a[..., :3].astype('uint8'), cv2.COLOR_RGB2GRAY).astype(np.float32) * a[..., 3] / 255
        if g0 is None: g0 = sz[92:168, 118:200]; d = (0, 0)
        else: r = cv2.matchTemplate(sz[72:188, 98:220], g0, cv2.TM_CCOEFF_NORMED); y, x = np.unravel_index(r.argmax(), r.shape); d = (x - 20, y - 20)
        ob = cv2.erode((a[..., 3] > 200).astype('uint8'), np.ones((3, 3), 'uint8'), iterations=1); jasne = a[..., :3].max(-1)   # obwódka: jasny pas na zewnątrz ciemnego konturu
        for _ in range(6): br = (ob > 0) & (cv2.erode(ob, np.ones((3, 3), 'uint8')) == 0) & (jasne > 46); ob = ob & ~br.astype(bool)
        al = cv2.GaussianBlur(ob.astype(np.float32), (0, 0), .7) * (ob > 0); szer = l == 'b' and j in (2, 3, 8, 9) or l == 'd' and j not in (0, 1, 6, 7) or l == 'g' and j in (2, 3, 8, 9)
        p = [(x + d[0], y + d[1]) for x, y in PEL[l][2 if szer else 0]]; al = al * (1 - maska((320, 320), [p])); n_, et, st, _ = cv2.connectedComponentsWithStats((al > .1).astype('uint8')); al = al * np.isin(et, [q for q in range(1, n_) if st[q, 4] > 260]); a[..., 3] = al * 255   # bez drobnych skrawków peleryny
        rgb = a[..., :3]; sr = rgb.mean(-1, keepdims=True); a[..., :3] = np.clip((sr + (rgb - sr) * 1.12) * 1.04 * [1.0, .99, .93], 0, 255)
        ys, xs = np.where(a[..., 3] > 8); b = (xs.min() - 1, ys.min() - 1, xs.max() + 2, ys.max() + 2); c = Image.fromarray(a.astype('uint8')).crop(b); w2 = c.resize((round(c.width * SKN), round(c.height * SKN)), Image.LANCZOS)
        kl = np.array(KLAMRA[l]) + d; W.append((w2, (kl - b[:2]) * SKN, np.array(d) * SKN)); print(l, i, d, file=sys.stderr)
    return W
def przytnij(a, *pkt): ys, xs = np.where(a[..., 3] > 8); x, y = xs.min(), ys.min(); return Image.fromarray(a.clip(0, 255).astype('uint8')).crop((x, y, xs.max() + 1, ys.max() + 1)), [p - (x, y) for p in pkt]
if __name__ == '__main__':
    kl = []; wsz = {}
    for l in 'bdg':
        for i in range(8): k, a, an, p = gora(l, i); im, (an, p) = przytnij(a, an, p); kl.append((k, im, [*p, *(an - p)]))
        for i, (im, p, d) in enumerate(nogi(l)): kl.append(('n%s%d' % (l, i), im, [*p, *d]))
    X = Y = H = 0; SZ = 1400; poz = []
    for k, im, v in sorted(kl, key=lambda q: -q[1].height):
        if X + im.width + 2 > SZ: X = 0; Y += H + 2; H = 0
        poz.append((k, im, v, X, Y)); X += im.width + 2; H = max(H, im.height)
    O = Image.new('RGBA', (SZ, Y + H)); [O.paste(im, (x, y)) for _, im, _, x, y in poz]; O.save(sys.argv[1], quality=90, method=6)
    print("const CHOD_LAD = { plik: 'bohater-chod-laduje.webp', k: {" + ','.join('%s:[%d,%d,%d,%d,%s]' % (k, x, y, im.width, im.height, ','.join('%.1f' % q for q in v)) for k, im, v, x, y in poz) + '} };')
    D = {k: (im, v) for k, im, v in kl}; W = Image.new('RGB', (1800, 1500), (74, 82, 72))
    for r, l in enumerate('bdg'):
        for i in range(12):
            n = [0, 0, 1, 2, 3, 4, 5, 6, 7, 7, 7, 7][i]; g = gora(l, n)[0]; ni, nv = D['n%s%d' % (l, i)]; gi, gv = D[g]; cx, cy = (i % 6) * 300 + 160, r * 500 + (i // 6) * 250 + 130
            W.paste(ni, (round(cx + nv[2] - nv[0]), round(cy + nv[3] - nv[1])), ni); W.paste(gi, (round(cx + nv[2] - gv[0]), round(cy + nv[3] - gv[1])), gi)
    W.save(sys.argv[2], quality=88)
