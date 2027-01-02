# v841 (Sal: „wszystkie te obiekty ładnie obrobić, żeby nie zostawało na rogach i krawędziach niedocięte, tak jak wózek przy kopalni: ucina koło”):
# zasłona dostaje cały obiekt razem z konturem (było: kontur i kawałki zostawały w malunku pod spodem), a pod obiektem zostaje czysta ziemia bez resztek linii.
# python3 dotnij.py <miejsce> <grafika wejście> <grafika wyjście> <wzorce.js do zmiany>
import sys, re, json, numpy as np, cv2
from PIL import Image
n, WE, WY, JS = sys.argv[1:5]
R1, R2 = 3, 5   # kontur w pełni w zasłonie, potem miękko do zera
# rzeczy, które należą do obiektu, a wystawały poza zasłonę: [numer pasków po x od, do], wielokąt w pikselach malunku
DODAJ = {'kopalnia': [([(619, 712), (622, 704), (632, 700), (645, 700), (656, 705), (660, 713), (658, 722), (622, 730), (618, 722)], 5715.7), ([(687, 692), (690, 684), (700, 680), (712, 680), (722, 684), (726, 692), (726, 706), (690, 712)], 5723.2)]}
t = open(JS).read(); i = t.index('{"id":"%s"' % n); j = t.index('\n', i); lin = t[i:j]; ogon = ',' if lin.rstrip().endswith(',') else ''; w = json.loads(lin.rstrip().rstrip(','))
a = np.asarray(Image.open(f'{WE}/wz-{n}.webp').convert('RGBA')).astype(np.float32); z = np.asarray(Image.open(f'{WE}/wz-{n}-zaslony.webp').convert('RGBA')).astype(np.float32); H, W = a.shape[:2]
P = []
for q in w['paski']:
    ax, ay, aw, ah, x, y, zi = q[:7]; px, py = round((x - w['x']) / w['kx']), round((y - w['y']) / w['ky']); P.append(dict(q=q, px=px, py=py, aw=aw, ah=ah, z=zi, im=z[ay:ay + ah, ax:ax + aw], odw=len(q) > 8 and q[8], nr=q[7] if len(q) > 7 else None, g=len(P)))
def kor(k):
    while P[k]['g'] != k: k = P[k]['g']
    return k
po = {}
for k, p in enumerate(P): po.setdefault(p['px'], []).append(k)
for k, p in enumerate(P):   # sąsiednie paski jednego obiektu
    for d in (-1, 0, 1):
        for l in po.get(p['px'] + p['aw'] - 1 + d, []):
            q = P[l]
            if l != k and q['nr'] == p['nr'] and abs(q['z'] - p['z']) < 30 and min(p['py'] + p['ah'], q['py'] + q['ah']) > max(p['py'], q['py']): a1, b1 = kor(k), kor(l); P[a1]['g'] = b1; p['pr'] = l; q['le'] = k
grupy = {}
for k in range(len(P)): grupy.setdefault(kor(k), []).append(k)
ile = np.zeros((H, W), np.int16); maski = {}; pelne_ = {}
def wklej(m, p):
    y0, y1, x0, x1 = max(p['py'], 0), min(p['py'] + p['ah'], H), max(p['px'], 0), min(p['px'] + p['aw'], W)
    if y1 > y0 and x1 > x0: m[y0:y1, x0:x1] = np.maximum(m[y0:y1, x0:x1], p['im'][y0 - p['py']:y1 - p['py'], x0 - p['px']:x1 - p['px'], 3])
for g, L in grupy.items():
    m = np.zeros((H, W), np.float32)
    for k in L: wklej(m, P[k])
    maski[g] = (m > 40).astype(np.uint8); ile += maski[g]; pelne_[g] = m > 235
