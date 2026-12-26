"""v747 (Sal: „miecz robi się tego koloru i widzisz, kiedy masz już załadowane”): samo ostrze z póz ataku z ładowania, rozżarzone, z miękką poświatą.
Rysowane na bohaterze w tym samym miejscu, więc żar leży dokładnie na mieczu w każdej klatce. Skala 1/2, bo to światło.
python3 zar_ostrza.py <wynik.webp> <podglad.jpg> <klucze póz i klatek pośrednich…>   wypisuje wpis do gra/boh-flow.js"""
import sys, posrednie as p, numpy as np, cv2
from PIL import Image
mc = p.mc
def ostrze_pozy(k): c, miecz, an, q, sk, niz, kier, L, (h, t) = p.rozdziel(k)[:9] if k not in p.PAM else p.PAM[k]; return miecz, np.array(an), h, t
def ostrze(k):   # warstwa miecza (RGBA), kotwica, rękojeść i sztych od kotwicy
    if k.count('_') < 2: return ostrze_pozy(k)
    a, b, f = k.split('_'); f = int(f) / 100; zr = a if f <= .5 else b; m, an, h, t = ostrze_pozy(zr); A, B = p.poza(a), p.poza(b); mc.kamera(p.KAM[A[5]]); q0 = p.srodek(A[2], B[2], f)
    s0, n0 = A[3] * (1 - f) + B[3] * f, A[4] * (1 - f) + B[4] * f; _, (h0, t0), _ = p.kosci(q0, s0, n0); _, _, _, q, sk, niz = (0, 0, 0) + tuple(p.PAM[zr][3:6]) if zr in p.PAM else (0, 0, 0) + tuple(p.poza(zr)[2:5]); _, (hm, tm), _ = p.kosci(q, sk, niz)
    d0 = t0 - h0; l0 = max(6, np.linalg.norm(d0)); u0 = d0 / l0; kr = np.arctan2(*(t - h)[::-1]) - np.arctan2(*(tm - hm)[::-1]); c, s = np.cos(kr), np.sin(kr); u0 = np.array([c * u0[0] - s * u0[1], s * u0[0] + c * u0[1]]); h0 = h0 + (h - hm)
    l = np.linalg.norm(t - h); u = (t - h) / l; l0 = l0 * l / max(6, np.linalg.norm(tm - hm)); R, G = 330, 370; yy, xx = np.mgrid[-G:90, -R + 60:R - 60].astype(np.float32); w = np.dstack([xx, yy]) - h0; al = w @ u0; po = w @ np.array([-u0[1], u0[0]]); sc = l / l0
    o = p.przem(m, h[0] + u[0] * al * sc - u[1] * po + an[0], h[1] + u[1] * al * sc + u[0] * po + an[1]); a = o[..., 3:]; o[..., :3] = np.where(a > 1, o[..., :3] * 255 / np.maximum(a, 1), 0); return o, np.array([R - 60, G], float), h0, h0 + u0 * l0
def zar(k):
    m, an, h, t = ostrze(k); P = 26; m = cv2.copyMakeBorder(m.astype(np.float32), P, P, P, P, cv2.BORDER_CONSTANT, value=0); an = an + P; H, W = m.shape[:2]; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); d = t - h; l = np.linalg.norm(d); u = d / l; wx = xx - an[0] - h[0]; wy = yy - an[1] - h[1]; s = (wx * u[0] + wy * u[1]) / l; bok = np.abs(-wx * u[1] + wy * u[0])
    jas = m[..., :3].mean(-1) / 255; sz = m[..., :3].max(-1) - m[..., :3].min(-1); a = m[..., 3] / 255 * np.clip((s - .2) / .16, 0, 1) * (bok < 11)   # od jelca w stronę sztychu
    # v752 (Sal: „musi być ten styl berserka”): ciemna stal, a żar koloru krwi tylko na krawędziach i w kilku gorętszych miejscach
    r = np.random.default_rng(752); K = np.arange(0, int(l) + 40, 5.); sz1 = np.interp(np.clip(s, 0, 1.1) * l, K, cv2.GaussianBlur(r.random(len(K)).astype(np.float32)[None], (0, 0), 1.3)[0]); sz1 = np.clip((sz1 - sz1.min()) / max(.01, np.ptp(sz1)), 0, 1)
    odl = cv2.distanceTransform((m[..., 3] > 128).astype(np.uint8), cv2.DIST_L2, 5) * np.where(bok < 11, 1, 1); ku = np.clip((s - .3) / .14, 0, 1); strona = np.where(-wx * u[1] + wy * u[0] > 0, 1, .12); br = np.clip(1.1 - (odl - 1.5 * sz1) / 1.4, 0, 1) * ku * strona; gor = np.clip((sz1 - .52) / .3, 0, 1) * np.clip(1 - (odl - .8) / 1.8, 0, 1) * ku * strona   # przy jelcu sama stal
    stal = np.array([10, 8, 11.]) + np.array([58, 52, 56.]) * np.clip((jas - .42) / .5, 0, 1)[..., None]; kol = stal * (1 - br[..., None]) + np.array([186, 18, 12.]) * br[..., None]; kol = kol * (1 - gor[..., None] * .85) + np.array([255, 88, 40.]) * gor[..., None] * .85
    A = a[..., None]; blask = cv2.GaussianBlur(a, (0, 0), 2.6) * .5 + cv2.GaussianBlur(a, (0, 0), 7) * .55; ha = np.clip(blask * .7, 0, .34)[..., None]; oa = A + ha * (1 - A); rgb = (kol * A + np.array([158, 10, 12.]) * ha * (1 - A)) / np.maximum(oa, .003)
    o = np.dstack([rgb * oa, oa * 255]); w2, h2 = W // 2, H // 2; o = cv2.resize(o[:h2 * 2, :w2 * 2], (w2, h2), interpolation=cv2.INTER_AREA); al = o[..., 3:] / 255; o[..., :3] = np.where(al > .004, o[..., :3] / np.maximum(al, .004), 0); ys, xs = np.where(o[..., 3] > 4)
    if not len(ys): return None
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; return Image.fromarray(o[y0:y1, x0:x1].clip(0, 255).astype(np.uint8)), (an[0] / 2 - x0) / (x1 - x0), (an[1] / 2 - y0) / (y1 - y0)
if __name__ == '__main__':
    from multiprocessing import Pool
    K = sorted(set(sys.argv[3:]), key=lambda k: (k.split('_')[0], k))
    with Pool(4) as pula: R = pula.map(zar, K, chunksize=5)
    X = Y = wys = 0; SZ = 1400; pol = []
    for r in R:
        im = r[0]
        if X + im.width > SZ: X = 0; Y += wys + 2; wys = 0
        pol.append((X, Y)); X += im.width + 2; wys = max(wys, im.height)
    W = Image.new('RGBA', (SZ, Y + wys))
    for (im, _, _), q in zip(R, pol): W.paste(im, q)
    W.save(sys.argv[1], quality=88, method=5, exact=False); T = Image.new('RGB', W.size, (60, 66, 56)); T.paste(W, (0, 0), W); T.save(sys.argv[2], quality=88)
    print(','.join(f'{k}:[{x},{y},{im.width},{im.height},{ax:.4f},{ay:.4f}]' for k, (im, ax, ay), (x, y) in zip(K, R, pol)))
