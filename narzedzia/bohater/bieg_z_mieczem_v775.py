#!/usr/bin/env python3
# v775 (Sal, 26 XII: „tak nie będzie brachu chodzenie z bronią do góry i na dół, za bardzo ułomny jest”): bieg w górę i w dół z mieczem na sylwetce z filmu.
# Góra: plecy po zdjętym mieczu łata lustrzane odbicie drugiej strony, prawa ręka opuszczona i spokojna, miecz w dół przy nodze. Dół: pięść nie wchodzi przed brzuch.
# v776: Sal wybrał z czterech podglądów „ostrze w górę, przy barku” (wcześniej miecz nisko: góra -63 + 4 * q, 0.8; dół 240 + 7 * q, 0.76).
# v777: po teście Sal wybrał „ostrze do przodu” (v776 było: góra 70 - 6 * q, 0.86, False; dół 112 + 7 * q, 0.86, False).
# v779: jednak „ostrze w górę przy barku”, w nowym pliku bohater-bieg-miecz-bark.webp (v777 było: góra 62 + 5 * q, 0.62, True; dół 262 + 6 * q, 0.6, False).
# Użycie: python3 bieg_z_mieczem_v775.py <wynik.webp> <podglad.png>
import sys
from bieg_z_mieczem import *
import bieg_z_mieczem as B
ELW = (90, 71.2)
RAMIE = [(76.5,60.5),(85,60.5),(94,59),(95.5,67),(100.5,73),(98.5,85),(98.6,91),(97,104),(91,107),(82.8,99),(82.5,94),(85,89),(81,80),(80.3,72.5),(76,69)]
KRAJ = [80,81,82,82,83,84,84,82,80,79,79,79,79,79,79,80,82,84,85,84,81,79,78,79]
def lokiec(im):
    a = np.asarray(im).astype(int); m = (a[..., 3] > 200) & (a[..., 0] > 135) & (a[..., 0] - a[..., 2] > 45); m[:55] = 0; m[95:] = 0; m[:, :72] = 0; p = np.argwhere(m); return np.median(p[:, 1]), np.median(p[:, 0])
def maska_ostrza(im, i):
    x1, y1, x2, y2 = TYL[i]; d = math.hypot(x2 - x1, y2 - y1); ux, uy = (x2 - x1) / d, (y2 - y1) / d; nx, ny = -uy, ux; pt = lambda t, b: (x1 + ux * d * t + nx * b, y1 + uy * d * t + ny * b)
    m = wielokat(im, [pt(-.06, 0), pt(-.04, 7), pt(.04, 7), pt(.06, 5), pt(.155, 5), pt(.16, 19), pt(.25, 19), pt(.26, 9), pt(.5, 9), pt(.52, 7.5), pt(.95, 6), pt(1.03, 0), pt(.95, -6), pt(.52, -7.5), pt(.5, -9), pt(.26, -9), pt(.25, -19), pt(.16, -19), pt(.155, -5), pt(.06, -5), pt(.04, -7), pt(-.04, -7)]) > 0.12
    return cv2.dilate(m.astype('uint8'), np.ones((3, 3), 'uint8')) > 0
