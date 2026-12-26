#!/usr/bin/env python3
# v753 (Sal, 26 XII: „musimy zrobić chowanie broni i wyciąganie”): z klatek biegu z mieczem na plecach robi klatki biegu z mieczem w dłoni.
# Zdejmuje miecz z pleców i wkłada go w prawą pięść; złożenie miecza: rękojeść z biegu, ostrze z pchnięcia. Użycie: python3 bieg_z_mieczem.py <wynik.webp> <podglad.png> [kat_bok]
import re, sys, math, os
import numpy as np, cv2
from PIL import Image, ImageDraw
G = os.path.join(os.path.dirname(__file__), '..', '..'); s = open(G + '/gra/boh-flow.js', encoding='utf8').read()
def kl(plik): m = re.search(r"plik: ?'" + re.escape(plik) + r"' ?, k: \{(.*?)\}", s, re.S); return {k: [float(x) for x in v.split(',')] for k, v in re.findall(r'"?(\w+)"?:\[([^\]]*)\]', m.group(1))}
i0 = s.find('const BIEG_PLYNNY = {'); KOL = {k: re.findall(r'"(\w+)"', v) for k, v in re.findall(r"(bieg\w+): ?\[([^\]]*)\]", s[i0:s.find('};', i0)])}
Q = kl('bohater-bieg-film.webp'); ARK = Image.open(G + '/grafika/bohater-bieg-film.webp').convert('RGBA')
def klatka(n): x, y, w, h = map(int, Q[n][:4]); return ARK.crop((x, y, x + w, y + h))
Z = 4
def wielokat(im, pts):
    m = Image.new('L', (im.width * Z, im.height * Z), 0); ImageDraw.Draw(m).polygon([(x * Z, y * Z) for x, y in pts], fill=255)
    return np.asarray(m.resize(im.size, Image.LANCZOS)).astype(float) / 255
# --- miecz: jelec w punkcie (60, 40), ostrze w prawo ---
MW, MH, JX, JY = 190, 80, 60, 40
def zrob_miecz():
    pb = Image.open(G + '/grafika/bohater-serie-pchniecie.webp').convert('RGBA'); x, y, w, h = map(int, kl('bohater-serie-pchniecie.webp')['pb0'][:4]); pb = pb.crop((x, y, x + w, y + h))
    m = wielokat(pb, [(90, 78), (186, 75.5), (200, 79.5), (190, 85), (92, 89.5)]); a = np.asarray(pb).astype(float).copy(); a[..., 3] *= m; a[..., :3] *= 0.9
    W = Image.new('RGBA', (MW * Z, MH * Z)); ost = Image.fromarray(a.astype('uint8')).crop((88, 60, 200, 110)); ost = ost.resize((ost.width * Z, ost.height * Z), Image.LANCZOS)
    W.alpha_composite(ost, (int((JX + 1) * Z), int((JY - 23.4) * Z)))
    br = klatka('brb72'); m = wielokat(br, [(104, 1), (113, 1), (114, 7), (106, 33), (114, 30.5), (114.5, 35), (104, 40.5), (98, 41.5), (87, 46), (84, 42), (97, 34), (102, 10)]); a = np.asarray(br).astype(float).copy(); a[..., 3] *= m
    rek = Image.fromarray(a.astype('uint8')).resize((br.width * Z, br.height * Z), Image.LANCZOS)
    kat = math.degrees(math.atan2(38 - 5, 99.5 - 109)); rot = rek.rotate(kat, center=(99.7 * Z, 38 * Z), resample=Image.BICUBIC, translate=None)
    P = Image.new('RGBA', W.size); P.paste(rot, (int((JX - 99.7) * Z), int((JY - 38) * Z))); W.alpha_composite(P); return W
MIECZ = zrob_miecz()
def poloz(im, fx, fy, kat, dl=1.0, pod=False, chwyt=8, piesc=6.5):
    """im: klatka z zapasem; pięść w (fx, fy); kat w stopniach w górę od prawej"""
    M = MIECZ.resize((max(1, int(MIECZ.width * dl)), MIECZ.height), Image.LANCZOS) if dl != 1 else MIECZ
    hx, hy = (JX - chwyt) * Z * dl, JY * Z; R = Image.new('RGBA', (im.width * Z, im.height * Z)); R.paste(M, (int(fx * Z - hx), int(fy * Z - hy))); R = R.rotate(kat, center=(fx * Z, fy * Z), resample=Image.BICUBIC).resize(im.size, Image.LANCZOS)
    if pod: R.alpha_composite(im); return R
    W = im.copy(); W.alpha_composite(R)   # potem palce z powrotem na rękojeść
    if piesc:
        m = Image.new('L', (im.width * Z, im.height * Z), 0); ImageDraw.Draw(m).ellipse([(fx - piesc) * Z, (fy - piesc) * Z, (fx + piesc) * Z, (fy + piesc) * Z], fill=255); m = np.asarray(m.resize(im.size, Image.LANCZOS)).astype(float) / 255
        a = np.asarray(W).astype(float); b = np.asarray(im).astype(float); ma = (m * b[..., 3] / 255)[..., None]; W = Image.fromarray((a * (1 - ma) + np.dstack([b[..., :3], np.full(im.size[::-1], 255.)]) * ma).astype('uint8'))
    return W
