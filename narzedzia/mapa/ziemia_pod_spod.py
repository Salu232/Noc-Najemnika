"""v743: ziemia wypalona w zasłonach wzorców (między belkami, pod daszkiem wozu) schodzi do obrazu tła, a w zasłonie zostaje dziura.
Obraz wygląda tak samo, ale bohater stojący z tyłu nie znika za plamą ziemi. Użycie: ziemia_pod_spod.py <w.json z wzorcami> <katalog wejścia> <katalog wyjścia>"""
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
PROG = 180
W = {w['id']: w for w in json.load(open(sys.argv[1]))}; WE, WY = sys.argv[2], sys.argv[3]
q = lambda x0, y0, k, L: [[(x / k + x0, y / k + y0) for x, y in P] for P in L]
# zostaje: belki, koło zębate i deski rozbitego koła młyńskiego; reszta w obszarze to ziemia i woda
MLYN = {'obszar': (360, 955, 716, 1128), 'zostaje': q(355, 950, 4, [
    [(36, 312), (80, 280), (412, 538), (422, 568), (378, 596), (36, 322)],
    [(268, 228), (300, 200), (262, 182), (318, 172), (318, 136), (372, 106), (440, 78), (480, 72), (500, 92), (560, 88), (640, 86), (716, 86), (728, 104), (782, 138), (816, 200), (816, 232), (804, 296), (772, 364), (742, 400), (694, 424), (612, 452), (520, 456), (416, 424), (312, 376), (318, 322), (330, 270)],
    [(574, 44), (634, 66), (376, 420), (314, 408), (350, 330)],
    [(570, 460), (900, 306), (930, 400), (630, 548), (612, 550), (576, 514)],
    [(838, 690), (904, 330), (980, 400), (918, 684)],
    [(796, 92), (856, 74), (1240, 624), (1196, 662), (1136, 604), (796, 122)],
    [(990, 246), (1064, 266), (1436, 428), (1402, 494), (1080, 400), (1040, 350)],
    [(960, 200), (1010, 194), (1050, 238), (1196, 252), (1188, 292), (1110, 314), (1040, 290), (990, 262)],
    [(786, 186), (850, 248), (920, 320), (800, 372), (760, 300)]])}
WOZ = {'ziemia': q(890, 60, 3, [
    [(134, 350), (330, 380), (330, 450), (150, 516)], [(96, 520), (134, 524), (140, 636), (112, 640)]]),
       'brazowa': q(890, 60, 3, [[(866, 440), (892, 430), (892, 522), (866, 516)], [(926, 396), (1126, 396), (1108, 480), (1088, 594), (990, 568), (988, 532), (926, 512)]])}   # prawy prześwit ma ziemię w brązie jak deski, więc jaśniejsza od nich i mniej czerwona niż frędzle
for id, w in W.items():
    za = Image.open(f'{WE}/wz-{id}-zaslony.webp').convert('RGBA'); b = Image.open(f'{WE}/wz-{id}.webp').convert('RGBA'); L = []
    zl = Image.new('RGBA', b.size)
    for p in w['paski']:
        ax, ay, aw, ah, x, y = p[:6]; X, Y = round((x - w['x']) / w['kx']), round((y - w['y']) / w['ky'])
        if X >= 0 and Y >= 0: zl.alpha_composite(za.crop((ax, ay, ax + aw, ay + ah)), (X, Y)); L.append((ax, ay, aw, ah, X, Y))
    m = Image.new('L', b.size, 0); d = ImageDraw.Draw(m)
    if id == 'mlyn':
        d.rectangle(MLYN['obszar'], fill=255)
        for P in MLYN['zostaje']: d.polygon(P, fill=0)
    else:
        for P in WOZ['ziemia']: d.polygon(P, fill=255)
        a = np.asarray(zl).astype(int); r, g, bb = a[..., 0], a[..., 1], a[..., 2]
        z = (g >= r - 1) & (r + g + bb > 165) & (np.asarray(m) > 0)
        m2 = Image.new('L', b.size, 0); d = ImageDraw.Draw(m2)
        for P in WOZ['brazowa']: d.polygon(P, fill=255)
        z |= (g >= r - 12) & (r + g + bb > PROG) & (np.asarray(m2) > 0)
        m = Image.fromarray((z * 255).astype('uint8')).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(3))
    m = m.filter(ImageFilter.GaussianBlur(0.7)); M = np.asarray(m).astype(float) / 255
    zz = np.asarray(zl).copy(); zz[..., 3] = (zz[..., 3] * np.minimum(1, M * 1.6)).astype('uint8'); b.alpha_composite(Image.fromarray(zz))
    A = np.asarray(za).copy(); n = 0
    for ax, ay, aw, ah, X, Y in L:
        k = M[Y:Y + ah, X:X + aw]
        if k.max() > 0: hh, ww = k.shape; A[ay:ay + hh, ax:ax + ww, 3] = (A[ay:ay + hh, ax:ax + ww, 3] * (1 - k)).astype('uint8'); n += 1
    print(id, 'pasków', n, 'ziemia px', int((M > .5).sum()))
    b.save(f'{WY}/wz-{id}.webp', quality=92, method=5, exact=False); Image.fromarray(A).save(f'{WY}/wz-{id}-zaslony.webp', quality=92, method=5)