def lustro(im, i):
    baza = np.asarray(zdejmij_gora(im, i)).astype(float); a = np.asarray(im).astype(float); H_, W_ = a.shape[:2]; m = maska_ostrza(im, i); al = a[..., 3] > 100; wyn = baza.copy()
    osie = [(np.where(al[y])[0].min() + np.where(al[y])[0].max()) / 2 for y in range(42, 56)]; os0 = float(np.median(osie))
    for (ya, yb) in ((14, 74), (74, 150)):
        best = None; dobre = al & ~m; dobre[:max(0, ya)] = 0; dobre[yb:] = 0; bl = cv2.dilate((m & al).astype('uint8'), np.ones((17, 17), 'uint8')) > 0; dobre &= bl
        for os_ in np.arange(os0 - 7, os0 + 7.1, 1):
            for dy in range(-7, 8):
                M = np.float32([[-1, 0, 2 * os_], [0, 1, dy]]); q = cv2.warpAffine(a, M, (W_, H_)); mm = cv2.warpAffine(m.astype('float32'), M, (W_, H_)) > 0.05
                ok = dobre & ~mm & (q[..., 3] > 100); n = ok.sum()
                if n < 60: continue
                b = np.abs(cv2.GaussianBlur(q[..., :3], (0, 0), 1.5) - cv2.GaussianBlur(a[..., :3], (0, 0), 1.5)).sum(2)[ok].mean() + 25 * (dobre & (q[..., 3] < 60)).sum() / max(1, dobre.sum())
                if best is None or b < best[0]: best = (b, os_, dy, q, mm)
        if best is None: continue
        b, os_, dy, q, mm = best; cel = m & ~mm; cel[:ya] = 0; cel[yb:] = 0
        pier = (cv2.dilate(m.astype('uint8'), np.ones((7, 7), 'uint8')) > 0) & ~m & al & (q[..., 3] > 150) & ~mm; pier[:ya] = 0; pier[yb:] = 0
        if pier.sum() > 30: k = np.clip(a[..., :3][pier].mean(0) / (q[..., :3][pier].mean(0) + 1), .75, 1.3); q[..., :3] = np.clip(q[..., :3] * k, 0, 255)
        w = np.clip(cv2.GaussianBlur(cel.astype('float32'), (0, 0), 1.1) * 2 - .35, 0, 1) * (cv2.dilate(cel.astype('uint8'), np.ones((3, 3), 'uint8')) > 0) * (q[..., 3] > 30)
        wyn[..., :3] = wyn[..., :3] * (1 - w[..., None]) + q[..., :3] * w[..., None]
        sr = np.where(al[8, 20:70] & ~m[8, 20:70])[0].mean() + 20; glowa = (np.arange(H_)[:, None] < 34) & (np.arange(W_)[None] < sr + 15); wyn[..., 3] = np.where(cel, np.where(glowa, np.maximum(q[..., 3], baza[..., 3]), q[..., 3]), wyn[..., 3])   # włosy i ucho zostają
    return Image.fromarray(wyn.astype('uint8'))
def reka():
    im = klatka('brg74'); m = wielokat(im, RAMIE); a = np.asarray(im).astype(float).copy(); a[..., 3] *= m; return Image.fromarray(a.astype('uint8'))
