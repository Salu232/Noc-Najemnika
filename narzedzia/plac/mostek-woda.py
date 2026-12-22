# B2: płynąca woda z wzorca. python3 mostek-woda.py <mostek.json> <katalog z wz-mostek.webp> <czysty.png>
#   wz-mostek-woda.webp  sama woda (brzegi i głazy zalane wodą z sąsiedztwa), po niej jeździ próbkowanie w gra/woda.js
#   wz-mostek-nurt.webp   góra: R, G = kierunek i siła nurtu, B = gdzie jest woda; dół: R = wodospad, G = piana (jasne grzbiety)
#   wz-mostek-kafel.webp kafel wody bez szwów dla reszty strumienia, wz-mostek-glazy.webp + "glazy" w json: kamienie i trzciny na jego brzegi
# Do wz-mostek.json dokłada: woda (wielokąty do brodzenia), poklad (deski mostka: tu się nie brodzi), nurt (prostokąt obrazu w świecie).
import sys, json, cv2, numpy as np
from scipy.ndimage import distance_transform_edt, gaussian_filter
O = json.load(open(sys.argv[1])); D = sys.argv[2]; tl = cv2.imread(D + '/wz-mostek.webp', cv2.IMREAD_UNCHANGED); H, W = tl.shape[:2]; SK = O['skala']; x0, y0 = O['kadr'][:2]
P = lambda p: (int(round((p[0] - x0) * SK)), int(round((p[1] - y0) * SK)))
def wiel(L):
    m = np.zeros((H, W), np.uint8)
    for q in L: cv2.fillPoly(m, [np.array([P(p) for p in q])], 255, cv2.LINE_AA)
    return m
GORA = [[640, 180], [700, 180], [692, 200], [690, 228], [730, 232], [752, 252], [768, 258], [800, 250], [800, 236], [838, 236], [872, 222], [880, 235], [893, 232], [900, 250], [880, 180]]
WODOSPAD = [[754, 250], [768, 256], [797, 250], [806, 236], [838, 238], [856, 224], [882, 228], [896, 236], [906, 265], [915, 305], [922, 326], [900, 338], [860, 344], [800, 352], [772, 358], [766, 330]]
RZEKA = [[766, 330], [800, 340], [860, 332], [920, 318], [938, 316], [960, 332], [1000, 345], [1040, 352], [1085, 365], [1078, 380], [1100, 398], [1118, 405], [1122, 426], [1180, 430], [1204, 425], [1216, 442], [1246, 442], [1252, 432], [1360, 432], [1396, 420], [1400, 410], [1482, 400], [1516, 380], [1512, 350], [1560, 330], [1640, 308], [1700, 288], [1800, 262], [1800, 520], [1640, 545], [1652, 600], [1636, 670], [1522, 690], [1518, 652], [1482, 633], [1440, 619], [1400, 587], [1345, 555], [1316, 570], [1270, 553], [1252, 500], [1200, 475], [1100, 432], [1000, 407], [900, 399], [877, 392], [842, 362], [812, 377], [800, 402], [786, 388], [772, 360]]
DOL = [[803, 754], [812, 705], [830, 672], [870, 648], [955, 655], [1000, 678], [1030, 705], [1060, 745], [1080, 795], [1088, 835], [1092, 864], [1064, 872], [1060, 984], [1000, 1004], [940, 990], [872, 992], [846, 1006], [806, 1056], [778, 1126], [0, 1126], [0, 1018], [92, 1000], [128, 990], [138, 956], [240, 954], [290, 936], [368, 926], [378, 906], [372, 890], [400, 880], [470, 846], [510, 838], [560, 833], [612, 830], [628, 812], [680, 802], [736, 786], [741, 754]]
GLAZY = [[[456, 928], [468, 895], [490, 879], [515, 881], [545, 893], [580, 900], [594, 925], [592, 940], [548, 948], [500, 950], [470, 940]], [[592, 1006], [608, 986], [640, 978], [668, 984], [688, 1000], [682, 1018], [655, 1030], [612, 1022]], [[690, 824], [700, 814], [724, 813], [741, 824], [736, 832], [700, 836]],
  [[806, 840], [812, 815], [830, 798], [866, 788], [905, 794], [925, 812], [926, 840], [912, 862], [880, 876], [840, 874], [816, 860]], [[1546, 412], [1562, 394], [1590, 379], [1614, 384], [1626, 402], [1612, 414], [1598, 432], [1578, 430]], [[976, 384], [990, 377], [1020, 380], [1046, 398], [1046, 416], [1010, 412], [990, 398]], [[1048, 380], [1064, 376], [1084, 386], [1078, 395], [1058, 393]],
  [[1202, 430], [1212, 418], [1234, 420], [1248, 432], [1244, 442], [1212, 440]], [[797, 242], [815, 233], [838, 243], [842, 268], [838, 300], [850, 326], [836, 332], [826, 290], [808, 264]], [[768, 262], [785, 255], [798, 268], [800, 292], [790, 296], [780, 278]], [[837, 232], [855, 226], [870, 235], [873, 256], [862, 262], [845, 248]], [[755, 206], [775, 205], [795, 210], [790, 216], [765, 216]],
  [[776, 300], [790, 302], [796, 318], [786, 332], [776, 325]], [[785, 330], [805, 330], [808, 350], [795, 350]], [[330, 895], [326, 830], [360, 750], [440, 745], [480, 850], [470, 876], [430, 892]], [[925, 960], [936, 880], [985, 845], [1056, 832], [1080, 890], [1080, 1004], [945, 1004]], [[676, 1126], [688, 1010], [770, 962], [845, 1005], [806, 1060], [786, 1126]], [[1512, 690], [1512, 590], [1555, 566], [1600, 566], [1652, 600], [1640, 690]]]