def lataj(a, maska, usun):
    """maska: co zalać sąsiednim rysunkiem, usun: co ma być puste"""
    rgb = cv2.inpaint(a[..., :3].astype('uint8').copy(), (maska > 0.3).astype('uint8') * 255, 3, cv2.INPAINT_TELEA); a[..., :3] = np.where((maska > 0.3)[..., None], rgb, a[..., :3]); a[..., 3] = np.where(usun > 0.3, 0, a[..., 3]); return a
def pierwszy(a, x0, x1): r = np.argwhere(a[:60, x0:x1, 3] > 120); y = r[:, 0].min(); return x0 + r[r[:, 0] <= y + 3][:, 1].mean(), y
def zdejmij_bok(im):
    a = np.asarray(im).astype(float).copy(); px, py = pierwszy(a, 88, 116); yy, xx = np.mgrid[0:im.height, 0:im.width]
    linia = py + 42 - (xx - (px - 8)) * 0.27; usun = ((xx < px + 8) & (yy < np.where(xx > px - 8, py + 39.5, linia))).astype(float)
    stub = wielokat(im, [(px - 20, py + 38), (px + 6, py + 36), (px + 6, py + 41), (px - 10, py + 46), (px - 13, py + 53), (px - 19, py + 53), (px - 17, py + 46), (px - 25, py + 48)]) * (1 - usun)
    a = lataj(a, stub, usun); L = a[..., :3].mean(2); kl_ = (xx < 90) & (yy > 98) & (yy < 160) & (a[..., 2] >= a[..., 0] - 2) & (L > 78); kl_ = cv2.dilate(kl_.astype('uint8'), np.ones((3, 3), 'uint8')) > 0
    a[..., :3] = np.where(kl_[..., None], a[..., :3] * 0.22, a[..., :3]); return Image.fromarray(a.astype('uint8'))
def zdejmij_dol(im):
    a = np.asarray(im).astype(float).copy(); px, py = pierwszy(a, 5, 62); yy, xx = np.mgrid[0:im.height, 0:im.width]
    linia = py + 45 - (xx - (px - 6)) * 0.36; usun = ((xx > px - 12) & (yy < linia)).astype(float) * wielokat(im, [(px - 14, py - 4), (px + 9, py - 4), (px + 20, py + 24), (px + 27, py + 27), (px + 27, py + 60), (px - 14, py + 60)])
    stub = wielokat(im, [(px - 9, py + 40), (px + 25, py + 28), (px + 27, py + 34), (px + 20, py + 40), (px - 6, py + 49)]) * (1 - usun); return Image.fromarray(lataj(a, stub, usun).astype('uint8'))