BAZY = {}
def zloz(n, mk): im, x, y, q, p = BAZY[n]; k, dl, pod = mk(q); return poloz(im, x, y, k, dl, pod=pod, piesc=p)
def gora(mk=lambda q: (70 - 6 * q, 0.86, False)):   # mk: kąt miecza, długość w skrócie, czy pod postacią
    W, R = {}, reka(); N = KOL['biegGora']
    for i, n in enumerate(N):
        im = klatka(n); ex, ey = lokiec(im); a = np.asarray(jedna(lustro(im, i))).astype(float).copy(); yy, xx = np.mgrid[0:im.height, 0:im.width]
        a[..., 3] = np.where((yy > ey + 3) & (yy < ey + 40) & (xx > KRAJ[i]), 0, a[..., 3]); im = zap(jedna(Image.fromarray(a.astype('uint8'))))
        q = math.cos((i - 2) / 24 * 2 * math.pi); kat = -3 + 5 * q   # lekki wymach z kroku
        r = Image.new('RGBA', im.size); r.paste(R, (ZAP, ZAP // 2)); r = r.rotate(kat, center=(ELW[0] + ZAP, ELW[1] + ZAP // 2), translate=(ex - ELW[0], ey - ELW[1]), resample=Image.BICUBIC)
        im.alpha_composite(r); t = math.radians(-kat); px, py = -1.5, 29.5; fx, fy = ex + px * math.cos(t) - py * math.sin(t), ey + px * math.sin(t) + py * math.cos(t)
        BAZY[n] = (im, fx + ZAP, fy + ZAP // 2, q, 5.5); W[n] = zloz(n, mk)
    return W
def bez_okruchow(im):   # resztki rękojeści nad barkiem
    a = np.asarray(im).copy(); m = (a[..., 3] > 90).astype('uint8'); o = cv2.dilate(cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((7, 7), 'uint8')), np.ones((3, 3), 'uint8')); a[:62, :70, 3] = np.where(o[:62, :70] > 0, a[:62, :70, 3], 0); a[:32, 70:84, 3] = np.where(o[:32, 70:84] > 0, a[:32, 70:84, 3], 0); return Image.fromarray(a)
def dol(mk=lambda q: (112 + 7 * q, 0.86, False)):
    W = {}; N = KOL['biegDol']; G_ = gladki(P_DOL)
    for i, n in enumerate(N):
        im = zap(jedna(bez_okruchow(zdejmij_dol(klatka(n))))); fx, fy = P_DOL[i][0] + ZAP, P_DOL[i][1] + ZAP // 2; prz = -0.5 * max(0, P_DOL[i][0] - 30); pdy = 0.55 * max(0, 110 - P_DOL[i][1])   # pięść sprzed brzucha wraca do biodra
        a = np.asarray(im); yy, xx = np.mgrid[0:im.height, 0:im.width].astype('float32'); g = np.exp(-(((xx - fx - prz) / 27) ** 2 + ((yy - fy - pdy) / 19) ** 2)).astype('float32')
        b = cv2.remap(np.dstack([a[..., :3].astype('float32') * (a[..., 3:] / 255), a[..., 3].astype('float32')]), (xx - prz * g).astype('float32'), (yy - pdy * g).astype('float32'), cv2.INTER_CUBIC); al = np.clip(b[..., 3:], 0, 255)
        im = Image.fromarray(np.dstack([np.clip(b[..., :3] / np.maximum(al / 255, .02), 0, 255), al[..., 0]]).astype('uint8')); q = (G_[i][0] - 17) / 56
        BAZY[n] = (im, fx + prz, fy + pdy, q, 6.5); W[n] = zloz(n, mk)
    return W
if __name__ == '__main__':
    W = {**{'jg%d' % i: (W_, n) for i, (n, W_) in enumerate(gora().items())}, **{'jd%d' % i: (W_, n) for i, (n, W_) in enumerate(dol().items())}}; dane = {}; X = Y = H = 0; ark = Image.new('RGBA', (2048, 2048))
    for k, (im, n) in sorted(W.items(), key=lambda t: -t[1][0].getbbox()[3] + t[1][0].getbbox()[1]):
        b = im.getbbox(); c = im.crop(b)
        if X + c.width > 2048: X, Y, H = 0, Y + H + 2, 0
        ark.paste(c, (X, Y)); ax, ay = Q[n][4] * Q[n][2] + ZAP - b[0], Q[n][5] * Q[n][3] + ZAP // 2 - b[1]; dane[k] = [X, Y, c.width, c.height, round(ax / c.width, 4), round(ay / c.height, 4), 1]; X += c.width + 2; H = max(H, c.height)
    ark.crop((0, 0, 2048, Y + H)).save(sys.argv[1], quality=90, method=5)
    P = Image.new('RGB', (12 * 165, 4 * 250), (80, 84, 70))
    for j, p in enumerate('dg'):
        for i in range(24):
            if p + str(i) and 'j' + p + str(i) in W: im, n = W['j' + p + str(i)]; ax = int(Q[n][4] * Q[n][2]) + ZAP; c = im.crop((ax - 82, ZAP // 2 - 5, ax + 83, ZAP // 2 + 245)); P.paste(c, ((i % 12) * 165, (j * 2 + i // 12) * 250), c)
    P.save(sys.argv[2], quality=92); print("  biegMieczGD: { plik: 'bohater-bieg-miecz-bark.webp', k: {%s} }," % ','.join('%s:%s' % (k, str(v).replace(' ', '')) for k, v in dane.items()))
