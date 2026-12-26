# v768 (Sal: „to chodzenie wygląda tragicznie”, „rękami macha jakby był ułomny”): bieg wraca do kroku z filmu Flow, ale dostaje jasność i barwę stojącej postaci z Gemini,
# osobno dla każdego kierunku, i lekkie wyostrzenie. python3 bieg_film.py <wynik.webp>
import sys; wyj = sys.argv[1]; sys.argv = ['x', 'x']
import re, posrednie as p, numpy as np, cv2
from PIL import Image
from ton_wspolny import lab, Q
A = np.array(Image.open(p.G + 'bohater-flow-bieg.webp').convert('RGBA')); s = open('../../gra/boh-flow.js', encoding='utf8').read()
K = {k: [int(float(x)) for x in v.split(',')[:4]] for k, v in re.findall(r'"(br[bdg]\d+)":\[([^\]]*)\]', s)}
for l in 'bgd':
    W = np.concatenate([lab(a)[a[..., 3] > 200] for a in (p.poza(f's{l}0')[0], p.poza(f'w{l}0')[0])]); qw = np.percentile(W[:, 0], Q); mw, sw = W.mean(0), W.std(0)
    ks = [k for k in K if k[2] == l]; X = np.concatenate([lab(A[y:y + h, x:x + w])[A[y:y + h, x:x + w, 3] > 200] for x, y, w, h in (K[k] for k in ks)])
    qx = np.maximum.accumulate(np.percentile(X[:, 0], Q) + np.arange(41) * 1e-4); mx, sx = X.mean(0), X.std(0); print(l, len(ks), 'z', mx.round(1), sx.round(1), 'na', mw.round(1), sw.round(1))
    for x, y, w, h in (K[k] for k in ks):
        a = A[y:y + h, x:x + w]; L = lab(a); N = L.copy(); N[..., 0] = np.interp(L[..., 0], np.r_[qx, 100.01], np.r_[qw, 100])
        for i in (1, 2): N[..., i] = (L[..., i] - mx[i]) * np.clip(sw[i] / sx[i], .8, 1.5) + mw[i]
        pe = a[..., 3:].astype(np.float32) / 255; b = cv2.GaussianBlur(N[..., 0] * pe[..., 0], (0, 0), 1.0) / np.maximum(cv2.GaussianBlur(pe[..., 0], (0, 0), 1.0), .05); N[..., 0] = np.clip(N[..., 0] + .2 * (N[..., 0] - b), 0, 100)
        A[y:y + h, x:x + w, :3] = (np.clip(cv2.cvtColor(N.astype(np.float32), cv2.COLOR_LAB2RGB), 0, 1) * 255 + .5).astype(np.uint8)
Image.fromarray(A).save(wyj, quality=92, method=6)