TYL = [(79,11,3,134),(78,11,3,134),(85,13,3,134),(85,13,3,131),(89,13,3,131),(90,13,3,131),(92,11,3,129),(92,11,2,129),(89,10,3,131),(90,10,8,132),(89,9,14,136),(86,8,20,138),(85,6,25,140),(84,6,26,141),(82,6,28,142),(81,6,30,142),(80,6,32,142),(80,6,32,142),(78,6,30,142),(76,6,29,142),(76,6,25,142),(76,6,18,141),(77,8,13,138),(76,8,8,134)]
def zdejmij_gora(im, i):
    a = np.asarray(im).astype(float).copy(); x1, y1, x2, y2 = TYL[i]; d = math.hypot(x2 - x1, y2 - y1); ux, uy = (x2 - x1) / d, (y2 - y1) / d; nx, ny = -uy, ux   # n: w prawo w dół od ostrza to -n
    pt = lambda t, b: (x1 + ux * d * t + nx * b, y1 + uy * d * t + ny * b)
    pol = [pt(-.06, 0), pt(-.04, 7), pt(.04, 7), pt(.06, 5), pt(.155, 5), pt(.16, 19), pt(.25, 19), pt(.26, 9), pt(.5, 9), pt(.52, 7.5), pt(.95, 6), pt(1.03, 0), pt(.95, -6), pt(.52, -7.5), pt(.5, -9), pt(.26, -9), pt(.25, -19), pt(.16, -19), pt(.155, -5), pt(.06, -5), pt(.04, -7), pt(-.04, -7)]
    m = wielokat(im, pol) > 0.12; m = cv2.dilate(m.astype('uint8'), np.ones((3, 3), 'uint8')) > 0; yy, xx = np.mgrid[0:im.height, 0:im.width]; al = a[..., 3] > 100
    hx = np.where(al[8, 20:70] & ~m[8, 20:70])[0].mean() + 20; glowa = (xx < hx + 15) & (yy < 24) & (a[..., :3].sum(2) < 150); m &= ~glowa   # włosy zostają
    puste = m & (yy < 23 + (xx - hx - 13) * 0.32); src, wyn = a.copy(), a.copy(); y0b = None   # rękojeść nad barkiem znika
    wiersze = [y for y in range(int(y1 + d * .45 * uy), im.height) if m[y].any()]; bez = [y for y in wiersze if not (al[y, :np.where(m[y])[0][0]]).any()]
    if bez:   # sztych zasłaniał brzeg peleryny: brzeg idzie prosto od ostatniego widocznego miejsca do rogu peleryny
        yA, yB = bez[0], wiersze[-1]; xA = np.where(m[yA])[0][0] + 1; pr = [x for x in np.where(al[min(yB, im.height - 1)] & ~m[yB])[0]]; xB = pr[0] if pr else xA
        for y in range(yA, yB + 1): kr = xA + (xB - xA) * (y - yA) / max(1, yB - yA); puste[y] |= m[y] & (xx[y] < kr)
    for y in range(im.height):   # każdy wiersz: odbicie rysunku z lewej i z prawej strony ostrza, płynnie zmieszane
        w = np.where(m[y] & ~puste[y] & al[y])[0]
        if not len(w): continue
        for g in np.split(w, np.where(np.diff(w) > 1)[0] + 1):
            l, r, n = g[0], g[-1], len(g); L_ = [src[y, l - 1 - k, :3] if l - 1 - k >= 0 and al[y, l - 1 - k] and not m[y, l - 1 - k] else None for k in range(n)]; R_ = [src[y, r + 1 + k, :3] if r + 1 + k < im.width and al[y, r + 1 + k] and not m[y, r + 1 + k] else None for k in range(n)]
            for k, x in enumerate(g):
                A, B, t = L_[k], R_[n - 1 - k], (k + .5) / n; t = t * t * (3 - 2 * t); wyn[y, x, :3] = A * (1 - t) + B * t if A is not None and B is not None else A if A is not None else B if B is not None else (28, 26, 24)
    miekko = cv2.GaussianBlur(wyn[..., :3], (0, 0), sigmaX=0.6, sigmaY=1.3); wyn[..., :3] = np.where((m & ~puste)[..., None], miekko, wyn[..., :3])
    wyn[..., 3] = np.where(puste, 0, wyn[..., 3]); return Image.fromarray(wyn.astype('uint8'))
def jedna(im):   # po zdjęciu miecza zostaje tylko największy kawałek, bez okruchów
    a = np.asarray(im).copy(); n, et, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 40).astype('uint8'), connectivity=4); k = 1 + np.argmax(st[1:, 4]); a[..., 3] = np.where(cv2.dilate((et == k).astype('uint8'), np.ones((3, 3), 'uint8')) > 0, a[..., 3], 0); return Image.fromarray(a)
P_BOK = [(155.5,96),(155,98.5),(151.5,106),(147,110),(137,116.5),(134,119),(117,120.5),(109.5,123),(95,119),(88.5,118),(81,117),(79,117),(81,117),(83,118),(95,120),(100,122),(114.5,121),(124,123.5),(136,117),(143.5,114),(151.5,107),(153.5,102.5),(155.5,96),(154,95)]
P_DOL = [(45,112),(38,111.7),(31,110.7),(24.7,110),(18.7,112),(16.7,113),(19,114),(23,113),(27,112),(33,107),(43,104.7),(50,100.7),(57,97.7),(63.7,96.7),(67.7,96.7),(72,100.7),(73,104),(72.7,108),(69,111.7),(64.7,112),(60,113),(54,113)]
ZAP = 110
def chwyt():   # poza z rękami na rękojeści, ostrze jeszcze za plecami: z pozy pełnego odchylenia znika wystające ostrze
    W = {}; C = kl('bohater-ciezki.webp'); A = Image.open(G + '/grafika/bohater-ciezki.webp').convert('RGBA')
    for n, pol in CHWYT.items():
        x, y, w, h = map(int, C[n][:4]); a = np.asarray(A.crop((x, y, x + w, y + h))).astype(float).copy(); a[..., 3] *= 1 - wielokat(Image.fromarray(a.astype('uint8')), pol); Q[n] = C[n]; W[n] = zap(jedna(Image.fromarray(a.astype('uint8'))))
    return W
