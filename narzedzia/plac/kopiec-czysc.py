# A4 Kopiec: czyszczenie wzorca a4_kopiec_kamien_znak.jpeg przed wzorzec.py. python3 kopiec-czysc.py <wzorzec.jpeg> <wynik.png>
# 1) złote linie, kropki i ramki podpisów, 2) płomień i pomarańczowy blask obozu (ogień i światło daje gra), 3) fioletowe światło kamienia
# zdjęte do osobnej warstwy <wynik>-runa.png (gra dokłada je coraz mocniej z nocy na noc), 4) iskry na niebie.
import sys, cv2, numpy as np
im = cv2.imread(sys.argv[1]); H, W = im.shape[:2]; K = W / 2000; rng = np.random.default_rng(4)
P = lambda p: (int(round(p[0] * K)), int(round(p[1] * K)))
def wiel(q, r=0): m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array([P(p) for p in q])], 255, cv2.LINE_AA); return cv2.GaussianBlur(m, (0, 0), r) if r else m
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32) / K
LIN = [(1590, 152, 1468, 219), (965, 263, 1142, 424), (707, 365, 909, 556), (538, 490, 735, 622), (328, 645, 489, 874), (1695, 283, 1505, 398), (1708, 655, 1578, 582), (1625, 820, 1515, 722), (1472, 953, 1212, 567)]
RAM = [(1590, 128, 1826, 177), (727, 224, 965, 300), (471, 325, 708, 402), (277, 465, 539, 514), (118, 620, 329, 668), (1695, 245, 1917, 321), (1708, 617, 1898, 693), (1625, 786, 1845, 862), (1472, 917, 1656, 993), (60, 50, 1290, 165)]
b, g, r = [im[..., i].astype(int) for i in range(3)]; m = np.zeros((H, W), np.uint8)
for x0, y0, x1, y1 in LIN: cv2.line(m, P((x0, y0)), P((x1, y1)), 255, 11)
m = cv2.bitwise_and(m, ((r - b > 14) & (r > 78)).astype(np.uint8) * 255); m = cv2.dilate(m, np.ones((5, 5), np.uint8))
for l in LIN: cv2.circle(m, P(l[2:]), 11, 255, -1)
for l in LIN: cv2.line(m, P(l[:2]), P(l[2:]), 255, 4)
im = cv2.inpaint(im, m, 5, cv2.INPAINT_TELEA)
def rozmyta_latka(m2, q=8, szum=5, r=4):   # niebo, mgła i goła ziemia: gładkie wypełnienie z ziarnem
    global im
    ma = (cv2.resize(m2, (W // q, H // q), interpolation=cv2.INTER_AREA) > 0).astype(np.uint8) * 255
    s = cv2.inpaint(cv2.resize(im, (W // q, H // q), interpolation=cv2.INTER_AREA), ma, 6, cv2.INPAINT_TELEA); s = cv2.GaussianBlur(cv2.resize(s, (W, H), interpolation=cv2.INTER_CUBIC), (0, 0), 6)
    s = np.clip(s.astype(float) + cv2.GaussianBlur(rng.normal(0, szum, (H, W)), (0, 0), 1.3)[..., None], 0, 255); a = cv2.GaussianBlur(m2, (0, 0), r)[..., None] / 255.; im = (im * (1 - a) + s * a).astype(np.uint8)
m2 = np.zeros((H, W), np.uint8)
for x0, y0, x1, y1 in RAM: cv2.rectangle(m2, P((x0 - 7, y0 - 7)), P((x1 + 7, y1 + 7)), 255, -1)
rozmyta_latka(m2)
def kopia(P0, dx, dy, r=3): global im; a = wiel(P0, r)[..., None] / 255.; im = (im * (1 - a) + np.roll(np.roll(im, -int(dx * K), 1), -int(dy * K), 0) * a).astype(np.uint8)
# ramki, które zakrywały skały: kawałki urwiska z sąsiedztwa zamiast gładkiej łaty
kopia([[1690, 606], [1800, 600], [1880, 640], [1880, 700], [1790, 712], [1690, 704]], -196, 84, 5); kopia([[1612, 776], [1760, 772], [1850, 790], [1850, 876], [1700, 884], [1612, 872]], -232, 6, 6)
# iskry (małe pomarańczowe punkty)
b, g, r = [im[..., i].astype(int) for i in range(3)]; isk = ((r - b > 45) & (r > 120)).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(isk); mi = np.zeros((H, W), np.uint8)
for i in range(1, n):
    if st[i, 4] < 90 and max(st[i, 2:4]) < 22: mi[lab == i] = 255
im = cv2.inpaint(im, cv2.dilate(mi, np.ones((5, 5), np.uint8)), 4, cv2.INPAINT_TELEA)
# płomień i krąg kamieni: goła ziemia; ognisko stawia gra
rozmyta_latka(wiel([[452, 925], [462, 905], [488, 893], [486, 860], [505, 842], [525, 846], [545, 880], [545, 896], [566, 912], [574, 936], [560, 958], [520, 972], [478, 966], [456, 948]]), 6, 7, 5)
f = im.astype(np.float32)
# pomarańczowe światło ognia: barwa wolnozmienna sprowadzona do szarej ziemi, jasność przygaszona
d = np.sqrt(((xx - 513) / 330) ** 2 + ((yy - 925) / 210) ** 2); w = np.clip(1.25 - d, 0, 1); w = (w * w * (3 - 2 * w)) * .9
M = cv2.GaussianBlur(f, (0, 0), 22 * K / 1.344); L = M.mean(2, keepdims=True); cel = np.array([.86, .99, 1.15], np.float32) * np.minimum(L, 34 + (L - 34).clip(0) * .42); fak = cel / np.maximum(M, 1)
f = f * (1 - w[..., None]) + f * fak * w[..., None]
fr = f[..., 2] - f[..., 0]; nad = np.clip((fr - 34) / 40, 0, 1) * w; f[..., 2] -= nad * (fr - 34).clip(0) * .8; f[..., 1] -= nad * (fr - 34).clip(0) * .25   # ostre pomarańczowe krawędzie
# fioletowe światło kamienia
d = np.sqrt(((xx - 942) / 250) ** 2 + ((yy - 655) / 185) ** 2); w = np.clip(1.6 - 1.6 * d, 0, 1)[..., None]; w = w * w * (3 - 2 * w)
b_, g_, r_ = f[..., 0], f[..., 1], f[..., 2]; fio = np.clip((np.minimum(r_, b_) - g_) / 26, 0, 1); G = g_ - fio * 6; G = np.where(G > 96, 96 + (G - 96) * .25, G)
g8 = np.clip(g_, 0, 255).astype(np.uint8); th = cv2.morphologyEx(g8, cv2.MORPH_TOPHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17))).astype(np.float32)
pier = np.sqrt(((xx - 942) / 190) ** 2 + ((yy - 690) / 92) ** 2); gdzie = cv2.GaussianBlur(((pier > .66) & (pier < 1.02)).astype(np.float32), (0, 0), 2) * (cv2.GaussianBlur(np.minimum(r_, b_) - g_, (0, 0), 3) > 12)
znak = cv2.GaussianBlur(np.clip((th - 24) / 16, 0, 1) * gdzie, (0, 0), .8)
kres = np.zeros((H, W), np.uint8)   # znak na kamieniu narysowany po liniach wzorca
for A, B, g0 in [((929, 569), (911, 588), 6), ((911, 588), (926, 612), 5.2), ((929, 569), (944, 597), 6), ((944, 597), (926, 612), 6), ((927, 582), (925, 648), 5.4), ((926, 612), (910, 625), 5), ((926, 612), (943, 636), 4.6)]: cv2.line(kres, P(A), P(B), 255, int(round(g0 * K)), cv2.LINE_AA)
znak = np.maximum(znak, cv2.GaussianBlur(kres, (0, 0), .9) / 255.)
baza = np.dstack([G * 1.07, G, G * .95]); tl = cv2.GaussianBlur(np.dstack([np.minimum(G, 78)] * 3).astype(np.float32), (0, 0), 9) * np.array([1.05, 1, .95], np.float32); baza = baza * (1 - znak[..., None]) + tl * .42 * znak[..., None]   # wyryty znak bez światła jest ciemny
zg = f * (1 - w) + baza * w; run = np.clip(f - zg, 0, 255); run[run.max(2) < 3] = 0
cv2.imwrite(sys.argv[2], np.clip(zg, 0, 255).astype(np.uint8)); cv2.imwrite(sys.argv[2].replace('.png', '-runa.png'), run.astype(np.uint8))
