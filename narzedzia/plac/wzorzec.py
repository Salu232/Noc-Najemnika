# Wzorzec Sala → gotowa lokacja 1:1 (metoda „tło + zasłony", v552).
# Z jpega z „szikce map" powstają: tło (podpisy usunięte, brzeg wygaszony), atlas zasłon (płot, nagrobki, bryły: paski z własną głębią,
# które przykrywają postać stojącą za nimi) i dane kolizji. Użycie:
#   python3 wzorzec.py <opis.json> <wzorzec.jpeg> <katalog wyników>     → wz-<id>.webp, wz-<id>-zaslony.webp, wz-<id>.json, podglad-<id>.png
# Wszystkie współrzędne w opisie są w pikselach podglądu 2000×1125 (jak plansza). Świat = swiat + (p - srodek) * [skX, skY].
import sys, json, os, numpy as np, cv2
from scipy.ndimage import distance_transform_edt, gaussian_filter
O = json.load(open(sys.argv[1])); im = cv2.imread(sys.argv[2]); OUT = sys.argv[3]; K = im.shape[1] / 2000; H, W = im.shape[:2]
def pt(p): return (int(round(p[0] * K)), int(round(p[1] * K)))
def wiel(p, m=None):
    m = np.zeros((H, W), np.uint8) if m is None else m; cv2.fillPoly(m, [np.array([pt(q) for q in p])], 255, cv2.LINE_AA); return m
