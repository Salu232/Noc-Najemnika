# v680: sprzątanie arkuszy potworów po wycinaniu z tła. Ogień Rycerza (oliwkowy, z dziurami po kluczu), magia Strzygi z dziurą w środku,
# kreski na brzegach klatek i białe kropki tła między strzępami szat. Układ klatek się nie zmienia, więc klatki-wrogow.js zostaje.
# python3 czysc-klatki.py <klatki.json> <katalog grafika> <katalog wyjściowy>
import sys, json, numpy as np, cv2
from PIL import Image
W, G, O = json.load(open(sys.argv[1])), sys.argv[2], sys.argv[3]
def klatki(n, anim=None):
    d = W[n]; L = []
    for a, l in d['ANIMACJE'].items():
        if anim is None or a in anim: L += l
    return [(q, d['KLATKI'][q]) for q in dict.fromkeys(L)]
def dziury(al, maks):                                                         # przezroczyste miejsca zamknięte ze wszystkich stron
    p = cv2.copyMakeBorder((al < 128).astype(np.uint8), 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=1); n, lab, st, _ = cv2.connectedComponentsWithStats(p, connectivity=4); z = lab[0, 0]
    ok = np.zeros(n, bool); ok[1:] = st[1:, 4] < maks; ok[z] = False; return lab[1:-1, 1:-1], ok, n
