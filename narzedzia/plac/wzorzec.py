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
for P, dx, dy in O.get('kopie', []): q = cv2.GaussianBlur(wiel(P), (0, 0), 1.6)[..., None] / 255.; im = (im * (1 - q) + np.roll(np.roll(im, -int(dx * K), 1), -int(dy * K), 0) * q).astype(np.uint8)   # jak zamaluj, ale wielokąt i dowolne przesunięcie
# 3b. powiększenie jednej bryły wokół osi (v556: drzwi szopy były niższe od bohatera): wycięta maską, powiększona, wyostrzona i wklejona na starą
for Q in O.get('powieksz', []):
    q, (ox, oy) = Q['skala'], Q['os']; A = np.float32([[q, 0, ox * K * (1 - q)], [0, q, oy * K * (1 - q)]]); mq = cv2.GaussianBlur(cv2.erode(wiel(Q['maska']), np.ones((3, 3), np.uint8)), (0, 0), 1)
    d2 = cv2.warpAffine(im, A, (W, H), flags=cv2.INTER_LANCZOS4); d2 = np.clip(cv2.addWeighted(d2, 1.55, cv2.GaussianBlur(d2, (0, 0), 1.6), -.55, 0), 0, 255); a = (cv2.warpAffine(mq, A, (W, H), flags=cv2.INTER_LINEAR) / 255.)[..., None]
    im = (im * (1 - a) + d2 * a).astype(np.uint8)
