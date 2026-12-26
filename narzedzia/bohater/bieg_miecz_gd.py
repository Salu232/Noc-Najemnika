# v769 (Sal: „źle wygląda, jak on biegnie z tym mieczem wyciągniętym w górę i w dół”): bieg z mieczem w dłoni od przodu i od tyłu.
# Góra ciała to jedna poza Gemini (miecz trzymany prawdziwą dłonią, nisko przy nodze), która kołysze wolną ręką, płaszczem i mieczem; nogi jak w nogi_garda.py, tylko w biegu.
# python3 bieg_miecz_gd.py <wynik.webp> <podglad.jpg>   wypisuje wpis do gra/boh-flow.js (klucze j…)
import sys, os, json
_a = sys.argv; sys.argv = ['x', 'eb0_eb1_50']; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import posrednie as po, nogi_garda as ng, numpy as np, cv2
from PIL import Image, ImageDraw
sys.argv = _a; mc = po.mc; ILE = 24; po.ARK.update({k: ('bohater-bieg-nisko.webp', v) for k, v in json.load(open(po.kat + '/bieg_miecz_pozy.json')).items()})
GORA = {'d': dict(k=('ed0', 'ed3'), miecz=8, ciecie=[(-30, -70), (-12, -71), (0, -70), (8, -60), (17, -47), (22, -62), (28, -69), (45, -73)], do=130),
        'g': dict(k=('eg0', 'eg3'), miecz=-42, os=(35, -99), ciecie=[(-50, -50), (-24, -58), (-5, -64), (3, -72), (10, -75), (34, -77), (50, -77)], do=130)}
def bieg(f, S, LIFT, st=.42):
    f %= 1
    if f < st: q = f / st; o = max(0, (q - .6) / .4); return S / 2 - S * q, 8 + 9 * o * o, 16 * o * o
    u = (f - st) / (1 - st); m = -S / st * (1 - st) * .7; u2, u3 = u * u, u * u * u
    return (2 * u3 - 3 * u2 + 1) * -S / 2 + (u3 - 2 * u2 + u) * m + (-2 * u3 + 3 * u2) * S / 2 + (u3 - u2) * m, 8 + 9 * (1 - u) ** 2 + LIFT * np.sin(np.pi * u ** .85), 16 * (1 - u) ** 3 - 4 * np.sin(np.pi * u) * u
def obroc(z, st, os=None):   # miecz z dłonią obrócony wokół dłoni; z: wynik rozdziel
    cialo, m, an, q, sk, niz, kier, L, (h, t) = z; d = (t - h) / np.linalg.norm(t - h); c = (h + d * 8 if os is None else np.array(os, float)) + an; M = cv2.getRotationMatrix2D((float(c[0]) + 150, float(c[1]) + 150), st, 1)
    P = 150; pr = m.copy(); pr[..., :3] *= pr[..., 3:] / 255; W = cv2.warpAffine(cv2.copyMakeBorder(pr, P, P, P, P, cv2.BORDER_CONSTANT), M, (m.shape[1] + 2 * P, m.shape[0] + 2 * P), flags=cv2.INTER_CUBIC).clip(0, 255); al = W[..., 3:]; W[..., :3] = np.where(al > 1, W[..., :3] / np.maximum(al, 1) * 255, 0)
    r = lambda p: (M @ np.append(p + an + P, 1)) - an - P; C = cv2.copyMakeBorder(cialo, P, P, P, P, cv2.BORDER_CONSTANT); return C, W, an + P, q, sk, niz, kier, L, (r(h), r(t))
ZR = {}
def czysc(c, m, an, q, sk, niz, kier, L, ht):   # resztki miecza i jelca za prawą ręką
    yy, xx = np.mgrid[0:c.shape[0], 0:c.shape[1]].astype(np.float32); P = np.dstack([xx, yy]) - an.astype(np.float32); od = np.full(xx.shape, 1e9)
    for a, b, r in L: od = np.minimum(od, po.odl(P, a, b) - r)
    c[..., 3] *= ~((P[..., 0] > ht[0][0] + 2) & (od > 3) & (P[..., 1] > -110) | (P[..., 0] > 31) & (P[..., 1] > -97))