m = np.minimum(wiel([GORA, WODOSPAD, RZEKA, DOL]), 255 - wiel(GLAZY)); w = m > 128; ds = distance_transform_edt(w) / SK
mk = np.clip((ds - 1.0) / 4.5, 0, 1); mk = mk * mk * (3 - 2 * mk)
# sama woda: poza maską najbliższa woda, lekko rozmyta
rgb = tl[..., :3].astype(np.float32); al = tl[..., 3] / 255.; ok = (ds > 3) & (al > .55); ix = distance_transform_edt(~ok, return_distances=False, return_indices=True); wo = rgb[ix[0], ix[1]]; g = cv2.GaussianBlur(wo, (0, 0), 5)
s = np.clip(1 - ds / 3, 0, 1)[..., None]; wo = wo * (1 - s) + g * s; cv2.imwrite(D + '/wz-mostek-woda.webp', wo.astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])
# nurt: łamane z siłą, uśrednione odległością; przy brzegu i głazach nurt je opływa i zwalnia
N = [([[1800, 330], [1690, 350], [1600, 360], [1500, 440], [1400, 480], [1300, 520], [1200, 560]], 1.0), ([[1800, 460], [1650, 480], [1500, 560], [1380, 600]], .8), ([[700, 190], [780, 215], [840, 232], [880, 226]], .8),
     ([[775, 250], [790, 350]], 1.5), ([[815, 250], [832, 345]], 1.5), ([[870, 240], [895, 335]], 1.5), ([[850, 350], [950, 360], [1040, 385], [1100, 415], [1160, 440], [1230, 480]], 1.15), ([[800, 370], [900, 385], [1000, 402]], .9),
     ([[1010, 690], [930, 760], [850, 850], [740, 900], [620, 950], [480, 975], [340, 1030], [150, 1075], [0, 1110]], 1.1), ([[830, 770], [760, 810], [640, 850], [440, 900], [330, 960], [120, 1030], [0, 1060]], .75), ([[1060, 830], [960, 900], [840, 960], [740, 1030], [600, 1080], [350, 1120]], .85)]