dod = []
for wie, zz in DODAJ.get(n, []):
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.int32(wie)], 1); g = min(grupy, key=lambda g: min(abs(P[k]['z'] - zz) + abs(P[k]['px'] - wie[0][0]) * .01 for k in grupy[g])); dod.append((g, m))
dz = np.zeros((H, W), np.uint8); nowe = {}; robione = 0
for g, L in grupy.items():
    if any(P[k]['odw'] for k in L): continue
    M = maski[g]; E = np.zeros_like(M)
    if n != 'wisielec' and any(P[k]['nr'] is not None for k in L): continue   # chaty i wieże z wnętrzem: pod ścianą jest namalowany środek
    # tylko tam, gdzie pod obiektem jest zamalowana ziemia; gdzie w malunku został cały obiekt, nic nie trzeba dociąć
    kol = np.zeros((H, W, 4), np.float32)
    for k in L:
        p = P[k]; yy0, yy1, xx0, xx1 = max(p['py'], 0), min(p['py'] + p['ah'], H), max(p['px'], 0), min(p['px'] + p['aw'], W); f = p['im'][yy0 - p['py']:yy1 - p['py'], xx0 - p['px']:xx1 - p['px']]; c = kol[yy0:yy1, xx0:xx1]; c[f[..., 3] > 40] = f[f[..., 3] > 40]
    roz1 = ((np.abs(kol[..., :3] - a[..., :3]).mean(2) > 14) | (a[..., 3] < 200)) & (M > 0); roz1 = cv2.morphologyEx(roz1.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    if roz1.sum() < 0.25 * M.sum(): continue
    BL = cv2.dilate(roz1, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (29, 29)))
    for gg, m in dod:
        if gg == g: E |= m
    ys, xs = np.nonzero(M | E); y0, y1, x0, x1 = max(ys.min() - 12, 0), min(ys.max() + 13, H), max(xs.min() - 12, 0), min(xs.max() + 13, W)
    MM = (M | E)[y0:y1, x0:x1]; d = cv2.distanceTransform(1 - MM, cv2.DIST_L2, 5); al = np.clip((R2 - d) / (R2 - R1), 0, 1); al[(ile[y0:y1, x0:x1] - M[y0:y1, x0:x1]) > 0] = 0; al[(BL | E)[y0:y1, x0:x1] == 0] = 0   # nie tam, gdzie leży inny obiekt
    b = a[y0:y1, x0:x1]; warstwa = np.dstack([b[..., :3], b[..., 3] * np.where(pelne_[g][y0:y1, x0:x1], 0, al)]); nowe[g] = (warstwa, y0, x0); dz[y0:y1, x0:x1] |= (((al >= 1) | (MM > 0)) & ((BL | E)[y0:y1, x0:x1] > 0)).astype(np.uint8); robione += 1
# paski: stare piksele na wierzchu, pod nimi obwódka z malunku
wyn = []
for k, p in enumerate(P):
    g = kor(k)
    if g not in nowe: wyn.append((p, p['im'], p['px'], p['py'])); continue
    wa, y0, x0 = nowe[g]; hh, ww = wa.shape[:2]; l = p['px'] - (0 if 'le' in p else 10); r = p['px'] + p['aw'] + (0 if 'pr' in p else 10); l, r = max(l, 0), min(r, W)
    # w pionie: tylko obwódka przy tym pasku (inne części grupy mają swoje paski)
    gr, dl = max(p['py'] - 10, y0), min(p['py'] + p['ah'] + 10, y0 + hh)
    for gg, m in dod:
        if gg == g and m[:, l:r].any(): gr = min(gr, max(np.nonzero(m[:, l:r].any(1))[0][0] - 10, y0))
    o = np.zeros((dl - gr, r - l, 4), np.float32); sx0, sx1 = max(l, x0), min(r, x0 + ww); o[:, sx0 - l:sx1 - l] = wa[gr - y0:dl - y0, sx0 - x0:sx1 - x0]
    s = np.zeros_like(o); yy, xx = p['py'] - gr, p['px'] - l; s[max(yy, 0):yy + p['ah'], xx:xx + p['aw']] = p['im'][max(-yy, 0):, :min(p['aw'], s.shape[1] - xx)][:s.shape[0] - max(yy, 0)]
    sa, oa = s[..., 3:] / 255, o[..., 3:] / 255; na = sa + oa * (1 - sa); rgb = np.where(na > 0, (s[..., :3] * sa + o[..., :3] * oa * (1 - sa)) / np.maximum(na, 1e-4), 0); im = np.dstack([rgb, na * 255])
    ny = np.nonzero((im[..., 3] > 3).any(1))[0]
    if len(ny): im = im[ny[0]:ny[-1] + 1]; gr += int(ny[0])
    wyn.append((p, im, l, gr))
