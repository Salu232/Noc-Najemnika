# v799 (Sal i Ati, 28.12: sześć filmów z Flow): chód w bloku i chód z mieczem uniesionym do mocnego ciosu, prosto z filmów, na lekko ugiętych nogach.
# Przyjęcie ciosu (góra z arkusza, nogi z filmu) i krok w bok (góra z filmu, nogi z dostawnego kroku) składane tutaj raz na zawsze, więc gra już niczego nie skleja.
# python3 blok_laduje_flow4.py <folder z blok_dol/ … f###.png> <folder na webp> <podglad.jpg>   dopisuje arkusze i miejsca żaru do gra/boh-flow.js
import sys, os, re, numpy as np, cv2
from PIL import Image, ImageDraw
FI, WY, POD = [os.path.abspath(p) for p in sys.argv[1:4]]; os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, '.'); sys.argv = ['x', 'x']
import posrednie as po
from ton_wspolny import lab, Q
KL = 24
# film: pętla od klatki (od 1), ile klatek, skala (piksele filmu na piksel arkusza), kotwica pozy z arkusza w filmie, ziemia w filmie. Pętle i skala z pomiaru (dopasowanie do póz h…0 i m…0).
FILMY = {'ad': ('blok_dol', 20, 45, 2.36, 639, 667, 667), 'ag': ('blok_gora', 51, 42, 2.36, 665, 683, 683), 'ab': ('blok_bok', 19, 53, 2.45, 640, 657, 660),
         'ld': ('laduje_dol', 18, 38, 2.36, 673, 693, 681), 'lg': ('laduje_gora', 17, 48, 2.36, 664, 671, 664), 'lb': ('laduje_bok', 6, 55, 2.3, 671, 657, 674)}
# obszar nóg na pierwszej klatce filmu (piksele arkusza od kotwicy): stąd nogi do przyjęcia ciosu, a reszta to góra do kroku w bok
NOGI = {'ad': [(-50, 10), (-44, -30), (-41, -50), (-36, -60), (-28, -64), (-18, -61), (-10, -64), (-8, -50), (-2, -44), (4, -50), (11, -52), (14, -62), (15, -78), (24, -70), (38, -72), (41, -62), (45, -42), (52, 10)],
        'ag': [(-60, 10), (-60, -30), (-41, -38), (-37, -44), (-30, -36), (-26, -30), (-20, -36), (-8, -40), (2, -29), (5, -40), (8, -61), (20, -64), (28, -70), (36, -71), (48, -64), (48, 10)],
        'ab': [(-45, 10), (-45, -25), (-20, -44), (-8, -56), (4, -60), (8, -50), (14, -44), (18, -50), (20, -78), (26, -84), (34, -82), (42, -82), (55, -70), (55, 10)],
        'ld': [(-50, 10), (-48, -36), (-41, -52), (-37, -66), (-27, -68), (-15, -66), (-12, -56), (-4, -44), (4, -48), (7, -60), (8, -84), (16, -72), (28, -72), (34, -74), (44, -50), (45, 10)],
        'lg': [(-70, 10), (-70, -32), (-50, -46), (-45, -50), (-38, -42), (-25, -45), (-8, -48), (3, -36), (8, -48), (12, -65), (20, -72), (28, -80), (34, -90), (48, -80), (50, 10)]}
SW, SH, CX, CY = 460, 420, 230, 360   # płótno robocze w skali arkusza, kotwica pozy w (CX, CY)
def kl(p):   # zielone tło na przezroczystość, bez zielonej poświaty na krawędziach
    a = np.asarray(Image.open(p).convert('RGB')).astype(np.float32); z = a[..., 1] - np.maximum(a[..., 0], a[..., 2]); al = 1 - np.clip((z - 14) / 50, 0, 1); a[..., 1] = np.minimum(a[..., 1], np.maximum(a[..., 0], a[..., 2]) + 4)
    n, lb, st, _ = cv2.connectedComponentsWithStats((al > .4).astype(np.uint8)); al = al * cv2.dilate((lb == 1 + np.argmax(st[1:, 4])).astype(np.uint8), np.ones((5, 5), np.uint8)); return np.dstack([a * al[..., None], al * 255])
