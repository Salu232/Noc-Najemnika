# Klatki startowe chodu w bloku do Flow (Sal, 27.12, 22:54: „w flow na lekko ugiętych nogach… tylko z tym jak trzymał tą broń, bo to fajny chwyt”).
# Ta sama poza co w grze (v796: góra z bloku, nogi lekko ugięte), ale złożona z dużych rysunków z Gemini. python3 blok_start.py <folder z arkuszami> <folder wyjścia>
import sys, os, re, numpy as np, cv2
from PIL import Image
S, WY = sys.argv[1:3]; LAD = 'laduje' in sys.argv; NAZ = 'laduje' if LAD else 'blok';   # „laduje”: to samo z górą z pozy ładowania ciosu
B = os.path.dirname(os.path.abspath(__file__)) + '/..'; sys.path.insert(0, B); os.chdir(B); K = 4; sys.argv = ['x', 'x']
src = open('nogi_garda.py', encoding='utf8').read().replace('__file__', "'%s/nogi_garda.py'" % os.path.abspath('.'))
n0 = src.count('np.mgrid[-GO:60, -R:R].astype(np.float32)'); src = src.replace('np.mgrid[-GO:60, -R:R].astype(np.float32)', '(np.mgrid[-GO * 4:240, -R * 4:R * 4].astype(np.float32) / 4)').replace('po.przem(a, Sx / Sw, Sy / Sw)', 'po.przem(a, Sx / Sw * 4 + 1.5, Sy / Sw * 4 + 1.5)')
src = src.replace('yy = np.mgrid[-GO:60, -R:R][0]', 'yy = np.mgrid[-GO * 4:240, -R * 4:R * 4][0] / 4'); g = {'__name__': 'ng'}; print('siatek', n0, [m for m in re.findall(r'yy = [^;]{0,60}', src)])
exec(compile(src, 'ng', 'exec'), g); import chod_laduje as cl; po = g['po']
BIODRA = 5; g['WYZEJ'].update(b=BIODRA, d=BIODRA, g=BIODRA)   # 27.12, 23:34 Sal o filmie z boku: „musi być ciut bardziej zgięty, bo teraz jakby normalnie szedł” (było 12 cm nad niską postawą)
ARKS = {'qb': 'chg/a1.jpeg', 'qg': 'chg/a2.jpeg', 'qd': 'chg/a3.jpeg', 'wd': 'dobg/a1.jpeg', 'mb': 'g7/a1.jpeg', 'md': 'g7/a3.jpeg', 'mg': 'g7/a2.jpeg', 'hb': 'blg/a1.jpeg', 'hd': 'blg/a1.jpeg', 'hg': 'blg/a1.jpeg'}
def duzy(k, im):   # ten sam wycinek co w grze, z dużego arkusza, w skali K
    H, W = im.shape[:2]; a = im[..., 3:] / 255; na = (im[..., :3] * a + np.array([0, 177, 64.]) * (1 - a)).astype(np.float32); best = (-1,)
    for p in ([ARKS[k[:2]]] if k[0] != 'w' else ['dobg/' + f for f in sorted(os.listdir(S + '/dobg')) if f.endswith('.jpeg')]):
        A = np.asarray(Image.open(S + '/' + p).convert('RGB')).astype(np.float32)
        for z in np.arange(2.5, 2.59, .02):
            D = cv2.resize(A, None, fx=1 / z, fy=1 / z, interpolation=cv2.INTER_AREA)
            if D.shape[0] < H or D.shape[1] < W: continue
            r = cv2.matchTemplate(D, na, cv2.TM_CCOEFF_NORMED); v = r.max()
            if v > best[0]: y, x = np.unravel_index(r.argmax(), r.shape); best = (v, z, x, y, A)
    v, z, x, y, A = best; M = np.float32([[z / K, 0, x * z], [0, z / K, y * z]]); C = cv2.warpAffine(A, M, (W * K, H * K), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
    d = C[..., 1] - np.maximum(C[..., 0], C[..., 2]); al = 1 - np.clip((d - 22) / 60, 0, 1); C[..., 1] = np.minimum(C[..., 1], np.maximum(C[..., 0], C[..., 2]) + 8)
    ma = cv2.resize(im[..., 3], (W * K, H * K), interpolation=cv2.INTER_LINEAR) / 255; al = al * np.clip(cv2.dilate(ma, np.ones((9, 9))) * 1.5, 0, 1); s = im[..., 3] > 200; b = al > .8
    C = C * (im[s][:, :3].mean(0) / C[b].mean(0)); print(k, 'zgodność', round(float(v), 3), 'skala', round(z, 2)); return np.dstack([C.clip(0, 255), al * 255]).astype(np.float32)
def zrodlo(k):
    ZR = g['ZR']
    if k in ZR: return ZR[k]
    p, rog, st, pol = g['CZ'][k]; im = po.poza(p)[0]; H, W = im.shape[:2]; a = duzy(p, im); m = Image.new('L', (W * K, H * K), 0); g['ImageDraw'].Draw(m).polygon([((x / 3 + rog[0]) * K, (y / 3 + rog[1]) * K) for x, y in pol], fill=255)
    a[..., :3] = (a[..., :3] * {'dP': 1.25}.get(k, 1)).clip(0, 255); a[..., 3] *= cv2.GaussianBlur(np.asarray(m).astype(np.float32) / 255, (0, 0), 1.5); ZR[k] = a, [np.array([x / 3 + rog[0], y / 3 + rog[1]]) for x, y in st]; return ZR[k]
g['zrodlo'] = zrodlo
for l, n in (('d', 'dol'), ('g', 'gora'), ('b', 'bok')):
    k = ('m%s0' if LAD else 'h%s0') % l; im, an = po.poza(k)[:2] if k in po.ARK else (np.asarray(cl.poza(k)[0]).astype(np.float32), cl.poza(k)[1]); G4 = duzy(k, im); wh = (im.shape[1] * K, im.shape[0] * K); m = np.zeros(wh[::-1], np.uint8)
    for p in (cl.NOGI0[l] if LAD else cl.BLOK[l][1]): cv2.fillPoly(m, [np.round(np.array(p) * K).astype(int)], 255)
    G4[..., 3] *= 1 - cv2.GaussianBlur(m, (0, 0), 1.2) / 255.; kl = np.array(cl.BLOK[l][0], float)
    J, bob = g['stawy'](l, 0, False, True); GO, R = g['GO'], g['R']; o = np.zeros(((GO + 60) * K, 2 * R * K, 4), np.float32); kol = 'LP' if l == 'b' else ('PL' if J['L'][2][1] > J['P'][2][1] else 'LP')
    nad = lambda gg, o: (lambda a, b: np.dstack([(gg[..., :3] * a + o[..., :3] * b * (1 - a)) / np.maximum(a + b * (1 - a), 1e-3), (a + b * (1 - a)) * 255]))(gg[..., 3:] / 255, o[..., 3:] / 255)
    for q in kol: o = nad(g['noga'](l + q, J[q]), o)
    P = np.zeros((1500, 1500, 4), np.float32); ox, oy = 750, 1300   # tu jest kotwica postaci
    y0, x0 = oy - GO * K, ox - R * K; h_ = min(o.shape[0], 1500 - y0); P[y0:y0 + h_, max(0, x0):x0 + o.shape[1]] = o[:h_, max(0, -x0):][:, :1500 - max(0, x0)]
    d = np.array([ox, oy]) + np.array([0, -bob]) * K - np.asarray(an) * K + ((np.array(cl.BLOK[l][0]) - cl.poza('h%s0' % l)[1] - cl.PAS[l][0] + np.asarray(an) + ({'b': 7, 'd': 0, 'g': 0}[l], 0)) * K if LAD else 0) + (0, {'b': 14, 'd': 5, 'g': 4}[l]); T = cv2.warpAffine(np.dstack([G4[..., :3] * G4[..., 3:] / 255, G4[..., 3]]), np.float32([[1, 0, d[0]], [0, 1, d[1]]]), (1500, 1500), flags=cv2.INTER_CUBIC); T[..., :3] = T[..., :3] / np.maximum(T[..., 3:] / 255, 1e-3); T = T.clip(0, 255)
    P = nad(T, P); n_, lb, st, _ = cv2.connectedComponentsWithStats((P[..., 3] > 40).astype(np.uint8)); P[..., 3] *= cv2.dilate((lb == 1 + np.argmax(st[1:, 4])).astype(np.uint8), np.ones((3, 3), np.uint8)); ys, xs = np.where(P[..., 3] > 60); print(n, 'wysokość', ys.max() - ys.min()); cx = ox; s = 860 / (ys.max() - ys.min()); s = min(s, .92)
    M = np.float32([[s, 0, 960 - cx * s], [0, s, 1000 - ys.max() * s]]); Q = cv2.warpAffine(np.dstack([P[..., :3] * P[..., 3:] / 255, P[..., 3] / 255]), M, (1920, 1080), flags=cv2.INTER_AREA); a = Q[..., 3:].clip(0, 1)
    Image.fromarray((Q[..., :3] + np.array([0, 177, 64.]) * (1 - a)).clip(0, 255).astype(np.uint8)).save(f'{WY}/{NAZ}_{n}_start.png')
o = Image.new('RGB', (2220, 1080)); [o.paste(Image.open(f'{WY}/{NAZ}_{n}_start.png').crop((590, 0, 1330, 1080)), (i * 740, 0)) for i, n in enumerate(('dol', 'gora', 'bok'))]; o.save(WY + '/podglad_' + NAZ + '.png'); o.resize((1665, 810)).save('/tmp/blst_' + NAZ + '.jpg', quality=90)
