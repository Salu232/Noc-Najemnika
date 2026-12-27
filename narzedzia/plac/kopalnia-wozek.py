# v783 (Sal: „koła ma tam, gdzie otwór wózka”): przewrócony wózek w Kopalni: koła przeniesione od otworu na stronę dna (dalsza krawędź), obrzeże otworu i bok dorysowane z niego samego.
# python3 kopalnia-wozek.py <wycinek.png 280x240 z gry (tło + zasłony) od piksela 560,660> <wynik.png> ; reszta liczona w powiększeniu ×4
import sys, numpy as np, cv2
a = cv2.imread(sys.argv[1])[:, :, :3]; h, w = a.shape[:2]; I = cv2.resize(a, (w * 4, h * 4), interpolation=cv2.INTER_CUBIC).astype(np.float32); O = I.copy(); H, W = I.shape[:2]
def el(c, r, kat, b=2.5): m = np.zeros((H, W), np.float32); cv2.ellipse(m, c, r, kat, 0, 360, 1, -1); return cv2.GaussianBlur(m, (0, 0), b)
def wi(p, b=2.5): m = np.zeros((H, W), np.float32); cv2.fillPoly(m, [np.int32(p)], 1); return cv2.GaussianBlur(m, (0, 0), b)
def kop(Z, m, dx, dy):   # wklejka: w miejscu maski to, co leży o (dx, dy) dalej
    global I
    s = cv2.warpAffine(Z, np.float32([[1, 0, -dx], [0, 1, -dy]]), (W, H), borderMode=cv2.BORDER_REFLECT); I = I * (1 - m[..., None]) + s * m[..., None]
k = -.284; rim = lambda x: 490 + (x - 400) * k                              # górna krawędź obrzeża otworu
K1, K2 = ((534, 421), (82, 60), -8), ((778, 341), (80, 58), -8); M1, M2 = el(*K1), el(*K2)
gora = lambda o=0: wi([(0, rim(0) + o), (W, rim(W) + o), (W, 0), (0, 0)], 1.5)
# bok wózka: barwa z odcinka między kołami (ten sam cień na tej samej wysokości nad otworem), a na nią drobna faktura blachy z góry boku
yy, xx = np.mgrid[:H, :W].astype(np.float32); u = rim(xx) - yy                    # u: wysokość nad obrzeżem otworu
prof = np.float32([np.median(O[(np.abs(u - q) < 2.5) & (xx > 628) & (xx < 692)], 0) for q in range(0, 175)]); prof = cv2.GaussianBlur(prof[:, None], (1, 9), 0, sigmaY=2)[:, 0]
Z = prof[np.clip(u, 0, 174).astype(int)]; hp = O - cv2.GaussianBlur(O, (0, 0), 14)
Z = Z + cv2.warpAffine(hp, np.float32([[1, 0, 60], [0, 1, 100]]), (W, H)) * .9 * (xx < 650)[..., None] + cv2.warpAffine(hp, np.float32([[1, 0, 150], [0, 1, 48]]), (W, H)) * .9 * (xx >= 650)[..., None]
P1, P2 = el((532, 418), (92, 74), -8, 5), el((776, 340), (90, 70), -8, 4); bok = gora(-3) * wi([(404, 488), (240, 318), (704, 168), (832, 284), (846, 364)], 2)
I = I * (1 - (np.maximum(P1, P2) * bok)[..., None]) + Z * (np.maximum(P1, P2) * bok)[..., None]
# obrzeże: profil w poprzek listwy z odcinka między kołami, ten sam na całej długości
v = yy - rim(xx); xs = np.full_like(xx, 660) + (xx - 660) * .12; R = cv2.remap(O, xs, rim(xs) + v, cv2.INTER_LINEAR)
m = np.maximum(el(K1[0], (92, 70), -8), el(K2[0], (90, 68), -8)) * (1 - gora(-4)) * wi([(0, rim(0) + 46), (W, rim(W) + 46), (W, 0), (0, 0)], 1.5); I = I * (1 - m[..., None]) + R * m[..., None]
# prawa listwa boku dochodzi do obrzeża
for (p, q, c, g) in (((822, 262), (872, 352), (38, 38, 42), 13), ((820, 262), (870, 352), (74, 80, 96), 8), ((830, 258), (882, 348), (14, 14, 16), 3)):
    l = np.zeros((H, W), np.float32); cv2.line(l, p, q, 1, g, cv2.LINE_AA); l = cv2.GaussianBlur(l, (0, 0), 1.2) * M2; I = I * (1 - l[..., None]) + np.float32(c) * l[..., None]
# koła za dalszą krawędzią, czyli przy dnie
wozek = wi([(196, 292), (702, 128), (720, 150), (860, 330), (900, 800), (190, 700)], 1.0)
for (c, r, kat), (nx, ny) in ((K1, (322, 222)), (K2, (596, 136))):
    dx, dy = nx - c[0], ny - c[1]; m = el((nx, ny), (r[0] - 3, r[1] - 3), kat, 1.6) * (1 - wozek)
    c2 = el((nx - 8, ny + 8), (r[0] + 6, r[1] + 4), kat, 9) * (1 - wozek) * .5; I *= 1 - c2[..., None]
    s = cv2.warpAffine(O, np.float32([[1, 0, dx], [0, 1, dy]]), (W, H)); I = I * (1 - m[..., None]) + s * .92 * m[..., None]
wyn = cv2.resize(I, (w, h), interpolation=cv2.INTER_AREA); zm = cv2.resize(np.abs(I - O).max(2), (w, h), interpolation=cv2.INTER_AREA) > 2.5
b = a.copy(); b[zm] = wyn[zm].clip(0, 255).round(); cv2.imwrite(sys.argv[2], b); cv2.imwrite(sys.argv[2][:-4] + '-x4.png', cv2.resize(b, (w * 4, h * 4), interpolation=cv2.INTER_CUBIC))
