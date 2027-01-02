# v798 (Sal, 27.12: trzy filmy z Flow, „bieg z mieczem brachu”): bieg z mieczem w dłoni prosto z filmów, miecz luźno w dół, buja się z ręką.
# Pętle dobrane pomiarem: koniec różni się od początku mniej niż dwie sąsiednie klatki. python3 bieg_miecz_flow3.py <folder z dol/ gora/ bok/ f###.png> <folder na webp> <podglad.jpg>
import sys, os, json, glob, numpy as np, cv2
from PIL import Image
FI, WY, POD = [os.path.abspath(p) for p in sys.argv[1:4]]; os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, '.'); sys.argv = ['x', 'x']
import posrednie as po
from ton_wspolny import lab, Q
PETLA = {'d': ('dol', 33, 23), 'g': ('gora', 21, 24), 'b': ('bok', 39, 24)}   # od klatki (od 1), ile
S = 200 / 520   # postać stojąca ma 520 px w filmie i 200 px na arkuszu gry
def kl(p):
    a = np.asarray(Image.open(p).convert('RGB')).astype(np.float32); z = a[..., 1] - np.maximum(a[..., 0], a[..., 2]); al = 1 - np.clip((z - 14) / 50, 0, 1); a[..., 1] = np.minimum(a[..., 1], np.maximum(a[..., 0], a[..., 2]) + 4)
    n, lb, st, _ = cv2.connectedComponentsWithStats((al > .4).astype(np.uint8)); al = al * cv2.dilate((lb == 1 + np.argmax(st[1:, 4])).astype(np.uint8), np.ones((5, 5), np.uint8)); return a, al
def glowa(al): y, x = np.where(al > .5); t = y.min(); return x[y < t + 26].mean(), t
GLOWA = {'d': 1, 'g': -5, 'b': 26}   # głowa względem kotwicy (piksele arkusza): jak u stojącej postaci, a z boku dalej, bo tułów pochyla się w biegu
W = np.concatenate([lab(a)[a[..., 3] > 200] for a in (po.poza('sd0')[0], po.poza('sb0')[0], po.poza('sg0')[0])]); qw = np.percentile(W[:, 0], Q); mw, sw = W.mean(0), W.std(0); R = {}
for l, (n, od, ile) in PETLA.items():
    F = [kl(f'{FI}/{n}/f{od + i:03d}.png') for i in range(ile)]; gx, gy = np.array([glowa(al) for _, al in F]).T; ziemia = np.percentile([np.where(al > .5)[0].max() for _, al in F], 85 if l != 'b' else 60)
    f = np.fft.rfft(gy - gy.mean()); f[:2] = 0; f[3:] = 0; g2 = np.fft.irfft(f, ile); nis = int(np.argmax(g2)); start = (nis - 2) % ile   # głowa najniżej = środek podporu; stopa spada dwie klatki wcześniej
    kx = gx.mean() - GLOWA[l] / S; print(l, 'ziemia', ziemia, 'głowa nad ziemią', round((ziemia - gy.mean()) * S, 1), 'start', start, 'kotwica', round(kx))
    K = []
    for i in range(ile):
        a, al = F[(start + i) % ile]; y, x = np.where(al > .1); x0, y0, x1, y1 = x.min() - 3, y.min() - 3, x.max() + 4, y.max() + 4; w, h = round((x1 - x0) * S), round((y1 - y0) * S)
        pm = np.dstack([a * al[..., None], al * 255])[y0:y1, x0:x1]; o = np.asarray([cv2.resize(pm[..., c], (w, h), interpolation=cv2.INTER_AREA) for c in range(4)]).transpose(1, 2, 0); A = o[..., 3:]; o[..., :3] = np.where(A > 2, o[..., :3] / np.maximum(A, 1) * 255, 0); K.append((o.clip(0, 255), (kx - x0) * S / w, (ziemia - y0) * S / h))
    X = np.concatenate([lab(o.astype(np.uint8))[o[..., 3] > 200] for o, _, _ in K]); qx = np.maximum.accumulate(np.percentile(X[:, 0], Q) + np.arange(len(Q)) * 1e-4); mx, sx_ = X.mean(0), X.std(0)
    for i, (o, ax, ay) in enumerate(K):
        u = o.astype(np.uint8); L = lab(u); N = L.copy(); N[..., 0] = L[..., 0] * .3 + .7 * np.interp(L[..., 0], np.r_[qx, 100.01], np.r_[qw, 100])
        for c in (1, 2): N[..., c] = (L[..., c] - mx[c]) * np.clip(sw[c] / sx_[c], .8, 1.5) + mw[c]
        pe = o[..., 3] / 255; b = cv2.GaussianBlur(N[..., 0] * pe, (0, 0), 1.0) / np.maximum(cv2.GaussianBlur(pe.astype(np.float32), (0, 0), 1.0), .05); N[..., 0] = np.clip(N[..., 0] + .35 * (N[..., 0] - b), 0, 100)
        u = u.copy(); u[..., :3] = (np.clip(cv2.cvtColor(N.astype(np.float32), cv2.COLOR_LAB2RGB), 0, 1) * 255 + .5).astype(np.uint8); R[f'j{l}{i}'] = (Image.fromarray(u), ax, ay)
import re; J = '../../gra/boh-flow.js'; s = open(J, encoding='utf8', newline='').read()
for nazwa, plik, lit in (('biegMieczBok', 'bohater-bieg-miecz-bok3.webp', 'b'), ('biegMieczGD', 'bohater-bieg-miecz-gd3.webp', 'dg')):
    X = Y = H = 0; poz = []; kk = [k for k in R if k[1] in lit]
    for k in sorted(kk, key=lambda k: -R[k][0].height):
        im = R[k][0]
        if X + im.width + 2 > 2048: X = 0; Y += H + 2; H = 0
        poz.append((k, X, Y)); X += im.width + 2; H = max(H, im.height)
    O = Image.new('RGBA', (2048, Y + H)); [O.paste(R[k][0], (x, y)) for k, x, y in poz]; O.save(f'{WY}/{plik}', quality=90, method=6); P = {k: (x, y) for k, x, y in poz}
    wp = ','.join('%s:[%d,%d,%d,%d,%.4f,%.4f,1]' % (k, *P[k], R[k][0].width, R[k][0].height, R[k][1], R[k][2]) for k in kk); s, c = re.subn(nazwa + r": \{ plik: '[^']*', k: \{[^}]*\}", lambda m: f"{nazwa}: {{ plik: '{plik}', k: {{{wp}}}", s); assert c == 1; print(plik, O.size)
open(J, 'w', encoding='utf8', newline='').write(s)
C = Image.new('RGB', (9 * 230, 3 * 270), (92, 96, 78))
for r, l in enumerate('dgb'):
    im, an = po.poza('s%s0' % l)[:2]; im = Image.fromarray(im.astype(np.uint8)); C.paste(im, (int(110 - an[0]), int(r * 270 + 235 - an[1])), im)
    for j in range(8): im, ax, ay = R[f'j{l}{j * 3}']; C.paste(im, (int(230 * (j + 1) + 110 - ax * im.width), int(r * 270 + 235 - ay * im.height)), im)
C.save(POD, quality=90)