# 4. barwa
f = im.astype(np.float32) / 255; f = np.power(f, O.get('gamma', 1)) * O.get('jasnosc', 1)
g = f.mean(2, keepdims=True); f = g + (f - g) * O.get('nasycenie', 1); f = np.clip(f * np.array(O.get('mnoznikBGR', [1, 1, 1]), np.float32), 0, 1)
# 5. brzeg tła
d = distance_transform_edt(wiel(O['brzeg']) < 128) / K; n = gaussian_filter(np.random.default_rng(5).normal(0, 1, (H // 16, W // 16)), 2.2); n = cv2.resize((n / n.std()).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)
t = np.clip(1 - (d + n * O.get('strzep', 9) * (d > 0)) / O['zanik'], 0, 1); al = t * t * (3 - 2 * t)
if O.get('doTla'):   # v632 (Sal: „nie zgrywa się z podłożem”): trawa przy brzegu obrazu przechodzi w barwę trawy z gry, błoto i bryły zostają: { kolor: [b, g, r], w: ile w głąb, sila }
    Q = O['doTla']; m_ = gaussian_filter(f, (14 * K, 14 * K, 0)); w_ = np.clip(1 - distance_transform_edt(wiel(O['brzeg']) >= 128) / K / Q['w'], 0, 1); tr = np.clip((m_[..., 1] / np.maximum(m_[..., 2], .02) - Q.get('prog', .98)) / .10, 0, 1)
    for n_ in O.get('pelne', []): tr = tr * (1 - cv2.imread(sys.argv[2].replace('.png', f'-{n_}.png'), 0) / 255.)
    w_ = (gaussian_filter(w_ * w_ * (3 - 2 * w_) * tr, 6 * K) * Q.get('sila', 1))[..., None]; f = np.clip(f * (1 + (np.clip(np.array(Q['kolor'], np.float32) / np.maximum(m_, .03), .5, 2.4) - 1) * w_), 0, 1)
cb = O.get('ciemnyBrzeg', 0) * np.clip(d / O['zanik'], 0, 1)
for n in O.get('pelne', []): cb = cb * (1 - cv2.imread(sys.argv[2].replace('.png', f'-{n}.png'), 0) / 255.)
f *= (1 - cb)[..., None]   # brzeg ciemnieje razem z zanikiem, żeby nie świecił na tle lasu
eb = np.minimum(np.minimum(np.arange(W), W - 1 - np.arange(W))[None, :], np.minimum(np.arange(H), H - 1 - np.arange(H))[:, None]) / K
e = np.clip(eb / 45, 0, 1); al = al * e * e * (3 - 2 * e)
if O.get('odGory'): y_, r_ = O['odGory']; e = np.clip((np.arange(H)[:, None] / K - y_) / r_, 0, 1); al = al * e * e * (3 - 2 * e)   # v563: pasek tytułu u góry wzorca ucina obraz prosto
def maska(n): return cv2.imread(sys.argv[2].replace('.png', f'-{n}.png'), 0)   # v557: dokładny kształt bryły z pliku obok obrazu
for n in O.get('pelne', []): al = np.maximum(al, maska(n) / 255.)   # bryła wystająca poza zanik tła zostaje cała
for q, r_ in O.get('wytnij', []): al = al * (1 - cv2.GaussianBlur(wiel(q), (0, 0), r_ * K) / 255.)   # v565: namalowana woda za linią brzegu w świecie
SK = O['skala']; x0, y0, x1, y1 = O['kadr']; X0, Y0 = pt((x0, y0)); X1, Y1 = pt((x1, y1)); w, h = round((x1 - x0) * SK), round((y1 - y0) * SK)
def skala(rgb, a):
    o = np.dstack([rgb * a[..., None], a])[Y0:Y1, X0:X1].astype(np.float32); o = cv2.resize(o, (w, h), interpolation=cv2.INTER_AREA if SK < K else cv2.INTER_CUBIC)
    q = o[..., 3:]; o[..., :3] = np.where(q > .003, o[..., :3] / np.maximum(q, .003), 0); return np.clip(o, 0, 1)
def zapisz(n, o, q): cv2.imwrite(os.path.join(OUT, n), (o * 255).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q])
def deski(o, A, B, C, D_, n, kol, los):   # ściana albo podłoga z desek: czworokąt A→B wzdłuż desek położonych obok siebie, A→D_ długość deski
    A, B, C, D_ = [np.array(q, float) * K for q in (A, B, C, D_)]; e = np.cumsum(np.r_[0, los.uniform(.7, 1.3, n)]); e /= e[-1]
    for i in range(n):
        q = np.array([A + (B - A) * e[i], A + (B - A) * e[i + 1], D_ + (C - D_) * e[i + 1], D_ + (C - D_) * e[i]]); c = np.array(kol) * los.uniform(.78, 1.12); cv2.fillPoly(o, [(q * 16).astype(np.int32)], c.tolist(), cv2.LINE_AA, 4)
        for _ in range(3): u, v0, v1 = los.uniform(.15, .85), *sorted(los.uniform(0, 1, 2)); g = q[0] + (q[1] - q[0]) * u; h_ = q[3] + (q[2] - q[3]) * u; cv2.line(o, *[tuple(int(z * 16) for z in g + (h_ - g) * v) for v in (v0, v1)], (c * .72).tolist(), 1, cv2.LINE_AA, 4)
        cv2.polylines(o, [(q * 16).astype(np.int32)], True, (np.array(kol) * .28).tolist(), 2, cv2.LINE_AA, 4)
# wnętrze budynku pod dachem (v556): tylko w tle, zasłony zachowują całą bryłę; widać je, gdy dach przygasa po wejściu
ft = f.copy()
for n in O.get('spod', []):   # v566: gotowy obraz wnętrza (BGRA obok obrazu wejściowego), leży tylko w tle pod bryłą
    w_ = cv2.imread(sys.argv[2].replace('.png', f'-{n}.png'), -1).astype(np.float32) / 255; q = np.power(w_[..., :3], O.get('gamma', 1)) * O.get('jasnosc', 1); g = q.mean(2, keepdims=True); q = np.clip((g + (q - g) * O.get('nasycenie', 1)) * np.array(O.get('mnoznikBGR', [1, 1, 1]), np.float32), 0, 1); ft = ft * (1 - w_[..., 3:]) + q * w_[..., 3:]
for Q in O.get('izby', []):
    W_, S_, E_, N_ = [np.array(q, float) for q in Q['w']]; h_ = np.array([0, -Q['wys']]); los = np.random.default_rng(3); o = np.ascontiguousarray(ft.copy()); kd = Q.get('kolor', [.17, .215, .245])
    deski(o, W_, N_, E_, S_, 9, np.array(kd) * .8, los); deski(o, W_ + h_, N_ + h_, N_, W_, 11, np.array(kd) * .92, los); deski(o, N_ + h_, E_ + h_, E_, N_, 12, np.array(kd) * .7, los)
    ob = [W_, S_, E_, E_ + h_, N_ + h_, W_ + h_]; m = cv2.GaussianBlur(wiel(ob), (0, 0), 1.2)[..., None] / 255.; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32) / K
    cz = np.zeros((H, W), np.float32)   # cień w kątach i pod ścianami
    for p, r in ((W_, N_), (N_, E_), (N_, N_ + h_)): v = r - p; t_ = np.clip(((xx - p[0]) * v[0] + (yy - p[1]) * v[1]) / (v @ v), 0, 1); cz = np.maximum(cz, np.exp(-(((xx - p[0] - t_ * v[0]) ** 2 + (yy - p[1] - t_ * v[1]) ** 2) / 380)))
    ft = ft * (1 - m) + o * (1 - .45 * cz[..., None]) * m
alt = al
def spod_bryly(n):   # v655: 'szew' (wielokąty wzdłuż dolnego brzegu bryły): tam obraz pod spodem zachodzi 5 px pod bryłę, żeby na styku nie prześwitywała trawa jasną nitką
    if n not in O.get('bezObrysu', []): return cv2.erode(maska(n), np.ones((5, 5), np.uint8))
    r = cv2.dilate(maska(n), np.ones((3, 3), np.uint8))
    return np.where(wiel(O['szew']) > 128, cv2.erode(maska(n), np.ones((5, 5), np.uint8)), r) if 'szew' in O else r
for n in O.get('tylkoZaslony', []): alt = alt * (1 - spod_bryly(n) / 255.)   # v585: smukła bryła (wieżyczka) jest tylko w zasłonach, więc gdy przygasa, widać za nią bohatera i las, a nie jej kopię w tle
I = O['id']; tlo = skala(ft, alt); zapisz(f'wz-{I}.webp', tlo, O.get('jakosc', 86))
# 6. zasłony → paski w atlasie
cx, cy = O['srodek']; wx, wy = O['swiat']; kx, ky = O['skX'], O['skY']
def sw(p): return [round(wx + (p[0] - cx) * kx, 1), round(wy + (p[1] - cy) * ky, 1)]
paski, ATL, ax, ay, rz, PRET = [], np.zeros((O.get('atlasWys', 2048), 2048, 4), np.float32), 2, 2, 0, prety(im); pod = tlo.copy()
fm0 = cv2.resize(f[Y0:Y1, X0:X1].astype(np.float32), (w, h), interpolation=cv2.INTER_AREA); WID = (al > .5).astype(np.float32); OBR = {}
def barwy(q): q = np.power(q.astype(np.float32) / 255, O.get('gamma', 1)) * O.get('jasnosc', 1); g = q.mean(2, keepdims=True); return np.clip((g + (q - g) * O.get('nasycenie', 1)) * np.array(O.get('mnoznikBGR', [1, 1, 1]), np.float32), 0, 1)
for Z in O.get('zaslony', []):
    fm = fm0
    if Z.get('obraz'):   # v587: pasek z drugiego obrazu tego samego kadru (przód izby po wejściu)
        if Z['obraz'] not in OBR: OBR[Z['obraz']] = cv2.resize(barwy(cv2.imread(sys.argv[2].replace('.png', f"-{Z['obraz']}.png")))[Y0:Y1, X0:X1], (w, h), interpolation=cv2.INTER_AREA)
        fm = OBR[Z['obraz']]
    a = np.zeros((H, W), np.float32)
    for p in Z.get('pelne', []): a = np.maximum(a, wiel(p) / 255.)
    for p in Z.get('prety', []): a = np.maximum(a, wiel(p) / 255. * PRET)
    if Z.get('maska'): a = np.maximum(a, maska(Z['maska']) / 255.)
    if Z.get('skrzydlo'): a = np.maximum(a, skrz[Z['skrzydlo']] * (1 - wierzch))
    if Z.get('tylko'): a = a * np.clip(maska(Z['tylko']) / 255., 0, 1)   # v569: wielokąt przycięty do dokładnej sylwetki
    for p in Z.get('bez', []): a = a * (1 - wiel(p) / 255.)
    s = np.dstack([fm, cv2.resize((a * WID)[Y0:Y1, X0:X1], (w, h), interpolation=cv2.INTER_AREA)]); ln = Z['linia']; xs = np.where(s[..., 3].max(0) > .05)[0]
    if not len(xs): print('pusta', Z['id']); continue
    # v559: pasek zachodzi 1 px na następny, inaczej na szwie prześwituje postać stojąca z tyłu
    pas = round(Z.get('pas', 24) * SK); L, P = xs[0], xs[-1] + 1
    if len(ln) == 1: pas = P - L
    for u in range(L, P, pas):
        v = min(P, u + pas); sr = (u + v) / 2; v = min(P, v + 1); ys = np.where(s[:, u:v, 3].max(1) > .05)[0]
        if not len(ys): continue
        t0, t1 = ys[0], ys[-1] + 1; pw, ph = v - u, t1 - t0
        if ax + pw + 2 > 2048: ax = 2; ay += rz + 2; rz = 0
        ATL[ay:ay + ph, ax:ax + pw] = s[t0:t1, u:v]; rz = max(rz, ph); X = x0 + sr / SK   
        zy = ln[0][1] if len(ln) == 1 else float(np.interp(X, [q[0] for q in ln], [q[1] for q in ln])); zy += Z.get('blizej', 0); G = sw((x0 + u / SK, y0 + t0 / SK))
        paski.append([ax, ay, pw, ph, *G, round(wy + (zy - cy) * ky, 1)] + ([Z['wnetrze']] if 'wnetrze' in Z else []) + ([1] if Z.get('odwrotnie') else [])); ax += pw + 2   # v587: odwrotnie = pasek widać tylko wtedy, gdy ktoś jest w środku
    q = s[..., 3:] ; pod[..., :3] = pod[..., :3] * (1 - q * .55) + np.array([.9, .2, .9]) * q * .55
BUJ = []   # v568: wiszące rzeczy (pętla na dębie): gotowy obraz <czysty>-<rys>.png w tym samym atlasie, w grze kołyszą się wokół punktu 'os'
for B in O.get('bujane', []):
    q = cv2.imread(sys.argv[2].replace('.png', f"-{B['rys']}.png"), -1).astype(np.float32) / 255; c = np.power(q[..., :3], O.get('gamma', 1)) * O.get('jasnosc', 1); g = c.mean(2, keepdims=True); c = np.clip((g + (c - g) * O.get('nasycenie', 1)) * np.array(O.get('mnoznikBGR', [1, 1, 1]), np.float32), 0, 1); a = q[..., 3]
    ys, xs = np.where(a > .03); u0, u1, v0, v1 = xs.min() - 1, xs.max() + 2, ys.min() - 1, ys.max() + 2; pw, ph = round((u1 - u0) * SK / K), round((v1 - v0) * SK / K); w_ = cv2.resize(np.dstack([c * a[..., None], a])[v0:v1, u0:u1], (pw, ph), interpolation=cv2.INTER_AREA); w_[..., :3] /= np.maximum(w_[..., 3:], .003)
    if ax + pw + 2 > 2048: ax = 2; ay += rz + 2; rz = 0
    ATL[ay:ay + ph, ax:ax + pw] = np.clip(w_, 0, 1); rz = max(rz, ph); BUJ.append([ax, ay, pw, ph, round(float((B['os'][0] * K - u0) / (u1 - u0)), 4), round(float((B['os'][1] * K - v0) / (v1 - v0)), 4), *sw(B['os']), sw([0, B['linia']])[1], B['kat'], B['okres']]); ax += pw + 2
OSOBNE = {}   # v587: gotowe kawałki (izba, skrzydła drzwi) jako osobne pliki wz-<id>-<rys>.webp: [x, y, szer, wys] w świecie
for n in O.get('osobne', []):
    q = cv2.imread(sys.argv[2].replace('.png', f'-{n}.png'), -1); a = q[..., 3].astype(np.float32) / 255; ys, xs = np.where(a > .02); u0, u1, v0, v1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; pw, ph = round((u1 - u0) * SK / K), round((v1 - v0) * SK / K)
    o = cv2.resize(np.dstack([barwy(q[..., :3]) * a[..., None], a])[v0:v1, u0:u1], (pw, ph), interpolation=cv2.INTER_AREA); o[..., :3] /= np.maximum(o[..., 3:], .003); zapisz(f'wz-{I}-{n}.webp', np.clip(o, 0, 1), 90); OSOBNE[n] = [*sw((u0 / K, v0 / K)), round((u1 - u0) / K * kx, 1), round((v1 - v0) / K * ky, 1)]
ATL = ATL[:ay + rz + 2]; zapisz(f'wz-{I}-zaslony.webp', ATL, 90)
if O.get('zar'):   # v569: światło namalowane na wzorcu (runy) jako warstwa ADD: na ziemi (-zar) i na bryle nad zasłoną (-zark); gra je rozjaśnia i przygasza
    Q = O['zar']; u0, v0, u1, v1 = Q['kadr']; T = lambda i: i[int(v0 * K):int(v1 * K), int(u0 * K):int(u1 * K)]; run = cv2.imread(sys.argv[2].replace('.png', '-zar.png')).astype(np.float32); org = cv2.imread(sys.argv[2]).astype(np.float32)
    def barwa(i): q = np.power(np.clip(i, 0, 255) / 255, O.get('gamma', 1)) * O.get('jasnosc', 1); g = q.mean(2, keepdims=True); return np.clip((g + (q - g) * O.get('nasycenie', 1)) * np.array(O.get('mnoznikBGR', [1, 1, 1]), np.float32), 0, 1)
    r = np.clip((barwa(T(org) + T(run)) - barwa(T(org))) * [1.12, 1, 1.05], 0, 1); a = r.max(2, keepdims=True); o = np.dstack([r / np.maximum(a, .004), a]); yy, xx = np.mgrid[0:o.shape[0], 0:o.shape[1]]; o[..., 3] *= np.clip(np.minimum(np.minimum(xx, o.shape[1] - xx), np.minimum(yy, o.shape[0] - yy)) / 40, 0, 1)
    br = T(wiel(Q['bryla'])) / 255. * np.clip(T(maska(Q['maska'])) / 255., 0, 1); g_ = o.copy(); g_[..., 3] *= 1 - br; o[..., 3] *= br; zapisz(f'wz-{I}-zar.webp', g_, 90); zapisz(f'wz-{I}-zark.webp', o, 90)
    zar = [*sw((u0, v0)), round(kx / K, 5), round(ky / K, 5), [sw(p) for p in sorted(Q['linia'])], Q.get('sekret', '')]
D = {'id': I, 'x': sw((x0, y0))[0], 'y': sw((x0, y0))[1], 'kx': round(kx / SK, 5), 'ky': round(ky / SK, 5), 'srodek': O['swiat'], 'r': O['promien'], 'tint': int(O.get('tint', '0xffffff'), 16), 'obszar': [sw(p) for p in O.get('obszar', O['brzeg'])], 'paski': paski,
     'sciany': [[*sw(q[:2]), *sw(q[2:4]), q[4]] for q in O.get('sciany', [])], 'kola': [[*sw(q[:2]), *q[2:]] for q in O.get('kola', [])], 'wielokaty': [[sw(p) for p in q] for q in O.get('wielokaty', [])],
     'wnetrza': [{'w': [sw(p) for p in q['w']], 'alfa': q['alfa']} for q in O.get('wnetrza', [])],   # v555: gdy ktoś jest w środku, paski z tym numerem przygasają
     **({'osobne': OSOBNE} if OSOBNE else {}), **({'punkty': {n: [sw(p) for p in q] for n, q in O['punkty'].items()}} if O.get('punkty') else {}),   # v587: nazwane punkty i wielokąty lokacji (chata Polany: obrys, podłoga, drzwi)
     **({'cokoly': [[*map(round, sw(q[:2])), q[2]] for q in O['cokoly']]} if O.get('cokoly') else {}),   # v557: cokoły posągów, które budzą się w walce (kolizja miękka)
     **({'plomienie': [[*sw(q[:2]), round(q[2] * kx, 1), round(q[3] * ky, 1), sw([0, q[4]])[1], *q[5:]] for q in O['plomienie']]} if O.get('plomienie') else {}),   # v559: żywy ogień i ruchome światło z wrót (gra/plomien.js)
     **({'blask': [*sw(O['blask'][:2]), *sw(O['blask'][2:4]), sw([0, O['blask'][4]])[1]]} if O.get('blask') else {}),
     **({'opary': [[*sw(q[:2]), *sw(q[2:4]), *q[4:]] for q in O['opary']]} if O.get('opary') else {}),   # v570: zimny opar płynący z szybu [skąd, dokąd, moc] (gra/opary.js)
     **({'zar': zar} if O.get('zar') else {}),   # v569: fioletowe światło run [x, y, kx, ky, linia głębi bryły, sekret]
     **({'bujane': BUJ} if BUJ else {}),   # v568: [ax, ay, w, h, oś w obrazie x, y (0..1), świat x, y, głębia, kąt, okres]
     'swiatla': [[*sw(q[:2]), *q[2:]] for q in O.get('swiatla', [])], 'mgly': [[*sw(q[:2]), round(q[2] * kx), round(q[3] * ky)] for q in O.get('mgly', [])], **({'runy': [[*sw(q[:2]), round(q[2] * kx), round(q[3] * ky), q[4]] for q in O['runy']]} if 'runy' in O else {})}
# 7. mapa gęstości żywej mgły (gra/mgla.js): komórki 32 j. świata, cyfry 0–9. Namalowana mgła = jasne miejsca bez ciemnych szczegółów (kanał ciemny),
# do tego podstawa w obrębie lokacji i zanik za brzegiem, żeby mgła wychodziła w las i kryła szew tła.
if O.get('mglaZywa'):
    M = O['mglaZywa']; k = 32; zp = 192; dk = f.min(2) * np.clip(al * 1.2, 0, 1); q = 4; dk = cv2.resize(dk, (W // q, H // q), interpolation=cv2.INTER_AREA)
    dk = cv2.morphologyEx(dk, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))); dk = cv2.GaussianBlur(cv2.erode(dk, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))), (0, 0), 9)
    ww = cv2.resize(al, (W // q, H // q), interpolation=cv2.INTER_AREA) > .5; p0, p1 = np.percentile(dk[ww], [M.get('od', 25), M.get('do', 90)]); mg = np.clip((dk - p0) / (p1 - p0), 0, 1)
    pusto = np.zeros((H // q, W // q), np.uint8)
    for p in M.get('bez', []): cv2.fillPoly(pusto, [np.array([[int(v[0] * K / q), int(v[1] * K / q)] for v in p])], 255)
    mg = np.where(ww, M['podstawa'] + (1 - M['podstawa']) * mg, 0) * (1 - cv2.GaussianBlur(pusto, (0, 0), 6) / 255.)
    if M.get('rzadziej'):   # v556 (Sal: rzadsza między alejkami i grobami, gęstsza za ogrodzeniem): wielokąt wnętrza i mnożnik, brzeg płynny
        rz_ = np.zeros((H // q, W // q), np.uint8); cv2.fillPoly(rz_, [np.array([[int(v[0] * K / q), int(v[1] * K / q)] for v in M['rzadziej']['w']])], 255); mg = mg * (1 - (1 - M['rzadziej']['ile']) * cv2.GaussianBlur(rz_, (0, 0), 9) / 255.)
    dz = distance_transform_edt(~ww) * q / K * kx; ix = distance_transform_edt(~ww, return_distances=False, return_indices=True); mg = np.where(ww, mg, np.clip(1 - dz / zp, 0, 1) * np.maximum(cv2.GaussianBlur(mg.astype(np.float32), (0, 0), 5)[ix[0], ix[1]] * 1.5, M.get('brzeg', .4)))
    X0w, Y0w = sw((0, 0)); gw, gh = int((2000 * kx + 2 * zp) // k), int((H / K * ky + 2 * zp) // k); dd = []
    for j in range(gh):
        for i in range(gw):
            u, v = ((i + .5) * k - zp) / kx * K / q, ((j + .5) * k - zp) / ky * K / q; iu, iv = min(max(int(u), 0), W // q - 1), min(max(int(v), 0), H // q - 1); poza = max(abs(u - iu) / K * q * kx, abs(v - iv) / K * q * ky)
            dd.append(str(int(round(9 * float(mg[iv, iu]) * max(0, 1 - poza / zp)))))
    D['linie'] = [[sw(p) for p in Z['linia']] for Z in O.get('zaslony', []) if len(Z['linia']) > 1]   # mgła rzednie przy linii głębi płotów i murów, inaczej pas mgły ucina się na nich pionowo
    D['gestosc'] = {'x': round(X0w - zp), 'y': round(Y0w - zp), 'k': k, 'w': gw, 'h': gh, 'd': ''.join(dd)}
json.dump(D, open(os.path.join(OUT, f'wz-{I}.json'), 'w'), separators=(',', ':'), default=lambda v: v.item())
# podgląd: zasłony na fioletowo, kolizje na zielono
p = np.full((h, w, 3), .16, np.float32); p = p * (1 - pod[..., 3:]) + pod[..., :3] * pod[..., 3:]; p = (np.clip(p * 1.25, 0, 1) * 255).astype(np.uint8)
def pp(q): return (int((q[0] - x0) * SK), int((q[1] - y0) * SK))
for q in O.get('sciany', []): cv2.line(p, pp(q), pp(q[2:]), (0, 255, 0), 2)
for q in O.get('kola', []): cv2.ellipse(p, pp(q), (int(q[2] / kx * SK), int(q[2] / ky * SK)), 0, 0, 360, (0, 255, 0), 2)
for q in O.get('wielokaty', []): cv2.polylines(p, [np.array([pp(v) for v in q])], True, (0, 255, 0), 2)
for Z in O.get('zaslony', []): cv2.polylines(p, [np.array([pp(v) for v in Z['linia']] * (2 if len(Z['linia']) == 1 else 1))], False, (0, 220, 255), 2)
cv2.imwrite(os.path.join(OUT, f'podglad-{I}.png'), p); print(I, (h, w), 'atlas', ATL.shape[:2], 'paski', len(paski))