def ogien(R):
    r, g, b = [R[..., i].astype(np.float32) for i in range(3)]; al = R[..., 3].astype(np.float32)
    F = (al > 60) & (r > 120) & (r > b*1.7) & (g > 60); Fd = cv2.dilate(F.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    if F.sum() < 60: return R
    WY = np.zeros(F.shape, bool)
    for zamk in (1, 5):                                                        # najpierw dziury pełne, potem takie z wąską szparą
        a2 = cv2.morphologyEx(((al >= 128) & (Fd | (al >= 128))).astype(np.uint8)*255, cv2.MORPH_CLOSE, np.ones((zamk, zamk), np.uint8)); lab, ok, n = dziury(a2, 6000)
        for i in range(1, n):
            if not ok[i]: continue
            m = lab == i; ob = cv2.dilate(m.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool) & ~m
            if ob.sum() and F[ob].mean() > (.6 if m.sum() < 900 else .8): d = cv2.distanceTransform(m.astype(np.uint8), cv2.DIST_L2, 3); kk = np.clip(d/max(5, d.max()*.8), 0, 1); al[m] = 255; r[m] = 255; g[m] = (206+36*kk)[m]; b[m] = (92+96*kk)[m]; F |= m; WY |= m
    t = np.clip((g/np.maximum(r, 1)-.66)/.24, 0, 1)*F; s = np.clip(b/np.maximum(r, 1), 0, 1)
    t[WY] = 0; al = np.where(F & (t > .1) & (al > 70), np.maximum(al, np.minimum(255, al*1.7)), al); jr, jg, jb = 255, 206+30*t, 84+84*t; k = np.clip(t*1.5, 0, 1)
    r2, g2, b2 = r*(1-k)+jr*k, g*(1-k)+jg*k, b*(1-k)+jb*k; k2 = cv2.GaussianBlur(F.astype(np.float32), (0, 0), 1.0)*F
    for c, v in zip((0, 1, 2), (r2, g2, b2)): v0 = [r, g, b][c]; w = cv2.GaussianBlur(v, (0, 0), 1.1); R[..., c] = np.clip(np.where(F & (t > .1) | WY, w, v), 0, 255)
    h = R.shape[0]; dol = np.clip((h-np.arange(h))/9, 0, 1)[:, None]; al = np.where(F, al*np.maximum(dol, 0), al); R[..., 3] = np.clip(al, 0, 255); return R   # równo ucięty dół ognia znika łagodnie
def magia(R):
    r, g, b = [R[..., i].astype(np.float32) for i in range(3)]; al = R[..., 3].astype(np.float32); F = (al > 60) & (b > 130) & (b > g*1.35) & (r > g*1.05)
    if F.sum() < 60: return R
    a2 = cv2.morphologyEx((al >= 128).astype(np.uint8)*255, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)); lab, ok, n = dziury(a2, 6000)
    for i in range(1, n):
        m = lab == i
        if not ok[i]: continue
        ob = cv2.dilate(m.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool) & ~m
        if F[ob].mean() < .5: continue
        d = cv2.distanceTransform(m.astype(np.uint8), cv2.DIST_L2, 3); k = np.clip(d/max(4, d.max()), 0, 1)
        r[m] = (214+36*k)[m]; g[m] = (150+92*k)[m]; b[m] = 255; al[m] = 255
    m = (cv2.dilate(F.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & (al < 128) & (a2 > 0); r[m], g[m], b[m], al[m] = 226, 176, 255, 235
    st0 = R[..., 3].astype(np.float32); zm = cv2.dilate((np.abs(al-st0) > 40).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    for c, v in enumerate((r, g, b, al)): R[..., c] = np.clip(np.where(zm, cv2.GaussianBlur(v, (0, 0), 1.0), v), 0, 255)
    return R
def kreski(R):                                                                 # cienkie linie na samej górze i dole klatki
    h = R.shape[0]
    for y in [0, 1, 2, h-3, h-2, h-1]:
        a = R[y, :, 3] > 40; gr = R[min(max(y+(3 if y < 4 else -3), 0), h-1), :, 3] > 40
        if a.mean() > .3 and (a & ~gr).mean() > .25: R[y, ~gr, 3] = 0
    return R
def kropki(R, odY, maks, jasne):                                               # białe tło między strzępami: zamaluj ciemnym sąsiedztwem
    al = R[..., 3]; rgb = R[..., :3].astype(np.int32); J = ((rgb.min(2) > jasne) & (rgb.max(2)-rgb.min(2) < 34) & (al > 60)).astype(np.uint8); J[:int(R.shape[0]*odY)] = 0
    n, lab, st, _ = cv2.connectedComponentsWithStats(J, connectivity=8); M = np.zeros(J.shape, np.uint8)
    for i in range(1, n):
        x, y, w, h, p = st[i]
        if p <= maks and max(w, h) <= 5*max(1, min(w, h)) and max(w, h) < 26: M[lab == i] = 1
    if not M.any(): return R
    M = cv2.dilate(M, np.ones((3, 3), np.uint8)) & (al > 60).astype(np.uint8); ob = R[..., :3].copy(); ob[al < 60] = (20, 20, 20); R[..., :3] = np.where(M[..., None] > 0, cv2.inpaint(ob, M, 3, cv2.INPAINT_TELEA)*.8, R[..., :3]); return R
ZAD = {'rycerz-flow?': None, 'rycerz': [(ogien, None, ())], 'wiedzma': [(kreski, None, ()), (magia, ['zamach', 'skok', 'odpoczynek'], ()), (kropki, None, (.45, 60, 200))],
       'szermierz': [(kropki, None, (.45, 220, 205))], 'czarownica': [(kropki, None, (.5, 90, 205))], 'utopiec': [(kropki, None, (.35, 60, 205))], 'upior': [(kropki, None, (.35, 60, 205))]}
for n, zad in ZAD.items():
    if zad is None: continue
    A = np.asarray(Image.open(f'{G}/{n}.webp').convert('RGBA')).copy(); B = A.copy()
    for f, an, arg in zad:
        for q, k in klatki(n, an): s = np.s_[k['y']:k['y']+k['h'], k['x']:k['x']+k['w']]; A[s] = f(A[s].copy(), *arg)
    Image.fromarray(A).save(f'{O}/{n}.webp', quality=92, alpha_quality=100, method=5); print(n, A.shape, 'zmienione px', int((A != B).any(2).sum()))