# atlas od nowa
bu = w.get('bujane') or []; rz = [(im, ('p', k)) for k, (_, im, _, _) in enumerate(wyn)] + [(z[q[1]:q[1] + q[3], q[0]:q[0] + q[2]], ('b', k)) for k, q in enumerate(bu)]
AW = max(2048, max(im.shape[1] for im, _ in rz) + 4); X = Y = 2; rzad = 0; gdzie = {}
for im, kt in sorted(rz, key=lambda q: -q[0].shape[0]):
    h, s = im.shape[:2]
    if X + s + 2 > AW: X = 2; Y += rzad + 2; rzad = 0
    gdzie[kt] = (X, Y); X += s + 2; rzad = max(rzad, h)
AH = Y + rzad + 2; at = np.zeros((AH, AW, 4), np.float32)
for im, kt in rz: x, y = gdzie[kt]; at[y:y + im.shape[0], x:x + im.shape[1]] = im
for k, (p, im, px, py) in enumerate(wyn): x, y = gdzie[('p', k)]; q = p['q']; q[0:6] = [x, y, im.shape[1], im.shape[0], q[4] if px == p['px'] else round(w['x'] + px * w['kx'], 1), q[5] if py == p['py'] else round(w['y'] + py * w['ky'], 1)]
for k, q in enumerate(bu): q[0], q[1] = gdzie[('b', k)]
# ziemia pod obiektami: barwa z okolicy, drobna nierówność, a poza malunkiem nic (prześwituje mapa)
dz = cv2.dilate(dz, np.ones((3, 3), np.uint8)); wol = (1 - dz).astype(np.float32) * a[..., 3] / 255; roz = lambda q, s: cv2.GaussianBlur(q, (0, 0), s); barwa = np.zeros((H, W, 3), np.float32); masa = np.zeros((H, W), np.float32)
kr = np.zeros((H, W), np.float32); krm = np.zeros((H, W), np.float32)
for s, wg in ((10, 1), (28, .05), (80, .002)):
    v = roz(wol, s); barwa += roz(a[..., :3] * wol[..., None], s) * wg; masa += v * wg; o = roz((1 - dz).astype(np.float32), s); kr += v * wg; krm += o * wg
barwa /= np.maximum(masa, 1e-6)[..., None]; kr /= np.maximum(krm, 1e-6); kr = np.clip((kr - .35) / .4, 0, 1); kr = kr * kr * (3 - 2 * kr)
r = np.random.default_rng(841); f = 1 + sum(roz(r.standard_normal((H, W)).astype(np.float32), q) * q * g for q, g in ((.8, .11), (2.2, .16), (6, .2), (15, .16)))
wyp = np.dstack([np.clip(barwa * (.96 * f)[..., None], 0, 255), kr * 255]); m = roz(dz.astype(np.float32), 1.6)[..., None]; m = np.where(dz[..., None] > 0, np.maximum(m, .85), m)
b = np.where(m > .01, a * (1 - m) + wyp * m, a); b[..., 3] = np.where(m[..., 0] > .01, a[..., 3] * (1 - m[..., 0]) + wyp[..., 3] * m[..., 0], a[..., 3])
TT = np.zeros((H, W), np.float32)   # gdzie żadna zasłona nie leży, malunek zostaje taki, jak był
for p, im, px, py in wyn:
    if p['odw']: continue
    y0, y1, x0, x1 = max(py, 0), min(py + im.shape[0], H), max(px, 0), min(px + im.shape[1], W); TT[y0:y1, x0:x1] = np.maximum(TT[y0:y1, x0:x1], im[y0 - py:y1 - py, x0 - px:x1 - px, 3] / 255)
TT = np.clip((TT - .2) / .6, 0, 1)[..., None]; b = a * (1 - TT) + b * TT
nn, ety, st, _ = cv2.connectedComponentsWithStats((b[..., 3] > 24).astype(np.uint8))   # oderwane plamki i kawałki linii w powietrzu
for k in range(1, nn):
    if st[k, 4] < 3200: b[..., 3][cv2.dilate((ety == k).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0] = 0
za = lambda q, nm, k: Image.fromarray(q.clip(0, 255).round().astype(np.uint8)).save(nm, quality=k, alpha_quality=100, method=6)
za(b, f'{WY}/wz-{n}.webp', 90); za(at, f'{WY}/wz-{n}-zaslony.webp', 92)
t = t[:i] + json.dumps(w, separators=(',', ':'), ensure_ascii=False) + ogon + t[j:]; open(JS, 'w').write(t); print(n, 'grupy', len(grupy), 'dociete', robione, 'paski', len(P), 'atlas', AW, AH)
