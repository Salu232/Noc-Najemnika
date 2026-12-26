# v762: nowe pozy dostają jasność i barwę stojącego bohatera z tego samego kierunku (s…0 z mieczem i w…0 z mieczem na plecach), żeby przy zmianie czynności nie jaśniał.
# python3 ton_akcje.py <atlas.webp z ciecia_szesc> <wynik.webp> <litera poz, np. t>
import sys; wej, wyj, lit = sys.argv[1:4]; sys.argv = ['x', 'x']
import posrednie as p, numpy as np, cv2
from PIL import Image
from ton_wspolny import lab, Q
A = np.array(Image.open(wej).convert('RGBA'))
for l in 'bgd':
    W = np.concatenate([lab(a)[a[..., 3] > 200] for a in (p.poza(f's{l}0')[0], p.poza(f'w{l}0')[0])]); qw = np.percentile(W[:, 0], Q); mw, sw = W.mean(0), W.std(0)
    ks = [k for k in p.ARK if k[:2] == lit + l and '_' not in k]; w = lambda k: tuple(int(v) for v in p.ARK[k][1][:4])
    X = np.concatenate([lab(A[y:y + h, x:x + s])[A[y:y + h, x:x + s, 3] > 200] for x, y, s, h in map(w, ks)]); qx = np.maximum.accumulate(np.percentile(X[:, 0], Q) + np.arange(41) * 1e-4); mx, sx = X.mean(0), X.std(0)
    for x, y, s, h in map(w, ks):
        a = A[y:y + h, x:x + s]; L = lab(a); N = L.copy(); N[..., 0] = np.interp(L[..., 0], np.r_[qx, 100.01], np.r_[qw, 100])
        for i in (1, 2): N[..., i] = (L[..., i] - mx[i]) * np.clip(sw[i] / sx[i], .8, 1.35) + mw[i]
        u = np.clip((np.hypot(L[..., 1], L[..., 2]) - 30) / 14, 0, 1)[..., None]; N = N * (1 - u) + L * u   # flaszka zostaje czerwona
        A[y:y + h, x:x + s, :3] = (np.clip(cv2.cvtColor(N.astype(np.float32), cv2.COLOR_LAB2RGB), 0, 1) * 255 + .5).astype(np.uint8)
Image.fromarray(A).save(wyj, quality=92, method=6)