CHWYT = {'cb1': [(-3, 100), (-3, 84), (52, 24), (60, 30), (66, 34), (56, 44), (10, 100)], 'cd1': [(76, 14), (82, 10), (120, 34), (120, 44), (100, 36), (80, 24)]}
def zap(im): W = Image.new('RGBA', (im.width + 2 * ZAP, im.height + ZAP)); W.paste(im, (ZAP, ZAP // 2)); return W
def gladki(L): n = len(L); return [tuple((L[i - 1][j] + 2 * L[i][j] + L[(i + 1) % n][j]) / 4 for j in range(2)) for i in range(n)]
def zbierz(wariant='przod'):
    W = {}
    for i, n in enumerate(KOL['biegBok']):
        fx, fy = P_BOK[i]; q = (gladki(P_BOK)[i - 1][0] - 79) / 76; kat = 14 + 44 * q if wariant == 'przod' else -30 + 12 * q if wariant == 'nisko' else 196 + 14 * q; W[n] = poloz(zap(jedna(zdejmij_bok(klatka(n)))), fx + ZAP, fy + ZAP // 2, kat)
    for i, n in enumerate(KOL['biegDol']):
        fx, fy = P_DOL[i]; q = (gladki(P_DOL)[i - 1][0] - 17) / 56; kat = 112 + 14 * q if wariant == 'przod' else 238 + 16 * q if wariant == 'nisko' else 236 - 14 * q; W[n] = poloz(zap(jedna(zdejmij_dol(klatka(n)))), fx + ZAP, fy + ZAP // 2, kat, 0.72 if wariant == 'nisko' else 0.86)
    for i, n in enumerate(KOL['biegGora']):
        q = 0.5 + 0.5 * math.cos((i - 14) / 24 * 2 * math.pi)   # 1: prawa ręka z przodu, zasłonięta plecami
        W[n] = poloz(zap(jedna(zdejmij_gora(klatka(n), i))), 95 - 13 * q + ZAP, 104 - 22 * q + ZAP // 2, *((-40 - 10 * q, 0.72) if wariant == 'nisko' else (58 + 14 * q, 0.86)), pod=True)
    if wariant != 'nisko': W.update(chwyt())
    return W
if __name__ == '__main__':
    W = zbierz(sys.argv[3] if len(sys.argv) > 3 else 'przod'); dane = {}
    X = Y = H = 0; ark = Image.new('RGBA', (2048, 2048))
    for n, im in sorted(W.items(), key=lambda t: -t[1].getbbox()[3] + t[1].getbbox()[1]):
        b = im.getbbox(); c = im.crop(b)
        if X + c.width > 2048: X, Y, H = 0, Y + H + 2, 0
        ark.paste(c, (X, Y)); ow, oh = Q[n][2], Q[n][3]; ax, ay = Q[n][4] * ow + ZAP - b[0], Q[n][5] * oh + ZAP // 2 - b[1]
        dane[n + 'm'] = [X, Y, c.width, c.height, round(ax / c.width, 4), round(ay / c.height, 4), 1]; X += c.width + 2; H = max(H, c.height)
    ark = ark.crop((0, 0, 2048, Y + H)); ark.save(sys.argv[1], quality=90, method=5)
    P = Image.new('RGB', (12 * 250, 6 * 270), (74, 82, 72)); r = 0
    for nm in ('biegBok', 'biegDol', 'biegGora'):
        for i, n in enumerate(KOL[nm]): c = W[n].crop((60, 0, 310, 270)); P.paste(c, ((i % 12) * 250, (r + i // 12) * 270), c)
        r += 2
    for i, n in enumerate(CHWYT if CHWYT.keys() & W.keys() else ()): c = W[n].crop((60, 0, 310, 270)); P.paste(c, ((i + 10) * 250, 3 * 270), c)
    P.save(sys.argv[2])
    print('  %s: { plik: \'%s\', k: {%s} },' % ('biegFilmM' if sys.argv[3:] == ['nisko'] else 'biegMiecz', os.path.basename(sys.argv[1]), ','.join('%s:%s' % (k, str(v).replace(' ', '')) for k, v in dane.items())))
