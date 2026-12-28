# v803 (Sal, 28.12: „niech cały miecz się robi czerwonoczarny przy ładowaniu”): żar na całym mieczu, od jelca po sztych, z czerwienią na obu krawędziach.
# python3 zar_caly.py <folder na webp> <podglad.jpg>   robi oba arkusze: bohater-zar.webp (pozy ataku) i bohater-zar-film.webp (klatki z filmów), linie do /tmp/zar_caly.json
import sys, os, re, json, numpy as np, cv2
from multiprocessing import Pool
WY, POD = [os.path.abspath(p) for p in sys.argv[1:3]]; os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, '.'); sys.argv = ['x', 'x']
from PIL import Image
import zar_ostrza as zo
G = '../../'; s = open(G + 'gra/boh-flow.js', encoding='utf8').read()
wz = open('blok_laduje_flow4.py', encoding='utf8').read(); exec(wz[wz.index('SW, SH, CX'):wz.index('def kl(')]); exec(wz[wz.index('def pr('):wz.index('def nad(')]); exec(wz[wz.index("KIER = {"):wz.index("DL = {")])
F = re.search(r"  ladujeFilm: \{ plik: '([^']+)', k: \{([^}]*)\}", s); FK = {a: [float(v) for v in b.split(',')] for a, b in re.findall(r'(\w+):\[([^\]]*)\]', F[2])}; FA = Image.open(G + 'grafika/' + F[1]).convert('RGBA')
BEZ_JELCA = {'mb5': .33, 'mg4': .28}   # jelec schowany w futrze: żar od tego miejsca
def maluj(u8, h, t, od=.12, ku=.36, bmin=-20, start=None):   # u8: RGBA zwykłe, h: rękojeść, t: sztych (piksele); zwraca żar premultiplied w połowie skali
    H, W = u8.shape[:2]; d = t - h; l = np.linalg.norm(d); u = d / l; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); wx, wy = xx - h[0], yy - h[1]; w = wx * u[0] + wy * u[1]; b = -wx * u[1] + wy * u[0]; v = cv2.GaussianBlur(u8[..., :3], (0, 0), .6).astype(np.float32); ja, sz = v.max(-1), v.max(-1) - v.min(-1)
    met = (u8[..., 3] > 120) & (ja > 66) & (sz < 30); ost = met & (abs(b) < 8) & (w > .3 * l) & (w < l + 4)
    # jelec: najszerszy przekrój stali w pierwszej części miecza
    J = np.arange(od * l, ku * l, 1.); jm = met & (sz < 24) & (ja > 74); prof = np.array([min((jm & (abs(w - q) < 1.8) & (b > 6) & (b < 19)).sum(), 14) + min((jm & (abs(w - q) < 1.8) & (b < -6) & (b > -19)).sum(), 14) for q in J]); jw = J[int(np.argmax(prof))] if prof.max() >= 8 else None
    if start: jw = None
    jest = jw is not None; jw = jw if jest else (start or (.2 if od > 0 else 0)) * l
    st = ((met & (abs(b) < 7.5) & (w > jw - 2 + (3 if start else 0)) & (w < l + 4)) | (jm & jest & (b < 20) & (b > bmin) & (abs(w - jw) < 5 + .12 * abs(b)))).astype(np.uint8); n, lb, _, _ = cv2.connectedComponentsWithStats(cv2.dilate(st, np.ones((3, 3), np.uint8)))
    ile = np.bincount(lb[ost], minlength=n); ile[0] = 0; st = st * np.isin(lb, np.where(ile > .15 * max(1, ile.max()))[0]); m = cv2.dilate(cv2.morphologyEx(st.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)))   # z ciemnym konturem
    osx = (abs(b) < 5.5) & (w > jw) & (w < l + 2) & (u8[..., 3] > 120) & (sz < 40); m = m | osx; a = cv2.GaussianBlur(m.astype(np.float32), (0, 0), .7) * u8[..., 3] / 255
    r = np.random.default_rng(752); K = np.arange(0, int(l) + 60, 5.); q = np.interp(np.clip(w, 0, l * 1.1), K, cv2.GaussianBlur(r.random(len(K)).astype(np.float32)[None], (0, 0), 1.3)[0]); q = np.clip((q - q.min()) / max(.01, np.ptp(q)), 0, 1)
    odl = cv2.distanceTransform((a > .45).astype(np.uint8), cv2.DIST_L2, 5); br = np.clip(1.1 - (odl - .9 - 1.1 * q) / 1.1, 0, 1) * np.where(b > 0, 1, .8); jas = u8[..., :3].mean(-1) / 255
    stal = np.array([12, 7, 9.]) + np.array([58, 40, 44.]) * np.clip((jas - .42) / .5, 0, 1)[..., None]; kol = stal * (1 - br[..., None]) + np.array([192, 18, 12.]) * br[..., None]; gor = br * np.clip((q - .74) / .2, 0, 1) * (w > jw + 6); kol = kol * (1 - gor[..., None] * .85) + np.array([255, 88, 40.]) * gor[..., None] * .85
    A = a[..., None]; bl = cv2.GaussianBlur(a, (0, 0), 2.6) * .5 + cv2.GaussianBlur(a, (0, 0), 7) * .55; ha = np.clip(bl * .7, 0, .34)[..., None]; oa = A + ha * (1 - A); p = np.dstack([kol * A + np.array([158, 10, 12.]) * ha * (1 - A), oa * 255]).astype(np.float32)
    p = p[:H // 2 * 2, :W // 2 * 2]; return cv2.resize(p, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
def przytnij(p, an):
    ys, xs = np.where(p[..., 3] > 4); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1; o = p[y0:y1, x0:x1]; al = o[..., 3:] / 255; o = np.dstack([np.where(al > .004, o[..., :3] / np.maximum(al, .004), 0), o[..., 3]]); return Image.fromarray(o.clip(0, 255).astype(np.uint8)), (an[0] / 2 - x0) / (x1 - x0), (an[1] / 2 - y0) / (y1 - y0)
def poza(k):
    m, an, h, t = zo.ostrze(k); P = 26; m = cv2.copyMakeBorder(m.clip(0, 255).astype(np.uint8), P, P, P, P, cv2.BORDER_CONSTANT, value=0); an = np.array(an) + P; return k, przytnij(maluj(m, an + h, an + t, start=BEZ_JELCA.get(k if k.count('_') < 2 else k.split('_')[0 if int(k.split('_')[2]) <= 50 else 1])), an)
def film(k):
    x, y, w, h, ax, ay = FK[k][:6]; o = np.zeros((SH, SW, 4), np.float32); X, Y = int(round(CX - ax * w)), int(round(CY - ay * h)); c = np.asarray(FA.crop((int(x), int(y), int(x + w), int(y + h)))).astype(np.float32); o[Y:Y + int(h), X:X + int(w)] = np.dstack([c[..., :3] * c[..., 3:] / 255, c[..., 3]]); t, u = ostrze(o, k[2])
    return k, przytnij(maluj(pr(o), t - u * {'d': 98, 'g': 78, 'b': 88}[k[2]] * 1.0, t, -.4, .2, bmin=-8 if k[2] == 'b' else -20), (X + ax * w, Y + ay * h))
def arkusz(R, plik, szer):
    X = Y = H = 0; poz = {}
    for k, (im, _, _) in sorted(R.items(), key=lambda z: -z[1][0].height):
        if X + im.width + 2 > szer: X = 0; Y += H + 2; H = 0
        poz[k] = (X, Y); X += im.width + 2; H = max(H, im.height)
    O = Image.new('RGBA', (szer, Y + H)); [O.paste(R[k][0], poz[k]) for k in R]; O.save(f'{WY}/{plik}', quality=88, method=5); print(plik, O.size, os.path.getsize(f'{WY}/{plik}') // 1024, 'kB')
    return ','.join(f'{k}:[{poz[k][0]},{poz[k][1]},{im.width},{im.height},{ax:.4f},{ay:.4f}]' for k, (im, ax, ay) in R.items())
if __name__ == '__main__':
    K = re.findall(r'(\w+):\[', re.search(r'const ZAR = \{[^}]*\{([^}]*)\}', s)[1]); KF = [f'zu{d}{i}' for d in 'dgb' for i in range(25)]
    with Pool(4) as p: A = dict(p.map(poza, K, chunksize=5)); B = dict(p.map(film, KF, chunksize=5))
    json.dump({'ZAR': arkusz(A, 'bohater-zar.webp', 1400), 'ZAR2': arkusz(B, 'bohater-zar-film.webp', 1024)}, open('/tmp/zar_caly.json', 'w')); import pickle; pickle.dump((A, B), open('/tmp/zar_caly.pkl', 'wb'))
    import posrednie as po
    C = Image.new('RGB', (12 * 160, 5 * 230), (92, 96, 78))
    for i, k in enumerate(([k for k in K if k.count('_') < 2] + [x for x in K if x.count('_') == 2][::7])[:48] + ['zud24', 'zug24', 'zub24', 'zud6', 'zug6', 'zub6', 'zud12', 'zug12', 'zub12', 'zub18', 'zud18', 'zug18']):
        T = Image.new('RGBA', (520, 520)); im, ax, ay = (B if k in B else A)[k]
        if k in B: x, y, w, h, bx, by = FK[k][:6]; c = FA.crop((int(x), int(y), int(x + w), int(y + h))); T.alpha_composite(c, (int(260 - bx * w), int(400 - by * h)))
        else: m, an, hh, tt = zo.ostrze(k); T.alpha_composite(Image.fromarray(m.clip(0, 255).astype(np.uint8)).crop((int(an[0] - 260), int(an[1] - 400), int(an[0] + 260), int(an[1] + 120))))
        z = im.resize((im.width * 2, im.height * 2)); T.alpha_composite(z, (max(0, int(260 - ax * z.width)), max(0, int(400 - ay * z.height)))); cx, cy = 260 - ax * z.width + z.width / 2, 400 - ay * z.height + z.height / 2; q = T.crop((int(cx - 80), int(cy - 115), int(cx + 80), int(cy + 115))); C.paste(q, (i % 12 * 160, i // 12 * 230), q)
    C.save(POD, quality=90)