def plotno(pm, z, kx, ky, W=SW, H=SH, cx=CX, cy=CY):   # premultiplied, zmniejszone z uśrednianiem
    P = cv2.copyMakeBorder(pm, 200, 200, 200, 200, cv2.BORDER_CONSTANT, value=0); b = cv2.GaussianBlur(P, (0, 0), z * .36)
    return cv2.warpAffine(b, np.float32([[1 / z, 0, cx - (kx + 200) / z], [0, 1 / z, cy - (ky + 200) / z]]), (W, H), flags=cv2.INTER_LINEAR)
def ton(L):   # wspólna barwa: z filmu na barwę póz z gry (L jak w biegu v798), lekkie wyostrzenie po zmniejszeniu
    X = np.concatenate([lab(pr(o))[o[..., 3] > 200][::3] for o in L]); qx = np.maximum.accumulate(np.percentile(X[:, 0], Q) + np.arange(len(Q)) * 1e-4); mx, sx = X.mean(0), X.std(0); w = []
    for o in L:
        u = pr(o); K = lab(u); N = K.copy(); N[..., 0] = K[..., 0] * .3 + .7 * np.interp(K[..., 0], np.r_[qx, 100.01], np.r_[qw, 100])
        for c in (1, 2): N[..., c] = (K[..., c] - mx[c]) * np.clip(sw[c] / sx[c], .8, 1.5) + mw[c]
        pe = o[..., 3] / 255; b = cv2.GaussianBlur(N[..., 0] * pe, (0, 0), 1.0) / np.maximum(cv2.GaussianBlur(pe.astype(np.float32), (0, 0), 1.0), .05); N[..., 0] = np.clip(N[..., 0] + .35 * (N[..., 0] - b), 0, 100)
        rgb = np.clip(cv2.cvtColor(N.astype(np.float32), cv2.COLOR_LAB2RGB), 0, 1) * 255; w.append(np.dstack([rgb * pe[..., None], o[..., 3]]).astype(np.float32))
    return w
def pr(o): A = o[..., 3:]; return np.dstack([np.where(A > 2, o[..., :3] / np.maximum(A, 1) * 255, 0), A]).clip(0, 255).astype(np.uint8)
def nad(d, g): return g + d * (1 - g[..., 3:] / 255)
def wielokat(l, gr=0):
    m = np.zeros((SH, SW), np.uint8); cv2.fillPoly(m, [np.int32([(CX + x, CY + y) for x, y in NOGI[l]])], 255); 
    if gr: m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * gr + 1,) * 2))
    return cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), .7)[..., None]
s = open('../../gra/boh-flow.js', encoding='utf8', newline='').read()
import subprocess
STARY = subprocess.run(['git', 'show', '2361d8d:gra/boh-flow.js'], capture_output=True, text=True, encoding='utf8').stdout; import io
Kc = {a: [float(v) for v in b.split(',')] for a, b in re.findall(r'(\w+):\[([^\]]*)\]', re.search(r'CHOD_LAD = \{[^{]*k: \{([^}]*)\}', STARY)[1])}
CH = Image.open(io.BytesIO(subprocess.run(['git', 'show', '2361d8d:grafika/bohater-chod-laduje.webp'], capture_output=True).stdout)).convert('RGBA')
def czesc(k, x, y):   # kawałek starego arkusza (góra albo nogi) klamrą w punkcie x, y
    q = Kc[k]; a = np.asarray(CH.crop((int(q[0]), int(q[1]), int(q[0] + q[2]), int(q[1] + q[3])))).astype(np.float32); a = np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3]]); return cv2.warpAffine(a, np.float32([[1, 0, x - q[4]], [0, 1, y - q[5]]]), (SW, SH), flags=cv2.INTER_LINEAR)
