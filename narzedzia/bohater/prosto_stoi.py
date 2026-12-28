# v800 (Sal, 28.12: „nie powinien mieć ugiętych kolan, nie jest w pozycji obronnej”): spokojne stanie z mieczem na plecach na prostych nogach, z boku i od tyłu.
# Kolano cofa się pod biodro, stopa wchodzi pod ciężar ciała, nogi są o kilka pikseli dłuższe. Rysunek ten sam (klatki startowe do filmów wyjmowania miecza).
# python3 prosto_stoi.py <folder miecz_flow> <folder na wynik>   zapisuje miecz_{bok,gora}_start.png (do Flow) i stoi_{bok,gora}.png (z przezroczystością, do gry)
import sys, os, numpy as np, cv2
WE, WY = [os.path.abspath(p) for p in sys.argv[1:3]]; os.chdir(os.path.dirname(os.path.abspath(__file__)))
D = {'bok': ([  # dalsza noga, potem bliższa: obrys, przesunięcie w bok na wysokości y
        ([(1040, 700), (1078, 700), (1094, 750), (1093, 775), (1080, 797), (1070, 842), (1052, 848), (1042, 880), (1070, 898), (1095, 915), (1095, 942), (978, 938), (978, 895), (984, 888), (999, 884), (1007, 850), (1010, 838), (1024, 825), (1030, 797), (1036, 795), (1041, 790), (1046, 768), (1050, 745)], [(700, -4), (765, -19), (820, -8), (888, 18), (1000, 18)]),
        ([(941, 762), (950, 748), (962, 739), (990, 738), (1008, 742), (1018, 746), (1026, 772), (1028, 800), (1024, 825), (1010, 838), (1007, 850), (999, 884), (978, 905), (967, 925), (972, 950), (1002, 972), (1004, 1003), (895, 1003), (895, 895), (908, 866), (920, 868), (914, 850), (938, 815), (947, 800), (950, 792)], [(735, -2), (800, -12), (850, -2), (900, 14), (935, 22), (1010, 22)])], 700, 940, 10),
     'gora': ([([(984, 778), (988, 754), (1000, 770), (1014, 751), (1024, 761), (1037, 738), (1050, 735), (1070, 790), (1058, 825), (1053, 845), (1051, 887), (1025, 900), (1015, 930), (1040, 934), (1057, 950), (1057, 966), (990, 1003), (945, 1003), (945, 960), (963, 925), (966, 890), (968, 866), (977, 850), (981, 820), (986, 800)], [(735, -1), (795, -15), (860, -4), (925, 11), (1010, 12)])], 735, 940, 6)}
for n, (nogi, y0, y1, dl) in D.items():
    a = cv2.imread(f'{WE}/miecz_{n}_start.png').astype(np.float32); H, W = a.shape[:2]; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    z = a[..., 1] - np.maximum(a[..., 0], a[..., 2]); al = 1 - np.clip((z - 14) / 60, 0, 1); a[..., 1] = np.minimum(a[..., 1], np.maximum(a[..., 0], a[..., 2]) + 4); P = np.dstack([a * al[..., None], al * 255]); G = P.copy(); out = np.zeros_like(P); L = []
    for ob, dx in nogi:
        m = np.zeros((H * 2, W * 2), np.uint8); cv2.fillPoly(m, [np.int32(np.array(ob) * 2)], 255); m = cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32)[..., None] / 255; L.append((P * m, dx)); G *= 1 - m
    def noga(p, dx):   # wydłużenie: wiersz wyjścia → wiersz rysunku
        Y = np.arange(H, dtype=np.float32); t = np.clip((Y - y0) / (y1 - y0), 0, 1); wyj = Y + dl * t; sy = np.interp(Y, wyj, Y).astype(np.float32); k = np.arange(H); d = np.interp(sy, *zip(*dx)); d = cv2.GaussianBlur(d.astype(np.float32)[:, None], (1, 61), 12)
        return cv2.remap(p, xx - d, np.repeat(sy[:, None], W, 1), cv2.INTER_CUBIC, borderValue=0).clip(0, 255)
    nad = lambda d, g: g + d * (1 - g[..., 3:] / 255)
    N = L[0][0] * 0
    for p, dx in L: N = nad(N, noga(p, dx))
    # płaszcz pod nogami, kaftan na nogach: nogi idą pod spód tylko tam, gdzie wisi rąbek (pas wokół dawnej granicy)
    if n == 'bok': K = np.zeros((H, W), np.uint8); cv2.fillPoly(K, [np.int32([(930, 680), (1100, 680), (1100, 735), (1062, 712), (1052, 745), (1046, 792), (1032, 796), (1018, 746), (1008, 743), (990, 739), (962, 740), (935, 765), (905, 780), (905, 700)])], 255); K = K.astype(np.float32)[..., None] / 255; out = nad(nad(G * (1 - K), N), G * K)
    else: out = nad(N, G)
    q = (out[..., 3] > 128).astype(np.uint8); c = cv2.morphologyEx(q, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19))); c[:y0 - 15] = 0; c[895:] = 0   # szpary po przesunięciu nóg: ciemne wnętrze, jak cień pod kaftanem
    c = cv2.GaussianBlur(cv2.dilate(c * (1 - q), np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), .8)[..., None]; out = nad(np.dstack([np.full((H, W, 3), (15, 19, 21), np.float32) * c, c * 255]), out)
    dy = -dl; M = np.float32([[1, 0, 0], [0, 1, dy]]); out = cv2.warpAffine(out, M, (W, H)); A = out[..., 3:]
    cv2.imwrite(f'{WY}/miecz_{n}_start.png', (out[..., :3] + np.array([64, 177, 0.]) * (1 - A / 255)).clip(0, 255).astype(np.uint8))
    cv2.imwrite(f'{WY}/stoi_{n}.png', np.dstack([np.where(A > 1, out[..., :3] * 255 / np.maximum(A, 1), 0), A]).clip(0, 255).astype(np.uint8))
