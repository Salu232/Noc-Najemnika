# v771 (Sal: „to chodzenie z bronią dalej tragicznie wygląda”): bieg w bok z mieczem w dłoni prosto z filmu Flow (bohater_szarza.mp4, środek: czysty bieg).
# Pętla 26 klatek (89–114) dobrana pomiarem: początek i koniec różnią się o połowę mniej niż dwie sąsiednie klatki. Jasność i barwa jak u stojącej postaci (bieg_film.py).
# python3 bieg_miecz_bok.py <katalog roboczy z f25/k_* i reka/plan.json> <wynik.webp> <kotwica x w filmie>   wypisuje wpis do gra/boh-flow.js (klucze jb…)
import json, subprocess, sys, os
S, wyj, KX = sys.argv[1], os.path.abspath(sys.argv[2]), float(sys.argv[3]); T = os.path.dirname(os.path.abspath(__file__)); os.chdir(T)
p = json.load(open(S + '/reka/plan.json')); kl = [89 + (101 - 89 + i) % 26 for i in range(26)]
p['klatki'] = [['sz', n] for n in kl]; p['stopyFilmu']['sz'] = [KX, 596]; p['szer'] = 2048; json.dump(p, open(S + '/mb/plan.json', 'w'))
r = subprocess.run(['python3', T + '/../flow-na-arkusz.py', S + '/mb/plan.json', S + '/mb/sur.webp', S + '/mb/k.json'], capture_output=True, text=True); print(r.stderr[-300:], file=sys.stderr)
J = json.load(open(S + '/mb/k.json')); K = {'jb%d' % i: J.get('sz:%d' % n) or J['sz%d' % n] for i, n in enumerate(kl)}
sys.argv = ['x', 'x']; import posrednie as po, numpy as np, cv2
from PIL import Image
from ton_wspolny import lab, Q
A = np.array(Image.open(S + '/mb/sur.webp').convert('RGBA')); R = {k: [int(float(x)) for x in v[:4]] for k, v in K.items()}
W = np.concatenate([lab(a)[a[..., 3] > 200] for a in (po.poza('sb0')[0], po.poza('wb0')[0])]); qw = np.percentile(W[:, 0], Q); mw, sw = W.mean(0), W.std(0)
X = np.concatenate([lab(A[y:y + h, x:x + w])[A[y:y + h, x:x + w, 3] > 200] for x, y, w, h in R.values()]); qx = np.maximum.accumulate(np.percentile(X[:, 0], Q) + np.arange(41) * 1e-4); mx, sx = X.mean(0), X.std(0)
for x, y, w, h in R.values():
    a = A[y:y + h, x:x + w]; L = lab(a); N = L.copy(); N[..., 0] = np.interp(L[..., 0], np.r_[qx, 100.01], np.r_[qw, 100])
    for i in (1, 2): N[..., i] = (L[..., i] - mx[i]) * np.clip(sw[i] / sx[i], .8, 1.5) + mw[i]
    pe = a[..., 3:].astype(np.float32) / 255; b = cv2.GaussianBlur(N[..., 0] * pe[..., 0], (0, 0), 1.0) / np.maximum(cv2.GaussianBlur(pe[..., 0], (0, 0), 1.0), .05); N[..., 0] = np.clip(N[..., 0] + .2 * (N[..., 0] - b), 0, 100)
    A[y:y + h, x:x + w, :3] = (np.clip(cv2.cvtColor(N.astype(np.float32), cv2.COLOR_LAB2RGB), 0, 1) * 255 + .5).astype(np.uint8)
Image.fromarray(A).save(wyj, quality=92, method=6); print(json.dumps(K, separators=(',', ':')).replace('"', ''))