W = np.concatenate([lab(a)[a[..., 3] > 200] for a in (po.poza(k)[0] for k in ('hd0', 'hb0', 'hg0', 'md0', 'mb0'))]); qw = np.percentile(W[:, 0], Q); mw, sw = W.mean(0), W.std(0); R, OST = {}, {}
def dodaj(k, o, dy=0): R[k] = (o, CX, CY + dy)
for l, (n, od, ile, z, kx, ky, ziemia) in FILMY.items():
    nr = [1] + [od + int(round(i * ile / KL)) for i in range(KL)]; L = ton([plotno(kl(f'{FI}/{n}/f{i:03d}.png'), z, kx, ky) for i in nr]); dy = (ziemia - ky) / z
    dodaj(l + '24', L[0], dy); [dodaj(f'{l}{i}', L[i + 1], dy) for i in range(KL)]; d = l[1]; b0 = ('h' if l[0] == 'a' else 'm') + d + '0'
    if l[0] == 'a':   # przyjęcie ciosu: góra z arkusza, nogi z filmu
        N = L[0] * wielokat(l, 7); a = 'h' + d + '0'; c = 'h' + d + '1'
        for i, g in enumerate((f'{a}_{c}_25', f'{a}_{c}_50', f'{a}_{c}_75', c)):
            if d == 'g':   # od tyłu góra z filmu (ma rękaw i naramiennik na lewym barku), odrzucona razem z mieczem
                f = (i + 1) / 4; M = cv2.getRotationMatrix2D((CX - Kc[a][6], CY - Kc[a][7]), 7 * f, 1); M[0, 2] -= 3 * f; M[1, 2] += 5 * f; dodaj(f'{l}{25 + i}', nad(N, cv2.warpAffine(L[0] * (1 - wielokat(l)), M.astype(np.float32), (SW, SH))), dy); continue
            dodaj(f'{l}{25 + i}', nad(N, czesc(g, CX - Kc[a][6], CY - Kc[a][7])), dy)
    if d != 'b':   # krok dostawny w bok: góra z filmu, nogi z v794
        G = L[0] * (1 - wielokat(l)); a = Kc[b0]; bx, by = CX - a[6], CY - a[7]
        for i in range(KL):
            q = Kc[f'q{d}{i}']; n0, wy, sk, up = f'q{d}{i}', q[7], 1, 0
            if l == 'ag': q = Kc[f'rg{i}']; n0, sk, wy = f'rg{i}', .915, q[7] + 9.9   # nogi od bloku są dłuższe: skrócone, żeby głowa była tam, gdzie w filmie
            if l == 'ad': wy -= 4
            D = czesc(n0, bx + q[6], by + wy); D = cv2.warpAffine(D, np.float32([[1, 0, 0], [0, sk, (by + wy) * (1 - sk)]]), (SW, SH)) if sk != 1 else D
            dodaj(f'{l}{30 + i}', nad(D, cv2.warpAffine(G, np.float32([[1, 0, q[6]], [0, 1, wy]]), (SW, SH))), dy); OST[f'{l}{30 + i}'] = (l + '24', q[6], wy)