q = 4; h2, w2 = H // q, W // q; yy, xx = np.mgrid[0:h2, 0:w2].astype(np.float32); X = xx * q / SK + x0; Y = yy * q / SK + y0; FX = np.zeros((h2, w2), np.float32); FY = FX.copy(); SW = FX.copy() + 1e-9
gora = Y < np.interp(X, [0, 800, 1100, 1250, 1520, 2000], [640, 480, 540, 600, 700, 700])   # nurt sprzed mostka nie miesza się z tym za nim
for L, sila in N:
    for a, b in zip(L, L[1:]):
        a, b = np.array(a, float), np.array(b, float); v = b - a; dl = np.hypot(*v); t = np.clip(((X - a[0]) * v[0] + (Y - a[1]) * v[1]) / dl ** 2, 0, 1); d = np.hypot(X - a[0] - t * v[0], Y - a[1] - t * v[1])
        wg = dl / (d ** 2 + 14 ** 2) ** 1.6 * np.where(gora == (L[0][1] < 600), 1, 1e-4); FX += wg * v[0] / dl * sila; FY += wg * v[1] / dl * sila; SW += wg
FX /= SW; FY /= SW; ds2 = cv2.GaussianBlur(cv2.resize(ds.astype(np.float32), (w2, h2), interpolation=cv2.INTER_AREA), (0, 0), 2); gy, gx = np.gradient(ds2); gl = np.hypot(gx, gy) + 1e-6; gx /= gl; gy /= gl
doB = np.clip(-(FX * gx + FY * gy), 0, None) * np.clip(1 - ds2 / 26, 0, 1); FX += gx * doB; FY += gy * doB; zw = .4 + .6 * np.clip(ds2 / 24, 0, 1); FX *= zw; FY *= zw
wod = cv2.resize(cv2.GaussianBlur(wiel([WODOSPAD]), (0, 0), 4), (w2 * 2, h2 * 2), interpolation=cv2.INTER_AREA).astype(np.float32) / 255; wody = cv2.resize(wod, (w2, h2)); FX = FX * (1 - wody) + .22 * wody; FY = FY * (1 - wody) + 1.5 * wody
FX = cv2.GaussianBlur(FX, (0, 0), 1.6); FY = cv2.GaussianBlur(FY, (0, 0), 1.6)
L_ = wo.mean(2); pi = np.clip((L_ - cv2.GaussianBlur(L_, (0, 0), 22) - 8) / 60, 0, 1); d2 = lambda z: cv2.resize(z.astype(np.float32), (w2 * 2, h2 * 2), interpolation=cv2.INTER_AREA)
kod = lambda z: np.clip(z / 3.2 + .5, 0, 1); g1 = np.dstack([d2(mk * np.clip(al * 1.15 - .08, 0, 1)), d2(kod(FY)), d2(kod(FX))]); g2 = np.dstack([np.zeros_like(wod), d2(pi), wod])
cv2.imwrite(D + '/wz-mostek-nurt.webp', (np.vstack([g1, g2]) * 255).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 101])
# kafel bez szwów: łaty wody z całej rzeki zszywane po linii najmniejszej różnicy (quilting), na końcu przenikane brzegi
qk = .6; wm = cv2.resize(wo, None, fx=qk, fy=qk, interpolation=cv2.INTER_AREA); tylko = cv2.resize(((ds > 5) & (al > .9) & (wody.max() * 0 + cv2.resize(wod, (W, H)) < .02)).astype(np.uint8), (wm.shape[1], wm.shape[0]), interpolation=cv2.INTER_NEAREST)
pp, ov, uz = 100, 34, []; los = np.random.default_rng(11); jas = cv2.resize(pi.astype(np.float32), (wm.shape[1], wm.shape[0])); pelna = cv2.erode(tylko, np.ones((pp, pp), np.uint8), anchor=(0, 0), borderValue=0); sr_ = cv2.boxFilter(jas, -1, (pp, pp), anchor=(0, 0)); ys, xs = np.where((pelna > 0) & (sr_ < .42)); kr = pp - ov; nx, ny = 10, 5
C = np.zeros((ny * kr + ov, nx * kr + ov, 3), np.float32)
def szew(e):   # najtańsza ścieżka z góry na dół
    k = e.copy()
    for a in range(1, len(k)): l = np.r_[1e18, k[a - 1, :-1]]; r_ = np.r_[k[a - 1, 1:], 1e18]; k[a] += np.minimum(np.minimum(l, r_), k[a - 1])
    o = np.zeros(len(k), int); o[-1] = k[-1].argmin()
    for a in range(len(k) - 2, -1, -1): b = o[a + 1]; lo = max(0, b - 1); o[a] = lo + k[a, lo:b + 2].argmin()
    return o