# do gry: ta sama skala, miejsce i barwa co dawne pozy wb0 i wg0 (dopasowanie góry ciała), arkusz grafika/bohater-stoi.webp
sys.argv = ['x', 'x']; import re, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import posrednie as po
from ton_wspolny import lab
from PIL import Image
R = []
for k, n in (('wb0', 'bok'), ('wg0', 'gora')):
    im, an = po.poza(k)[:2]; im = np.asarray(im).astype(np.float32); al = im[..., 3:] / 255; t = (im[..., :3] * al + 90 * (1 - al)).astype(np.float32)[:int(im.shape[0] * .6)]
    F = cv2.imread(f'{WY}/stoi_{n}.png', cv2.IMREAD_UNCHANGED).astype(np.float32); F[..., :3] = F[..., 2::-1] * F[..., 3:] / 255; best = (-1,)
    for z in np.arange(3.2, 4.0, .02):
        g = cv2.warpAffine(cv2.GaussianBlur(F, (0, 0), z * .36), np.float32([[1 / z, 0, 0], [0, 1 / z, 0]]), (int(F.shape[1] / z), int(F.shape[0] / z))); b = g[..., :3] + 90 * (1 - g[..., 3:] / 255); r = cv2.matchTemplate(b, t, cv2.TM_CCOEFF_NORMED); _, v, _, (x, y) = cv2.minMaxLoc(r)
        if v > best[0]: best = (v, z, x, y, g)
    v, z, x, y, g = best; A = g[..., 3:]; o = np.dstack([np.where(A > 2, g[..., :3] / np.maximum(A, 1) * 255, 0), A]).clip(0, 255).astype(np.uint8); L, W = lab(o), lab(im.astype(np.uint8)); X, Y = L[o[..., 3] > 200], W[im[..., 3] > 200]; q = np.arange(1, 100)
    N = L.copy(); N[..., 0] = np.interp(L[..., 0], np.maximum.accumulate(np.percentile(X[:, 0], q) + q * 1e-4), np.percentile(Y[:, 0], q))
    for c in (1, 2): N[..., c] = (L[..., c] - X[:, c].mean()) * np.clip(Y[:, c].std() / X[:, c].std(), .8, 1.5) + Y[:, c].mean()
    o[..., :3] = (np.clip(cv2.cvtColor(N.astype(np.float32), cv2.COLOR_LAB2RGB), 0, 1) * 255 + .5).astype(np.uint8); ys, xs = np.where(o[..., 3] > 3); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    d0 = np.where(im[..., 3] > 128)[0].max(); d1 = np.where(o[..., 3] > 128)[0].max(); stopy = d1 - y - d0   # ziemia zostaje pod butami, głowa idzie w górę
    print(k, 'zgodność', round(float(v), 3), 'skala', round(z, 2), 'wyżej o', stopy, 'px arkusza'); R.append((k, Image.fromarray(o[y0:y1, x0:x1]), (x + an[0] - x0) / (x1 - x0), (y + an[1] + stopy - y0) / (y1 - y0)))
S = Image.new('RGBA', (sum(r[1].width for r in R) + 2, max(r[1].height for r in R))); X = 0; e = []
for k, i, ax, ay in R: S.paste(i, (X, 0)); e.append(f'{k}:[{X},0,{i.width},{i.height},{ax:.4f},{ay:.4f},1]'); X += i.width + 2
S.save('../../grafika/bohater-stoi.webp', quality=92, method=6); print("  stoi: { plik: 'bohater-stoi.webp', k: {" + ','.join(e) + '} },')