def zapisz(plik, kk, R, szer=2048):
    X = Y = H = 0; poz = {}; im = {}
    for k in kk:
        o, cx, cy = R[k]; m = o[..., 3] > 3; ys, xs = np.where(m); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1; im[k] = (Image.fromarray(pr(o[y0:y1, x0:x1])), (cx - x0) / (x1 - x0), (cy - y0) / (y1 - y0))
    for k in sorted(kk, key=lambda k: -im[k][0].height):
        i = im[k][0]
        if X + i.width + 2 > szer: X = 0; Y += H + 2; H = 0
        poz[k] = (X, Y); X += i.width + 2; H = max(H, i.height)
    O = Image.new('RGBA', (szer, Y + H)); [O.paste(im[k][0], poz[k]) for k in kk]; O.save(f'{WY}/{plik}', quality=90, method=6); print(plik, O.size, os.path.getsize(f'{WY}/{plik}') // 1024, 'kB')
    return {k: (*poz[k], im[k][0].width, im[k][0].height, im[k][1], im[k][2]) for k in kk}
import pickle; pickle.dump((R, OST), open('/tmp/r4.pkl', 'wb'))
# żar na ostrzu: ostrze znajdowane w każdej klatce (jasne, bez koloru, długie i proste), z tą samą czarną stalą i czerwonymi brzegami co w zar_ostrza.py
KIER = {'d': (-.6, -.8), 'g': (.83, -.55), 'b': (-.82, -.57)}
def ostrze(o, d):
    u8 = pr(o); v = u8[..., :3].astype(np.float32); A = u8[..., 3]; ja = v.max(-1); sz = ja - v.min(-1); m = ((A > 150) & (ja > 95) & (sz < 34)).astype(np.uint8); u = np.array(KIER[d]); yy, xx = np.mgrid[0:SH, 0:SW]
    y, x = np.where(A > 150); i = np.argmax(x * u[0] + y * u[1]); t = np.array([x[i], y[i]], float)   # sztych = najdalszy punkt w stronę ostrza
    for _ in range(4):
        n = np.array([-u[1], u[0]]); al = (t[0] - xx) * u[0] + (t[1] - yy) * u[1]; bo = (xx - t[0]) * n[0] + (yy - t[1]) * n[1]; w = (m > 0) & (al > 2) & (al < 72) & (abs(bo) < 9); p = np.stack([xx[w], yy[w]], 1).astype(np.float32); vx, vy, x0, y0 = cv2.fitLine(p, cv2.DIST_HUBER, 0, .01, .01).ravel(); u2 = np.array([vx, vy]); u = u2 if u2 @ u > 0 else -u2; t = np.array([x0, y0]) + u * ((t - [x0, y0]) @ u)
    return t, u
DL = {'d': 98, 'g': 78, 'b': 88}   # od jelca do sztychu
def zar(o, d):
    t, u = ostrze(o, d); l = DL[d]; h = t - u * l; H, Wd = o.shape[:2]; yy, xx = np.mgrid[0:H, 0:Wd].astype(np.float32); wx, wy = xx - h[0], yy - h[1]; se = (wx * u[0] + wy * u[1]) / l; bok = abs(-wx * u[1] + wy * u[0]); u8 = pr(o); jas = u8[..., :3].mean(-1) / 255
    a = u8[..., 3] / 255 * np.clip((se - .1) / .12, 0, 1) * np.clip(8.5 - bok, 0, 1) * (se < 1.03); r = np.random.default_rng(752); K = np.arange(0, l + 40, 5.); sz1 = np.interp(np.clip(se, 0, 1.1) * l, K, cv2.GaussianBlur(r.random(len(K)).astype(np.float32)[None], (0, 0), 1.3)[0]); sz1 = np.clip((sz1 - sz1.min()) / max(.01, np.ptp(sz1)), 0, 1)
    odl = cv2.distanceTransform((a > .4).astype(np.uint8), cv2.DIST_L2, 5); ku = np.clip((se - .2) / .14, 0, 1); strona = np.where(-wx * u[1] + wy * u[0] > 0, 1, .12); br = np.clip(1.1 - (odl - 1.5 * sz1) / 1.4, 0, 1) * ku * (.35 + .65 * strona) * (a > .4)
    stal = np.array([10, 8, 11.]) + np.array([58, 52, 56.]) * np.clip((jas - .42) / .5, 0, 1)[..., None]; kol = stal * (1 - br[..., None]) + np.array([186, 18, 12.]) * br[..., None]; gor = br * np.clip((sz1 - .72) / .2, 0, 1); kol = kol * (1 - gor[..., None] * .85) + np.array([255, 88, 40.]) * gor[..., None] * .85
    a = a.astype(np.float32); A = a[..., None]; bl = cv2.GaussianBlur(a, (0, 0), 2.6) * .5 + cv2.GaussianBlur(a, (0, 0), 7) * .55; ha = np.clip(bl * .7, 0, .34)[..., None]; oa = A + ha * (1 - A); p = np.dstack([kol * A + np.array([158, 10, 12.]) * ha * (1 - A), oa * 255]).astype(np.float32)
    return cv2.resize(p, (Wd // 2, H // 2), interpolation=cv2.INTER_AREA), t, u
Z = {}; os_ = {}
for l in ('ld', 'lg', 'lb'):
    for i in range(25): o, cx, cy = R[f'{l}{i}']; p, t, u = zar(o, l[1]); Z[f'{l}{i}'] = (p, cx / 2, cy / 2); os_[f'{l}{i}'] = (t, u)
    print(l, 'sztych', [tuple(int(v) for v in os_[f'{l}{i}'][0]) for i in range(0, 25, 4)], 'kąt', [round(float(np.degrees(np.arctan2(-os_[f'{l}{i}'][1][1], os_[f'{l}{i}'][1][0])))) for i in range(0, 25, 3)])
pickle.dump((R, OST, Z), open('/tmp/r4.pkl', 'wb'))
# w grze: za = zastawa (blok), zu = miecz uniesiony (ld… zajmuje już stary film z ładowania)
wp = lambda P, og=',1': ','.join('%s:[%d,%d,%d,%d,%.4f,%.4f%s]' % ('z' + {'a': 'a', 'l': 'u'}[k[0]] + k[1:], *v, og) for k, v in P.items()); A = {}
for nazwa, plik, c in (('blokFilm', 'bohater-chod-blok.webp', 'a'), ('ladujeFilm', 'bohater-chod-uniesiony.webp', 'l')): A[nazwa] = f"  {nazwa}: {{ plik: '{plik}', k: {{{wp(zapisz(plik, [k for k in R if k[0] == c], R))}}} }},"
PZ = zapisz('bohater-zar-film.webp', list(Z), Z, 1024)
for k, (z0, dx, dy) in OST.items():
    if z0 in PZ: x, y, w, h, ax, ay = PZ[z0]; PZ[k] = (x, y, w, h, ax - dx / 2 / w, ay - dy / 2 / h)   # krok w bok: ta sama góra, przesunięta razem z biodrami
A['ZAR2'] = "const ZAR2 = { plik: 'bohater-zar-film.webp', k: {" + wp(PZ, '') + '} };'
import json; json.dump(A, open('/tmp/ark4.json', 'w'))
C = Image.new('RGB', (10 * 230, 8 * 300), (92, 96, 78))
for r, l in enumerate(FILMY):
    for j, k in enumerate([l + '24'] + [f'{l}{i}' for i in (0, 6, 12, 18)] + ([l + '26', l + '28'] if l[0] == 'a' else []) + ([f'{l}{30 + i}' for i in (0, 8, 16)] if l[1] != 'b' else [])):
        o, cx, cy = R[k]; i = Image.fromarray(pr(o)); C.paste(i.crop((115, 90, 345, 390)), (j * 230, r * 300), i.crop((115, 90, 345, 390))); ImageDraw.Draw(C).line((j * 230, r * 300 + cy - 90, j * 230 + 230, r * 300 + cy - 90), fill=(170, 60, 60))
for r, l in enumerate(('ld', 'lg', 'lb')):
    for j in range(5): p, cx, cy = Z[f'{l}{j * 5}']; o = R[f'{l}{j * 5}'][0]; q = cv2.resize(p, (SW, SH)); i = Image.fromarray(pr(nad(o, q))); C.paste(i.crop((115, 90, 345, 390)), ((5 + j) * 230 if l == 'lb' else 0, 0) if False else (j * 230 + 1150 if l == 'lb' else j * 230, 1800 + (300 if l == 'lg' else 0)), i.crop((115, 90, 345, 390)))
C.save(POD, quality=88)