for a in range(ny):
    for b in range(nx):
        Y0, X0 = a * kr, b * kr; best = None
        for n in los.integers(0, len(ys), 260):
            c = wm[ys[n]:ys[n] + pp, xs[n]:xs[n] + pp]; e_ = 0
            if b: e_ += ((c[:, :ov] - C[Y0:Y0 + pp, X0:X0 + ov]) ** 2).mean()
            if a: e_ += ((c[:ov] - C[Y0:Y0 + ov, X0:X0 + pp]) ** 2).mean()
            e_ = (e_ + 25) * (1 + 2.5 * sum(max(0, 1 - np.hypot(u - ys[n], v - xs[n]) / 70) for u, v in uz))   # ta sama łata nie wraca
            if best is None or e_ < best[0]: best = (e_, c, ys[n], xs[n])
        c = best[1]; uz.append(best[2:]); M = np.ones((pp, pp), np.float32)
        if b: o = szew(((c[:, :ov] - C[Y0:Y0 + pp, X0:X0 + ov]) ** 2).sum(2)); M[:, :ov] = np.minimum(M[:, :ov], (np.arange(ov)[None] >= o[:, None]))
        if a: o = szew(((c[:ov] - C[Y0:Y0 + ov, X0:X0 + pp]) ** 2).sum(2).T); M[:ov] = np.minimum(M[:ov], (np.arange(ov)[:, None] >= o[None]))
        M = cv2.GaussianBlur(M, (0, 0), 1.2)[..., None]; C[Y0:Y0 + pp, X0:X0 + pp] = C[Y0:Y0 + pp, X0:X0 + pp] * (1 - M) + c * M
