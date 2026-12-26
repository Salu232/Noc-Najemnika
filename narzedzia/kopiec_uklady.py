# Szare układy sal Krypty (26.12) według szkicu v3 zaakceptowanego przez Sala: baza dla malarza (Ati), żeby kąt kamery i wymiary zgadzały się z grą. python3 kopiec_uklady.py <folder>
# Kamera jak w grze: rzut prostokątny, ziemia ×0,8 w pionie, wysokość ×0,6.
import sys, os
from PIL import Image, ImageDraw
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True); W, H = 1920, 1080; SS = 2; GR = 56; HM = 250; HN = 46
def sala(nazwa, w, d, wyj, obiekty):   # wyj: (bok, środek 0..1, szerokość) ; bok: g, d, l, p
    s = min((W - 160) / (w + 2 * GR), (H - 110) / ((d + 2 * GR) * .8 + HM * .6)); im = Image.new('RGB', (W * SS, H * SS), (14, 14, 17)); D = ImageDraw.Draw(im)
    ox = W / 2 - w * s / 2; oy = (H - ((d + 2 * GR) * .8 + HM * .6) * s) / 2 + (HM * .6 + GR * .8) * s
    P = lambda x, y, z=0: ((ox + x * s) * SS, (oy + (y * .8 - z * .6) * s) * SS)
    def pol(pts, kol): D.polygon([P(*p) for p in pts], fill=kol, outline=(20, 20, 22), width=3)
    def bryla(x0, y0, x1, y1, h, k=128):
        pol([(x0, y1, 0), (x1, y1, 0), (x1, y1, h), (x0, y1, h)], (int(k * .62),) * 3); pol([(x0, y0, h), (x1, y0, h), (x1, y1, h), (x0, y1, h)], (k,) * 3)
    def walec(x, y, r, h, k=128):
        import math; o = [(x + r * math.cos(a / 32 * math.tau), y + r * math.sin(a / 32 * math.tau)) for a in range(32)]
        pol([(px, py, 0) for px, py in o[0:17]] + [(px, py, h) for px, py in o[16:32] + o[:1]], (int(k * .62),) * 3); pol([(px, py, h) for px, py in o], (k,) * 3)
    pol([(0, 0), (w, 0), (w, d), (0, d)], (74, 72, 70))
    for i in range(1, int(w // 100) + 1): D.line([P(i * 100, 0), P(i * 100, d)], fill=(64, 62, 60), width=2)
    for i in range(1, int(d // 100) + 1): D.line([P(0, i * 100), P(w, i * 100)], fill=(64, 62, 60), width=2)
    g = {b: (c, sz) for b, c, sz in wyj}
    def odcinki(b, dl):
        if b not in g: return [(0, dl)]
        c, sz = g[b]; c *= dl; return [(0, c - sz / 2), (c + sz / 2, dl)]
    # północ: wysoki mur, wejście jako czarna brama
    if 'g' in g: c, sz = g['g']; c *= w; pol([(c - sz / 2, 0, 0), (c + sz / 2, 0, 0), (c + sz / 2, 0, HM - 50), (c - sz / 2, 0, HM - 50)], (5, 5, 6))
    for a, b in odcinki('g', w):
        a -= GR if a == 0 else 0; b += GR if b == w else 0; pol([(a, 0, 0), (b, 0, 0), (b, 0, HM), (a, 0, HM)], (92, 90, 88)); pol([(a, -GR, HM), (b, -GR, HM), (b, 0, HM), (a, 0, HM)], (140, 138, 134))
    if 'g' in g: pol([(c - sz / 2, 0, HM - 50), (c + sz / 2, 0, HM - 50), (c + sz / 2, 0, HM), (c - sz / 2, 0, HM)], (92, 90, 88)); pol([(c - sz / 2, -GR, HM), (c + sz / 2, -GR, HM), (c + sz / 2, 0, HM), (c - sz / 2, 0, HM)], (140, 138, 134))
    for o in sorted(obiekty, key=lambda o: o[2]):
        if o[0] == 'b': _, x, y, bw, bd, h = o[:6]; bryla(x - bw / 2, y - bd, x + bw / 2, y, h, o[6] if len(o) > 6 else 128)
        elif o[0] == 'w': _, x, y, r, h = o; walec(x, y, r, h)
        elif o[0] == 'k': import math; _, x, y, r = o; pol([(x + r * math.cos(a / 32 * math.tau), y + r * math.sin(a / 32 * math.tau)) for a in range(32)], (104, 102, 98))
        elif o[0] == 'schody':
            _, x, y, sw, n, kier = o
            for i in range(n):
                if kier == 'g': bryla(x - sw / 2, y + i * 34, x + sw / 2, y + (i + 1) * 34, (n - i) * 26, 120)
                else: pol([(x - sw / 2, y + i * 34), (x + sw / 2, y + i * 34), (x + sw / 2, y + (i + 1) * 34), (x - sw / 2, y + (i + 1) * 34)], (max(8, 80 - i * 16),) * 3)
    for b, x0 in (('l', -GR), ('p', w)):   # boki: widać tylko wierzch muru
        for a, c in odcinki(b, d):
            c += GR if c == d else 0; pol([(x0, a, HM * .55), (x0 + GR, a, HM * .55), (x0 + GR, c, HM * .55), (x0, c, HM * .55)], (132, 130, 126)); pol([(x0, c, 0), (x0 + GR, c, 0), (x0 + GR, c, HM * .55), (x0, c, HM * .55)], (80, 78, 76))
        if b in g: c, sz = g[b]; c *= d; pol([(x0, c - sz / 2, 0), (x0 + GR, c - sz / 2, 0), (x0 + GR, c + sz / 2, 0), (x0, c + sz / 2, 0)], (40, 39, 38))
    for a, b in odcinki('d', w): bryla(a - (GR if a == 0 else 0), d, b + (GR if b == w else 0), d + GR, HN, 132)
    if 'd' in g: c, sz = g['d']; c *= w; pol([(c - sz / 2, d), (c + sz / 2, d), (c + sz / 2, d + GR), (c - sz / 2, d + GR)], (40, 39, 38))
    im.resize((W, H), Image.LANCZOS).save(f'{OUT}/{nazwa}.png'); print(nazwa, w, d, round(s, 3))
S = lambda x, y, p=0: ('b', x, y, 230 if not p else 110, 110 if not p else 215, 72, 134)
sala('1_oboz_uklad', 700, 555, [('g', .5, 230), ('d', .5, 220)], [('schody', 350, 0, 230, 6, 'g'), ('b', 130, 470, 190, 90, 14, 120)])
sala('2_sarkofagi_uklad', 1500, 1000, [('g', .5, 220), ('p', .27, 200), ('l', .7, 200), ('d', .82, 270)], [S(270, 300), S(760, 270), S(120, 640, 1), S(420, 800), S(1090, 760)])
sala('3_kaplica_uklad', 755, 855, [('p', .29, 200)], [('b', 390, 220, 300, 120, 84, 150), ('b', 120, 330, 60, 60, 96), ('b', 650, 640, 60, 60, 96)])
sala('4_zawal_uklad', 900, 605, [('l', .74, 200)], [('b', 430, 260, 250, 120, 72, 134), ('b', 800, 230, 200, 200, 150, 100), ('b', 760, 480, 230, 130, 80, 104), ('b', 170, 150, 180, 110, 90, 100)])
sala('5_zagadka_uklad', 1390, 895, [('g', .18, 270), ('d', .52, 220)], [('w', 695, 430, 66, 235), ('k', 400, 360, 56), ('k', 990, 360, 56), ('k', 695, 690, 56), ('b', 1090, 190, 300, 130, 92, 142)])
sala('6_izba_imion_uklad', 800, 525, [('g', .12, 180), ('l', .53, 220)], [('b', 480, 26, 560, 30, 215, 150)])
sala('7_kondukt_uklad', 1590, 1045, [('p', .74, 220), ('d', .34, 220)], [('w', 400, 520, 82, 235), ('w', 1140, 520, 82, 235)])
