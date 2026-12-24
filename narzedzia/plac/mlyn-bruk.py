# v690 (Sal: „te dwa podłoża się strasznie ze sobą gryzą”): plac młyna leży na tym samym błocie co trakt (drogi.js, gladko), a z malunku zostają same kamienie bruku,
# które ku traktowi rzedną po jednym. Zachodni skraj malunku (zakole błota i mgła) znika, wchodzi trawa gry.
# python3 mlyn-bruk.py <wz-mlyn.webp sprzed v690> <katalog wyjściowy>      -> wz-mlyn.webp, wz-mlyn-bruk.webp (wycinek od px 0,700 malunku)
import sys, numpy as np, cv2
from PIL import Image
WE, WY = sys.argv[1:3]; KX, KY, X0, Y0 = 0.78125, 0.84821, 1557.0, 3820.2
a = np.asarray(Image.open(WE).convert('RGBA')).copy(); H, W = a.shape[:2]; r = np.random.default_rng(690)
st = lambda p, q, v: (lambda k: k * k * (3 - 2 * k))(np.clip((v - p) / (q - p), 0, 1))
def szum(sx, sy): return cv2.resize(r.random((int(H * KY / sy) + 3, int(W * KX / sx) + 3)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) - .5
# 1. kamienie: jaśniejsze od otoczenia plamy w obrysie placu
LAB = cv2.cvtColor(a[..., :3].copy(), cv2.COLOR_RGB2LAB).astype(np.float32); L = LAB[..., 0]; lok = cv2.GaussianBlur(L, (0, 0), 1.0) - cv2.GaussianBlur(L, (0, 0), 24)
plac = np.zeros((H, W), np.uint8); cv2.fillPoly(plac, [np.int32([[325, 800], [460, 778], [640, 780], [668, 850], [900, 868], [900, 955], [640, 940], [430, 938], [345, 968], [318, 930], [330, 860]])], 1)
m = ((lok > 5) & (plac > 0)).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
n, lab, s, c = cv2.connectedComponentsWithStats(m, connectivity=4); kam = np.zeros((H, W), np.float32); ile = 0; wzory = []
for i in range(1, n):
    x, y, w, h, p = s[i]
    if p < 130 or p > 3200 or w > 95 or h > 55 or h < 8: continue
    q = (lab[y:y + h, x:x + w] == i).astype(np.uint8); kon, _ = cv2.findContours(q, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); pow_ = cv2.convexHull(max(kon, key=cv2.contourArea))
    if p / max(1, cv2.contourArea(pow_)) < .68: continue                          # źdźbła i smugi odpadają, kamień jest wypukły
    wx = X0 + c[i][0] * KX; barwa = LAB[y:y + h, x:x + w][q > 0].mean(0)
    if x > 745 or barwa[2] > 146 and barwa[1] < 127: continue                      # trawa; dalej na wschód zostaje malunek
    if r.random() > .35 + .65 * st(1800, 1930, wx): continue
    b = np.zeros((h + 12, w + 12), np.uint8); cv2.fillConvexPoly(b, pow_ + 6, 1); b = cv2.dilate(b, np.ones((3, 3), np.uint8)); al = cv2.GaussianBlur(b.astype(np.float32), (0, 0), 1.0) * (.78 + .22 * st(1820, 1980, wx))
    kam[y - 6:y + h + 6, x - 6:x + w + 6] = np.maximum(kam[y - 6:y + h + 6, x - 6:x + w + 6], al); ile += 1
    if 400 < p < 1100 and 440 < x < 640 and y > 800 and w < 60: wzory.append((x - 6, y - 6, w + 12, h + 12, al.copy()))
Y1, Y2 = 700, 1060; br = np.dstack([a[Y1:Y2, :940, :3], (kam[Y1:Y2, :940] * 255).round().astype(np.uint8)]); osn = br.astype(np.float32); osn[..., :3] *= osn[..., 3:] / 255
# 2. pojedyncze kamienie wdeptane w błoto między brukiem a traktem
for (px, py, sk) in [(292, 872, .8), (262, 918, .7), (306, 936, .62), (236, 880, .55), (212, 930, .6), (278, 838, .5), (330, 905, .75), (190, 902, .42), (250, 958, .45), (318, 862, .5), (170, 948, .4)]:
    x, y, w, h, al = wzory[r.integers(len(wzory))]; nw, nh = max(8, int(w * sk)), max(6, int(h * sk * .92)); k = cv2.resize(a[y:y + h, x:x + w, :3].astype(np.float32), (nw, nh), interpolation=cv2.INTER_AREA) * .86; q = (cv2.resize(al, (nw, nh), interpolation=cv2.INTER_AREA) * .72)[..., None]
    X, Y = px - nw // 2, py - Y1 - nh // 2; o = osn[Y:Y + nh, X:X + nw]; o[..., :3] = o[..., :3] * (1 - q) + k * q; o[..., 3:] = o[..., 3:] * (1 - q) + 255 * q
# 3. zachodni skraj malunku oddaje miejsce trawie gry
x, y = np.meshgrid(X0 + np.arange(W) * KX, Y0 + np.arange(H) * KY); g = szum(90, 60) * 90 + szum(26, 20) * 46 + szum(7, 16) * 22
gora = st(1800, 1965, x + g); dol = st(1800, 1880, x + g); k = st(4395, 4470, y); zach = gora * (1 - k) + dol * k; a[..., 3] = (a[..., 3] * zach).round().astype(np.uint8)
# 4. v692 (Sal: „widać ucięcie między błotem a trawą”): malowana trawa z całymi źdźbłami wraca na wierzch błota, więc skraj placu jest taki jak w malunku
zie = lambda q: (lambda b: b[..., 2] - 128 - 1.6 * (b[..., 1] - 128))(cv2.GaussianBlur(LAB, (0, 0), q))
szer = st(12, 19, zie(3.0)); drob = st(13, 19, zie(1.0)) * st(6, 13, zie(4.5)); tr = np.maximum(szer * st(9, 15, zie(1.2)), drob)
px, py = np.meshgrid(np.arange(W), np.arange(H)); tr *= st(0, 60, 940 - px) * st(0, 40, 1050 - py) * st(700, 730, py) * zach
q = tr[Y1:Y2, :940, None]; t = a[Y1:Y2, :940, :3].astype(np.float32); osn[..., :3] = osn[..., :3] * (1 - q) + t * q; osn[..., 3:] = osn[..., 3:] * (1 - q) + 255 * q
al = osn[..., 3:].clip(1e-3); kol = np.where(osn[..., 3:] > 1, osn[..., :3] / al * 255, 60).clip(0, 255); Image.fromarray(np.dstack([kol, osn[..., 3]]).round().astype(np.uint8)).save(WY + '/wz-mlyn-bruk.webp', quality=92, alpha_quality=100, method=6)
Image.fromarray(a).save(WY + '/wz-mlyn.webp', quality=92, alpha_quality=100, method=6); print('kamieni', ile)