def prety(obraz, prog=(9, 26), jadro=15):   # ciemne, cienkie rzeczy na jaśniejszym tle (pręty, gałęzie): 0..1
    L = cv2.GaussianBlur(cv2.cvtColor(obraz, cv2.COLOR_BGR2GRAY), (0, 0), 0.8); k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (jadro, jadro))
    d = cv2.GaussianBlur(cv2.morphologyEx(L, cv2.MORPH_CLOSE, k), (0, 0), 2).astype(np.float32) - L
    a = np.clip((d - prog[0]) / (prog[1] - prog[0]), 0, 1); return cv2.morphologyEx(a, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
# 1. linie i kropki podpisów (tylko złote piksele w pasie linii, żeby nie ruszać prętów obok)
b, g, r = [im[..., i].astype(int) for i in range(3)]; zloto = ((r - b > 22) & (r > 95)).astype(np.uint8) * 255
m = np.zeros((H, W), np.uint8)
for x0, y0, x1, y1 in O.get('linie', []): cv2.line(m, pt((x0, y0)), pt((x1, y1)), 255, 13)
m = cv2.dilate(cv2.bitwise_and(m, zloto), np.ones((5, 5), np.uint8))
for x, y in O.get('kropki', []): cv2.circle(m, pt((x, y)), 12, 255, -1)
im = cv2.inpaint(im, m, 5, cv2.INPAINT_TELEA)
# 2. ramki podpisów
if O.get('podpisy'):
    m2 = np.zeros((H, W), np.uint8)
    for x0, y0, x1, y1 in O['podpisy']: cv2.rectangle(m2, pt((x0 - 7, y0 - 7)), pt((x1 + 7, y1 + 7)), 255, -1)
    q = 8; ma = (cv2.resize(m2, (W // q, H // q), interpolation=cv2.INTER_AREA) > 0).astype(np.uint8) * 255
    s = cv2.inpaint(cv2.resize(im, (W // q, H // q), interpolation=cv2.INTER_AREA), ma, 6, cv2.INPAINT_TELEA)
    s = cv2.GaussianBlur(cv2.resize(s, (W, H), interpolation=cv2.INTER_CUBIC), (0, 0), 6)
    s = np.clip(s.astype(float) + gaussian_filter(np.random.default_rng(3).normal(0, 9, (H, W)), 1.2)[..., None], 0, 255)
    a = cv2.GaussianBlur(m2, (0, 0), 4)[..., None] / 255.; im = (im * (1 - a) + s * a).astype(np.uint8)
# 3. zamknięte skrzydła bramy → otwarte do środka: pręty zdjęte z tła, odbite wokół zawiasu
wierzch = np.zeros((H, W), np.float32); skrz = {}
if O.get('skrzydla'):
    for p in O['skrzydlaPrzykrywa']: wierzch = np.maximum(wierzch, wiel(p) / 255.)
    org = im.copy(); warstwy = []
    for S in O['skrzydla']:
        ob = wiel(S['obszar']) / 255.; al = prety(org, (6, 18), 19) * ob; zx, zy = S['zawias'][0] * K, S['zawias'][1] * K; sp = S['spadek']
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        if S['tryb'] == 'odbij': mx, my = 2 * zx - xx, yy                      # lustro wokół słupka
        else: mx, my = xx, yy + 2 * sp * (xx - zx)                             # ścięcie: spadek w dół → w górę
        w = [cv2.remap(q.astype(np.float32), mx.astype(np.float32), my.astype(np.float32), cv2.INTER_LINEAR) for q in (org, al)]
        warstwy.append((S['id'], w)); im = cv2.inpaint(im, (cv2.dilate((al > .12).astype(np.uint8), np.ones((5, 5), np.uint8)) * 255), 7, cv2.INPAINT_TELEA)
    for P, dx, dy in O.get('latki', []):   # kawałek drogi wklejony w miejsce zdjętych prętów
        q = cv2.GaussianBlur(wiel(P), (0, 0), 7)[..., None] / 255.; im = (im * (1 - q) + np.roll(np.roll(org, -int(dx * K), 1), -int(dy * K), 0) * q).astype(np.uint8)
    for i, (o2, a2) in warstwy: a2 = (a2 * .95)[..., None]; im = (im * (1 - a2) + o2 * .82 * a2).astype(np.uint8); skrz[i] = a2[..., 0]
    im = (im * (1 - wierzch[..., None]) + org * wierzch[..., None]).astype(np.uint8)
for x0, y0, x1, y1, t in O.get('zamaluj', []):   # drobne smugi: kopia sąsiedniego kawałka [x0,y0,x1,y1,przesunięcie x]
    a, c = pt((x0, y0)), pt((x1, y1)); d = int(t * K); f = np.zeros((H, W), np.uint8); cv2.rectangle(f, a, c, 255, -1); f = cv2.GaussianBlur(f, (0, 0), 3)[..., None] / 255.; im = (im * (1 - f) + np.roll(im, -d, 1) * f).astype(np.uint8)
# 4. barwa
f = im.astype(np.float32) / 255; f = np.power(f, O.get('gamma', 1)) * O.get('jasnosc', 1)
g = f.mean(2, keepdims=True); f = g + (f - g) * O.get('nasycenie', 1); f = np.clip(f * np.array(O.get('mnoznikBGR', [1, 1, 1]), np.float32), 0, 1)
# 5. brzeg tła
d = distance_transform_edt(wiel(O['brzeg']) < 128) / K; n = gaussian_filter(np.random.default_rng(5).normal(0, 1, (H // 16, W // 16)), 2.2); n = cv2.resize((n / n.std()).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)
t = np.clip(1 - (d + n * O.get('strzep', 9) * (d > 0)) / O['zanik'], 0, 1); al = t * t * (3 - 2 * t)
f *= (1 - O.get('ciemnyBrzeg', 0) * np.clip(d / O['zanik'], 0, 1))[..., None]   # brzeg ciemnieje razem z zanikiem, żeby nie świecił na tle lasu
eb = np.minimum(np.minimum(np.arange(W), W - 1 - np.arange(W))[None, :], np.minimum(np.arange(H), H - 1 - np.arange(H))[:, None]) / K
e = np.clip(eb / 45, 0, 1); al = al * e * e * (3 - 2 * e)
SK = O['skala']; x0, y0, x1, y1 = O['kadr']; X0, Y0 = pt((x0, y0)); X1, Y1 = pt((x1, y1)); w, h = round((x1 - x0) * SK), round((y1 - y0) * SK)
def skala(rgb, a):
    o = np.dstack([rgb * a[..., None], a])[Y0:Y1, X0:X1].astype(np.float32); o = cv2.resize(o, (w, h), interpolation=cv2.INTER_AREA if SK < K else cv2.INTER_CUBIC)
    q = o[..., 3:]; o[..., :3] = np.where(q > .003, o[..., :3] / np.maximum(q, .003), 0); return np.clip(o, 0, 1)
def zapisz(n, o, q): cv2.imwrite(os.path.join(OUT, n), (o * 255).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q])
I = O['id']; tlo = skala(f, al); zapisz(f'wz-{I}.webp', tlo, O.get('jakosc', 86))
# 6. zasłony → paski w atlasie
cx, cy = O['srodek']; wx, wy = O['swiat']; kx, ky = O['skX'], O['skY']
def sw(p): return [round(wx + (p[0] - cx) * kx, 1), round(wy + (p[1] - cy) * ky, 1)]
paski, ATL, ax, ay, rz, PRET = [], np.zeros((2048, 2048, 4), np.float32), 2, 2, 0, prety(im); pod = tlo.copy()
fm = cv2.resize(f[Y0:Y1, X0:X1].astype(np.float32), (w, h), interpolation=cv2.INTER_AREA); WID = (al > .5).astype(np.float32)
for Z in O.get('zaslony', []):
    a = np.zeros((H, W), np.float32)
    for p in Z.get('pelne', []): a = np.maximum(a, wiel(p) / 255.)
    for p in Z.get('prety', []): a = np.maximum(a, wiel(p) / 255. * PRET)
    if Z.get('skrzydlo'): a = np.maximum(a, skrz[Z['skrzydlo']] * (1 - wierzch))
    for p in Z.get('bez', []): a = a * (1 - wiel(p) / 255.)
    s = np.dstack([fm, cv2.resize((a * WID)[Y0:Y1, X0:X1], (w, h), interpolation=cv2.INTER_AREA)]); ln = Z['linia']; xs = np.where(s[..., 3].max(0) > .05)[0]
    if not len(xs): print('pusta', Z['id']); continue
    pas = round(Z.get('pas', 24) * SK); L, P = xs[0], xs[-1] + 1
    if len(ln) == 1: pas = P - L
    for u in range(L, P, pas):
        v = min(P, u + pas); ys = np.where(s[:, u:v, 3].max(1) > .05)[0]
        if not len(ys): continue
        t0, t1 = ys[0], ys[-1] + 1; pw, ph = v - u, t1 - t0
        if ax + pw + 2 > 2048: ax = 2; ay += rz + 2; rz = 0
        ATL[ay:ay + ph, ax:ax + pw] = s[t0:t1, u:v]; rz = max(rz, ph); X = x0 + (u + v) / 2 / SK
        zy = ln[0][1] if len(ln) == 1 else float(np.interp(X, [q[0] for q in ln], [q[1] for q in ln])); G = sw((x0 + u / SK, y0 + t0 / SK))
        paski.append([ax, ay, pw, ph, *G, round(wy + (zy - cy) * ky, 1)]); ax += pw + 2
    q = s[..., 3:] ; pod[..., :3] = pod[..., :3] * (1 - q * .55) + np.array([.9, .2, .9]) * q * .55
ATL = ATL[:ay + rz + 2]; zapisz(f'wz-{I}-zaslony.webp', ATL, 90)
D = {'id': I, 'x': sw((x0, y0))[0], 'y': sw((x0, y0))[1], 'kx': round(kx / SK, 5), 'ky': round(ky / SK, 5), 'srodek': O['swiat'], 'r': O['promien'], 'tint': int(O.get('tint', '0xffffff'), 16), 'obszar': [sw(p) for p in O.get('obszar', O['brzeg'])], 'paski': paski,
     'sciany': [[*sw(q[:2]), *sw(q[2:4]), q[4]] for q in O.get('sciany', [])], 'kola': [[*sw(q[:2]), q[2]] for q in O.get('kola', [])], 'wielokaty': [[sw(p) for p in q] for q in O.get('wielokaty', [])],
     'swiatla': [[*sw(q[:2]), *q[2:]] for q in O.get('swiatla', [])], 'mgly': [[*sw(q[:2]), round(q[2] * kx), round(q[3] * ky)] for q in O.get('mgly', [])]}
json.dump(D, open(os.path.join(OUT, f'wz-{I}.json'), 'w'), separators=(',', ':'), default=lambda v: v.item())
# podgląd: zasłony na fioletowo, kolizje na zielono
p = np.full((h, w, 3), .16, np.float32); p = p * (1 - pod[..., 3:]) + pod[..., :3] * pod[..., 3:]; p = (np.clip(p * 1.25, 0, 1) * 255).astype(np.uint8)
def pp(q): return (int((q[0] - x0) * SK), int((q[1] - y0) * SK))
for q in O.get('sciany', []): cv2.line(p, pp(q), pp(q[2:]), (0, 255, 0), 2)
for q in O.get('kola', []): cv2.ellipse(p, pp(q), (int(q[2] / kx * SK), int(q[2] / ky * SK)), 0, 0, 360, (0, 255, 0), 2)
for q in O.get('wielokaty', []): cv2.polylines(p, [np.array([pp(v) for v in q])], True, (0, 255, 0), 2)
for Z in O.get('zaslony', []): cv2.polylines(p, [np.array([pp(v) for v in Z['linia']] * (2 if len(Z['linia']) == 1 else 1))], False, (0, 220, 255), 2)
cv2.imwrite(os.path.join(OUT, f'podglad-{I}.png'), p); print(I, (h, w), 'atlas', ATL.shape[:2], 'paski', len(paski))
