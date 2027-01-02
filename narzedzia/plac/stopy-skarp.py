# v841 (Sal: „widzisz, jak jest różnica, nie wygląda to naturalnie”, „bardziej to wtopić w otoczenie”): skarpa nie rozmywa się już w powietrzu.
# Skała ma dół z cieniem przy ziemi, a na styku stoją kępy trawy i kamienie z gry (lista „stopy” w rozdzialy/kurhan-stopy.js, rysowane jak darn).
# python3 stopy-skarp.py <wzorce.js> <grafika wejście> <grafika wyjście> <stopy.js>
import sys, json, numpy as np, cv2
from PIL import Image
JS, WE, WY, OUT = sys.argv[1:5]; t = open(JS).read(); r = np.random.default_rng(841)
# miejsce: wielokąty (piksele malunku), w których skała ma dół; kreski do usunięcia
M = {'kopalnia': ([[(0, 1080), (860, 1040), (930, 1090), (930, 1337), (0, 1337)]], [[(466, 1058), (479, 1058), (479, 1166), (466, 1166)]]),
     'straznica': ([[(1150, 1060), (1400, 1040), (1640, 1000), (1770, 760), (1850, 560), (2070, 560), (2070, 1300), (1150, 1300)]], []),
     'kopiec': ([[(1330, 1090), (1640, 1050), (1860, 940), (2300, 880), (2330, 700), (2688, 700), (2688, 1431), (1330, 1431)]], [])}
roz = lambda q, s: cv2.GaussianBlur(q, (0, 0), s); wy = []
for n, (reg, kreski) in M.items():
    i = t.index('{"id":"%s"' % n); w = json.loads(t[i:t.index('\n', i)].rstrip().rstrip(',')); a = np.asarray(Image.open(f'{WE}/wz-{n}.webp').convert('RGBA')).astype(np.float32); H, W = a.shape[:2]
    for k in kreski:
        m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.int32(k)], 255); c = a[..., :3].astype(np.uint8); a[..., :3] = cv2.inpaint(c, m, 5, cv2.INPAINT_TELEA)
    R = np.zeros((H, W), np.uint8)
    for p in reg: cv2.fillPoly(R, [np.int32(p)], 1)
    Rm = roz(R.astype(np.float32), 9); al = a[..., 3] / 255
    S = cv2.morphologyEx((al > .5).astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31))); S = cv2.morphologyEx(S, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (45, 45)))
    nn, et, st, _ = cv2.connectedComponentsWithStats(S)
    for k in range(1, nn):
        if st[k, 4] < 20000: S[et == k] = 0
    # barwa tam, gdzie malunek był przezroczysty: z sąsiedztwa
    v = np.where(al > .45, 1, 0).astype(np.float32); B = np.zeros((H, W, 3), np.float32); ms = np.zeros((H, W), np.float32)
    for s, g in ((5, 1), (18, .01)): o = roz(v, s); B += roz(a[..., :3] * v[..., None], s) * g; ms += o * g
    B /= np.maximum(ms, 1e-6)[..., None]; rgb = np.where((v > 0)[..., None], a[..., :3], B)
    di = cv2.distanceTransform(S, cv2.DIST_L2, 5); do = cv2.distanceTransform(1 - S, cv2.DIST_L2, 5)
    dol = np.zeros((H, W), np.float32); dol[:-26] = np.clip(S[:-26].astype(np.float32) - S[26:], 0, 1); dol = roz(dol, 12)   # tylko dolna krawędź skały ciemnieje
    rgb = rgb * (1 - .5 * np.clip(dol * 1.5, 0, 1) * np.exp(-di / 34))[..., None]
    sz = roz(r.standard_normal((H, W)).astype(np.float32), 5) * 9; krew = np.clip((np.where(S > 0, di, -do) + sz + 2.5) / 5, 0, 1)
    ci = np.zeros((H, W), np.float32); ci[10:] = S[:-10]; ci = np.maximum(roz(ci, 13), 0) * (1 - krew) * .85; pod = np.zeros((H, W, 3), np.float32) + (13, 15, 13)
    na = krew + ci * (1 - krew); nrgb = (rgb * krew[..., None] + pod * (ci * (1 - krew))[..., None]) / np.maximum(na, 1e-4)[..., None]
    o = np.dstack([a[..., :3] * (1 - Rm[..., None]) + nrgb * Rm[..., None], (al * (1 - Rm) + na * Rm) * 255]); Image.fromarray(o.clip(0, 255).round().astype(np.uint8)).save(f'{WY}/wz-{n}.webp', quality=90, alpha_quality=100, method=6)
    # kępy i kamienie wzdłuż dolnej krawędzi
    ko, _ = cv2.findContours(S, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); dal = 0
    for c in ko:
        c = c[:, 0].astype(np.float32); L = len(c)
        for k in range(0, L, 2):
            x, y = c[k]; q = (c[(k + 14) % L] - c[(k - 14) % L]); g = np.hypot(*q) + 1e-6; dal -= 2
            if dal > 0 or not (2 < x < W - 3 and 2 < y < H - 3) or not R[int(y), int(x)]: continue
            yy = min(H - 1, int(y + 16)); wd = S[yy, int(x)] == 0 and S[max(0, int(y - 14)), int(x)] == 1
            if not wd and not (abs(q[0]) / g < .75 and S[int(y), min(W - 1, int(x + 14))] == 0 and x > W * .5): continue
            u = r.random(); rys, s0, s1 = ('k-trawa', .13, .22) if u < .62 else ('k-kamienie', .11, .2) if u < .9 else ('k-krzak', .16, .24); s = float(r.uniform(s0, s1)); wx, wy_ = w['x'] + x * w['kx'], w['y'] + y * w['ky'] + float(r.uniform(3, 15))
            wy.append([rys, round(float(wx), 1), round(float(wy_), 1), round(s, 3), int(r.random() < .5)]); dal = float(r.uniform(26, 62)) / w['kx']
open(OUT, 'w').write('// Plik z narzedzia/plac/stopy-skarp.py (v841): kępy i kamienie pod skarpami Kurhanu: [rysunek, x, y podstawy, skala, odbicie]\nexport default ' + json.dumps(wy, separators=(',', ':')) + ';\n'); print(len(wy))
