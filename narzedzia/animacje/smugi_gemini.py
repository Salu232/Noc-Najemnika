# v742: smugi i rozbryzgi z dwóch arkuszy Gemini (zielone tło) → grafika/smugi-ciec.webp i grafika/rozbryzgi-ciec.webp. Wypisuje wpisy do gra/smugi-ciec.js.
# python3 smugi_gemini.py <smugi.jpeg> <rozbryzgi.jpeg>
import sys, os, json, numpy as np, cv2
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../grafika/')
def klucz(p):
    a = cv2.imread(p).astype(np.float32); b, g, r = a[..., 0], a[..., 1], a[..., 2]; tlo = np.median(a[:20].reshape(-1, 3), 0); m = np.maximum(r, b)
    al = 1 - np.clip((g - m) / (tlo[1] - max(tlo[0], tlo[2])), 0, 1); al = np.clip((al - 0.06) / 0.88, 0, 1)
    c = np.where(al[..., None] > .02, (a - (1 - al[..., None]) * tlo) / np.maximum(al[..., None], .02), 0).clip(0, 255); c[..., 1] = np.minimum(c[..., 1], np.maximum(c[..., 0], c[..., 2]))   # bez zielonego nalotu
    return np.dstack([c, al * 255])
def zmniejsz(q, w, h):
    f = q.copy(); f[..., :3] *= f[..., 3:] / 255; f = cv2.resize(f, (w, h), interpolation=cv2.INTER_AREA); f[..., :3] = np.where(f[..., 3:] > .5, f[..., :3] * 255 / np.maximum(f[..., 3:], .5), 0); return f
def zapisz(kaw, plik):   # kawałki jeden pod drugim albo obok siebie, z odstępem 2 px
    W = max(k.shape[1] for _, k in kaw); H = sum(k.shape[0] + 4 for _, k in kaw); P = np.zeros((H, W, 4), np.float32); y = 0; o = {}
    for n, k in kaw: P[y:y + k.shape[0], :k.shape[1]] = k; o[n] = [0, y, k.shape[1], k.shape[0]]; y += k.shape[0] + 4
    cv2.imwrite(G + plik, P.clip(0, 255).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90]); return o
a = klucz(sys.argv[1]); H, W = a.shape[:2]; w = a[..., 3] > 25; prof = w[:, 200:].sum(1)
srodki = [174, 418, 678, 940, 1210, 1490]; kr = [0] + [int(s + np.argmin(prof[s:t])) for s, t in zip(srodki, srodki[1:])] + [H]; kaw = []
for n, (y0, y1) in zip(['skos', 'powrot', 'pchniecie', 'obrot', 'oddolu', 'finisz'], zip(kr, kr[1:])):
    q = a[y0:y1]; ys = np.where((q[..., 3] > 25).sum(1) > 2)[0]; xs = np.where((q[..., 3] > 25).any(0))[0]; q = q[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]; kaw.append((n, zmniejsz(q, 900, round(q.shape[0] * 900 / q.shape[1]))))
print(json.dumps(zapisz(kaw, 'smugi-ciec.webp')))
b = klucz(sys.argv[2]); kaw = []
for i, n in enumerate(['gwiazda', 'przebicie', 'tusz', 'ziemia', 'uderzenie', 'zar']):
    x0, y0 = [0, 798, 1724][i % 3], (i // 3) * 832; x1 = [796, 1722, W][i % 3]; q = b[y0:y0 + 832, x0:x1]; m = q[..., 3] > 25; ys = np.where(m.any(1))[0]; xs = np.where(m.any(0))[0]; q = q[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]; kaw.append((n, zmniejsz(q, 300, round(q.shape[0] * 300 / q.shape[1]))))
print(json.dumps(zapisz(kaw, 'rozbryzgi-ciec.webp')))