def klatka(l, i):   # (obraz, kotwica)
    g = GORA[l]; k1, k2 = g['k']; f = i / ILE; ko = 2 * np.pi * f
    if k1 not in ZR: ZR[k1] = po.rozdziel(k1); czysc(*ZR[k1]) if l == 'g' else 0
    po.PAM[k1] = obroc(ZR[k1], g['miecz'] + 3.5 * np.sin(ko + .8), g.get('os')); im, ax, ay = po.klatka(k1, k2, (.11 - .05 * np.cos(ko)) * (1 if l == 'd' else .8)); a = np.asarray(im).astype(np.float32); an = np.array([ax * im.width, ay * im.height])
    PX, PY, H, W = 220, 260, 330, 440; T = np.zeros((H, W, 4), np.float32); x0, y0 = int(round(PX - an[0])), int(round(PY - an[1])); T[y0:y0 + a.shape[0], x0:x0 + a.shape[1]] = a
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); P = np.dstack([xx - PX, yy - PY]); L, (h, t) = po.PAM[k1][7], po.PAM[k1][8]
    od = np.full((H, W), 1e9)
    for A, B, r in [*L, (h, t, 6)]: od = np.minimum(od, po.odl(P, A, B) - r)
    w = np.clip((od - 2) / 30, 0, 1) * np.clip((P[..., 1] + 175) / 60, 0, 1); fl = 2 * ko - .045 * (P[..., 1] + 150) + .03 * P[..., 0]; T = po.przem(T, xx - 5 * w * np.sin(fl), yy - 3.4 * w * np.cos(fl)); al = T[..., 3:]; T[..., :3] = np.where(al > 1, T[..., :3] / np.maximum(al, 1) * 255, 0)
    cx, cy = zip(*g['ciecie']); lin = np.interp(P[..., 0], cx, cy); wn = (P[..., 0] > cx[0]) & (P[..., 0] < cx[-1]) & (po.odl(P, h, t) > 7); T[..., 3] *= np.where(wn, np.clip(lin - P[..., 1] + .5, 0, 1), 1)
    # nogi
    mc.kamera(po.KAM[l]); R0, G, D = mc.R0, mc.G, mc.D; dr = mc.jed(D * np.array([1, 1, 0]) * (-1 if l == 'd' else 1)); bob = -3.2 * np.cos(2 * (ko - .9)); q = ZR[k1][3]; b = np.array(q['b'], float) * (1, 0, 0) + (0, 0, 84 + bob); xB, _ = mc.obr(q['skB']); r = lambda p: np.array([p @ R0, -(p @ G)]) * ng.CMP + (0, -10); J = {}
    for n, sg, fz in (('L', -1, 0), ('P', 1, .5)):
        s, z, pi = bieg(f + fz, 74, 20 if l == 'd' else 12); st = np.array([sg * 9., 0, z]) + dr * s; J0, J2 = r(b + xB * sg * 9), r(st) + (0, -(dr @ G) * s * ng.CMP * .15); Z = ng.zrodlo(l + n)[1]; w0 = Z[2] - Z[0]; d0 = np.linalg.norm(w0); w_ = J2 - J0; d = np.linalg.norm(w_); u0, u = w0 / d0, w_ / d; k0 = Z[1] - Z[0]; N0, N = np.array([-u0[1], u0[0]]), np.array([-u[1], u[0]])
        J[n] = [J0, J0 + u * (k0 @ u0) / d0 * d + N * (k0 @ N0) * np.clip(1 + (.8 if l == 'd' else .1) * (1 - d / d0), .4, 1.5), J2, J2 + (Z[3] - Z[2]) * np.clip(1 + pi * (.02 if l == 'd' else -.02), .7, 1.2)]
    o = np.zeros((H, W, 4), np.float32)
    for n in ('PL' if (J['L'][2][1] > J['P'][2][1]) else 'LP'):
        lg = ng.noga(l + n, J[n]); w1 = np.zeros((H, W, 4), np.float32); w1[PY - ng.GO:PY + 60, PX - ng.R:PX + ng.R] = lg; o = na(w1, o)
    dy = int(round(-(bob + 0) * ng.CMP * .89)); T[..., :3] *= T[..., 3:] / 255; T = cv2.warpAffine(T, cv2.getRotationMatrix2D((float(PX), float(PY - 72)), 1.7 * np.sin(ko + .4), 1), (W, H), flags=cv2.INTER_CUBIC).clip(0, 255); T[..., :3] = np.where(T[..., 3:] > 1, T[..., :3] / np.maximum(T[..., 3:], 1) * 255, 0); T = np.roll(T, dy, 0);   # v772 (Sal: „ta ręka lata”): wolna ręka prawie stoi, kołyszą się lekko całe barki
    o = na(T, o); ys, xs = np.where(o[..., 3] > 8); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    return Image.fromarray(o[y0:y1, x0:x1].clip(0, 255).astype(np.uint8)), (PX - x0, PY - y0)
def na(g, o): a = g[..., 3:] / 255; b = o[..., 3:] / 255; al = a + b * (1 - a); return np.dstack([(g[..., :3] * a + o[..., :3] * b * (1 - a)) / np.maximum(al, 1e-3), al * 255])
def jedna(t): return klatka(*t)
if __name__ == '__main__':
    from multiprocessing import Pool
    K = [(l, i) for l in 'dg' for i in range(ILE)]
    with Pool(4) as pu: F = pu.map(jedna, K, chunksize=6)
    X = Y = H = 0; SZ = 2046; o = []; pol = []
    for im, _ in F:
        if X + im.width > SZ: X = 0; Y += H + 2; H = 0
        pol.append((X, Y)); X += im.width + 2; H = max(H, im.height)
    A = Image.new('RGBA', (SZ, Y + H)); W = Image.new('RGB', (12 * 160, 4 * 220), (74, 82, 72)); D = ImageDraw.Draw(W)
    for j, ((l, i), (im, an), (x, y)) in enumerate(zip(K, F, pol)):
        A.paste(im, (x, y)); o.append(f'j{l}{i}:[{x},{y},{im.width},{im.height},{an[0] / im.width:.4f},{an[1] / im.height:.4f},1]'); X, Y = 160 * (j % 12) + 85, 220 * (j // 12) + 200; D.line((X - 80, Y, X + 74, Y), fill=(110, 120, 100)); W.paste(im, (X - an[0], Y - an[1]), im); D.text((X - 80, Y - 196), f'{l}{i}', fill=(255, 230, 90))
    A.save(sys.argv[1], quality=90, method=5); W.save(sys.argv[2], quality=90); print("  biegMieczGD: { plik: 'bohater-bieg-miecz-gd.webp', k: {" + ','.join(o) + '} },')