kH, kW, e = ny * kr, nx * kr, ov; c = C.copy(); r = np.linspace(0, 1, e)[None, :, None]; c[:, :e] = c[:, :e] * r + c[:, kW:kW + e] * (1 - r); c = c[:, :kW]; r = np.linspace(0, 1, e)[:, None, None]; c[:e] = c[:e] * r + c[kH:kH + e] * (1 - r); c = c[:kH]
sr = cv2.GaussianBlur(np.tile(c, (3, 3, 1)), (0, 0), 40)[kH:2 * kH, kW:2 * kW]; c = np.clip(c - sr * .8 + sr.mean((0, 1)) * .8, 0, 255); c = cv2.resize(c, (1024, 512), interpolation=cv2.INTER_CUBIC); cv2.imwrite(D + '/wz-mostek-kafel.webp', c.astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
# kamienie i trzciny na brzegi reszty strumienia (wycięte z wzorca)
roz = {}; CZ = sys.argv[3]; A = np.zeros((512, 1024, 4), np.float32); ax = ay = rz = 0; poz = []
KAM = [([[456, 928], [468, 895], [490, 879], [515, 881], [545, 893], [580, 900], [594, 925], [592, 940], [548, 948], [500, 950], [470, 940]], 940), ([[592, 1006], [608, 986], [640, 978], [668, 984], [688, 1000], [682, 1018], [655, 1030], [612, 1022]], 1022),
       ([[1313, 427], [1320, 406], [1342, 393], [1364, 392], [1388, 409], [1398, 422], [1380, 430], [1340, 432]], 426), ([[1242, 420], [1249, 405], [1265, 398], [1280, 405], [1290, 419], [1275, 426], [1250, 425]], 422), ([[1079, 372], [1096, 350], [1120, 333], [1140, 329], [1160, 345], [1173, 366], [1169, 384], [1150, 395], [1120, 401], [1096, 391]], 392)]
for q_, dno in KAM + [('trzc1', 884), ('trzc2', 992)]:
    if isinstance(q_, str): a_ = cv2.imread(f'{CZ[:-4]}-{q_}.png', 0); a_ = cv2.resize(a_[int(y0 * a_.shape[1] / 2000):], (W * a_.shape[1] // int(a_.shape[1] * 1800 / 2000), H), interpolation=cv2.INTER_AREA)[:, :W] / 255.
    else: a_ = cv2.GaussianBlur(cv2.erode(wiel([q_]), np.ones((3, 3), np.uint8)), (0, 0), .9) / 255.; yy = np.arange(H)[:, None] / SK + y0; a_ = a_ * np.clip((dno + 8 - yy) / 9, 0, 1)
    a_ = (np.clip((a_ - .3) / .55, 0, 1) if isinstance(q_, str) else a_).astype(np.float32); ys, xs = np.where(a_ > .1); t0, t1, l0, l1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; w_, h_ = l1 - l0, t1 - t0
    if ax + w_ + 2 > 1024: ax, ay, rz = 0, ay + rz + 2, 0
    A[ay:ay + h_, ax:ax + w_, :3] = rgb[t0:t1, l0:l1]; A[ay:ay + h_, ax:ax + w_, 3] = a_[t0:t1, l0:l1] * 255; poz.append([int(ax), int(ay), int(w_), int(h_), round((((dno - y0) * SK) - t0) / h_, 3), 0 if isinstance(q_, str) else 1]); ax += w_ + 2; rz = max(rz, h_)
cv2.imwrite(D + '/wz-mostek-glazy.webp', A[:ay + rz + 2].astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
J = json.load(open(D + '/wz-mostek.json')); (cx, cy), (wx, wy), kx, ky = O['srodek'], O['swiat'], O['skX'], O['skY']; sw = lambda p: [round(wx + (p[0] - cx) * kx, 1), round(wy + (p[1] - cy) * ky, 1)]
J['woda'] = [[sw([p[0], min(p[1], 1072)]) for p in L] for L in (RZEKA, DOL)]; J['poklad'] = [sw(p) for p in [[690, 470], [812, 440], [950, 470], [1150, 525], [1350, 655], [1520, 740], [1420, 900], [1290, 860], [1110, 700], [960, 590], [800, 560], [640, 540]]]
J['glazy'] = poz; J['splyw'] = [*sw([775, 352]), *sw([925, 338])]   # stopa wodospadu: stąd bryzga
json.dump(J, open(D + '/wz-mostek.json', 'w'), separators=(',', ':'))
o = rgb * (1 - .45 * mk[..., None]) + np.array([255, 120, 40]) * .45 * mk[..., None]
for j in range(6, h2, 14):
    for i in range(6, w2, 14):
        if mk[min(j * q, H - 1), min(i * q, W - 1)] > .3: cv2.arrowedLine(o, (i * q, j * q), (int(i * q + FX[j, i] * 34), int(j * q + FY[j, i] * 34)), (60, 255, 255), 2, tipLength=.35)
cv2.imwrite(D + '/podglad-nurt.png', np.clip(o * np.clip(al[..., None] + .2, 0, 1), 0, 255).astype(np.uint8)); cv2.imwrite(D + '/podglad-kafel.png', np.tile(cv2.resize(c, (768, 384)), (2, 2, 1)))
